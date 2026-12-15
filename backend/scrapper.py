import os
import re
import csv
import time
from datetime import datetime
from random import uniform
from urllib.parse import urlparse, urljoin

import requests
from bs4 import BeautifulSoup

# ---------- CONFIG ----------

RAW_OUTPUT = "data/raw_links03.csv"
FINAL_OUTPUT = "data/final_companies_contact.csv"

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/121.0.0.0 Safari/537.36"
    )
}

MAX_RESULTS_PER_QUERY = 150
MAX_SITES = 500
DELAY_RANGE = (1, 3)

SOCIAL_DOMAINS = [
    "facebook.com", "linkedin.com", "twitter.com", "x.com",
    "instagram.com", "youtube.com", "youtu.be", "tiktok.com"
]

# Email / phone patterns
EMAIL_PATTERN = r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}"

# Phone pattern
PHONE_PATTERN = r"(?:\+?\d{1,3}[\s\-\.])?(?:\(?\d{2,4}\)?[\s\-\.])?\d{3,4}[\s\-\.]?\d{3,4}"

# Allowed free domains
ALLOWED_FREE_DOMAINS = {"gmail.com", "outlook.com", "icloud.com"}

# Rejected free providers
REJECT_FREE_DOMAINS = {
    "yahoo.com", "yahoo.co.uk", "hotmail.com", "ymail.com",
    "aol.com", "protonmail.com", "live.com", "gmx.com", "inbox.com"
}

# ---------- ddgs availability check ----------

try:
    from ddgs import DDGS
    DDGS_AVAILABLE = True
except Exception:
    DDGS_AVAILABLE = False


# ---------- HELPERS ----------

def normalize_url(url, base=None):
    if not url:
        return None

    u = url.strip()
    if u.startswith("//"):
        u = "https:" + u

    if u.startswith("/"):
        if base:
            return urljoin(base, u)
        return None

    parsed = urlparse(u)
    if parsed.scheme == "":
        u = "http://" + u

    return u


def generate_queries(industry, location):
    return [
        f"list of {industry} companies in {location}",
        f"top {industry} businesses in {location}",
        f"{industry} websites in {location}",
        f"{industry} directory {location}",
        f"{industry} contact emails {location}",
        f"{industry} restaurants {location}"
    ]


def search_duckduckgo(query, max_results=MAX_RESULTS_PER_QUERY):
    urls = []
    if not DDGS_AVAILABLE:
        print("⚠️ ddgs not installed — skipping search:", query)
        return urls

    with DDGS() as ddgs:
        for r in ddgs.text(query, max_results=max_results):
            if "href" in r:
                urls.append(r["href"])

    return urls


def extract_emails_from_text(text):
    return list(set(re.findall(EMAIL_PATTERN, text, flags=re.I)))


def extract_mailto_emails(soup):
    emails = set()
    for a in soup.find_all("a", href=True):
        href = a["href"]
        if href.lower().startswith("mailto:"):
            e = href.split(":", 1)[1].split("?")[0].strip()
            if e:
                emails.add(e)
    return list(emails)


def get_domain_from_url(url):
    try:
        parsed = urlparse(url)
        host = parsed.netloc.lower()
        if host.startswith("www."):
            host = host[4:]
        return host
    except Exception:
        return ""


def domain_of_email(email):
    return email.split("@")[-1].lower() if "@" in email else ""


def is_allowed_email(email):
    domain = domain_of_email(email)

    if domain in ALLOWED_FREE_DOMAINS:
        return True

    if domain in REJECT_FREE_DOMAINS:
        return False

    return True


def choose_best_email(emails, site_domain):
    site_domain = site_domain.lower()
    allowed = [e for e in emails if is_allowed_email(e)]

    if not allowed:
        return None

    for e in allowed:
        d = domain_of_email(e)
        if d == site_domain or d.endswith("." + site_domain) or site_domain.endswith("." + d):
            return e

    for dom in ("gmail.com", "outlook.com", "icloud.com"):
        for e in allowed:
            if domain_of_email(e) == dom:
                return e

    return allowed[0]


def extract_phones_with_context(text):
    phones = []
    for m in re.finditer(PHONE_PATTERN, text):
        span = m.span()
        context = text[max(0, span[0]-100):span[1]+100].lower()
        if any(k in context for k in ("contact", "phone", "tel", "call")):
            phones.append(m.group().strip())

    return list(dict.fromkeys(phones))


def extract_social_links(soup, base_url):
    links = set()
    for a in soup.find_all("a", href=True):
        href = normalize_url(a["href"], base=base_url)
        if not href:
            continue
        for sd in SOCIAL_DOMAINS:
            if sd in href.lower():
                links.add(href)

    return ", ".join(sorted(links))


# ---------- COMPANY NAME EXTRACTION ----------

def clean_company_title(text):
    if not text:
        return ""

    t = re.sub(r"\s+", " ", text.replace("–", "-").replace("—", "-")).strip()
    parts = re.split(r"\s-\s|\s\|\s|:", t)
    parts = [p.strip() for p in parts if p.strip()]

    generic = ("home", "official", "website", "services", "directory", "list", "top")

    for p in parts:
        if not any(g in p.lower() for g in generic):
            return p

    return parts[0] if parts else t


def get_company_name(url, soup):
    for meta in [
        soup.find("meta", property="og:site_name"),
        soup.find("meta", property="og:title"),
        soup.find("meta", attrs={"name": "twitter:title"})
    ]:
        if meta and meta.get("content"):
            return clean_company_title(meta["content"])

    if soup.title and soup.title.string:
        return clean_company_title(soup.title.get_text())

    domain = get_domain_from_url(url)
    return domain.split(".")[0].capitalize() if domain else "Unknown"


# ---------- SCRAPER ----------

def scrape_page(url, session):
    try:
        resp = session.get(url, headers=HEADERS, timeout=12)
        if resp.status_code != 200:
            return None
    except Exception:
        return None

    soup = BeautifulSoup(resp.text, "html.parser")
    text = soup.get_text(" ", strip=True)

    emails = list(set(
        extract_emails_from_text(text) +
        extract_mailto_emails(soup)
    ))

    if not emails:
        return None

    site_domain = get_domain_from_url(url)
    email = choose_best_email(emails, site_domain)
    if not email:
        return None

    return {
        "company_name": get_company_name(url, soup),
        "contact_email": email,
        "website_url": url,
        "social_media_url": extract_social_links(soup, url),
        "contact_no": ", ".join(extract_phones_with_context(text))
    }


# ---------- MAIN ----------

def main():
    os.makedirs("data", exist_ok=True)

    industry = input("Enter industry: ").strip()
    location = input("Enter location: ").strip()

    urls = set()

    if DDGS_AVAILABLE:
        for q in generate_queries(industry, location):
            for u in search_duckduckgo(q):
                nu = normalize_url(u)
                if nu:
                    urls.add(nu)
            time.sleep(uniform(0.5, 1))
    else:
        print("❌ ddgs not installed. Please install duckduckgo-search.")

    if not urls:
        print("No URLs collected.")
        return

    with open(RAW_OUTPUT, "w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow(["timestamp", "industry", "location", "url"])
        for u in urls:
            writer.writerow([datetime.now().isoformat(), industry, location, u])

    session = requests.Session()
    results = []

    for i, url in enumerate(list(urls)[:MAX_SITES], 1):
        print(f"({i}) Scraping {url}")
        r = scrape_page(url, session)
        if r:
            results.append(r)
        time.sleep(uniform(*DELAY_RANGE))

    if results:
        with open(FINAL_OUTPUT, "w", newline="", encoding="utf-8") as f:
            writer = csv.DictWriter(
                f,
                fieldnames=["company_name", "contact_email", "website_url", "social_media_url", "contact_no"]
            )
            writer.writeheader()
            writer.writerows(results)

        print(f"✅ Saved {len(results)} records → {FINAL_OUTPUT}")
    else:
        print("No valid records found.")


if __name__ == "__main__":
    main()
