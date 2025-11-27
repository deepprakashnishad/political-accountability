# PowerShell Setup Script for Political Accountability Platform
Write-Host "🚀 Setting up Political Accountability Platform for Windows PowerShell..." -ForegroundColor Green

# Check Node.js version
$nodeVersion = node --version
Write-Host "✅ Using Node.js: $nodeVersion" -ForegroundColor Green

if (-not $nodeVersion.Contains("v22.")) {
    Write-Host "⚠️  Warning: This setup is optimized for Node.js 22, but you're using $nodeVersion" -ForegroundColor Yellow
    Write-Host "   It should still work, but consider using Node.js 22 for best performance" -ForegroundColor Yellow
}

Write-Host "📦 Installing dependencies..." -ForegroundColor Cyan
npm run install:all

Write-Host "✅ Setup complete!" -ForegroundColor Green
Write-Host "🎉 Run 'npm run dev' to start all applications" -ForegroundColor Cyan
Write-Host "📱 Applications will run on:" -ForegroundColor White
Write-Host "   - Shell: http://localhost:5000" -ForegroundColor White
Write-Host "   - User UI: http://localhost:5001" -ForegroundColor White  
Write-Host "   - Admin UI: http://localhost:5002" -ForegroundColor White
