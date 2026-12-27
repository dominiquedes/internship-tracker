# Internship Tracker

A web app for keeping track of internship applications. Paste a link to a job posting and it reads the title, company, pay and location off the page, then saves the role to a sheet you can edit.

**[Try the live app](https://appliedsheets.vercel.app)**

![The application sheet with sample data](docs/tracker.png)
*Shown with sample data.*

## What you can do

- Add a role by pasting its URL instead of typing the details in
- Move each application through six stages: haven't applied yet, applied, in the process, interview, offered, rejected
- Edit any title, company, pay or location in place
- Search, sort, and filter by stage, with a count for each stage
- Keep a notes box next to the sheet

## How it works

```
React app (Vercel)  →  Flask API (Render)  →  Supabase (PostgreSQL and Auth)
                            ↓
                    job posting page
```

1. The React app sends the link to the Flask API with the user's access token.
2. The API checks the token with Supabase Auth.
3. It downloads the page and looks for [`JobPosting`](https://schema.org/JobPosting) structured data, which many job boards include. If there isn't any, it falls back to reading the headings, labels and text with BeautifulSoup.
4. It saves the result to PostgreSQL. Every query is limited to the signed-in user's rows.

Long values are shortened for the sheet, so a role in four cities shows as "Miami, FL + 3".

Some job sites block automated requests or load the posting with JavaScript. The scraper can miss details on those pages, and you can fix the fields by hand.

## Built with

React, React Router, Flask, BeautifulSoup, Supabase, PostgreSQL (psycopg)

## Where to look in the code

| File | What it does |
| --- | --- |
| `backend/backend.py` | Downloads a posting and extracts the details |
| `backend/internships.py` | API routes for applications and notes |
| `backend/auth.py` | Sign-up, login and token checks |
| `frontend/src/components/isUserHome.js` | The application sheet |

## Run it locally

You need Python 3, Node.js and a Supabase project. The database needs two tables:

- `internships`: `id`, `user_id`, `url`, `title`, `company`, `location`, `summary`, `pay`, `status`, `created_at`, with a unique constraint on `(user_id, url)`
- `user_notes`: `user_id` (unique), `body`, `updated_at`

Copy `.env.example` to `.env` in the project root and fill in the Supabase values. Then start the API on port 5001:

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python backend.py
```

In a second terminal, start the app on port 3000:

```bash
cd frontend
npm install
npm start
```
