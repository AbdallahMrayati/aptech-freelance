# JOBEX local API (XAMPP)

## Local setup

- Import `backend/schema.sql` into the XAMPP MariaDB instance. It creates `jobex`, all tables, and demo fixtures. It uses `CREATE TABLE IF NOT EXISTS` and `INSERT IGNORE`; it does not drop existing tables.
- Copy `backend/api.php` to `C:\xampp\htdocs\jobex-api\api.php`.
- Start Apache and MySQL in XAMPP Control Panel.
- Run the React app with `npm run dev`. Vite forwards `/api` requests to `http://127.0.0.1/jobex-api/api.php`.
- Verify with `http://127.0.0.1/jobex-api/api.php?action=health` or `http://127.0.0.1:5173/api?action=health`.

The API defaults to XAMPP's local MariaDB account `root` with an empty password, matching this machine. Override `JOBEX_DB_HOST`, `JOBEX_DB_PORT`, `JOBEX_DB_NAME`, `JOBEX_DB_USER`, and `JOBEX_DB_PASSWORD` in the Apache/PHP environment for another local setup. Do not expose this development configuration to a public server.

## Demo accounts

All seeded users use password `JobexDemo2026!`.

- Client: `samira@cedar.example`
- Client: `client@northline.example`
- Freelancers: `maya@jobex.example`, `omar@jobex.example`, `lina@jobex.example`, `amira@jobex.example`

## API actions

- `GET ?action=health`, `categories`, `projects`, `freelancers`, `me`
- `POST ?action=register`, `login`, `logout`, `projects`

Registration, login, public market reads, and client project publishing are connected. Payments, messaging, contracts, reviews, invitations, and saved-item screens still need service endpoints and UI integration before they should be treated as live features. Payment rows are only schema support; no payment provider or real money processing is configured.
