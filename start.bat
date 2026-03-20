@echo off
echo Starting Hindsight AI Project Manager...
echo Make sure MongoDB is running!
start cmd /k "cd backend && npm run dev"
start cmd /k "cd frontend && npm run dev"
