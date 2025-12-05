# Deployment Guide

This guide explains how to deploy the AI Dungeon Master to production using Render (backend) and Vercel (frontend).

## Prerequisites
- GitHub repository: https://github.com/ishaanv18/AI-Dungeon-Master
- MongoDB Atlas account (for cloud database)
- Google Gemini API Key
- Render account
- Vercel account

---

## Part 1: Deploy Backend to Render

### Step 1: Set Up MongoDB Atlas
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Create a database user with password
4. Whitelist all IPs (0.0.0.0/0) for Render access
5. Get your connection string - **IMPORTANT**: Make sure it includes the database name!
   
   **Correct format:**
   ```
   mongodb+srv://username:password@cluster.mongodb.net/aidungeon?retryWrites=true&w=majority
   ```
   
   **Note the `/aidungeon` before the `?`** - this is the database name. Without it, the app will crash!

### Step 2: Deploy to Render
1. Go to [Render Dashboard](https://dashboard.render.com/)
2. Click **New +** → **Web Service**
3. Connect your GitHub repository: `ishaanv18/AI-Dungeon-Master`
4. Configure the service:
   - **Name**: `ai-dungeon-backend`
   - **Root Directory**: `backend`
   - **Environment**: **Docker** (important!)
   - **Dockerfile Path**: `./Dockerfile`
5. Add Environment Variables:
   - `SPRING_DATA_MONGODB_URI` = Your MongoDB Atlas connection string
   - `GEMINI_API_KEY` = Your Gemini API key
6. Click **Create Web Service**
7. Wait for deployment (5-10 minutes)
8. Copy your backend URL (e.g., `https://ai-dungeon-backend.onrender.com`)

---

## Part 2: Deploy Frontend to Vercel

### Step 1: Update API URL
1. Open `frontend/src/pages/CharacterCreation.jsx`
2. Find all instances of `http://localhost:8080` and replace with your Render backend URL
3. Do the same in `frontend/src/pages/GameInterface.jsx`
4. Commit and push changes:
   ```bash
   git add .
   git commit -m "Update API URL for production"
   git push origin main
   ```

### Step 2: Deploy to Vercel
1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click **Add New** → **Project**
3. Import your GitHub repository: `ishaanv18/AI-Dungeon-Master`
4. Configure the project:
   - **Framework Preset**: Vite
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. Click **Deploy**
6. Wait for deployment (2-3 minutes)
7. Your app will be live at `https://your-project.vercel.app`

---

## Part 3: Testing

1. Visit your Vercel URL
2. Click "Start New Adventure"
3. Create a character
4. Verify the AI responds (this confirms backend connectivity)
5. Test voice features (microphone/speaker icons)

---

## Troubleshooting

### Backend Issues
- **"Database name must not be empty"**: Your MongoDB URI is missing the database name. It should look like:
  ```
  mongodb+srv://user:pass@cluster.mongodb.net/aidungeon?retryWrites=true&w=majority
  ```
  The `/aidungeon` part is crucial!
- **Build fails**: Check Maven logs in Render dashboard
- **App crashes on startup**: Verify MongoDB connection string is correct and includes database name
- **API errors**: Check Gemini API key is valid

### Frontend Issues
- **Blank page**: Check browser console for CORS errors
- **API not connecting**: Verify backend URL is correct in code
- **Voice not working**: HTTPS is required for Web Speech API (Vercel provides this automatically)

### CORS Configuration
If you get CORS errors, add this to `backend/src/main/java/com/aidungeon/config/WebConfig.java`:

```java
@Configuration
public class WebConfig implements WebMvcConfigurer {
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**")
                .allowedOrigins("https://your-vercel-app.vercel.app")
                .allowedMethods("GET", "POST", "PUT", "DELETE");
    }
}
```

---

## Environment Variables Summary

### Render (Backend)
- `SPRING_DATA_MONGODB_URI`: MongoDB Atlas connection string
- `GEMINI_API_KEY`: Your Gemini API key
- `SERVER_PORT`: 8080

### Vercel (Frontend)
No environment variables needed - API URL is hardcoded in the source.

---

## Cost Estimate
- **MongoDB Atlas**: Free tier (512MB)
- **Render**: Free tier (spins down after 15min inactivity)
- **Vercel**: Free tier (unlimited deployments)
- **Total**: $0/month for hobby projects
