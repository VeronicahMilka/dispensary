# UniCare backend setup

This Spring Boot API uses MySQL, JPA, BCrypt password hashing, and role-protected endpoints. The generic `HELP.md` is the Spring Initializr reference; these project notes describe the actual setup.

## Required configuration

Set these environment variables before starting the app:

- `UNICARE_DB_URL` (optional; defaults to the local `unicare_db` database)
- `UNICARE_DB_USERNAME`
- `UNICARE_DB_PASSWORD`
- `UNICARE_STAFF_EMAIL`
- `UNICARE_STAFF_PASSWORD` (at least 12 characters)
- `UNICARE_STAFF_NAME` (optional)

The initial staff account is created once at startup when its email and password are configured. No public staff registration route exists.

## Start the backend

Create the MySQL database/user, set the environment variables in your terminal, then run `mvnw.cmd spring-boot:run` from this folder. Run the frontend with VS Code Live Server on port 5500; the backend CORS settings allow localhost and 127.0.0.1 on that port.

## API modules

- `POST /api/auth/register`, `POST /api/auth/login`: student registration and student/staff login.
- `/api/appointments/**`: student bookings, cancellation, and rescheduling.
- `/api/medications/my`, `/api/staff/medications`: student prescriptions and staff prescription entry.
- `/api/screening/**`, `/api/staff/screenings`: student screening and staff review.
- `/api/messages/**`, `/api/staff/messages/**`: student messages and staff replies.
- `/api/staff/**`: staff-only directory and management routes.

Database credentials are read from environment variables, not stored in this repository. Update any previously used database password before deploying.
