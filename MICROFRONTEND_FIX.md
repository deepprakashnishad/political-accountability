# Political Accountability App - Startup Guide

## Services Configuration

```
Shell (Main App):        http://localhost:5000
User UI Microfrontend:   http://localhost:5001  
Admin UI Microfrontend:  http://localhost:5002
```

## Key Fixes Applied

### 1. ✅ Removed iframe usage from microfrontends
- **Before**: user-ui.tsx and admin-ui.tsx were loading via iframe
- **After**: Now using proper Module Federation with dynamic imports

### 2. ✅ Fixed Router configuration
- **user-ui/src/App.tsx**: Removed BrowserRouter (only Routes)
- **admin-ui/src/App.tsx**: Already correct (no Router)
- **shell/src/app/App.tsx**: Shell handles the main Router

### 3. ✅ Added TypeScript declarations for federated modules
- Created: `shell/src/types/federation.d.ts`
- Declares: `user_ui/UserApp` and `admin_ui/AdminApp`

### 4. ✅ Updated microfrontend loaders
- **shell/src/microfrontends/user-ui.tsx**: Uses React.lazy + dynamic import
- **shell/src/microfrontends/admin-ui.tsx**: Uses React.lazy + dynamic import
- Both have error boundaries and loading states

## Startup Commands

### Terminal 1: Start Shell (Port 5000)
```bash
cd shell
npm run dev
```

### Terminal 2: Start User UI (Port 5001)
```bash
cd user-ui
npm run dev
```

### Terminal 3: Start Admin UI (Port 5002)
```bash
cd admin-ui
npm run dev
```

## Testing

1. Open http://localhost:5000
2. Click "Login as Citizen" to see the User UI microfrontend
3. Click "Login as Administrator" to see the Admin UI microfrontend
4. Both should load properly without iframes

## Troubleshooting

**If microfrontend still doesn't load:**
1. Check browser console for errors
2. Verify all three ports are running
3. Clear browser cache (Ctrl+Shift+Delete)
4. Check that remoteEntry.js is accessible at:
   - http://localhost:5001/assets/remoteEntry.js
   - http://localhost:5002/assets/remoteEntry.js

**CORS Issues:**
- All servers have `cors: true` in vite.config
- Should not be an issue in development
