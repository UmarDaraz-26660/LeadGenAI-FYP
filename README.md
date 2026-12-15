# LeadGenAI — Lead Generation & Email Marketing SaaS

A full-stack B2B lead generation, email verification, and automated email outreach platform built as a **BSSE Final Year Project**.

---

## Features

- **Google Maps Lead Scraper** — Search businesses by category and location via SerpAPI (`google_maps`) and automatically crawl business websites to extract clean contact emails.
- **Email Validator (Single & Bulk)** — Validate email syntax, filter disposable domains, and verify DNS MX records for single addresses or bulk lists.
- **Email Sequences & Campaigns** — Configure custom SMTP credentials, launch automated email outreach sequences with Nodemailer and `node-cron`, and track sent campaigns.
- **Trending Hashtag Generator** — Generate relevant marketing hashtags powered by Google Trends with automatic keyword fallback.
- **Analytics Dashboard** — Visual overview of scraped leads, email campaigns, and account activity built with Recharts.
- **Lead Management & CSV Export** — Browse, manage, and export collected leads to CSV.
- **Authentication** — Secure login, signup, and protected dashboard routes via **Auth0**.
- **Payments & Subscriptions** — Integrated **Stripe Checkout** and webhook handling with dedicated success/cancel flows.
- **Interactive UI** — Responsive interface built with Tailwind CSS, shadcn/ui, and a 3D animated robot powered by Three.js.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui (Radix UI), React Router v6, TanStack Query, Recharts, Three.js (`@react-three/fiber`), Auth0 React SDK, Axios |
| **Backend** | Node.js (ES Modules), Express 5, PostgreSQL (`pg`), Nodemailer, `node-cron`, Stripe, SerpAPI, `google-trends-api`, Puppeteer, `json2csv` |
| **Database** | PostgreSQL |
| **Auth & Payments** | Auth0, Stripe |

---

## Project Structure

```text
LeadGenAI-FYP/
├── backend/
│   ├── routes/
│   │   ├── Scrape.js           # Google Maps lead scraping & email extraction
│   │   ├── leads.js            # Fetch stored leads
│   │   ├── validatorRoutes.js  # Single & bulk email validation
│   │   ├── emailSettings.js    # SMTP email configuration
│   │   ├── sequenceRoutes.js   # Email sequences & campaign history
│   │   ├── hashtagRoutes.js    # Google Trends hashtag generator
│   │   ├── dashboardRoute.js   # Dashboard analytics metrics
│   │   ├── exportRoute.js      # Export user leads
│   │   ├── paymentRoute.js     # Stripe Checkout session creation
│   │   └── webhookRoute.js     # Stripe webhook handler
│   ├── db.js                   # PostgreSQL connection pool
│   ├── server.js               # Express server entry point (port 5000)
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── auth/               # Auth0 provider & PrivateRoute guard
│   │   ├── components/         # Reusable UI, sidebar, scraper form, leads table, 3D robot
│   │   ├── layouts/            # Dashboard layout
│   │   ├── lib/                # API client & utilities
│   │   ├── pages/              # Landing, Auth, Dashboard, Scraper, Validator, Sequences, Campaigns, Hashtags, Export, Settings, Payment
│   │   ├── App.tsx             # Application routes
│   │   └── main.tsx
│   ├── vite.config.ts          # Vite dev server (port 8080)
│   └── package.json
└── README.md
```

---

## Prerequisites

- **Node.js** v18+ and **npm**
- **PostgreSQL** v14+ running locally (default database name: `Leadgenai`)
- **Auth0** account (for authentication)
- **SerpAPI** API key (for Google Maps lead scraping)
- **Stripe** account (for checkout & webhook payments)

---

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/UmarDaraz-26660/LeadGenAI-FYP.git
cd LeadGenAI-FYP
```

### 2. Configure & Run the Backend

```bash
cd backend
npm install
```

Update your PostgreSQL connection settings in `backend/db.js` if needed (default: host `localhost`, port `5432`, database `Leadgenai`).

Create a `backend/.env` file:

```env
SERP_API_KEY=your_serpapi_key
```

Start the backend server (runs on `http://localhost:5000`):

```bash
npm run dev
```

### 3. Configure & Run the Frontend

Open a new terminal:

```bash
cd frontend
npm install
```

Create a `frontend/.env` file:

```env
VITE_BACKEND_URL=http://localhost:5000
VITE_AUTH0_DOMAIN=your-auth0-domain.us.auth0.com
VITE_AUTH0_CLIENT_ID=your_auth0_client_id
VITE_AUTH0_AUDIENCE=your_auth0_audience
VITE_AUTH0_REDIRECT_URI=http://localhost:8080/callback
```

Start the frontend dev server (runs on `http://localhost:8080`):

```bash
npm run dev
```

---

## API Endpoints Overview

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/ping` | Server health check |
| `POST` | `/scrape` | Scrape Google Maps leads & extract emails |
| `GET` | `/leads` | Retrieve scraped leads |
| `GET` | `/api/leads/:email` | Export leads for a user |
| `POST` | `/api/validate-email` | Validate a single email address |
| `POST` | `/api/validate-bulk` | Validate a bulk list of email addresses |
| `POST` | `/api/email-settings` | Save user SMTP settings |
| `GET` | `/api/email-settings/:email` | Fetch user SMTP settings |
| `POST` | `/api/send-sequence` | Launch an email outreach sequence |
| `GET` | `/api/campaigns/:email` | Retrieve user email campaigns |
| `POST` | `/api/hashtags` | Generate trending hashtags for a topic |
| `GET` | `/api/dashboard/:email` | Fetch dashboard statistics |
| `POST` | `/api/payment/create-checkout-session` | Create a Stripe Checkout session |
| `POST` | `/api/webhook` | Handle Stripe webhook events |

---

## Author

- **Umar Daraz** — [GitHub](https://github.com/UmarDaraz-26660)
