# 🚀 Hindsight AI Project Manager

An advanced, AI-driven project management loop designed for students and small teams. Powered by **Gemini Pro** for natural intelligence and **Hindsight Engine** for adaptive semantic memory.

![AI Insights Preview](https://img.shields.io/badge/AI-Gemini_Pro-blue?style=for-the-badge&logo=google-gemini)
![Memory Preview](https://img.shields.io/badge/Memory-Hindsight_Engine-orange?style=for-the-badge)
![Status](https://img.shields.io/badge/Project_Status-MVP_Ready-green?style=for-the-badge)

## ✨ Key Features

- **🧠 Hindsight Semantic Memory**: The AI learns from historical task outcomes. It identifies who is best at specific categories (e.g., Backend vs Frontend) and predicts risks based on past reliability.
- **💬 Intelligent PM Chatbot**: Interact with a Gemini-powered project advisor that understands your current project context, technical delays, and team burnout risk.
- **📋 Meeting Auto-Tasking**: Automatically summarizes meeting transcripts and extracts actionable tasks, intelligently assigning them to the most qualified team member using Hindsight's recommendations.
- **📊 Adaptive Insights**: "Before vs After" analytics show exactly how much the project health has improved since enabling the AI Project Manager.
- **🏆 Gamified Collaboration**: Earn points and "Reliability Badges" based on AI-verified project contributions.

## 🛠️ Technology Stack

- **Frontend**: React 19, Vite, Framer Motion (Animations), Lucide React (Icons), Recharts (Analytics).
- **Backend**: Node.js, Express, MongoDB (Mongoose).
- **AI Engine**: 
  - **Gemini Pro**: Summarization, Narrative Insights, and Chatbot.
  - **Vectorize Hindsight**: Predictive risk modeling and member metrics.

## 🏁 Getting Started

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v18+)
- [MongoDB](https://www.mongodb.com/) (Running locally or on Atlas)

### 2. Installation
From the root directory:
```bash
npm install
npm run install-all
```

### 3. Environment Setup
Copy the example environment file and add your API keys:
```bash
cp backend/.env.example backend/.env
```
Add your `GEMINI_API_KEY` and `HINDSIGHT_API_KEY` to `backend/.env`.

### 4. Seed Experimental Data
Populate the database with a high-fidelity project simulation:
```bash
cd backend
npm run seed
```

### 5. Launch the Application
Start both the Frontend and Backend together:
```bash
npm run dev
```

Visit: **[http://localhost:5173](http://localhost:5173)**

## 🛡️ License
Distributed under the MIT License. See `LICENSE` (if applicable) for more information.

---
Built with ❤️ for the future of AI-assisted Project Management.
