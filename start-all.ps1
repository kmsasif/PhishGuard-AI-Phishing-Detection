# PhishGuard — Unified Windows Startup Script
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "   PHISHGUARD CYBER INTELLIGENCE PLATFORM BOOTSTRAP       " -ForegroundColor White
Write-Host "==========================================================" -ForegroundColor Cyan

$baseDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
$env:PATH = "$env:LOCALAPPDATA\Programs\node-v20.18.0-win-x64;$env:LOCALAPPDATA\Programs\Python311\tools;$env:LOCALAPPDATA\Programs\Python311\tools\Scripts;" + $env:PATH
$py = "$env:LOCALAPPDATA\Programs\Python311\tools\python.exe"

# 1. Start Python FastAPI ML Engine (:8000)
Write-Host "[1/3] Launching Python FastAPI Machine Learning Engine (:8000)..." -ForegroundColor Yellow
$mlProcess = Start-Process -FilePath $py -ArgumentList "-m uvicorn main:app --host 0.0.0.0 --port 8000" -WorkingDirectory "$baseDir\ml-service" -PassThru

Start-Sleep -Seconds 2

# 2. Start Node.js Express Gateway (:5000)
Write-Host "[2/3] Launching Node.js Express API Gateway (:5000)..." -ForegroundColor Yellow
$backendProcess = Start-Process -FilePath "node" -ArgumentList "server.js" -WorkingDirectory "$baseDir\backend" -PassThru

Start-Sleep -Seconds 2

# 3. Start React Frontend Dev Server (:5173)
Write-Host "[3/3] Launching React Cybersecurity Dashboard (:5173)..." -ForegroundColor Yellow
$frontendProcess = Start-Process -FilePath "cmd.exe" -ArgumentList "/c npm run dev" -WorkingDirectory "$baseDir\frontend" -PassThru

Write-Host "`nAll PhishGuard Services Active!" -ForegroundColor Green
Write-Host "  -> Web Dashboard : http://localhost:5173" -ForegroundColor Cyan
Write-Host "  -> Backend API   : http://localhost:5000" -ForegroundColor Cyan
Write-Host "  -> ML Engine     : http://localhost:8000/docs" -ForegroundColor Cyan
Write-Host "`nPress Ctrl+C to terminate all services."

try {
    while ($true) { Start-Sleep -Seconds 2 }
} finally {
    Write-Host "`nStopping PhishGuard services..." -ForegroundColor Red
    Stop-Process -Id $mlProcess.Id -Force -ErrorAction SilentlyContinue
    Stop-Process -Id $backendProcess.Id -Force -ErrorAction SilentlyContinue
    Stop-Process -Id $frontendProcess.Id -Force -ErrorAction SilentlyContinue
}
