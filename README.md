# Finance Backend

Backend API for finance record processing and access control using Node.js, Express, PostgreSQL, Prisma, JWT, and RBAC.

## Setup

1. Install dependencies.
2. Copy `.env.example` to `.env` and fill in your values.
3. Run Prisma migration generation or deploy your schema.
4. Seed the database.
5. Start the server.

## Environment Variables

| Key              | Purpose                         |
| ---------------- | ------------------------------- |
| `PORT`           | HTTP port for the API           |
| `DATABASE_URL`   | PostgreSQL connection string    |
| `JWT_SECRET`     | Secret used to sign JWTs        |
| `JWT_EXPIRES_IN` | JWT expiry window, such as `1d` |

## Roles

| Role      | Access                                                               |
| --------- | -------------------------------------------------------------------- |
| `viewer`  | Read records and access basic dashboard endpoints                    |
| `analyst` | Read records, access full dashboard analytics, create/update records |
| `admin`   | Full access to users and records                                     |

## Run

```bash
npm install
npx prisma generate
npx prisma migrate dev
npm run seed
npm run dev
```

## Testing

Run RBAC verification for viewer, analyst, and admin with one command:

```bash
npm run test:rbac
```

This command executes `rbac-verify.ps1`, logs in using seeded users, calls protected endpoints for each role, and reports pass or fail for expected allow and deny behavior.

## API

### Auth

`POST /api/auth/register`

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane Viewer","email":"jane@example.com","password":"Password123!"}'
```

`POST /api/auth/login`

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"viewer@example.com","password":"Password123!"}'
```

### Users

`GET /api/users` - admin only

`POST /api/users` - admin only

`PATCH /api/users/:id/status` - admin only

### Records

`GET /api/records?page=1&limit=20`

`POST /api/records` - admin and analyst

`PUT /api/records/:id` - admin and analyst

`DELETE /api/records/:id` - admin only

### Dashboard

`GET /api/dashboard/summary`

`GET /api/dashboard/categories` - analyst and admin

`GET /api/dashboard/trends` - analyst and admin

`GET /api/dashboard/recent`

## Error Format

All errors return the same shape:

```json
{
  "error": "ERROR_CODE",
  "message": "Readable message"
}
```

## Seeded Accounts

| Email                 | Password       | Role    |
| --------------------- | -------------- | ------- |
| `viewer@example.com`  | `Password123!` | viewer  |
| `analyst@example.com` | `Password123!` | analyst |
| `admin@example.com`   | `Password123!` | admin   |
