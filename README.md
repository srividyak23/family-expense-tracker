# Family Expense Tracker

A full-stack web application for tracking family income and expenses with interactive charts, category management, and monthly analytics.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
  - [1. Clone the Repository](#1-clone-the-repository)
  - [2. Install Dependencies](#2-install-dependencies)
  - [3. Set Up PostgreSQL](#3-set-up-postgresql)
  - [4. Configure Environment Variables](#4-configure-environment-variables)
  - [5. Run the Application](#5-run-the-application)
- [Available Scripts](#available-scripts)
- [API Reference](#api-reference)
- [Database Schema](#database-schema)
- [Screenshots](#screenshots)
- [Contributing](#contributing)
- [License](#license)

---

## Features

- **User Authentication** — Register and login with JWT-based auth (7-day token expiry)
- **Transaction Management** — Add, edit, and delete income/expense transactions with date, amount, category, and description
- **Category System** — 23 built-in categories (salary, groceries, utilities, etc.) plus unlimited custom user-defined categories
- **Filtering & Pagination** — Filter transactions by month, year, type, and category; paginated list (20 items per page)
- **Analytics Dashboard** — Visual insights including:
  - Summary cards (total income, expenses, net balance, savings rate)
  - Monthly income vs. expense bar chart
  - Category expense breakdown pie chart
  - Weekly spending bar chart
  - Cumulative net balance line chart
  - Monthly trend line chart
- **Secure by Design** — bcrypt password hashing, parameterized SQL queries, per-user data isolation

---

## Tech Stack

| Layer      | Technology                                      |
|------------|-------------------------------------------------|
| Frontend   | React 19, React Router 7, Vite, Recharts, Axios |
| Backend    | Node.js, Express 4                              |
| Database   | PostgreSQL                                      |
| Auth       | JSON Web Tokens (JWT), bcrypt                   |
| Dev Tools  | Nodemon, ESLint, Concurrently                   |

---

## Project Structure

```
family-expense-tracker/
├── client/                      # React frontend (Vite)
│   ├── src/
│   │   ├── api/
│   │   │   └── client.js        # Axios instance with JWT interceptor
│   │   ├── components/
│   │   │   ├── charts/          # Recharts visualization components
│   │   │   ├── dashboard/       # Summary cards, transaction list
│   │   │   ├── forms/           # Transaction form, category dropdown
│   │   │   ├── layout/          # Navbar, PrivateRoute
│   │   │   └── shared/          # Modal, ConfirmDialog, FilterBar
│   │   ├── context/
│   │   │   └── AuthContext.jsx  # Global auth state (React Context)
│   │   ├── pages/               # LoginPage, RegisterPage, DashboardPage
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── server/                      # Express backend
│   ├── controllers/             # authController, transactionController,
│   │                            # categoryController, analyticsController
│   ├── routes/                  # auth, transactions, categories, analytics
│   ├── middleware/
│   │   └── auth.js              # JWT verification middleware
│   ├── db/
│   │   ├── pool.js              # PostgreSQL connection pool
│   │   └── schema.sql           # Database DDL
│   ├── index.js                 # Server entry point
│   └── package.json
│
└── package.json                 # Root workspace (runs both client + server)
```

---

## Prerequisites

Make sure you have the following installed before starting:

- **Node.js** v18 or higher — [Download](https://nodejs.org/)
- **npm** v9 or higher (comes with Node.js)
- **PostgreSQL** v14 or higher — [Download](https://www.postgresql.org/download/)

Verify your installations:

```bash
node --version
npm --version
psql --version
```

---

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/srividyak23/family-expense-tracker.git
cd family-expense-tracker
```

### 2. Install Dependencies

Install all dependencies for the root, client, and server in one command:

```bash
npm install
npm install --prefix client
npm install --prefix server
```

### 3. Set Up PostgreSQL

#### a) Create the database

Open a PostgreSQL prompt and create the database:

```bash
psql -U postgres
```

```sql
CREATE DATABASE family_expenses;
\q
```

#### b) Run the schema

Apply the database schema (creates all tables, indexes, and triggers):

```bash
psql -U postgres -d family_expenses -f server/db/schema.sql
```

This creates three tables:
- `users` — stores registered accounts
- `transactions` — stores income and expense records
- `custom_categories` — stores user-defined categories

### 4. Configure Environment Variables

Create the `.env` file inside the `server/` directory:

```bash
cp server/.env.example server/.env
```

> If `.env.example` does not exist, create `server/.env` manually with the following content:

```env
PORT=3001
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/family_expenses
JWT_SECRET=replace_with_a_long_random_secret_string
JWT_EXPIRES_IN=7d
```

| Variable       | Description                                              | Example                              |
|----------------|----------------------------------------------------------|--------------------------------------|
| `PORT`         | Port the Express server listens on                       | `3001`                               |
| `DATABASE_URL` | PostgreSQL connection string                             | `postgresql://postgres:pass@localhost:5432/family_expenses` |
| `JWT_SECRET`   | Secret key for signing JWT tokens (keep this private!)   | any long random string               |
| `JWT_EXPIRES_IN` | Token expiration duration                              | `7d`                                 |

> **Security note:** Never commit your `.env` file. It is already listed in `.gitignore`.

To generate a strong JWT secret you can run:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 5. Run the Application

#### Development mode (runs client + server concurrently)

```bash
npm run dev
```

- Frontend: [http://localhost:5173](http://localhost:5173)
- Backend API: [http://localhost:3001](http://localhost:3001)

The Vite dev server automatically proxies `/api` requests to the Express backend, so no CORS issues in development.

#### Production build

```bash
# Build the React frontend
npm run build --prefix client

# Start the Express server
npm start --prefix server
```

Serve the built client (`client/dist/`) with a static file server or configure Express to serve it.

---

## Available Scripts

### Root

| Command       | Description                                    |
|---------------|------------------------------------------------|
| `npm run dev` | Start both client and server in parallel       |

### Client (`/client`)

| Command                         | Description                    |
|---------------------------------|--------------------------------|
| `npm run dev --prefix client`   | Start Vite dev server (port 5173) |
| `npm run build --prefix client` | Build production bundle        |
| `npm run preview --prefix client` | Preview production build     |
| `npm run lint --prefix client`  | Run ESLint                     |

### Server (`/server`)

| Command                        | Description                            |
|--------------------------------|----------------------------------------|
| `npm start --prefix server`    | Start server with Node                 |
| `npm run dev --prefix server`  | Start server with Nodemon (auto-reload)|

---

## API Reference

All routes except auth endpoints require a `Authorization: Bearer <token>` header.

### Authentication

| Method | Endpoint              | Description              | Auth Required |
|--------|-----------------------|--------------------------|---------------|
| POST   | `/api/auth/register`  | Register a new user      | No            |
| POST   | `/api/auth/login`     | Login and receive JWT    | No            |
| GET    | `/api/auth/me`        | Get current user profile | Yes           |

**Register body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "yourpassword"
}
```

**Login body:**
```json
{
  "email": "john@example.com",
  "password": "yourpassword"
}
```

---

### Transactions

| Method | Endpoint                  | Description                          |
|--------|---------------------------|--------------------------------------|
| GET    | `/api/transactions`       | List transactions (filterable, paginated) |
| POST   | `/api/transactions`       | Create a new transaction             |
| PUT    | `/api/transactions/:id`   | Update an existing transaction       |
| DELETE | `/api/transactions/:id`   | Delete a transaction                 |

**GET query parameters:**

| Parameter  | Type   | Description                          |
|------------|--------|--------------------------------------|
| `month`    | number | Filter by month (1–12)               |
| `year`     | number | Filter by year (e.g., 2025)          |
| `type`     | string | `income` or `expense`                |
| `category` | string | Category name                        |
| `page`     | number | Page number (default: 1)             |
| `limit`    | number | Items per page (default: 20)         |

**Create/Update body:**
```json
{
  "date": "2025-03-01",
  "amount": 1500.00,
  "description": "Monthly salary",
  "type": "income",
  "category": "salary"
}
```

---

### Categories

| Method | Endpoint               | Description                       |
|--------|------------------------|-----------------------------------|
| GET    | `/api/categories`      | Get built-in and custom categories |
| POST   | `/api/categories`      | Create a custom category          |
| DELETE | `/api/categories/:id`  | Delete a custom category          |

**Create body:**
```json
{ "name": "Pet Care" }
```

---

### Analytics

All analytics endpoints accept optional `?month=&year=` query parameters.

| Method | Endpoint                           | Description                             |
|--------|------------------------------------|-----------------------------------------|
| GET    | `/api/analytics/summary-cards`     | Total income, expenses, net, savings %  |
| GET    | `/api/analytics/monthly-summary`   | Month-by-month breakdown for a year     |
| GET    | `/api/analytics/category-breakdown`| Expense totals grouped by category      |
| GET    | `/api/analytics/weekly-spending`   | Spending totals per week of month       |
| GET    | `/api/analytics/net-balance`       | Cumulative net balance over months      |

---

### Health Check

| Method | Endpoint       | Description        |
|--------|----------------|--------------------|
| GET    | `/api/health`  | Server status check |

---

## Database Schema

```sql
-- Users
CREATE TABLE users (
  id         SERIAL PRIMARY KEY,
  name       VARCHAR(100)        NOT NULL,
  email      VARCHAR(255) UNIQUE NOT NULL,
  password   VARCHAR(255)        NOT NULL,  -- bcrypt hash
  created_at TIMESTAMPTZ         DEFAULT NOW()
);

-- Custom Categories (per user)
CREATE TABLE custom_categories (
  id         SERIAL PRIMARY KEY,
  user_id    INTEGER REFERENCES users(id) ON DELETE CASCADE,
  name       VARCHAR(100) NOT NULL,
  created_at TIMESTAMPTZ  DEFAULT NOW(),
  UNIQUE(user_id, name)
);

-- Transactions
CREATE TABLE transactions (
  id                 SERIAL PRIMARY KEY,
  user_id            INTEGER REFERENCES users(id) ON DELETE CASCADE,
  date               DATE           DEFAULT CURRENT_DATE,
  amount             NUMERIC(12, 2) CHECK (amount > 0),
  description        TEXT,
  type               VARCHAR(10)    CHECK (type IN ('income', 'expense')),
  category           VARCHAR(100)   DEFAULT 'others',
  custom_category_id INTEGER REFERENCES custom_categories(id),
  created_at         TIMESTAMPTZ    DEFAULT NOW(),
  updated_at         TIMESTAMPTZ    DEFAULT NOW()
);
```

**Indexes** on `transactions`: `user_id`, `date`, `type`, `category`

An `updated_at` trigger automatically updates the timestamp on every transaction update.

---

## Built-in Categories

**Income:** `salary`, `freelance`, `investments`, `business`, `rental`

**Expense:** `groceries`, `food`, `dining out`, `travel`, `transportation`, `utilities`, `rent`, `healthcare`, `education`, `entertainment`, `subscriptions`, `clothing`, `personal care`, `gifts`, `insurance`, `taxes`, `maintenance`, `savings`, `others`

---

## Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature-name`
3. Commit your changes: `git commit -m "feat: add your feature"`
4. Push to the branch: `git push origin feature/your-feature-name`
5. Open a Pull Request

Please make sure your code passes ESLint before submitting: `npm run lint --prefix client`

---

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.
