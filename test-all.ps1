# PhishGuard — Automated End-to-End Integration Verification
$env:PATH = "$env:LOCALAPPDATA\Programs\node-v20.18.0-win-x64;$env:LOCALAPPDATA\Programs\Python311\tools;$env:LOCALAPPDATA\Programs\Python311\tools\Scripts;" + $env:PATH
$py = "$env:LOCALAPPDATA\Programs\Python311\tools\python.exe"
$ErrorActionPreference = "Stop"

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "   RUNNING PHISHGUARD INTEGRATION & SECURITY VERIFICATION  " -ForegroundColor White
Write-Host "==========================================================" -ForegroundColor Cyan

# Test 1: Python ML Service Unit & FastAPI Endpoint Tests
Write-Host "`n[Test 1] Running Python ML Feature Extractor, Model & FastAPI Tests..." -ForegroundColor Yellow
Push-Location ml-service
& $py -m unittest discover -s tests -v
if ($LASTEXITCODE -ne 0) { Pop-Location; exit $LASTEXITCODE }
Pop-Location

# Test 2: Backend API Gateway, Auth, RBAC & SSRF Protection Tests
Write-Host "`n[Test 2] Running Express API Gateway, Auth, RBAC & SSRF Tests..." -ForegroundColor Yellow
Push-Location backend
node --test --test-force-exit tests/api.test.js
if ($LASTEXITCODE -ne 0) { Pop-Location; exit $LASTEXITCODE }
Pop-Location

# Test 3: Frontend Production Build Verification
Write-Host "`n[Test 3] Verifying React Frontend Production Build..." -ForegroundColor Yellow
Push-Location frontend
npm run build
if ($LASTEXITCODE -ne 0) { Pop-Location; exit $LASTEXITCODE }
Pop-Location

Write-Host "`nAll ML, Backend Security, and Frontend Build Checks Passed!" -ForegroundColor Green
