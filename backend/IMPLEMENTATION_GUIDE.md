# Biology in Data - Full Implementation Guide

This document covers the complete implementation of the admin + author role-based system with dataset, graph, and research content management.

## Architecture Overview

### Database Models
- **User**: Admin and Author accounts with role-based access
- **Dataset**: CSV datasets uploaded by authors
- **GraphConfig**: Chart configurations auto-generated or created from datasets
- **ResearchContent**: Research articles with auto-categorization
- **ChangeLog**: Audit trail of all author activities

### Authentication & Authorization
- **Admin**: Full platform access, can manage authors, view all changelogs
- **Author**: Can upload datasets, create content, manage their own resources
- **Role-based middleware**: Protects all endpoints with `requireAdmin` and `requireAuthor` helpers

## Setup Instructions

### 1. Environment Variables

Copy `.env.example` to `.env` and configure:

```bash
cd backend
cp .env.example .env
```

Edit `.env`:
```
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/bid
ADMIN_EMAIL=admin@biodata.com
ADMIN_PASSWORD=your_secure_password
PORT=5000
```

### 2. Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 3. Start the Application

```bash
# Backend (from backend directory)
npm run dev

# Frontend (from frontend directory, in another terminal)
npm run dev
```

The frontend will open at `http://localhost:3000` and proxy API calls to `http://localhost:5000`.

### 4. Create Default Admin User

On first startup with `ADMIN_PASSWORD` set in `.env`, a default admin user is automatically created.

**Login credentials:**
- Email: `admin@biodata.com`
- Password: (value from `ADMIN_PASSWORD` env var)

### 5. Create Author Accounts

1. Login to Admin Dashboard (`/admin-login`)
2. Go to "Manage Authors" section
3. Create new author accounts with email and password
4. Authors can now login at `/author-login`

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login (admin or author)
- `GET /api/auth/me` - Get current user info
- `POST /api/auth/create-author` (Admin) - Create author account
- `GET /api/auth/authors` (Admin) - List all authors
- `PUT /api/auth/authors/:id/status` (Admin) - Activate/deactivate author
- `PUT /api/auth/authors/:id/password` (Admin) - Reset author password

### Datasets
- `POST /api/datasets` (Author) - Upload CSV dataset
- `GET /api/datasets` (Author) - List author's datasets
- `GET /api/datasets/:id` (Author/Admin) - Get dataset details
- `PUT /api/datasets/:id` (Author/Admin) - Update dataset metadata
- `DELETE /api/datasets/:id` (Author/Admin) - Delete dataset and related graphs

### Graph Configurations
- `POST /api/graphs` (Author) - Create graph configuration
- `GET /api/graphs` (Author) - List author's graphs
- `GET /api/graphs/:id` (Author/Admin) - Get graph details
- `PUT /api/graphs/:id` (Author/Admin) - Update graph config
- `DELETE /api/graphs/:id` (Author/Admin) - Delete graph
- `POST /api/graphs/:id/attach/:contentId` (Author/Admin) - Attach graph to content
- `DELETE /api/graphs/:id/detach/:contentId` (Author/Admin) - Detach graph from content

### Research Content
- `POST /api/research-content` (Author) - Create research content
- `GET /api/research-content` (Author) - List author's content
- `GET /api/research-content/:id` (Author/Admin) - Get content details
- `PUT /api/research-content/:id` (Author/Admin) - Update content
- `DELETE /api/research-content/:id` (Author/Admin) - Delete content

**Note**: Content is automatically categorized using keyword matching:
- Agriculture
- GM crops
- Insect pests
- Climate
- Economics
- Other

### ChangeLog (Audit Trail)
- `GET /api/changelogs` (Admin) - List all changes with filters
  - Query params: `authorId`, `startDate`, `endDate`, `actionType`, `targetType`, `page`, `limit`
- `GET /api/changelogs/author/:authorId` (Author/Admin) - Get author's changelog

## Features

### 1. Dataset Upload Workflow
Authors can:
1. Upload CSV file with title, description, tags
2. System automatically parses CSV and infers column types
3. Auto-generates suggested graph configurations based on data schema

**Supported data types**: number, string, date

### 2. Auto-Generated Graph Suggestions
Based on dataset columns, the system suggests:
- **Line chart**: For time series (date + numeric)
- **Bar chart**: For categorical vs numeric
- **Scatter plot**: For multi-dimensional numeric data
- **Area chart**: For stacked time series

### 3. Research Content Management
Authors can:
1. Create rich research articles/content
2. Reference datasets and graphs
3. Auto-categorize based on content keywords
4. Reuse graphs across multiple content pieces

### 4. Graph Reusability
- Authors can attach the same graph to multiple content pieces
- Graphs remain linked to their source dataset
- Detaching removes the reference without deleting the graph

### 5. Admin Dashboard
Admins can:
- Create/manage author accounts
- Deactivate/reactivate authors
- Reset author passwords
- View activity log with filters:
  - By author
  - By date range
  - By action type (CREATE, UPDATE, DELETE)
  - By target type (dataset, content, graphConfig)

### 6. Activity Logging
Every action is logged:
- Who performed it (author)
- What action (CREATE_DATASET, UPDATE_CONTENT, etc.)
- What was affected (target resource ID)
- When it happened (timestamp)
- Additional metadata (previous/new values)

## Frontend Pages

### Public Pages
- `/` - Home page
- `/research` - Research list (public explore view)
- `/research/:id` - Research detail

### Auth Pages
- `/author-login` - Author login page
- `/admin-login` - Admin login page

### Protected Pages (requires login)
- `/author-dashboard` - Author's workspace
- `/admin` - Admin management dashboard
- `/profile` - User profile (legacy)

## Frontend Components

### Author Dashboard (`/author-dashboard`)
Tabs:
1. **Datasets** - Upload CSV, manage datasets
2. **Research Content** - Create/manage research articles
3. **Graphs** - View and manage graph configurations
4. **Activity Log** - View personal changelog

### Admin Dashboard (`/admin`)
Sections:
1. **Author Management** - Create, deactivate, reset passwords
2. **Activity Log** - View all changes with filters

## CSV Upload Format

Example CSV:
```csv
name,age,value,date
John,25,100,2024-01-01
Jane,30,200,2024-01-02
Bob,35,150,2024-01-03
```

The system will:
1. Parse the CSV
2. Infer column types (string, number, date)
3. Create 4 suggested graphs:
   - Time series line chart
   - Categorical bar chart
   - Scatter plot for age vs value
   - Area chart with stacking

## Content Categorization

The system uses keyword matching to auto-categorize research content:

```javascript
const CATEGORY_KEYWORDS = {
    'Agriculture': ['cotton', 'crop', 'farm', 'farming', 'agricultural', ...],
    'GM crops': ['bt', 'gm', 'genetically modified', 'transgenic', ...],
    'Insect pests': ['bollworm', 'pest', 'insect', 'moth', ...],
    'Climate': ['climate', 'temperature', 'rainfall', 'weather', ...],
    'Economics': ['economic', 'cost', 'profit', 'income', 'market', ...],
};
```

Categories are assigned based on keyword density. If no matches, defaults to "Other".

## Authorization Rules

| Endpoint | Admin | Author | Public |
|----------|-------|--------|--------|
| Create Dataset | No | Yes (own) | No |
| View Dataset | Yes (all) | Yes (own) | No |
| Update Dataset | Yes (all) | Yes (own) | No |
| Delete Dataset | Yes (all) | Yes (own) | No |
| Create Content | No | Yes (own) | No |
| View Content | Yes (all) | Yes (own) | No |
| Update Content | Yes (all) | Yes (own) | No |
| Delete Content | Yes (all) | Yes (own) | No |
| List Changelogs | Yes (all) | Yes (own) | No |
| Manage Authors | Yes | No | No |

## Testing the Workflow

### 1. As Admin
1. Login at `/admin-login` with default admin credentials
2. Create an author account
3. View the activity log

### 2. As Author
1. Login at `/author-login` with created account
2. Go to Author Dashboard
3. Upload a CSV dataset
4. Create research content
5. Attach graphs to content
6. View your activity log

### 3. Public User
1. Visit home page
2. Browse research
3. View research detail (no auth needed)

## Key Files Changed

### Backend
- `models/User.js` - Added `role` and `status` fields
- `models/Dataset.js` - NEW
- `models/GraphConfig.js` - NEW
- `models/ResearchContent.js` - NEW
- `models/ChangeLog.js` - NEW
- `middleware/auth.js` - NEW
- `utils/categoryClassifier.js` - NEW
- `utils/csvParser.js` - NEW
- `utils/graphSuggestions.js` - NEW
- `services/changeLogService.js` - NEW
- `controllers/authController.js` - Updated with new admin functions
- `controllers/datasetController.js` - NEW
- `controllers/graphConfigController.js` - NEW
- `controllers/researchContentController.js` - NEW
- `controllers/changeLogController.js` - NEW
- `routes/authRoutes.js` - Added admin routes with middleware
- `routes/datasetRoutes.js` - NEW
- `routes/graphConfigRoutes.js` - NEW
- `routes/researchContentRoutes.js` - NEW
- `routes/changeLogRoutes.js` - NEW
- `server.js` - Updated to mount all new routes

### Frontend
- `contexts/AuthContext.jsx` - Updated for role-based auth
- `lib/api.js` - Added all new API endpoints
- `pages/AuthorLoginPage.jsx` - NEW
- `pages/AdminLoginPageNew.jsx` - Updated
- `pages/AuthorDashboardNew.jsx` - NEW
- `components/NavbarNew.jsx` - Updated for role-based navigation
- `App.jsx` - Added new routes

## Troubleshooting

### Admin user not created
- Check `ADMIN_PASSWORD` env var is set
- Check MongoDB connection
- Restart backend

### 404 on API endpoints
- Ensure backend is running on port 5000
- Check routes are registered in server.js
- Verify token is included in Authorization header

### "Not authorized" errors
- Check token is stored in localStorage
- Verify role is set correctly in User model
- Check middleware is applied to routes

### CSV parsing issues
- Ensure CSV has proper headers
- Check data types match schema
- Ensure no empty rows between data

## Future Enhancements

1. **File Storage**: Currently stores CSV as JSON in MongoDB. Could use GridFS or cloud storage.
2. **Advanced Graphing**: Integrate with Plotly, D3, or Apache ECharts for visualization.
3. **External AI APIs**: Call LLM APIs for intelligent categorization.
4. **Data Versioning**: Track CSV changes over time.
5. **Collaboration**: Allow authors to share datasets/content with other authors.
6. **Export/Download**: Export research content as PDF, Word, or JSON.
7. **Search & Filtering**: Full-text search for content and datasets.
8. **Permissions Model**: More granular access control (read-only, edit, admin).
