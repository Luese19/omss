# Start both frontend and backend servers

Write-Host "=== Starting OMS Application ===" -ForegroundColor Cyan
Write-Host ""

# Start backend server
Write-Host "Starting backend server..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd D:\OMS\backend; Write-Host 'Backend Server' -ForegroundColor Green; npm start"

# Wait a moment for backend to initialize
Start-Sleep -Seconds 2

# Start frontend server
Write-Host "Starting frontend server..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd D:\OMS\dilg-san-juan-oms; Write-Host 'Frontend Server' -ForegroundColor Green; npm run dev"

Write-Host ""
Write-Host "=== Servers Starting ===" -ForegroundColor Green
Write-Host "Backend:  http://localhost:3005" -ForegroundColor Cyan
Write-Host "Frontend: http://localhost:3002" -ForegroundColor Cyan
Write-Host ""
Write-Host "Files stored in: backend\uploads\documents\" -ForegroundColor Yellow
Write-Host ""
Write-Host "Press any key to stop all servers..." -ForegroundColor Yellow
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

# Cleanup: Kill processes
Stop-Process -Name "node" -Force -ErrorAction SilentlyContinue
Write-Host "Servers stopped." -ForegroundColor Red
