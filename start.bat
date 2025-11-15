@echo off

cd client
start cmd /k "npm run dev"
cd ..

cd server
start cmd /k "npm start"
cd ..

cd tgbot
start cmd /k "python main.py"

start http://localhost:5173