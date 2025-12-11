# System Architecture

## High-Level Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         WEB BROWSER                             │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                    REACT FRONTEND                        │   │
│  │                  (Vite + React 18)                       │   │
│  │                                                          │   │
│  │  ┌─────────────┐  ┌──────────────┐  ┌──────────────┐   │   │
│  │  │   Pages     │  │  Components  │  │   Contexts   │   │   │
│  │  │             │  │              │  │              │   │   │
│  │  │ - Home      │  │ - Navbar     │  │ - AuthCtx    │   │   │
│  │  │ - Login     │  │ - Forms      │  │              │   │   │
│  │  │ - Dashboard │  │ - Tables     │  │              │   │   │
│  │  │ - Profile   │  │ - Charts     │  │              │   │   │
│  │  └─────────────┘  └──────────────┘  └──────────────┘   │   │
│  │                                                          │   │
│  │          ┌────────────────────────────────┐            │   │
│  │          │     API Client (axios)         │            │   │
│  │          │  Handles all HTTP requests     │            │   │
│  │          └─────────────┬──────────────────┘            │   │
│  └────────────────────────┼──────────────────────────────┘   │
│                           │                                   │
│                   HTTP/REST (JSON)                            │
│                           │                                   │
└───────────────────────────┼───────────────────────────────────┘
                            │
                ┌───────────▼───────────┐
                │   CORS Middleware     │
                │   Express.js          │
                └───────────┬───────────┘
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
   ┌────▼─────┐        ┌───▼────┐        ┌────▼──────┐
   │  Auth    │        │ Dataset│        │ Research  │
   │ Routes   │        │ Routes │        │  Routes   │
   └────┬─────┘        └───┬────┘        └────┬──────┘
        │                   │                  │
   ┌────▼───────────────────┼──────────────────▼───┐
   │                                                │
   │          CONTROLLERS (Business Logic)         │
   │                                                │
   │  ┌─────────────────────────────────────────┐ │
   │  │  authController (login, create author)  │ │
   │  ├─────────────────────────────────────────┤ │
   │  │  datasetController (upload, manage)     │ │
   │  ├─────────────────────────────────────────┤ │
   │  │  graphConfigController (charts)         │ │
   │  ├─────────────────────────────────────────┤ │
   │  │  researchContentController (content)    │ │
   │  ├─────────────────────────────────────────┤ │
   │  │  changeLogController (activity log)     │ │
   │  └─────────────────────────────────────────┘ │
   │                                                │
   └─────────────────┬──────────────────────────────┘
                     │
        ┌────────────▼────────────┐
        │  MIDDLEWARE & UTILITIES │
        │                         │
        │  ┌───────────────────┐  │
        │  │ auth.js           │  │
        │  │ - requireAdmin    │  │
        │  │ - requireAuthor   │  │
        │  │ - extractToken    │  │
        │  └───────────────────┘  │
        │                         │
        │  ┌───────────────────┐  │
        │  │ csvParser.js      │  │
        │  │ - parseCSV()      │  │
        │  │ - inferTypes()    │  │
        │  └───────────────────┘  │
        │                         │
        │  ┌───────────────────┐  │
        │  │ categoryClassif..  │  │
        │  │ - classifyContent │  │
        │  └───────────────────┘  │
        │                         │
        │  ┌───────────────────┐  │
        │  │ graphSuggestions  │  │
        │  │ - suggestGraphs   │  │
        │  └───────────────────┘  │
        │                         │
        └─────────────┬───────────┘
                      │
        ┌─────────────▼──────────────┐
        │                            │
        │      MONGOOSE MODELS       │
        │                            │
        │  ┌──────────────────────┐  │
        │  │ User                 │  │
        │  │ - email (unique)     │  │
        │  │ - role (enum)        │  │
        │  │ - status (enum)      │  │
        │  └──────────────────────┘  │
        │                            │
        │  ┌──────────────────────┐  │
        │  │ Dataset              │  │
        │  │ - csvData (array)    │  │
        │  │ - dataSchema (obj)   │  │
        │  │ - authorId (ref)     │  │
        │  └──────────────────────┘  │
        │                            │
        │  ┌──────────────────────┐  │
        │  │ GraphConfig          │  │
        │  │ - type (enum)        │  │
        │  │ - datasetId (ref)    │  │
        │  │ - authorId (ref)     │  │
        │  └──────────────────────┘  │
        │                            │
        │  ┌──────────────────────┐  │
        │  │ ResearchContent      │  │
        │  │ - body (text)        │  │
        │  │ - category (enum)    │  │
        │  │ - authorId (ref)     │  │
        │  └──────────────────────┘  │
        │                            │
        │  ┌──────────────────────┐  │
        │  │ ChangeLog            │  │
        │  │ - actionType (str)   │  │
        │  │ - targetType (enum)  │  │
        │  │ - authorId (ref)     │  │
        │  └──────────────────────┘  │
        │                            │
        └─────────────┬──────────────┘
                      │
        ┌─────────────▼──────────────┐
        │                            │
        │   MONGODB ATLAS            │
        │                            │
        │  Database: 'bid'           │
        │  Collections:              │
        │  - users                   │
        │  - datasets                │
        │  - graphconfigs            │
        │  - researchcontents        │
        │  - changelogs              │
        │  - categories              │
        │  - researches (legacy)     │
        │                            │
        └────────────────────────────┘
```

## Data Flow Diagrams

### Dataset Upload Flow
```
Author Dashboard
       │
       │ 1. Submit CSV + metadata
       ▼
POST /api/datasets
       │
       ├─ Middleware: requireAuth, requireAuthor
       │
       ├─ Controller: datasetController.createDataset
       │
       ├─ Parse CSV
       │  └─ csvParser.parseCSV()
       │     └─ Returns: { data: Array, schema: Object }
       │
       ├─ Create Dataset in DB
       │
       ├─ Auto-generate graphs
       │  └─ graphSuggestions.suggestGraphConfigs()
       │     └─ Creates 4 GraphConfig records
       │
       ├─ Log activity
       │  └─ changeLogService.logAction('CREATE_DATASET')
       │
       └─ Response with dataset + generated graphs
              │
              ▼
       Frontend shows:
       - Dataset details
       - Auto-generated graphs
       - Success message
```

### Content Creation & Auto-Categorization
```
Author Dashboard
       │
       │ 1. Submit content
       ▼
POST /api/research-content
       │
       ├─ Middleware: requireAuth, requireAuthor
       │
       ├─ Controller: researchContentController.createContent
       │
       ├─ Auto-classify content
       │  └─ categoryClassifier.classifyContent(body)
       │     └─ Keyword matching → Category
       │
       ├─ Create ResearchContent in DB
       │
       ├─ Log activity
       │  └─ changeLogService.logAction('CREATE_CONTENT')
       │
       └─ Response with content (including auto-assigned category)
              │
              ▼
       Frontend displays:
       - Content details
       - Auto-assigned category badge
       - Option to attach graphs
```

### Admin Activity Log Query
```
Admin Dashboard
       │
       │ 1. Request filtered logs
       ▼
GET /api/changelogs?authorId=X&actionType=Y&startDate=Z
       │
       ├─ Middleware: requireAuth, requireAdmin
       │
       ├─ Controller: changeLogController.listChangeLogs
       │
       ├─ Query MongoDB
       │  └─ Find ChangeLog with filters
       │     └─ Populate author info
       │
       ├─ Paginate results (page, limit)
       │
       └─ Response with entries + pagination
              │
              ▼
       Frontend displays:
       - Filtered activity log
       - Pagination controls
       - Sortable columns
```

## Authentication Flow

```
┌─────────────────────────────────┐
│  User Visits /admin-login       │
└────────────┬────────────────────┘
             │
             ▼
     ┌──────────────────┐
     │ Enter Credentials│
     │ email + password │
     └────────┬─────────┘
              │
              ▼
     POST /api/auth/login
              │
        ┌─────┴──────────────────┐
        │                        │
        ▼                        ▼
   Found in DB?           Check password
        │                        │
        └────┬────────────────────┘
             │
        ┌────▼─────────────┐
        │ Check role match │
        │ (admin/author)   │
        └────┬─────────────┘
             │
        ┌────▼──────────┐
        │ Return token  │
        │ + user info   │
        └────┬──────────┘
             │
             ▼
   localStorage.setItem('token', user_id)
             │
             ▼
   Navigate to /admin or /author-dashboard
             │
             ▼
   Subsequent requests send:
   Authorization: Bearer {token}
             │
             ▼
   Middleware extracts token
   Finds User in DB
   Sets req.user for next handler
```

## Authorization Decision Tree

```
┌─────────────────────────────────┐
│ Incoming Request                │
│ GET /api/datasets               │
└────────┬────────────────────────┘
         │
         ▼
    ┌─────────────────┐
    │ Check for token │
    │ in header       │
    └────┬──────┬─────┘
         │      │
         No     Yes
         │      │
         ▼      ▼
    401    ┌──────────────┐
    Fail   │ Find user    │
           │ in MongoDB   │
           └────┬──────┬──┘
                │      │
               No     Yes
               │      │
               ▼      ▼
            401   ┌───────────┐
            Fail  │ Check role│
                  └────┬──┬───┘
                       │  │
                ┌──────┘  └──────┐
                │                │
                ▼                ▼
            'author'         'admin'
                │                │
                ▼                ▼
        ┌────────────┐    ┌──────────┐
        │ Check      │    │ Full     │
        │ authorId   │    │ Access   │
        │ matches    │    └──────────┘
        └────┬───┬───┘
             │   │
           No    Yes
             │    │
             ▼    ▼
            403  200
            Denied  OK
```

## Environment Setup

```
┌─────────────────────────────────────────────┐
│  .env Configuration                         │
├─────────────────────────────────────────────┤
│                                             │
│  MONGO_URI (MongoDB Atlas connection)       │
│      ↓                                      │
│  Mongoose connects to MongoDB               │
│      ↓                                      │
│  Models available for queries               │
│                                             │
│  ADMIN_EMAIL + ADMIN_PASSWORD               │
│      ↓                                      │
│  ensureAdminUser() seeding script           │
│      ↓                                      │
│  Creates default admin on startup           │
│      ↓                                      │
│  Admin can login and create authors         │
│                                             │
│  PORT (default 5000)                        │
│      ↓                                      │
│  Express server listens on port             │
│      ↓                                      │
│  Frontend proxy configured in vite.config   │
│                                             │
└─────────────────────────────────────────────┘
```

## Deployment Architecture (Optional)

```
┌─────────────────────────────────────────────────────┐
│                  Internet Users                     │
└────────────────────┬────────────────────────────────┘
                     │
        ┌────────────▼────────────┐
        │  CDN / Reverse Proxy    │
        │  (nginx / CloudFlare)   │
        └────────────┬────────────┘
                     │
        ┌────────────▼─────────────────┐
        │  Frontend (React Bundle)     │
        │  Served from static CDN      │
        │  or container                │
        └────────────┬─────────────────┘
                     │
        ┌────────────▼─────────────────┐
        │  API Server (Express)        │
        │  Running in container        │
        │  Load balanced if needed     │
        └────────────┬─────────────────┘
                     │
        ┌────────────▼─────────────────┐
        │  MongoDB Atlas               │
        │  Cloud-hosted database       │
        │  Automatic backups           │
        └─────────────────────────────┘
```

This architecture supports:
- Horizontal scaling (multiple API instances)
- Automatic failover
- Global distribution
- Zero downtime deployments
