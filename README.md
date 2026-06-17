# StoreRate Pro 🏪⭐

**Role-Based Store Rating Management System**

A modern SaaS application for managing store ratings with three user roles: Admin, Normal User, and Store Owner. Built with a sleek glassmorphism UI, dark mode, and animated interactions.

---

## Tech Stack

### Frontend
- **React 19** — UI library
- **Vite 8** — Build tool & dev server
- **Tailwind CSS v4** — Utility-first styling
- **Framer Motion** — Animations & transitions
- **Lucide React** — Icon library
- **Recharts** — Charts & graphs
- **React Router DOM v7** — Routing
- **Axios** — HTTP client

### Backend
- **Node.js** — Runtime
- **Express.js** — Web framework
- **MySQL 8** — Database
- **Sequelize** — ORM
- **JWT** — Authentication
- **bcryptjs** — Password hashing
- **express-validator** — Input validation

---

## Features

### 👑 System Administrator
- Dashboard with platform stats (users, stores, ratings)
- Animated charts: platform growth & rating distribution
- Create users (Admin / Normal User / Store Owner)
- Create stores and assign owners
- View, filter & sort all users and stores
- Dark mode toggle

### 👤 Normal User
- Register & login
- Browse stores in a modern card grid layout
- Search stores by name or address
- Submit 1–5 star ratings with interactive star hover
- Modify existing ratings
- Update password

### 🏪 Store Owner
- Dashboard with store performance stats
- View average store rating and total reviews
- See which users rated your stores
- Rating trend charts
- Update password

---

## Screenshots

| Page | Description |
|------|-------------|
| Login | Split-screen with glassmorphism card & floating shapes |
| Register | Split-screen with gradient background |
| Admin Dashboard | Animated stat counters + Recharts bar/pie charts |
| Admin Users | Filterable, sortable table with gradient header |
| Admin Stores | Manage stores with owner assignment |
| User Stores | Card grid with store banners, interactive star rating |
| Owner Dashboard | Store cards + rating trend line chart + rater list |
| Profile | Avatar card with gradient banner, password update |

---

## Installation

### Prerequisites
- Node.js >= 18
- MySQL 8+ running locally on port 3306

### 1. Clone the repository
```bash
git clone https://github.com/yourusername/StoreRate-Pro.git
cd StoreRate-Pro
```

### 2. Backend setup
```bash
cd backend
npm install
```
Edit `.env` if your MySQL credentials differ:
```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=store_rating_db
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=24h
```

### 3. Frontend setup
```bash
cd ../frontend
npm install
```

### 4. Start the application

**Terminal 1 — Backend:**
```bash
cd backend
node server.js
```
Server starts on `http://localhost:5000`

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
```
App opens at `http://localhost:3000`

---

## Default Credentials

| Role | Email | Password |
|------|-------|----------|
| **Admin** | `admin@ratingplatform.com` | `Admin@123` |

> The admin account is auto-created when the backend starts for the first time.

---

## Sample Data

### Create Users (via Admin → Users → + Add User)

| Name | Email | Password | Role |
|------|-------|----------|------|
| Alexander Thompson Johnson | alex.t@email.com | Test@1234 | store_owner |
| Benjamin Christopher Williams | ben.w@email.com | Test@5678 | store_owner |
| Catherine Elizabeth Martinez | cathy.m@email.com | Test@9012 | store_owner |
| David Andrew Richardson Brown | david.b@email.com | Test@3456 | user |
| Emily Rose Thompson Davis | emily.d@email.com | Test@7890 | user |
| Frank Joseph Michael Wilson | frank.w@email.com | Test@2345 | user |
| Grace Elizabeth Taylor Moore | grace.m@email.com | Test@6789 | user |
| Henry William Thomas Anderson | henry.a@email.com | Test@0123 | user |

### Create Stores (via Admin → Stores → + Add Store)

| Name | Email | Owner |
|------|-------|-------|
| FreshMart Grocery Store | contact@freshmart.com | Alexander Thompson Johnson |
| TechWorld Electronics Hub | info@techworld.com | Benjamin Christopher Williams |
| GreenLeaf Organic Cafe | hello@greenleaf.com | Catherine Elizabeth Martinez |
| BookWorm Library & Cafe | support@bookworm.com | Alexander Thompson Johnson |
| FitZone Gym & Fitness | info@fitzone.com | Benjamin Christopher Williams |
| PetPal Animal Supplies | care@petpal.com | *(No owner)* |

### Submit Ratings

Login as any normal user, go to **Stores** tab, and rate stores from 1–5 stars.

---

## Project Structure

```
StoreRate-Pro/
├── backend/
│   ├── config/          # Database config
│   ├── controllers/     # Business logic
│   ├── middleware/       # JWT auth middleware
│   ├── models/          # Sequelize models (User, Store, Rating)
│   ├── routes/          # API routes (auth, admin, user, owner)
│   ├── .env             # Environment variables
│   └── server.js        # Entry point
├── frontend/
│   ├── src/
│   │   ├── api/         # Axios instance
│   │   ├── components/  # Navbar, ProtectedRoute
│   │   ├── context/     # AuthContext, ThemeContext
│   │   └── pages/       # Login, Register, Dashboards, Profile
│   ├── index.css        # Tailwind + theme
│   ├── vite.config.js   # Vite config with proxy
│   └── package.json
└── README.md
```

---

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | No | Register normal user |
| POST | `/api/auth/login` | No | Login |
| PUT | `/api/auth/password` | Yes | Update password |
| GET | `/api/admin/dashboard` | Admin | Platform stats |
| GET | `/api/admin/users` | Admin | List users |
| GET | `/api/admin/users/:id` | Admin | User details |
| POST | `/api/admin/users` | Admin | Create user |
| GET | `/api/admin/stores` | Admin | List stores |
| POST | `/api/admin/stores` | Admin | Create store |
| GET | `/api/user/stores` | User | List stores |
| POST | `/api/user/ratings` | User | Submit rating |
| PUT | `/api/user/ratings/:storeId` | User | Update rating |
| GET | `/api/owner/dashboard` | Owner | Owner stats |
| GET | `/api/owner/stores/:storeId/raters` | Owner | Store raters |

---

## Validation Rules

| Field | Rule |
|-------|------|
| Name | 20–60 characters |
| Email | Standard email format |
| Password | 8–16 chars, 1 uppercase letter, 1 special character |
| Address | Max 400 characters |
| Rating | 1–5 (integer) |

---

## License

MIT
