# Quick Start Guide

Get the Biology in Data platform running in 5 minutes.

## Prerequisites

- Node.js v14+ and npm
- MongoDB Atlas account (or local MongoDB)
- Git

## Step 1: Clone and Install

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies  
cd ../frontend
npm install
```

## Step 2: Configure Environment

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:
```
MONGO_URI=mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@YOUR_CLUSTER.mongodb.net/bid
ADMIN_EMAIL=admin@biodata.com
ADMIN_PASSWORD=your_secure_admin_password
PORT=5000
```

## Step 3: Start the Application

Terminal 1 - Backend:
```bash
cd backend
npm run dev
# Backend running at http://localhost:5000
```

Terminal 2 - Frontend:
```bash
cd frontend
npm run dev
# Frontend running at http://localhost:3000
```

## Step 4: Access the Platform

### As Admin
1. Visit http://localhost:3000
2. Click "Admin" button in navbar
3. Login with:
   - Email: `admin@biodata.com`
   - Password: (value from `ADMIN_PASSWORD`)

### Create an Author Account
1. In Admin Dashboard, go to "Manage Authors"
2. Enter name, email, password
3. Click "Create"

### As Author
1. Click "Author" button in navbar
2. Login with the created account
3. Go to Author Dashboard
4. Upload datasets, create content, manage graphs

## Test the Full Workflow

Run the automated test script:

```bash
cd backend
npm install axios  # if not already installed
node seed-test-data.js
```

This will:
- Create a test author account
- Upload a sample dataset
- Auto-generate graphs
- Create research content with auto-categorization
- Demonstrate the full workflow

## Common Tasks

### Upload a Dataset

1. Login as Author
2. Go to Author Dashboard > Datasets
3. Click "+ Upload Dataset"
4. Paste CSV data (or upload):
   ```
   name,age,value
   John,25,100
   Jane,30,200
   ```
5. Submit - graphs auto-generate!

### Create Research Content

1. Author Dashboard > Research Content
2. Click "+ Create Content"
3. Write your research article
4. The system auto-categorizes based on keywords:
   - Agriculture, GM crops, Insect pests, Climate, Economics, Other
5. Submit

### Manage Authors (Admin Only)

1. Admin Dashboard > Manage Authors
2. Create new author
3. Deactivate/Activate author
4. Reset password

### View Activity Log

**As Author**: Author Dashboard > Activity Log (only your activities)
**As Admin**: Admin Dashboard > Activity Log (all activities with filters)

## Architecture

```
Frontend (React/Vite)
    ↓
API Routes (Express)
    ↓
Controllers (Business Logic)
    ↓
Models (MongoDB)
```

## Key Endpoints

### Auth
- `POST /api/auth/login` - Login
- `POST /api/auth/create-author` - Create author (admin)

### Author Features
- `POST /api/datasets` - Upload dataset
- `POST /api/research-content` - Create content
- `GET /api/graphs` - List graphs
- `GET /api/changelogs/author/:id` - Your activity

### Admin Features  
- `GET /api/auth/authors` - List authors
- `GET /api/changelogs` - All activities (with filters)
- `PUT /api/auth/authors/:id/status` - Activate/deactivate

## Troubleshooting

### "Cannot GET /api/datasets"
- Backend not running? Check Terminal 1
- Route not registered? Check `backend/server.js`

### "MongoDB connection failed"
- Check MONGO_URI in .env
- Verify IP whitelist in MongoDB Atlas

### CORS errors
- Backend CORS is enabled in `server.js`
- Frontend proxy is configured in `vite.config.ts`

### Admin can't login
- Check ADMIN_PASSWORD is set in .env
- Seed script should create admin on startup
- If not, manually create with MongoDB

## Development Tips

### Enable Hot Reload
Both frontend and backend support hot reload:
- Frontend: Changes auto-refresh in browser
- Backend: Nodemon restarts on file changes

### Debug Mode
Add console logs in controllers/middleware:
```javascript
console.log('DEBUG:', req.user, req.body);
```

### Test Without UI
Use curl or Postman:
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@biodata.com","password":"yourpassword","role":"admin"}'
```

## Next Steps

1. **Customize Categories**: Edit `backend/utils/categoryClassifier.js`
2. **Add Graph Types**: Edit `backend/utils/graphSuggestions.js`
3. **Style Dashboard**: Modify `frontend/src/styles/pages.module.css`
4. **Integrate Charts**: Update `ChartFrame` component to use Recharts/D3
5. **File Storage**: Replace in-memory CSV with cloud storage

## Support

See `IMPLEMENTATION_GUIDE.md` for detailed documentation.

Happy researching! 🔬📊
