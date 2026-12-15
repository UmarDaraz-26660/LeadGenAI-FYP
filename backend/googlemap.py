import time
import pandas as pd

from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from webdriver_manager.chrome import ChromeDriverManager


# ---------- USER INPUT ----------
industry = input("Enter industry (e.g. Graphic Design): ").strip()
location = input("Enter location (e.g. UK, London): ").strip()

SEARCH_QUERY = f"{industry} {location}"
MAX_RESULTS = 50
OUTPUT_FILE = "google_maps_results.csv"


# ---------- DRIVER SETUP ----------
options = webdriver.ChromeOptions()
options.add_argument("--start-maximized")
options.add_argument("--disable-blink-features=AutomationControlled")

driver = webdriver.Chrome(
    service=Service(ChromeDriverManager().install()),
    options=options
)

wait = WebDriverWait(driver, 20)


# ---------- OPEN GOOGLE MAPS ----------
driver.get("https://www.google.com/maps")
time.sleep(5)

search_box = wait.until(
    EC.presence_of_element_located((By.ID, "searchboxinput"))
)
search_box.clear()
search_box.send_keys(SEARCH_QUERY)
search_box.send_keys(Keys.ENTER)

time.sleep(6)


# ---------- FIND RESULTS PANEL ----------
try:
    results_panel = wait.until(
        EC.presence_of_element_located((By.XPATH, '//div[@role="feed"]'))
    )
except:
    print("❌ Could not load results panel")
    driver.quit()
    exit()


# ---------- SCROLL & COLLECT LINKS ----------
business_links = set()
last_count = 0

while len(business_links) < MAX_RESULTS:
    cards = driver.find_elements(By.XPATH, '//a[contains(@href,"/place/")]')

    for c in cards:
        href = c.get_attribute("href")
        if href:
            business_links.add(href)

    # stop if no new results
    if len(business_links) == last_count:
        break

    last_count = len(business_links)

    driver.execute_script(
        "arguments[0].scrollTop = arguments[0].scrollHeight",
        results_panel
    )
    time.sleep(3)

business_links = list(business_links)[:MAX_RESULTS]
print(f"✅ Collected {len(business_links)} business links")


# ---------- SCRAPE EACH BUSINESS ----------
data = []

for idx, link in enumerate(business_links, 1):
    print(f"({idx}/{len(business_links)}) Scraping business")

    driver.get(link)
    time.sleep(5)

    def safe_text(xpath):
        try:
            return driver.find_element(By.XPATH, xpath).text
        except:
            return ""

    def safe_attr(xpath, attr):
        try:
            return driver.find_element(By.XPATH, xpath).get_attribute(attr)
        except:
            return ""

    name = safe_text('//h1[contains(@class,"DUwDvf")]')
    category = safe_text('//button[contains(@class,"DkEaL")]')
    address = safe_text('//button[@data-item-id="address"]')
    phone = safe_text('//button[contains(@data-item-id,"phone")]')
    website = safe_attr('//a[@data-item-id="authority"]', 'href')

    data.append({
        "name": name,
        "category": category,
        "address": address,
        "phone": phone,
        "website": website,
        "google_maps_url": link
    })


# ---------- SAVE ----------
df = pd.DataFrame(data)
df.to_csv(OUTPUT_FILE, index=False, encoding="utf-8")

print(f"\n✅ Done! Saved {len(df)} records to {OUTPUT_FILE}")

driver.quit()
