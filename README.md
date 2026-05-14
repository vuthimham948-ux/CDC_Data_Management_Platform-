# CDC Data Management Platform

**Council for the Development of Cambodia - National Investment and ODA Management System**

A centralized, production-ready government platform for managing foreign direct investment (FDI), local investment projects, Official Development Assistance (ODA), inter-ministerial workflow approvals, document management, and national analytics.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (Next.js)                       │
│         Dashboard · Investments · ODA · Workflow            │
│         Documents · Analytics · Users · Audit               │
│                   TailwindCSS · Recharts                    │
└────────────────────────────────┬────────────────────────────┘
                                 │ HTTP/REST
┌────────────────────────────────┴────────────────────────────┐
│               Backend API (NestJS)                          │
│    Auth · RBAC · Investment · ODA · Workflow                │
│    Documents · Notifications · Audit · Analytics            │
│              Prisma ORM · Passport JWT                      │
└────────────────────────────────┬────────────────────────────┘
                                 │
              ┌──────────────────┼──────────────────┐
              ▼                  ▼                  ▼
        PostgreSQL           Redis              MinIO
     (Primary Data)      (Cache/Sessions)   (File Storage)
```

## Tech Stack

| Layer      | Technology                                     |
|------------|------------------------------------------------|
| Frontend   | Next.js 14, React 18, TailwindCSS, Recharts    |
| Backend    | NestJS 10, TypeScript                          |
| Database   | PostgreSQL 16, Prisma ORM                      |
| Cache      | Redis 7                                        |
| Auth       | JWT (Passport) + RBAC                          |
| API        | RESTful, Swagger Documentation                 |
| DevOps     | Docker, Docker Compose                         |

## Quick Start

### Prerequisites
- Node.js 20+
- Docker & Docker Compose
- PostgreSQL 16 (if running locally)

### 1. Environment Setup
```bash
cp .env.example .env
# Edit .env with your configuration
```

### 2. Start with Docker (Recommended)
```bash
docker compose up -d
```

The platform will be available at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:4000/api/v1
- **API Docs**: http://localhost:4000/api/docs

### 3. Local Development

#### Backend
```bash
cd backend
npm install
cp ../.env .env
npx prisma migrate dev
npx prisma db seed
npm run start:dev
```

#### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Seed Data

The seed script creates demo accounts for all roles:

| Role              | Email                  | Password    |
|-------------------|------------------------|-------------|
| Super Admin       | admin@cdc.gov.kh       | Admin@123   |
| Ministry Officer  | minister@mih.gov.kh    | Admin@123   |
| Investor          | investor@acme.com      | Admin@123   |
| Analyst           | analyst@cdc.gov.kh     | Admin@123   |
| Donor             | donor@worldbank.org    | Admin@123   |

## Core Modules

### 1. Investment Management
- Investor registration and project submission
- Project categorization by sector, type, and province
- Multi-stage approval workflow (4 stages)
- Investment incentive tracking (FDI, Local, PPP, Joint Venture)

### 2. ODA / Aid Management
- Donor registration and project tracking
- Funding and disbursement records
- Geographic tracking by province
- Status lifecycle (Proposed → Active → Completed)

### 3. Workflow & Approval Engine
- 4-stage pipeline: Validation → Ministry Review → CDC Review → Council Approval
- Ministry-to-ministry routing with full audit trail
- Actions: Submit, Validate, Review, Approve, Reject, Return for Revision

### 4. Document Management
- Secure file upload with SHA-256 checksum
- Version control and metadata tagging
- Access levels (Public, Internal, Confidential, Secret)
- Category-based organization

### 5. Analytics & Dashboard
- National investment dashboard with KPIs
- Monthly/quarterly investment trends
- Province-level and sector-level analysis
- Workflow efficiency metrics

## API Endpoints

### Authentication
```
POST   /api/v1/auth/login          # User login
POST   /api/v1/auth/register       # Register investor
POST   /api/v1/auth/refresh        # Refresh token
GET    /api/v1/auth/profile        # Get profile
```

### Investment Projects
```
GET    /api/v1/investments         # List projects
POST   /api/v1/investments         # Create project
GET    /api/v1/investments/:id     # Get project details
PATCH  /api/v1/investments/:id     # Update project
POST   /api/v1/investments/:id/submit  # Submit for approval
```

### ODA Projects
```
GET    /api/v1/oda                 # List ODA projects
POST   /api/v1/oda                 # Create ODA project
GET    /api/v1/oda/:id             # Get ODA project
PATCH  /api/v1/oda/:id             # Update ODA project
```

### Workflow
```
GET    /api/v1/workflow/pending    # Pending approvals
POST   /api/v1/workflow/approve    # Process approval
GET    /api/v1/workflow/history/:type/:id  # Workflow history
```

### Documents
```
POST   /api/v1/documents/upload    # Upload document
GET    /api/v1/documents           # List documents
GET    /api/v1/documents/:id       # Get document info
GET    /api/v1/documents/:id/download  # Download
DELETE /api/v1/documents/:id       # Delete document
```

### Analytics
```
GET    /api/v1/analytics/dashboard       # Dashboard summary
GET    /api/v1/analytics/investment-trends  # Monthly trends
GET    /api/v1/analytics/by-province     # Province analytics
GET    /api/v1/analytics/by-sector       # Sector analytics
GET    /api/v1/analytics/workflow        # Workflow metrics
```

### Administration
```
GET    /api/v1/users               # List users (admin)
GET    /api/v1/users/:id           # Get user
PATCH  /api/v1/users/:id           # Update user (admin)
GET    /api/v1/audit               # Audit logs (admin)
```

## Security

- **JWT Authentication** with token refresh
- **Role-Based Access Control** (6 roles)
- **Password Hashing** with bcrypt (12 rounds)
- **Request Rate Limiting** via @nestjs/throttler
- **Helmet** security headers
- **Encrypted File Storage** with SHA-256 verification
- **Immutable Audit Logs** for all system actions
- **Input Validation** with class-validator
- **CORS** configuration for production

## Project Structure

```
├── backend/
│   ├── prisma/           # Database schema & seed
│   ├── src/
│   │   ├── auth/         # Authentication module
│   │   ├── users/        # User management
│   │   ├── investment/   # Investment projects
│   │   ├── oda/          # ODA/aid projects
│   │   ├── workflow/     # Approval workflow
│   │   ├── documents/    # Document management
│   │   ├── notifications/# Notifications
│   │   ├── audit/        # Audit logging
│   │   ├── analytics/    # Analytics & reports
│   │   ├── common/       # Shared utilities
│   │   └── config/       # Configuration
│   └── uploads/          # File storage
├── frontend/
│   └── src/
│       ├── app/          # Next.js pages
│       ├── components/   # Shared components
│       └── lib/          # API client & utilities
└── docker-compose.yml
```

## License

This project is developed for the Council for the Development of Cambodia (CDC).
