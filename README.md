<div align="center">

```
███████╗██╗███╗   ██╗███████╗██╗      ██████╗ ██╗    ██╗
██╔════╝██║████╗  ██║██╔════╝██║     ██╔═══██╗██║    ██║
█████╗  ██║██╔██╗ ██║█████╗  ██║     ██║   ██║██║ █╗ ██║
██╔══╝  ██║██║╚██╗██║██╔══╝  ██║     ██║   ██║██║███╗██║
██║     ██║██║ ╚████║██║     ███████╗╚██████╔╝╚███╔███╔╝
╚═╝     ╚═╝╚═╝  ╚═══╝╚═╝     ╚══════╝ ╚═════╝  ╚══╝╚══╝
```

# 💰 Finance Data Processing & Access Control Backend

**A production-grade REST API for financial record management with role-based access control**

[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org)
[![Express](https://img.shields.io/badge/Express-4.x-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15+-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://postgresql.org)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://prisma.io)
[![JWT](https://img.shields.io/badge/JWT-Auth-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)](https://jwt.io)
[![License](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)](LICENSE)

[![RBAC Tests](https://img.shields.io/badge/RBAC%20Tests-27%2F27%20Passing-brightgreen?style=for-the-badge&logo=checkmarx&logoColor=white)]()
[![API Routes](https://img.shields.io/badge/API%20Routes-15+-blue?style=for-the-badge)]()
[![Roles](https://img.shields.io/badge/Roles-3%20(Viewer%20%7C%20Analyst%20%7C%20Admin)-orange?style=for-the-badge)]()

</div>

---

## 📌 Table of Contents

- [Overview](#-overview)
- [Architecture](#-architecture)
- [Tech Stack](#-tech-stack)
- [Role System](#-role-system)
- [API Reference](#-api-reference)
- [Setup & Installation](#-setup--installation)
- [Testing](#-testing)
- [Database Schema](#-database-schema)
- [Design Decisions](#-design-decisions)
- [Author](#-author)

---

## 🧠 Overview

**Finflow Backend** is a secure, role-aware REST API built for finance dashboard systems. It enables organizations to manage financial records, enforce access boundaries across user roles, and expose aggregated analytics — all through a clean, modular Express architecture.

### ✨ What Makes This Different

| Feature | Implementation |
|---|---|
| 🔐 Role-Based Access | Declarative `authorize(...roles)` middleware — zero hardcoded role checks in controllers |
| 🗑️ Soft Delete | Records are never destroyed — `deletedAt` timestamp preserves audit integrity |
| 📊 Real Analytics | Raw SQL aggregations with `DATE_TRUNC` for monthly trends, category rollups, net balance |
| 🛡️ Fail-Fast Boot | Server validates DB connection on startup — fails immediately if unreachable |
| ✅ Consistent Errors | Every failure returns `{ error, message }` — predictable for any frontend consumer |
| 🌱 Seeded Environment | One command loads 3 role-specific users + 20 diverse financial records |

---

## 📖 API Documentation
[View Full API Docs →](https://documenter.getpostman.com/view/37577526/2sBXiqE8vK)

## 🏗️ Architecture

```
├── .env.example                        # Environment variable template
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
├── rbac-verify.ps1                     # Automated RBAC test script (27/27)
├── seed.js                             # Database seeder — 3 roles + 20 records
│
├── prisma/
│   ├── schema.prisma                   # Data models + enums
│   └── migrations/
│       ├── migration_lock.toml
│       └── 20260405070331_init/
│           └── migration.sql           # Initial schema migration
│
└── src/
    ├── app.js                          # Express app setup + route mounting
    ├── server.js                       # DB connect + fail-fast boot + HTTP listen
    │
    ├── config/
    │   ├── db.js                       # Prisma client singleton
    │   └── env.js                      # Validated environment config
    │
    ├── middleware/
    │   ├── auth.js                     # JWT verification
    │   ├── rbac.js                     # authorize(...roles) — declarative RBAC
    │   ├── validate.js                 # Request schema validation
    │   └── errorHandler.js             # Global error handler
    │
    ├── modules/
    │   ├── auth/
    │   │   ├── controller.js           # Register, Login handlers
    │   │   ├── routes.js
    │   │   ├── service.js              # Password hashing, JWT issuance
    │   │   └── validation.js           # Input schemas
    │   │
    │   ├── users/
    │   │   ├── controller.js           # User management handlers
    │   │   ├── routes.js
    │   │   ├── service.js              # Admin-only user logic
    │   │   └── validation.js
    │   │
    │   ├── records/
    │   │   ├── controller.js           # Financial record handlers
    │   │   ├── routes.js
    │   │   ├── service.js              # CRUD + filters + pagination + soft delete
    │   │   └── validation.js
    │   │
    │   └── dashboard/
    │       ├── controller.js           # Analytics handlers
    │       ├── routes.js
    │       └── service.js              # SQL aggregations — trends, categories, summary
    │
    └── utils/
        ├── appError.js                 # Custom error class
        └── asyncHandler.js             # Async error wrapper
```

> **Pattern:** Routes → Controllers → Services → Prisma. Business logic lives exclusively in services. Controllers stay thin.

---

## ⚙️ Tech Stack

| Layer | Technology | Reason |
|---|---|---|
| Runtime | Node.js 18+ | Non-blocking I/O, ecosystem |
| Framework | Express.js | Minimal, composable, industry standard |
| Database | PostgreSQL 15 | ACID compliance, aggregation support |
| ORM | Prisma | Type-safe queries, migration management |
| Auth | JWT (jsonwebtoken) | Stateless, scalable authentication |
| Hashing | bcryptjs | Industry-standard password hashing |
| Validation | Joi / Zod | Schema-based input validation |

---

## 🔐 Role System

The system implements three roles with strictly enforced access boundaries via the `authorize(...roles)` middleware pattern:

```js
// Clean, declarative RBAC — one line per route
router.get('/records',    authenticate, authorize('viewer','analyst','admin'), getRecords);
router.post('/records',   authenticate, authorize('analyst','admin'),          createRecord);
router.delete('/records', authenticate, authorize('admin'),                    deleteRecord);
```

### Permission Matrix

| Endpoint | 👁️ Viewer | 🔬 Analyst | 👑 Admin |
|---|:---:|:---:|:---:|
| `GET /records` | ✅ | ✅ | ✅ |
| `POST /records` | ❌ | ✅ | ✅ |
| `PUT /records/:id` | ❌ | ✅ | ✅ |
| `DELETE /records/:id` | ❌ | ❌ | ✅ |
| `GET /dashboard/summary` | ✅ | ✅ | ✅ |
| `GET /dashboard/recent` | ✅ | ✅ | ✅ |
| `GET /dashboard/categories` | ❌ | ✅ | ✅ |
| `GET /dashboard/trends` | ❌ | ✅ | ✅ |
| `GET /users` | ❌ | ❌ | ✅ |
| `POST /users` | ❌ | ❌ | ✅ |
| `PATCH /users/:id/status` | ❌ | ❌ | ✅ |

---

## 📡 API Reference

### 🔑 Auth

```http
POST /api/auth/register
POST /api/auth/login
```

**Login Example:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"Password123!"}'
```

**Response:**
```json
{
  "user": {
    "id": "8f520361-f481-4d35-8c81-b280f84a7a8f",
    "name": "Admin User",
    "email": "admin@example.com",
    "role": "admin",
    "status": "active"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

### 👥 Users *(Admin Only)*

```http
GET    /api/users
POST   /api/users
PATCH  /api/users/:id/status
```

---

### 📒 Records

```http
GET    /api/records?page=1&limit=20&type=expense&category=utilities&from=2024-01-01&to=2024-12-31
POST   /api/records
PUT    /api/records/:id
DELETE /api/records/:id     # Soft delete — sets deletedAt, never destroys data
```

**Create Record:**
```bash
curl -X POST http://localhost:3000/api/records \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"amount":2500.00,"type":"income","category":"freelance","date":"2024-03-01","notes":"Client payment"}'
```

---

### 📊 Dashboard Analytics

```http
GET /api/dashboard/summary      # Total income, expenses, net balance
GET /api/dashboard/categories   # Category-wise totals grouped by type
GET /api/dashboard/trends       # Monthly trends via DATE_TRUNC
GET /api/dashboard/recent       # Last 10 records
```

**Summary Response:**
```json
{
  "totalIncome": 125000.00,
  "totalExpenses": 47500.00,
  "netBalance": 77500.00
}
```

---

### ⚠️ Error Format

Every error across the entire API returns the same shape:

```json
{
  "error": "FORBIDDEN",
  "message": "Insufficient permissions to perform this action"
}
```

---

## 🚀 Setup & Installation

### Prerequisites

- Node.js 18+
- PostgreSQL 15+
- npm

### 1. Clone & Install

```bash
git clone https://github.com/Bennyhinn007/Finance-Data-Processing-and-Access-Control.git
cd Finance-Data-Processing-and-Access-Control
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

```dotenv
PORT=3000
DATABASE_URL="postgresql://postgres:yourpassword@localhost:5432/finance_backend?schema=public"
JWT_SECRET="your-long-random-secret-key"
JWT_EXPIRES_IN="1d"
```

### 3. Database Setup

```bash
npx prisma migrate dev --name init
npm run seed
```

### 4. Start Server

```bash
npm run dev       # Development (nodemon)
npm start         # Production
```

Server starts on `http://localhost:3000` and validates DB connection on boot.

---

## 🧪 Testing

### One-Command RBAC Verification

```bash
npm run test:rbac
```

This runs `rbac-verify.ps1` which:
1. Logs in as viewer, analyst, and admin using seeded credentials
2. Hits every protected endpoint with each role's JWT token
3. Validates HTTP status codes against expected allow/deny behavior
4. Reports pass/fail per endpoint per role

**Result: 27/27 checks passing ✅**

### Seeded Test Accounts

| Email | Password | Role |
|---|---|---|
| `viewer@example.com` | `Password123!` | 👁️ Viewer |
| `analyst@example.com` | `Password123!` | 🔬 Analyst |
| `admin@example.com` | `Password123!` | 👑 Admin |

---

## 🗄️ Database Schema

```prisma
model User {
  id        String   @id @default(uuid())
  name      String
  email     String   @unique
  password  String
  role      Role     @default(viewer)
  status    Status   @default(active)
  records   Record[]
  createdAt DateTime @default(now())
}

model Record {
  id        String    @id @default(uuid())
  userId    String
  user      User      @relation(fields: [userId], references: [id])
  amount    Decimal   @db.Decimal(12, 2)
  type      EntryType
  category  String
  date      DateTime
  notes     String?
  deletedAt DateTime?           // Soft delete — audit integrity preserved
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt
}

enum Role      { viewer analyst admin }
enum Status    { active inactive }
enum EntryType { income expense }
```

---

## 🧩 Design Decisions

| Decision | Rationale |
|---|---|
| **Soft delete over hard delete** | Financial data must never be permanently destroyed — `deletedAt` preserves audit trail |
| **Prisma over raw SQL** | Type-safe queries, schema-as-code, migration management out of the box |
| **`authorize(...roles)` middleware** | Declarative RBAC keeps role logic out of controllers — single responsibility |
| **Fail-fast DB connection** | Server validates Postgres on boot rather than at first request — surface errors immediately |
| **Consistent error shape** | `{ error, message }` on every failure — frontend can handle errors predictably |
| **Service layer separation** | Controllers stay thin — all business logic, validation, and DB calls live in services |
| **Seeded environment** | Evaluators and developers can test immediately without manual setup |

---

## 👨‍💻 Author

<div align="center">

**Bennyhinn**

[![GitHub](https://img.shields.io/badge/GitHub-Bennyhinn007-181717?style=for-the-badge&logo=github)](https://github.com/Bennyhinn007)

*B.E. Computer Science & Engineering | Cybersecurity & Backend Systems*

</div>

---

<div align="center">

**Built with precision. Secured by design.**

</div>
