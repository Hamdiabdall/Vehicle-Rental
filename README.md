# Vehicle Rental Backend

NestJS + Prisma backend API for a vehicle rental platform.

- **API base**: `http://localhost:3001/api`
- **Swagger UI**: `http://localhost:3001/docs`

## Key features

- **JWT authentication** (access + refresh tokens)
- **Email OTP verification** for `CLIENT` users on registration
- **Role-based access control** (`CLIENT`, `EMPLOYEE`, `ADMIN`)
- Vehicles / Reservations / Payments / Statistics / Uploads APIs

## Requirements

- Node.js + npm
- MySQL/MariaDB database

## Setup

1) Install dependencies

```bash
npm install
```

2) Create your `.env`

Copy the example file:

```bash
cp .env.example .env
```

Then update at minimum:

- `DATABASE_URL`
- `JWT_ACCESS_SECRET`
- `JWT_REFRESH_SECRET`

3) Generate Prisma client

```bash
npm run prisma:generate
```

4) Sync schema to DB (db push workflow)

This project is configured to use **Prisma `db push`** (no migrations required).

```bash
npm run prisma:push
```

5) (Optional) Seed database

If you want demo users and vehicles, run:

```bash
npm run prisma:seed
```

Note: the seed script uses a MySQL CLI command. Adjust credentials as needed for your local environment.

## Run

```bash
# development
npm run start

# watch mode
npm run start:dev

# production
npm run build
npm run start:prod
```

## OTP email verification (Client)

- On `POST /api/auth/register` the API creates a `CLIENT` user with `emailVerified=false` and sends an OTP code by email.
- The client must verify the OTP using `POST /api/auth/verify-otp` before they can login.
- If the OTP expires, use `POST /api/auth/resend-otp`.

Note: in non-production environments, when SMTP is not configured or email sending fails, the API may include `verificationCode` in the response to allow local testing.

## Swagger / API testing

1) Open Swagger: `http://localhost:3001/docs`
2) (Client) Register + verify OTP:
   - `POST /api/auth/register`
   - `POST /api/auth/verify-otp`
3) Login:
   - `POST /api/auth/login`
4) Copy the `accessToken`
5) Click **Authorize** and paste:

```
Bearer <accessToken>
```

### Seeded accounts

- **Admin**
  - Email: `admin@vehiclerental.com`
  - Password: `password123`
- **Employee**
  - Email: `employee@vehiclerental.com`
  - Password: `password123`

## Uploads

- Upload endpoint: `POST /api/uploads` (multipart form-data `file`)
- Uploaded files are served from: `GET /uploads/<filename>`

## Scripts

- `npm run prisma:generate` - generate Prisma client
- `npm run prisma:push` - sync schema to database
- `npm run prisma:seed` - seed demo data (uses `prisma/seed.sql`)
- `npm run test` - unit tests

## GitHub notes

- Never commit `.env` (it is ignored). Use `.env.example` for placeholders.
- `uploads/` is ignored (runtime files).
