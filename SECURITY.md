# Security policy

Report vulnerabilities privately to **shubham.meghani.work@gmail.com**. Do not include real task data, credentials, or database files.

## Django configuration

The backend reads settings from `backend/.env`. In production, configure a unique `DJANGO_SECRET_KEY` of at least 50 characters, set `DJANGO_DEBUG=false`, and provide explicit allowed hosts and CORS origins. Secure cookies and HSTS are enabled when debug is disabled.

## Data handling

The GitHub Pages demo stores tasks in browser local storage. The local development API stores tasks in SQLite. These are separate data stores. Do not expose the local API or database publicly without adding authentication and per-user ownership controls.
