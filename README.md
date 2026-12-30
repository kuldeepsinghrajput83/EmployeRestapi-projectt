# Employee Management Full-Stack App (React + Node.js/Express + PostgreSQL & MongoDB)

A ready-to-run full-stack Employee Form & Directory application built with **React.js (Vite)** and a **Node.js + Express REST API** supporting **PostgreSQL (default)** and **MongoDB** out of the box.

- **PostgreSQL auto-setup:** Automatically creates the `employee_db` database and `employees` table on startup (no manual SQL required).
- **MongoDB ready:** Switch to MongoDB anytime using `npm run dev:mongo` or by setting `DB_MODE=mongodb` in `backend/.env`.
- **Bidirectional REST API:** Send employee data (`POST` / `PUT`) from the React form and receive saved data (`GET /api/employees` and `GET /api/employees/:id`) back onto the same form.

---

## Project Structure

```text
employee-rest-api-project-v2/
├── backend/
│   ├── database/
│   │   └── schema.sql                   # Reference SQL schema for PostgreSQL
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js                    # DB mode switcher (CLI flag or .env)
│   │   │   ├── postgres.js              # Auto-creates PostgreSQL DB + table
│   │   │   └── mongodb.js               # Connects to MongoDB + initializes collection
│   │   ├── controllers/
│   │   │   └── employee.controller.js   # Validation & HTTP handlers
│   │   ├── models/
│   │   │   └── employee.model.js        # Mongoose schema (MongoDB)
│   │   ├── repositories/
│   │   │   └── employee.repository.js   # Unified PostgreSQL & MongoDB CRUD layer
│   │   ├── routes/
│   │   │   └── employee.routes.js       # Express REST API routes
│   │   ├── scripts/
│   │   │   └── seed.js                  # Sample data seeder (works for both DBs)
│   │   └── server.js                    # Express server entry point
│   ├── .env                             # Pre-configured for PostgreSQL (edit password)
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── ApiResponsePanel.jsx     # Live REST API send/receive JSON viewer
    │   │   ├── EmployeeForm.jsx         # Create, Update & Fetch-by-ID form
    │   │   └── EmployeeList.jsx         # Table with Search, Filter, Load-to-Form & Delete
    │   ├── services/
    │   │   └── employeeApi.js           # REST API fetch client
    │   ├── App.jsx
    │   ├── index.css
    │   └── main.jsx
    ├── .env
    ├── .env.example
    ├── index.html
    ├── package.json
    └── vite.config.js
```

---

## Quick Start (Windows / macOS / Linux)

### Step 1: Configure & Start the Backend (`http://localhost:5000`)

Open a terminal in `backend/`:

```powershell
cd backend
npm install
```

#### Run with PostgreSQL (Default — Recommended if PostgreSQL is installed)
1. Open `backend/.env` and update `PGPASSWORD` to your local PostgreSQL `postgres` password:
   ```env
   DB_MODE=postgres
   PGHOST=localhost
   PGPORT=5432
   PGUSER=postgres
   PGPASSWORD=your_postgres_password
   PGDATABASE=employee_db
   DATABASE_SSL=false
   ```
2. Start the server (this automatically creates the `employee_db` database and `employees` table if they do not exist):
   ```powershell
   npm run dev:postgres
   ```
   *(Optional)* Insert 3 sample employees into PostgreSQL:
   ```powershell
   npm run seed:postgres
   ```

#### Switch to MongoDB Anytime
1. Make sure MongoDB is running locally (or set an Atlas connection string in `MONGODB_URI` inside `backend/.env`).
2. Start the server in MongoDB mode (no `.env` edit needed):
   ```powershell
   npm run dev:mongo
   ```
   *(Optional)* Insert 3 sample employees into MongoDB:
   ```powershell
   npm run seed:mongo
   ```

---

### Step 2: Start the React Frontend (`http://localhost:5173`)

Open a second terminal in `frontend/`:

```powershell
cd frontend
npm install
npm run dev
```

Visit **http://localhost:5173** in your browser.

---

## REST API Endpoints (Send & Receive)

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Check server health & active database (`postgres` or `mongodb`) |
| `POST` | `/api/employees` | **Send** form data to create an employee & return saved record |
| `GET` | `/api/employees` | **Receive** all employees (supports `?search=` & `?department=`) |
| `GET` | `/api/employees/:id` | **Receive** a single employee by DB ID or Employee Code (`EMP-101`) onto the form |
| `PUT` | `/api/employees/:id` | **Send** updated form data & return updated record |
| `DELETE` | `/api/employees/:id` | Delete an employee record |
