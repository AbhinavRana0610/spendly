# 🚀 Deployment Guide: Spendly

This project is prepared for deployment on **Firebase Hosting**. Follow these steps to take Spendly live.

## 🏗️ 1. Build the Project
First, generate the production-ready static files:
```bash
cd frontend
npm run build
```
This will create a `dist/` folder with optimized assets and clean code.

## 🔥 2. Firebase Hosting Setup
If you haven't installed the Firebase CLI yet:
```bash
npm install -g firebase-tools
```

### Steps to Deploy:
1. **Login**:
   ```bash
   firebase login
   ```
2. **Initialize** (Optional if already configured):
   ```bash
   firebase init hosting
   ```
   * *Select your project.*
   * *Public directory: `dist`*
   * *Configure as SPA: `Yes`*
3. **Deploy**:
   ```bash
   firebase deploy
   ```

## 🌐 3. Backend Considerations
Spendly is a full-stack app. While the frontend lives on Firebase Hosting, you must also deploy the `backend/` folder to a service that supports Node.js (e.g., **Heroku**, **DigitalOcean**, or **Firebase Functions**).

**Important**: Once the backend is deployed, update the `VITE_API_URL` in `frontend/.env.production` to point to your live API.

## ✅ Pre-deployment Checklist
- [x] `firebase.json` configured for SPA routing.
- [x] Production environment variables ready.
- [x] Minified and optimized assets.
- [x] No console logs in production.
- [x] Error boundaries for API fallbacks.
