# Deploy Metals Intelligence to Render

This repository contains a Render Blueprint for the frontend and FastAPI service. It configures the production API URL, HTTPS-only session cookies, allowed website origin, health check, and a persistent disk for account data.

## Before creating services

1. Push this repository to GitHub, including `render.yaml` and the app changes.
2. Open Render and choose **New → Blueprint**.
3. Connect `venkateshwarlu20/DWDM-CAP` and select the branch to publish.
4. When Render asks for `ADMIN_EMAIL`, enter the email address that should receive the administrator role. Use the email you will sign into this app with; do not enter a Gmail password.
5. Review the services and deploy the Blueprint.

The API is configured with a paid Starter service and a 1 GB persistent disk because Render's default service filesystem is temporary. The disk keeps accounts, sessions, saved trades, analysis and uploaded dataset records across restarts and deploys. The first account whose email matches `ADMIN_EMAIL` becomes the administrator; all other signups are regular users.

The site URL is `https://metals-intelligence-web.onrender.com`. The API URL is `https://metals-intelligence-api.onrender.com`. Render may require changing the names if those addresses are already taken; if so, update `VITE_API_URL` on the website service and `FRONTEND_ORIGINS` on the API service to match the new URLs, then redeploy both.

## Local development

The frontend falls back to `http://localhost:8000/api` if `VITE_API_URL` is not set. Local account behavior stays unchanged: the first registered account is administrator unless `ADMIN_EMAIL` is configured.
