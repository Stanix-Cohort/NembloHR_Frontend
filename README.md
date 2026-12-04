# Nemblo HR — Frontend

Internal Human Resource Management (HRM) web application built with **React**, **Vite**, and **Tailwind CSS v4**. Nemblo HR replaces scattered spreadsheets and manual HR workflows with a structured portal for Administrators and Employees.

> **Note:** Nemblo HR is a private internal platform — there is no public self-signup. All user accounts are created and managed by an Administrator.

- **Live Frontend:** https://nemblohr.vercel.app
- **Backend API:** https://nemblohr-backend-1.onrender.com/api/v1

---

## Features

### Authentication & Security
- Shared **Portal Login** (`/login`) with client-side field validation and role-based routing (`ADMIN` / `EMPLOYEE`)
- Automatic session restoration via HTTP-only refresh cookies (`POST /auth/refresh`) and shared Axios `401` token-refresh interceptor
- Optional first-login password update (`/change-password`) with in-memory password handoff and fallback handling
- **Forgot Password** (`/forgot-password`) with automatic Admin vs. Employee flow detection (Admin recovery-code reset; Admin-initiated temporary password guidance for Employees)
- Role-guarded routes (`ProtectedRoute`), dynamic browser tab titles (`DocumentTitle`), and global logout loading overlay
- Compliance pages: **Privacy Policy** (`/privacy-policy`) and **Terms of Use** (`/terms`)

### Admin Portal
- **Dashboard (`/admin/dashboard`):** Workforce overview stat cards, recent attendance logs, pending leave requests, and skeleton loading states
- **Employees (`/admin/employees`):** Search, department & status filters, A–Z/Z–A sorting, pagination, Create/Edit Employee with optional profile picture upload, inline Department creation, Admin-initiated Password Reset modal, and Account Deactivate/Reactivate
- **Attendance (`/admin/attendance`):** Attendance logs with quick date selector, date range filtering, department filter, searchable employee filter, and highlighted missing clock-out rows
- **Assets (`/admin/assets`):** Asset inventory stat cards, search/status filters, Add/Edit Asset with image & PDF uploads, inline Asset Type creation, Assign/Retrieve workflows, Asset Details, and Employee Feedback history
- **Leave Management (`/admin/leave-management`):** Leave Requests & Leave Balances tabs, Add Leave Type modal, and Leave Request Details with Approve/Decline + comment workflow
- **Notifications (`/admin/notifications`):** Filterable (`All`, `Read`, `Unread`) notifications grouped by date with unread count badge in header
- **Profile (`/admin/profile`):** Admin profile details and one-time Admin Recovery Code generator

### Employee Portal
- **Dashboard (`/employee/dashboard`):** Today’s attendance status with Clock In/Out, Leave Summary, My Assigned Assets preview, Recent Activity, and Quick Access tiles
- **My Attendance (`/employee/attendance`):** Live 12-hour clock, Clock In/Out status banner, Refresh, and paginated Attendance History
- **My Assets (`/employee/assets`):** Assigned assets summary, condition badges, search/condition filters, and Give Feedback submission
- **My Leave (`/employee/leave-management`):** Entitlement/used/remaining summary cards, leave request history, Submit Leave Request form, Leave Request Details, and Cancel Request confirmation modal
- **Notifications (`/employee/notifications`) & Profile (`/employee/profile`):** Read-only personal/contact details and optional temporary password update

---

## Tech Stack

- **Framework:** React 19 (JavaScript `.jsx`)
- **Build Tool:** Vite 8 (`@vitejs/plugin-react`)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`) + `@fontsource/inter`
- **Routing:** `react-router-dom` v7
- **HTTP Client:** `axios`
- **Icons:** `lucide-react`
- **Notifications (Toasts):** `sonner`
- **Linting:** ESLint (`eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`)

---

## Prerequisites

- **Node.js** `>= 20.19.0` (or `>= 22.12.0`)
- **npm**

---

## Local Setup

1. **Clone the repository and install dependencies:**
   ```bash
   git clone <repository-url>
   cd NembloHR_Frontend
   npm install
   ```

2. **Configure environment variables:**
   Create a `.env` file in the project root (already listed in `.gitignore`):
   ```env
   VITE_API_BASE_URL=https://nemblohr-backend-1.onrender.com/api/v1
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```
   The app will run at `http://localhost:5173`.

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite development server with HMR |
| `npm run build` | Build production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across the repository |

---

## Folder Structure

```text
NembloHR_Frontend/
├── index.html                  # App entry HTML & Nemblo HR favicon
├── package.json                # Dependencies & npm scripts
├── eslint.config.js            # ESLint rules (React Hooks & Refresh)
├── vite.config.js              # Vite + React + Tailwind v4 configuration
├── vercel.json                 # Same-origin /api/* proxy & SPA rewrite rules
└── src/
    ├── api/
    │   └── client.js           # Axios instance + 401 refresh interceptor
    ├── assets/                 # Brand logos, illustrations & stat card icons
    ├── components/
    │   ├── assets/             # Asset tables, forms, selectors & modals
    │   ├── attendance/         # Admin attendance table
    │   ├── auth/               # LoginForm, WelcomePanel, ProtectedRoute
    │   ├── common/             # DocumentTitle, EmployeeAvatar, ToastProvider
    │   ├── dashboard/          # Employee directory table, filters, forms & modals
    │   ├── employee/           # Employee-specific empty states
    │   └── leave/              # Leave tables & modals
    ├── constants/
    │   └── employeeNav.js      # Employee portal sidebar navigation items
    ├── context/
    │   ├── AuthContext.jsx     # Auth provider, session restore, login/logout
    │   └── auth-context.js     # React context & useAuth hook
    ├── layouts/
    │   ├── DashboardHeader.jsx # Breadcrumbs, notifications bell, profile menu
    │   └── Sidebar.jsx         # Collapsible role-based portal sidebar
    ├── pages/                  # Route-level page components (Admin, Employee, Auth, Legal)
    ├── services/               # API integration modules (auth, employee, asset, attendance, leave, notification)
    ├── utils/
    │   └── apiError.js         # Backend/Zod error message extractor
    ├── App.jsx                 # Application routes
    ├── index.css               # Tailwind CSS v4 import & base styles
    └── main.jsx                # React root mount
```

---

## Deployment (Vercel)

The repository includes `vercel.json` to proxy `/api/*` requests through the Vercel domain (preserving first-party refresh cookies on iOS Safari and mobile browsers) and handle client-side SPA routing:

1. Connect the GitHub repository to **Vercel**.
2. In **Vercel Project Settings → Environment Variables**, set:
   ```env
   VITE_API_BASE_URL=/api/v1
   ```
3. Deploy from `main` (Vercel runs `npm run build` and outputs `dist/`).