# Complete Reset Script for Political Accountability Platform
Write-Host "🔄 Resetting and fixing configuration..." -ForegroundColor Yellow

# Stop any running processes
taskkill /f /im node.exe 2>$null

Write-Host "📁 Recreating configuration files..." -ForegroundColor Cyan

# Recreate PostCSS configs
@"
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
"@ | Out-File -FilePath shell/postcss.config.js -Encoding utf8

@"
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
"@ | Out-File -FilePath user-ui/postcss.config.js -Encoding utf8

@"
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
"@ | Out-File -FilePath admin-ui/postcss.config.js -Encoding utf8

Write-Host "✅ Configuration files fixed!" -ForegroundColor Green
Write-Host "🚀 Starting development servers..." -ForegroundColor Cyan

npm run dev
