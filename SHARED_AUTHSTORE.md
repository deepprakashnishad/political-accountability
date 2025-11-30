# Sharing authStore from Shell to MFEs

## Problem Solved
The shell app's authStore is now accessible to child microfrontends (user-ui and admin-ui) via Module Federation.

## How It Works

### Shell App (Parent)
**File:** `shell/src/shared-exports.ts`
- Exports `useAuthStore`, `apiClient`, and auth helpers
- Configured as a federated module in `shell/vite.config.ts`

**Exposed as:** `shell/shared` (module name for remote imports)

### User-UI & Admin-UI (Children)
**Updated files:**
- `user-ui/vite.config.ts` — Added remotes config to import from `shell`
- `admin-ui/vite.config.ts` — Added remotes config to import from `shell`
- `user-ui/src/types/shell-federation.d.ts` — Type definitions for the federated module

## Usage in Child MFEs

### Method 1: Direct Import (Recommended)
```tsx
// In user-ui or admin-ui components
import { useAuthStore } from 'shell/shared';

export const MyComponent = () => {
  const { user, isAuthenticated, login, logout, permissions } = useAuthStore();
  
  return (
    <div>
      {isAuthenticated ? (
        <div>
          <p>Welcome, {user?.name}</p>
          <button onClick={logout}>Logout</button>
        </div>
      ) : (
        <p>Please login</p>
      )}
    </div>
  );
};
```

### Method 2: Re-export from local store
In `user-ui/src/store/userStore.ts`:
```tsx
// Re-export shell's authStore for consistency
export { useAuthStore } from 'shell/shared';
```

Then in components:
```tsx
import { useAuthStore } from '../store/userStore';
```

## Shared Exports Available

From `shell/shared`:
- `useAuthStore` — Zustand store with user, permissions, login, register, logout, hasPermission
- `apiClient` — Axios instance with auto-auth header handling
- `getCurrentAuthHeader()` — Debug helper to inspect current auth header
- `login(username, password)` — Backend login function
- `signup(payload)` — Backend signup function
- `hasPermission(person, name)` — Permission check helper
- `create` — Zustand create function (if MFE needs custom stores)

## MFE to Shell Communication

Since all MFEs share the same `useAuthStore`, any changes in one MFE are immediately reflected in all others:

```tsx
// In user-ui component
const { login } = useAuthStore();
await login(email, password);

// Now in admin-ui component (or shell), authStore will be updated
const { user, isAuthenticated } = useAuthStore();
// ✅ user & isAuthenticated are current
```

## API Requests with Shared Auth

All API calls through `apiClient` from MFEs will automatically include the Authorization header if a token exists:

```tsx
import { apiClient } from 'shell/shared';

// Inside user-ui component
const agendas = await apiClient.get('/api/user-agendas');
// Authorization: Bearer <token> is automatically included
```

## Troubleshooting

### "Cannot find module 'shell/shared'"
- Ensure shell app is running on port 5000
- Ensure shell's `vite.config.ts` has federation setup with `exposes: { './shared': './src/shared-exports.ts' }`
- Clear browser cache and rebuild MFEs

### "authStore is undefined"
- Ensure remotes config in MFE's vite.config has `shell: 'http://localhost:5000/assets/remoteEntry.js'`
- Check that shell's vite dev server generated the remoteEntry.js file

### TypeScript errors about shell/shared
- Ensure `shell-federation.d.ts` exists in user-ui and admin-ui type directories
- May need to add to tsconfig: `"baseUrl": ".", "paths": { "shell/*": ["../shell/src/*"] }`

## Startup Commands (All 3 Required)

```bash
# Terminal 1: Shell (Port 5000)
cd shell
npm run dev

# Terminal 2: User UI (Port 5001)
cd user-ui
npm run dev

# Terminal 3: Admin UI (Port 5002)
cd admin-ui
npm run dev
```

Then visit: http://localhost:5000

## Testing the Setup

1. **Login via shell** → Go to http://localhost:5000/login and login
2. **Check user-ui** → Navigate to http://localhost:5001, should show logged-in state
3. **Check admin-ui** → Navigate to http://localhost:5002, should show logged-in state
4. **Shared state** → Logout from shell → all MFEs should show logged-out state
5. **API calls** → MFEs can make API calls that include the token automatically

## Architecture Benefits

✅ **Single Source of Truth** — Auth state lives in shell, all MFEs read from it  
✅ **Token Management** — Token stored once, used everywhere  
✅ **API Integration** — All MFEs automatically send Authorization headers  
✅ **Permissions** — Role-based access control shared across all apps  
✅ **Logout Sync** — User logouts instantly in all MFEs  
✅ **Type Safety** — TypeScript support via federation.d.ts
