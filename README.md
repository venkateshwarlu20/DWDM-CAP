# DWDM-CAP — Metals Intelligence

A capstone dashboard for historical gold and silver futures analysis. It combines a React + TypeScript dashboard, FastAPI analytics API, reproducible OLAP calculations, a chronological model evaluation and PostgreSQL star/snowflake schema scripts.

## Dataset findings

The supplied archive contains a one-sheet `Gold` workbook and one-sheet `Silver` workbook, each with `Date`, `Close/Last`, `Volume`, `Open`, `High`, and `Low` columns and daily observations from August 18, 2023 to January 22, 2024. Each includes 107 data rows. The supplied long-form CSV series each contain 2,539 observations from August 19, 2013 to August 17, 2023. Separate futures CSVs extend gold (217 rows) and silver (222 rows) from January 23/24 to November 22, 2024. The history CSVs use `Close/Last`; later exports use `Price`. Units are USD per troy ounce. Volume is reported as supplied and may have source-specific conventions.

For continuous main-series analytics the API uses the long-form CSV and the later futures CSV, preferring futures export values on overlapping dates. The Excel files are kept in `backend/data` as original provenance artifacts and can be inspected with Dataset Manager. The archive has no FX, dollar index, oil, interest-rate, region or country dataset; those comparisons are clearly marked unavailable.

## Run locally

1. Create a Python environment and install `backend/requirements.txt`.
2. Start the API from the `backend` folder: `uvicorn app.main:app --reload` (Swagger at `http://localhost:8000/docs`).
3. In another terminal, open the `frontend` folder, run `npm install` once, then run `npm run dev`.
4. Visit `http://localhost:5173`. The frontend expects the API at `http://localhost:8000/api`.

## Accounts and saved user data

- Create an account in the website with an email address and a unique Metals Intelligence password. Do not enter your Gmail password; this local app does not authenticate through Google.
- The first account registered in a new local database is the administrator. Later registrations receive the user role.
- Trades entered in My Account, saved forecasts/market analyses, and inspected dataset files are stored in `backend/data/accounts.sqlite3` and associated with the signed-in account.
- The administrator can see users' saved trade entries, analysis results, and upload details. Passwords are stored as salted hashes and are never shown to the administrator.
- This setup stores data on the computer running the backend. It is a local capstone project and does not provide cross-device cloud accounts or email verification.
- If the administrator forgets the app password, run `python reset_admin_password.py` from the `backend` folder. The utility asks for the admin email and securely prompts for a new password without displaying it, then clears existing sessions.

## Deployment

See [`DEPLOY.md`](DEPLOY.md) for the Render Blueprint setup. The deployment uses a persistent disk for saved accounts and asks you to set the administrator email.

## PostgreSQL

`sql/schema.sql` defines the star schema and normalized time hierarchy used for a snowflake schema. Set `DATABASE_URL` using `.env.example` for deployment planning. The current demo computes analytics directly from the included CSVs, so the UI works without PostgreSQL being installed; the schema scripts are ready for persistent warehouse ingestion. Do not put secrets in frontend configuration.

## Functionality

- Dashboard cards and timeline from supplied prices, with latest close/change, shared ratio, coverage and historical volatility.
- Gold/silver daily, weekly, monthly, quarterly and yearly views; OHLC, moving averages, returns, CSV export, filters and row table.
- Random Forest and naive last-close forecast, trained on source series with chronological 80/20 holdout metrics, plus forecast CSV export. Only computed metrics are returned.
- OLAP time roll-up/drill-down, asset selection, pivot-capable API and CSV export.
- Dataset inspection for CSV/Excel headers, types, missing values, duplicates and preview. Inspected original files are saved with the signed-in account.
- Star/snowflake diagrams, warehouse metadata and SQL example.

## API

`GET /api/overview`, `GET /api/history/{gold|silver}`, `GET /api/analytics/{gold|silver}`, `POST /api/forecast`, `GET /api/olap`, `GET /api/olap/cube` (time × asset × observed price-band cube), `GET /api/warehouse`, and `POST /api/upload/inspect`. Account endpoints include `/api/auth/register`, `/api/auth/login`, `/api/auth/me`, `/api/account/trades`, `/api/account/analyses`, and administrator-only `/api/admin/users` routes.

Forecasts are educational estimates based on historical close data, not financial advice. They do not account for market announcements, structural breaks, transaction costs or future external variables.
