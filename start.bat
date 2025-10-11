@echo off

cd client
start cmd /k "npm run dev"
cd ..

cd server
start cmd /k "npx nodemon server.js"
cd ..

start http://localhost:5173