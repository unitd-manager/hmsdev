# Northstar Care

Local patient-visit prototype built with Next.js, MySQL, and WAMP.

## Local setup

1. Start WAMP and confirm its MySQL/MariaDB service is running.
2. Set MySQL connection values in `.env.local` (copy `.env.example` as a starting point).
3. Run `npm install` and `npm run dev`, then open [http://localhost:3000](http://localhost:3000).

On the first visit API request the app creates the `northstar_care` database and `patient_visits` table if they do not exist. You can also import [`database/schema.sql`](./database/schema.sql) in phpMyAdmin. The app expects the MySQL account to have permission to create a database and table.

On this WAMP installation, phpMyAdmin is available at [http://localhost/phpmyadmin5.2.3/](http://localhost/phpmyadmin5.2.3/). Select `northstar_care` and open `patient_visits`.

## Demo sign-in

- Email: `staff@clinic.local`
- Password: `demo1234`

The sign-in is a demo-only front-end gate, not real authentication.

## Visit pages

- `/visits` — view, search, filter, and delete records
- `/visits/new` — create a visit
- `/visits/[id]/edit` — edit a visit

All changes are sent to the local Next.js API and saved in MySQL. The database and table can be viewed in phpMyAdmin.

This prototype is not encrypted, backed up, or designed for protected health information. Do not enter real patient information.
