# DAVEX iCUSTOMER

**IT Services Simplified**

Enterprise-grade real-time customer support and queue management system.

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB Atlas account

### 1. Backend Setup
```bash
cd BACKEND
cp .env.example .env
# Edit .env with your MongoDB Atlas URI and secrets
npm install
npm run seed    # Seeds demo users + departments
npm run dev     # Start development server
```

### 2. Frontend Setup
```bash
cd FRONTEND
npm install
npm run dev
```

- **Frontend:** `http://localhost:5173`
- **Backend:** `http://localhost:5000`

### 3. Seed Script
Run `npm run seed` in the BACKEND folder to create demo users and departments.
The console prints all login credentials:

| Role | System ID | Password |
|------|-----------|----------|
| Admin | AD-XXXXXX | Admin@2024 |
| Receptionist | RC-XXXXXX | Recept@2024 |
| Support Agent (x3) | SA-XXXXXX | Agent@2024 |
| Moderator | MD-XXXXXX | Moder@2024 |
| Supervisor | SP-XXXXXX | Super@2024 |

## System Roles

| Role | Prefix | Dashboard |
|------|--------|-----------|
| Admin | AD-XXXXXX | Full system management |
| Receptionist | RC-XXXXXX | Customer registration |
| Support Agent | SA-XXXXXX | Ticket servicing |
| Moderator | MD-XXXXXX | Live queue display |
| Supervisor | SP-XXXXXX | Operational oversight |

## Customer Portal
Customers do NOT log in. They use `/track` to check ticket status with ticket number + email/PIN.

## Key Features
- Real-time queue management via Socket.IO
- Role-based access control with JWT authentication
- Admin password reset for all dashboard accounts
- Ticket lifecycle management (WAITING → CALLED → SERVING → RESOLVED)
- Moderator announcement display (full-screen, dark theme)
- Ticket locking to prevent race conditions
- Automatic midnight ticket archival
- Enterprise security (Helmet, rate limiting, XSS, NoSQL injection protection)

---

## Deployment

### Backend → Render
1. Push to GitHub
2. Go to [render.com](https://render.com) → New Web Service
3. Connect your GitHub repo, set **Root Directory** to `BACKEND`
4. **Build Command:** `npm install`
5. **Start Command:** `node src/server.js`
6. Add environment variables:
   - `NODE_ENV` = `production`
   - `MONGODB_URI` = your MongoDB Atlas connection string
   - `JWT_SECRET` = a strong random secret
   - `JWT_REFRESH_SECRET` = another strong random secret
   - `CORS_ORIGIN` = your Vercel frontend URL (e.g. `https://davex-icustomer.vercel.app`)
   - `RATE_LIMIT_MAX` = `100`
7. Deploy. Note your Render URL (e.g. `https://davex-icustomer-api.onrender.com`)

### Frontend → Vercel
1. Go to [vercel.com](https://vercel.com) → New Project
2. Connect your GitHub repo, set **Root Directory** to `FRONTEND`
3. Framework: **Vite**
4. Add environment variables:
   - `VITE_API_URL` = `https://your-backend.onrender.com/api`
   - `VITE_SOCKET_URL` = `https://your-backend.onrender.com`
5. Deploy

### After Deployment
1. Update Render's `CORS_ORIGIN` to your Vercel URL
2. Run seed: connect to Render shell or run locally with production `MONGODB_URI`

## Environment Variables

### Backend (.env)
```
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://...
JWT_SECRET=your_secret
JWT_REFRESH_SECRET=your_refresh_secret
JWT_EXPIRE=1d
JWT_REFRESH_EXPIRE=7d
CORS_ORIGIN=http://localhost:5173
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100
```

### Frontend (.env)
```
VITE_API_URL=           # empty for local dev (uses Vite proxy)
VITE_SOCKET_URL=        # empty for local dev
```
