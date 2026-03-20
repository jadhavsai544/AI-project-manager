# 🚀 Deployment Guide: Hindsight AI Project Manager

This guide explains how to deploy the Hindsight AI Project Manager to the web using **Render** (for the app) and **MongoDB Atlas** (for the database).

## 1. Database Setup (MongoDB Atlas)

1.  Create a free account on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2.  Create a new Cluster (Shared/Free tier is fine).
3.  In **Network Access**, allow access from anywhere (`0.0.0.0/0`) for now.
4.  In **Database Access**, create a user with a password.
5.  Click **Connect** -> **Connect your application** and copy the **Connection String**.
    - It should look like: `mongodb+srv://<user>:<password>@cluster.mongodb.net/hindsight-ai?retryWrites=true&w=majority`

## 2. Platform Setup (Render)

1.  Create an account on [Render](https://render.com/).
2.  Click **New +** -> **Web Service**.
3.  Connect your GitHub repository: `jadhavsai544/AI-project-manager`.
4.  Configure the service:
    - **Name**: `hindsight-ai-manager`
    - **Environment**: `Node`
    - **Build Command**: `npm run build` (This builds the frontend and installs backend deps)
    - **Start Command**: `npm start` (This starts the backend, which serves the frontend dist)

## 3. Environment Variables (Secret!)

In the Render dashboard, go to the **Environment** tab and add:

| Key | Value |
| :--- | :--- |
| `NODE_ENV` | `production` |
| `MONGO_URI` | *Your MongoDB Atlas Connection String* |
| `GEMINI_API_KEY` | *Your Google Gemini API Key* |
| `HINDSIGHT_API_KEY` | *Your Hindsight API Key* |

## 4. Verification

Once Render finishes the build and deploy:
1.  Open the "Public URL" provided by Render.
2.  Check [your-url.onrender.com/api/health](https://render.com/) to confirm the backend is live.

---
**Note**: Since the backend serves the frontend from the `dist` folder in production, you only need this one Web Service to host the entire application!
