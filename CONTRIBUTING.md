# Contributing

This is a small full-stack Todo application with a Django REST API and a React browser client. The GitHub Pages demo uses browser-local storage; the local development app uses the Django API and SQLite.

## Local checks

Backend:

```bash
cd backend
python -m pip install -r requirements.txt
python manage.py check
python manage.py test
```

Frontend:

```bash
cd frontend
npm ci
npm test
npm run build
```

## Engineering guidelines

- Keep title validation in both the React client and Django serializer.
- Preserve API status codes and JSON error details.
- Keep browser-demo data isolated from the local Django database.
- Do not commit `.env`, SQLite files, or personal task data.
- Add tests for CRUD, validation, filtering, and local-storage recovery.

## Pull requests

Describe the API and UI changes, compatibility impact, and checks performed.
