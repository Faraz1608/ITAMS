# Detailed Project Report
## IT Asset Management System (ITAMS)

**Academic Year:** 2025–2026 | **Semester:** II
**Department:** Computer Engineering

---

## Table of Contents

1. [Abstract](#1-abstract)
2. [Introduction](#2-introduction)
3. [Problem Statement](#3-problem-statement)
4. [Objectives](#4-objectives)
5. [Scope of the Project](#5-scope-of-the-project)
6. [Literature Survey](#6-literature-survey)
7. [System Requirements](#7-system-requirements)
8. [System Architecture](#8-system-architecture)
9. [System Design](#9-system-design)
10. [Implementation Details](#10-implementation-details)
11. [Screenshots](#11-screenshots)
12. [Testing](#12-testing)
13. [Advantages & Limitations](#13-advantages--limitations)
14. [Future Enhancements](#14-future-enhancements)
15. [Conclusion](#15-conclusion)
16. [References](#16-references)

---

## 1. Abstract

The **IT Asset Management System (ITAMS)** is a full-stack web application designed to streamline the tracking, allocation, and maintenance of IT assets within an organization. Built using the **MERN stack** (MongoDB, Express.js, React.js, Node.js), the system provides a centralized platform for administrators to manage hardware inventory, assign devices to employees, track warranty statuses, handle maintenance tickets, and generate comprehensive reports. Regular employees can view their assigned assets, raise maintenance tickets, and submit new asset requests. The system features role-based access control, real-time notifications, QR code–based asset labeling, automated scheduled alerts for warranty expirations and overdue returns, and full audit logging for compliance and accountability. ITAMS replaces error-prone spreadsheet-based tracking with a modern, secure, and scalable web solution.

---

## 2. Introduction

### 2.1 Background

Organizations of all sizes rely on IT assets—laptops, desktops, monitors, printers, phones, and tablets—to support daily operations. As the number of devices grows, manually tracking their procurement, assignment, maintenance, and retirement becomes increasingly difficult. Many organizations still rely on spreadsheets or paper-based registers, which are prone to data loss, duplication, and human error.

### 2.2 Motivation

The motivation behind ITAMS is to:
- Eliminate manual, error-prone asset tracking methods
- Provide real-time visibility into asset status and allocation
- Automate warranty tracking and return deadline monitoring
- Enable employees to self-service asset requests and maintenance tickets
- Maintain a complete audit trail for compliance purposes

### 2.3 Technology Stack Overview

| Layer | Technology |
|---|---|
| **Frontend** | React 19, Vite 8, TailwindCSS 3, Recharts, Lucide React |
| **Backend** | Node.js, Express.js 4, Mongoose ODM |
| **Database** | MongoDB Atlas (Cloud) |
| **Authentication** | JSON Web Tokens (JWT), bcrypt.js |
| **Security** | Helmet.js, express-rate-limit, CORS |
| **Other** | QRCode generation, node-cron scheduling, json2csv exports |

---

## 3. Problem Statement

Current IT asset management practices in many organizations suffer from:

1. **No centralized inventory** — Assets tracked across scattered spreadsheets with no single source of truth.
2. **Manual allocation tracking** — No system to record who has which device, leading to lost or unaccounted assets.
3. **No warranty monitoring** — Warranty expirations go unnoticed, resulting in unnecessary repair costs.
4. **Lack of maintenance records** — No structured system to log, assign, and resolve hardware/software issues.
5. **No audit trail** — Changes to asset data are untraceable, creating compliance risks.
6. **Inefficient reporting** — Generating asset reports requires manual data compilation.

**ITAMS addresses all these challenges** by providing a unified, role-based web platform for complete IT asset lifecycle management.

---

## 4. Objectives

1. Develop a centralized web-based system to manage IT assets across their entire lifecycle.
2. Implement role-based access control with separate Admin and Employee interfaces.
3. Enable automated serial number generation and QR code–based asset labeling.
4. Provide real-time dashboard analytics with charts and KPI metrics.
5. Implement a maintenance ticketing system for issue reporting and resolution tracking.
6. Build an asset request and approval workflow for employees.
7. Automate notifications for warranty expirations, overdue returns, and ticket updates.
8. Maintain comprehensive audit logs for all system actions.
9. Enable data export (CSV/JSON) for reporting and compliance.

---

## 5. Scope of the Project

### 5.1 In Scope
- Asset CRUD operations with lifecycle tracking (Procurement → In Stock → Deployed → Maintenance → Retired → Disposed)
- User management with role-based access (Admin/Employee)
- Asset allocation and return workflow with expected return dates
- Maintenance ticket creation, assignment, and resolution
- Asset request submission and admin approval
- Dashboard with real-time KPIs, charts, and trend analysis
- QR code generation and printable asset labels
- Automated scheduled tasks (warranty alerts, overdue return notifications)
- Audit logging of all critical actions
- CSV/JSON report exports (assets, allocations, warranty, maintenance)
- Notification system with in-app notification dropdown

### 5.2 Out of Scope
- Mobile native applications (iOS/Android)
- Email/SMS notification delivery
- Integration with third-party ERP/ITSM tools
- Barcode (1D) scanning via camera
- Multi-tenant (multi-organization) support

---

## 6. Literature Survey

| Sr. No. | Title / System | Key Features | Limitations |
|---|---|---|---|
| 1 | Snipe-IT (Open Source) | Full asset lifecycle, check-in/check-out, reporting | Complex setup, PHP-based, heavy for small orgs |
| 2 | ManageEngine AssetExplorer | Auto-discovery, CMDB, software license tracking | Proprietary, expensive licensing |
| 3 | GLPI (Open Source) | Inventory, helpdesk, project management | Steep learning curve, PHP/MySQL stack |
| 4 | Freshservice | Cloud-based ITSM, asset management, incident mgmt | Subscription-based, limited customization |
| 5 | Spreadsheet-based tracking | Simple, no setup required | No automation, no audit trail, error-prone |

**Gap Analysis:** Existing solutions are either too complex/expensive for small-to-medium organizations or too simplistic (spreadsheets). ITAMS fills this gap by offering a modern, lightweight, open-source MERN-based solution with essential features and a clean UI.

---

## 7. System Requirements

### 7.1 Hardware Requirements

| Component | Minimum Specification |
|---|---|
| Processor | Intel Core i3 or equivalent |
| RAM | 4 GB |
| Storage | 500 MB free disk space |
| Network | Internet connection (for MongoDB Atlas) |

### 7.2 Software Requirements

| Component | Version |
|---|---|
| Node.js | v18.x or higher |
| npm | v9.x or higher |
| MongoDB Atlas | Cloud-hosted (M0 Free Tier) |
| Browser | Chrome 90+, Firefox 88+, Edge 90+ |
| OS | Windows 10+, macOS 12+, Linux |

### 7.3 Dependencies

**Backend (server/package.json):**

| Package | Purpose |
|---|---|
| express | Web server framework |
| mongoose | MongoDB ODM |
| jsonwebtoken | JWT authentication |
| bcryptjs | Password hashing (12 salt rounds) |
| helmet | HTTP security headers |
| express-rate-limit | Brute-force protection |
| express-validator | Input validation |
| qrcode | QR code generation |
| node-cron | Scheduled tasks |
| json2csv | CSV report export |
| morgan | HTTP request logging |
| nodemailer | Email support (configured) |
| pdfkit | PDF generation support |
| multer | File upload handling |

**Frontend (client/package.json):**

| Package | Purpose |
|---|---|
| react | UI library (v19) |
| react-router-dom | Client-side routing (v7) |
| axios | HTTP client |
| recharts | Chart visualizations |
| lucide-react | Icon library |
| tailwindcss | Utility-first CSS framework |
| vite | Build tool and dev server |

---

## 8. System Architecture

### 8.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────┐
│                    CLIENT (Browser)                  │
│  React 19 + Vite + TailwindCSS + Recharts           │
│  Port: 5173                                          │
└──────────────────────┬──────────────────────────────┘
                       │ HTTP/REST (Axios)
                       │ Bearer Token Auth
                       ▼
┌─────────────────────────────────────────────────────┐
│                 SERVER (Express.js)                   │
│  Port: 5000                                          │
│  ┌──────────┐ ┌──────────┐ ┌──────────────────┐     │
│  │ Security │ │   Auth   │ │  Business Logic  │     │
│  │ Helmet   │ │   JWT    │ │  12 Route Files  │     │
│  │ CORS     │ │ bcrypt   │ │  4 Middleware     │     │
│  │ Rate-Lim │ │ protect  │ │  1 Service       │     │
│  └──────────┘ └──────────┘ └──────────────────┘     │
└──────────────────────┬──────────────────────────────┘
                       │ Mongoose ODM
                       ▼
┌─────────────────────────────────────────────────────┐
│              MongoDB Atlas (Cloud)                    │
│  Collections: Users, Assets, Allocations,            │
│  MaintenanceTickets, AssetRequests, AuditLogs,       │
│  Notifications, Counters                             │
└─────────────────────────────────────────────────────┘
```

### 8.2 Project Directory Structure

```
ITAMS/
├── package.json              # Root — concurrently runs server + client
├── server/
│   ├── server.js             # Express app entry point
│   ├── .env                  # Environment variables
│   ├── seed.js               # Database seeder script
│   ├── models/               # Mongoose schemas (8 models)
│   │   ├── User.js
│   │   ├── Asset.js
│   │   ├── Allocation.js
│   │   ├── MaintenanceTicket.js
│   │   ├── AssetRequest.js
│   │   ├── AuditLog.js
│   │   ├── Notification.js
│   │   └── Counter.js
│   ├── routes/               # API route handlers (12 files)
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── assets.js
│   │   ├── allocations.js
│   │   ├── dashboard.js
│   │   ├── tickets.js
│   │   ├── assetRequests.js
│   │   ├── notifications.js
│   │   ├── auditLogs.js
│   │   ├── reports.js
│   │   ├── qrcode.js
│   │   └── assetLabel.js
│   ├── middleware/           # Custom middleware (4 files)
│   │   ├── auth.js
│   │   ├── auditLogger.js
│   │   ├── errorHandler.js
│   │   └── validate.js
│   └── services/
│       └── scheduledTasks.js # Cron jobs for automated alerts
├── client/
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── src/
│       ├── main.jsx          # React entry point
│       ├── App.jsx           # Route definitions
│       ├── api.js            # Axios instance with interceptors
│       ├── index.css         # Global styles & component classes
│       ├── context/
│       │   └── AuthContext.jsx
│       ├── components/       # Reusable UI components (6)
│       │   ├── Layout.jsx
│       │   ├── KPICard.jsx
│       │   ├── Modal.jsx
│       │   ├── StatusBadge.jsx
│       │   ├── NotificationDropdown.jsx
│       │   └── ProtectedRoute.jsx
│       └── pages/            # Page components (15)
│           ├── Login.jsx
│           ├── Register.jsx
│           ├── Dashboard.jsx
│           ├── Assets.jsx
│           ├── Users.jsx
│           ├── Allocations.jsx
│           ├── Tickets.jsx
│           ├── AssetRequests.jsx
│           ├── Reports.jsx
│           ├── AuditLogs.jsx
│           ├── MyAssets.jsx
│           ├── MyTickets.jsx
│           ├── RequestAsset.jsx
│           ├── Profile.jsx
│           └── AssetLabel.jsx
```

---

## 9. System Design

### 9.1 Data Flow Diagram (Level 0 — Context Diagram)

```
                        ┌──────────────┐
     Login/Register ──► │              │
     View Assets    ──► │              │ ──► Dashboard Data
     Raise Tickets  ──► │    ITAMS     │ ──► Asset Details
     Request Assets ──► │   System     │ ──► Notifications
                        │              │ ──► Reports (CSV)
     Manage Assets  ──► │              │ ──► QR Codes
     Allocate       ──► │              │ ──► Audit Logs
     Manage Tickets ──► │              │
                        └──────┬───────┘
                               │
                               ▼
                        ┌──────────────┐
                        │  MongoDB     │
                        │  Atlas       │
                        └──────────────┘
```

### 9.2 Database Schema Design (ER Description)

**User Collection:**
- `userId` (auto: U001, U002…), `name`, `email`, `password` (hashed), `role` (admin/user), `department`, `status` (Active/Inactive), `phone`, `timestamps`

**Asset Collection:**
- `serialNumber` (auto: LAP-0001, DSK-0002…), `device`, `deviceType` (Laptop/Desktop/Monitor/Printer/Phone/Tablet/Other), `configuration` (Mixed — CPU, RAM, Storage), `status` (Available/Assigned/Maintenance), `assignedTo` (→ User), `department`, `warrantyExpiry`, `purchaseDate`, `purchaseCost`, `vendor`, `invoiceNumber`, `lifecycleStatus` (Procurement/In Stock/Deployed/Maintenance/Retired/Disposed), `location`, `notes`, `endOfLife`, `timestamps`

**Allocation Collection:**
- `userId` (→ User), `assetId` (→ Asset), `allocationDate`, `expectedReturnDate`, `returnDate`, `returnedDate`, `status` (Assigned/Pending/Returned), `timestamps`

**MaintenanceTicket Collection:**
- `ticketId` (auto: TKT0001…), `assetId` (→ Asset), `reportedBy` (→ User), `assignedTo` (→ User), `issueType` (Hardware/Software/Network/Performance/Other), `priority` (Low/Medium/High/Critical), `subject`, `description`, `status` (Open/In Progress/Resolved/Closed), `resolution`, `cost`, `resolvedAt`, `timestamps`

**AssetRequest Collection:**
- `requestId` (auto: REQ0001…), `requestedBy` (→ User), `assetType`, `justification`, `specifications`, `priority`, `status` (Pending/Approved/Rejected/Fulfilled), `reviewedBy` (→ User), `reviewNotes`, `reviewedAt`, `timestamps`

**AuditLog Collection:**
- `action` (CREATE/UPDATE/DELETE/LOGIN/LOGOUT/ALLOCATE/RETURN/STATUS_CHANGE), `entityType`, `entityId`, `performedBy` (→ User), `description`, `changes` (Mixed — old/new values), `ipAddress`, `userAgent`, `timestamps`

**Notification Collection:**
- `userId` (→ User), `type` (14 types), `title`, `message`, `read`, `link`, `timestamps`

**Counter Collection:**
- `deviceType`, `seq` — Used for atomic serial number generation (LAP-0001, DSK-0001, etc.)

### 9.3 API Design

The system exposes **12 RESTful API route groups** under the `/api` prefix:

| Route Group | Endpoint Prefix | Key Operations |
|---|---|---|
| Authentication | `/api/auth` | Register, Login, Profile update, Password change |
| Users | `/api/users` | CRUD, status toggle, bulk import/export |
| Assets | `/api/assets` | CRUD, bulk import/delete/update, metrics |
| Allocations | `/api/allocations` | Create, initiate return, complete return, metrics |
| Dashboard | `/api/dashboard` | Aggregated stats, charts, trends |
| Tickets | `/api/tickets` | Create, update status, assign, metrics |
| Asset Requests | `/api/asset-requests` | Submit, approve/reject, list |
| Notifications | `/api/notifications` | List, mark read, mark all read |
| Audit Logs | `/api/audit-logs` | List with filters and pagination |
| Reports | `/api/reports` | Export assets/allocations/warranty/maintenance as CSV/JSON |
| QR Code | `/api/qr` | Generate QR code (data URL and PNG) |
| Asset Label | `/api/asset-label` | Public label page data (no auth) |

### 9.4 Authentication & Authorization Flow

```
Client                          Server
  │                                │
  │── POST /api/auth/login ──────►│
  │   { email, password }         │── Validate with express-validator
  │                               │── Find user, compare bcrypt hash
  │                               │── Generate JWT (7-day expiry)
  │◄── { user, token } ──────────│── Log to AuditLog
  │                                │
  │── GET /api/assets ───────────►│
  │   Authorization: Bearer <jwt> │── protect middleware: verify JWT
  │                               │── isAdmin middleware: check role
  │◄── { assets[] } ─────────────│
```

- **protect middleware:** Extracts Bearer token, verifies with `jwt.verify()`, attaches `req.user`
- **isAdmin middleware:** Checks `req.user.role === 'admin'`
- **Rate limiting:** Auth routes limited to 20 requests/15 min; general routes: 300/15 min

---

## 10. Implementation Details

### 10.1 Key Feature: Auto-Generated Serial Numbers

The `Counter` model uses MongoDB's `findOneAndUpdate` with `$inc` and `upsert` for atomic, concurrency-safe serial number generation:

```javascript
// Prefix map: Laptop → LAP, Desktop → DSK, Monitor → MON, etc.
const counter = await this.findOneAndUpdate(
  { deviceType },
  { $inc: { seq: 1 } },
  { new: true, upsert: true }
);
return `${prefix}-${String(counter.seq).padStart(4, '0')}`;
// Output: LAP-0001, DSK-0002, MON-0003
```

### 10.2 Key Feature: Scheduled Automated Tasks

Three `node-cron` jobs run daily:

| Schedule | Task | Description |
|---|---|---|
| 9:00 AM | Warranty check | Alerts admins about assets with warranty expiring within 30 days |
| 8:00 AM | Return due today | Notifies users whose expected asset return date is today |
| 9:30 AM | Overdue returns | Alerts both admins and users about past-due asset returns |

Each job checks for duplicate notifications to avoid spamming.

### 10.3 Key Feature: Audit Logging

Every significant action (CREATE, UPDATE, DELETE, LOGIN, ALLOCATE, RETURN) is logged with:
- **Who** performed it (`performedBy`)
- **What** changed (computed diff of old vs. new values)
- **When** (timestamp)
- **Where** (IP address, user agent)

### 10.4 Key Feature: QR Code Asset Labels

- QR codes encode a public URL: `http://localhost:5173/asset-label/<assetId>`
- Scanning the QR opens a printable label page showing asset details
- The label route is **public** (no authentication required) for easy scanning

### 10.5 Key Feature: Dashboard Analytics

The admin dashboard provides:
- **8 KPI cards:** Total Assets, Available, Under Maintenance, Assigned, Total Asset Value, Warranty Expiring, Open Tickets, Pending Requests
- **Bar Chart:** Assets by Department
- **Pie Chart:** Asset Status Distribution (Assigned/Available/Maintenance)
- **Area Chart:** Allocation Trend (last 6 months)
- **Progress Bars:** Lifecycle Status Distribution
- **Table:** Recent Asset Assignments with search

### 10.6 Key Feature: Report Generation

Four report types exportable as CSV or JSON:
1. **Asset Inventory Report** — All assets with configuration, vendor, cost, warranty
2. **Allocation History Report** — All allocation records with date range filtering
3. **Warranty Status Report** — Assets sorted by warranty expiry with status (Active/Expiring Soon/Expired)
4. **Maintenance Report** — All tickets with cost, resolution, and timeline

### 10.7 Security Implementation

| Security Measure | Implementation |
|---|---|
| Password Hashing | bcrypt with 12 salt rounds |
| Authentication | JWT with 7-day expiry |
| HTTP Headers | Helmet.js (X-Frame-Options, CSP, etc.) |
| Rate Limiting | 20 req/15min (auth), 300 req/15min (general) |
| Input Validation | express-validator on all form inputs |
| CORS | Restricted to client origin |
| Error Handling | Centralized handler — no stack traces in production |
| Token Management | Auto-logout on 401 via Axios interceptor |

---

## 11. Screenshots

### 11.1 Admin Dashboard
The dashboard provides a comprehensive overview with KPI cards, charts, and a recent assignments table.

*(See Design/Dashboard.png)*

### 11.2 Asset Management
The assets page allows admins to add, edit, delete, search, filter, bulk import/export, and view all IT assets.

*(See Design/Assets.png)*

### 11.3 Asset Allocation
The allocation page manages device assignments to employees with return tracking and overdue monitoring.

*(See Design/Allocation.png)*

### 11.4 User Management
The users page allows admins to manage employees, view assigned assets, and filter by department/role.

*(See Design/Users.png)*

---

## 12. Testing

### 12.1 Testing Methodology

The system was tested using **manual functional testing** across all modules.

### 12.2 Test Cases

| Sr. | Module | Test Case | Expected Result | Status |
|---|---|---|---|---|
| 1 | Auth | Login with valid credentials | Redirect to dashboard/my-assets | ✅ Pass |
| 2 | Auth | Login with invalid password | Show error message | ✅ Pass |
| 3 | Auth | Access admin page as user | Redirect to login | ✅ Pass |
| 4 | Auth | Register with duplicate email | Show "already exists" error | ✅ Pass |
| 5 | Assets | Create asset without device name | Validation error shown | ✅ Pass |
| 6 | Assets | Create asset with valid data | Asset created with auto serial number | ✅ Pass |
| 7 | Assets | Edit asset fields | Changes saved, audit log created | ✅ Pass |
| 8 | Assets | Delete asset | Asset removed from database | ✅ Pass |
| 9 | Assets | Bulk import assets | Multiple assets created | ✅ Pass |
| 10 | Allocation | Allocate available asset | Status changes to Assigned | ✅ Pass |
| 11 | Allocation | Allocate already-assigned asset | Error: "not available" | ✅ Pass |
| 12 | Allocation | Initiate return | Status changes to Pending | ✅ Pass |
| 13 | Allocation | Complete return | Asset becomes Available again | ✅ Pass |
| 14 | Tickets | Create ticket for valid asset | Ticket created, admins notified | ✅ Pass |
| 15 | Tickets | Resolve ticket | Status updated, reporter notified | ✅ Pass |
| 16 | Requests | Submit asset request | Request created as Pending | ✅ Pass |
| 17 | Requests | Admin approves request | Status changes to Approved | ✅ Pass |
| 18 | Reports | Export assets as CSV | CSV file downloaded | ✅ Pass |
| 19 | QR Code | Generate QR for asset | QR image with encoded label URL | ✅ Pass |
| 20 | Dashboard | Load dashboard stats | All KPIs and charts render | ✅ Pass |

---

## 13. Advantages & Limitations

### 13.1 Advantages

1. **Centralized Tracking** — Single source of truth for all IT assets
2. **Role-Based Access** — Separate admin and employee interfaces
3. **Automated Alerts** — Daily cron jobs for warranty and return reminders
4. **Complete Audit Trail** — Every action logged with user, timestamp, and IP
5. **Modern Tech Stack** — MERN stack ensures scalability and maintainability
6. **QR Code Labels** — Easy physical asset identification via scanning
7. **Export Capabilities** — CSV/JSON reports for compliance and analysis
8. **Responsive UI** — Dark-themed, modern interface with charts and animations
9. **Auto Serial Numbers** — Atomic, collision-free serial number generation
10. **Self-Service** — Employees can raise tickets and request assets independently

### 13.2 Limitations

1. No mobile native application — web-only access
2. Email/SMS notifications not yet integrated (infrastructure ready via nodemailer)
3. No hardware auto-discovery (assets must be manually entered)
4. Single-tenant architecture (one organization per deployment)
5. No offline support — requires internet connectivity for MongoDB Atlas

---

## 14. Future Enhancements

1. **Email & SMS Notifications** — Integrate nodemailer with SMTP for email delivery
2. **Mobile Application** — React Native app for on-the-go asset scanning and management
3. **Asset Auto-Discovery** — Network scanning to automatically detect connected devices
4. **Advanced Analytics** — Depreciation calculation, TCO analysis, predictive maintenance
5. **Multi-Tenant Support** — Enable multiple organizations on a single deployment
6. **Integration APIs** — Webhooks and REST APIs for third-party ERP/ITSM integration
7. **Barcode Support** — Camera-based barcode scanning for asset identification
8. **File Attachments** — Upload invoices, warranty documents, and photos per asset
9. **Approval Workflows** — Multi-level approval chains for high-value asset requests
10. **Progressive Web App (PWA)** — Offline-capable web app with push notifications

---

## 15. Conclusion

The IT Asset Management System (ITAMS) successfully addresses the challenges of manual IT asset tracking by providing a comprehensive, modern, web-based solution. The system covers the complete asset lifecycle — from procurement to disposal — with features including automated serial number generation, role-based access control, real-time dashboard analytics, maintenance ticketing, asset request workflows, QR code labeling, scheduled notifications, and full audit logging.

Built on the MERN stack, ITAMS demonstrates the practical application of modern web development technologies to solve real-world organizational challenges. The system is production-ready, scalable, and can be extended with additional features such as email notifications, mobile applications, and advanced analytics.

The project has met all its stated objectives and provides a solid foundation for organizations seeking to modernize their IT asset management processes.

---

## 16. References

1. MongoDB Documentation — https://www.mongodb.com/docs/
2. Express.js Guide — https://expressjs.com/en/guide/
3. React Documentation — https://react.dev/
4. Node.js Documentation — https://nodejs.org/docs/
5. JSON Web Tokens — https://jwt.io/introduction
6. Mongoose ODM — https://mongoosejs.com/docs/
7. TailwindCSS Documentation — https://tailwindcss.com/docs
8. Recharts Library — https://recharts.org/
9. Vite Build Tool — https://vitejs.dev/guide/
10. Helmet.js Security — https://helmetjs.github.io/
11. QRCode npm Package — https://www.npmjs.com/package/qrcode
12. Node-Cron Scheduler — https://www.npmjs.com/package/node-cron

---

*Report prepared for academic submission — IT Asset Management System (ITAMS)*
