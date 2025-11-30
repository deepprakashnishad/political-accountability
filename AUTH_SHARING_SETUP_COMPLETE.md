# Auth State Sharing Implementation Complete ✅

## Summary

You now have a complete cross-iframe authentication state sharing system where:

1. **Shell App (Parent)** manages the main auth state and broadcasts changes
2. **User-UI (Child)** receives auth updates via postMessage
3. **Admin-UI (Child)** receives auth updates via postMessage
4. **All apps** share the same auth token for API calls

## What Was Changed

### Shell App (`shell/`)

**`src/app/App.tsx`**
- Added `useEffect` hook to initialize `ParentAuthBroadcaster.setupRequestHandler()`
- This allows the parent to respond to child requests for auth state

**`src/store/authStore.ts`** 
- Already had broadcasts implemented in login, register, logout methods
- Each method calls `broadcastAuthToIframes()` after state changes

**`src/utils/authSharing.ts`**
- Already exists - provides postMessage protocol for parent-child communication

### User-UI App (`user-ui/`)

**`src/App.tsx`**
- Added `useEffect` to request initial auth state from parent
- Added listener for subsequent auth state changes
- Stores auth state in component state for initial render
- Caches auth state in sessionStorage for child components

**`src/services/api/apiClient.ts`**
- Updated request interceptor to fetch token from parent via `ChildAuthClient.getAuthToken()`
- Falls back to localStorage if parent token unavailable
- Includes proper error handling and logging

**`src/store/userStore.ts`**
- Updated to reference the new ChildAuthClient approach
- Provides helper functions for accessing parent auth state

### Admin-UI App (`admin-ui/`)

**`src/App.tsx`**
- Same changes as user-ui (request initial state + listen for changes)

**`src/services/api/apiClient.ts`**
- Same changes as user-ui (fetch token from parent in request interceptor)

### Shared Module (`shared/`)

**`src/utils/authSharing.ts`** (NEW)
- Comprehensive postMessage protocol implementation
- `ParentAuthBroadcaster` for parent-side operations
- `ChildAuthClient` for child-side operations

**`src/hooks/useChildAuth.ts`** (NEW)
- React hook for child apps to easily access parent's auth state
- Handles loading and caching automatically

### Documentation

**`IFRAME_AUTH_SHARING.md`** (NEW)
- Complete guide to the auth sharing architecture
- Message protocol specification
- Usage examples and troubleshooting

## How to Use

### In Child Components (user-ui / admin-ui)

**Option 1: Use the hook (Recommended)**
```typescript
import { useChildAuth } from '../../shared/src/hooks/useChildAuth'

export const MyComponent: React.FC = () => {
  const { user, isAuthenticated, token, permissions, hasPermission } = useChildAuth()
  
  if (!isAuthenticated) {
    return <div>Not authenticated</div>
  }
  
  return <div>Welcome, {user?.name}</div>
}
```

**Option 2: Direct API usage**
```typescript
import { ChildAuthClient } from '../../shared/src/utils/authSharing'

// Request current state
const state = await ChildAuthClient.requestAuthState()

// Check if authenticated
const isAuth = await ChildAuthClient.isAuthenticated()

// Get token for manual API calls
const token = await ChildAuthClient.getAuthToken()

// Check permission
const canEdit = await ChildAuthClient.hasPermission('edit_parties')

// Subscribe to changes
const unsubscribe = ChildAuthClient.onAuthStateChanged((state) => {
  console.log('Auth changed:', state)
})
```

## Testing the Implementation

### 1. Start Dev Servers
```bash
# Terminal 1 - Shell
cd shell
npm run dev
# http://localhost:5000

# Terminal 2 - User-UI
cd user-ui
npm run dev
# http://localhost:5001

# Terminal 3 - Admin-UI
cd admin-ui
npm run dev
# http://localhost:5002
```

### 2. Test Login Flow
1. Navigate to `http://localhost:5000/login`
2. Enter demo credentials (or any valid credentials)
3. After login, navigate to `http://localhost:5000/user`
4. Open browser DevTools Console
5. Run: `sessionStorage.getItem('childAuthState')`
6. You should see the auth state with token, user, permissions ✅

### 3. Test API Calls
1. In user-ui, go to any page that makes API calls
2. Open DevTools → Network tab
3. Make an API request
4. Check the request headers
5. You should see `Authorization: Bearer <token>` ✅

### 4. Monitor postMessage
In child iframe console:
```javascript
window.addEventListener('message', (e) => {
  if (e.data?.type === 'AUTH_STATE_CHANGED') {
    console.log('✅ Auth state updated:', e.data.payload)
  }
})
```

Then log out from shell app - you should see the message in iframe console ✅

### 5. Test Logout
1. Click Logout in shell app
2. Both user-ui and admin-ui should receive the logout message
3. Session storage should be cleared
4. Subsequent API calls should fail (no token) ✅

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    SHELL APP (Port 5000)                    │
│                   ┌──────────────────┐                      │
│                   │   Auth Store     │                      │
│                   │  (Zustand)       │                      │
│                   │ - user           │                      │
│                   │ - token          │                      │
│                   │ - permissions    │                      │
│                   └────────┬─────────┘                      │
│                            │                                │
│    ┌───────────────────────────────────────────────┐       │
│    │    ParentAuthBroadcaster                      │       │
│    │  • broadcastAuthState()                       │       │
│    │  • setupRequestHandler()                      │       │
│    │  • isValidChildOrigin()                       │       │
│    └───────────────┬───────────────────────────────┘       │
│                    │                                        │
└────────────────────┼────────────────────────────────────────┘
                     │
        ┌────────────┼─────────────┐
        │     postMessage API       │
        │ • AUTH_STATE_CHANGED      │
        │ • AUTH_STATE_REQUEST      │
        │ • AUTH_STATE_RESPONSE     │
        └────────────┬──────────────┘
                     │
    ┌────────────────┼─────────────────┐
    │                │                 │
┌───┴────────────────────┐   ┌─────────┴─────────────────┐
│  USER-UI (Port 5001)   │   │  ADMIN-UI (Port 5002)     │
│  ┌────────────────────┐│   │  ┌────────────────────────┐│
│  │ ChildAuthClient    ││   │  │ ChildAuthClient        ││
│  │ • requestAuthState ││   │  │ • requestAuthState     ││
│  │ • onAuthStateChng  ││   │  │ • onAuthStateChanged   ││
│  │ • getAuthToken     ││   │  │ • getAuthToken         ││
│  │ • hasPermission    ││   │  │ • hasPermission        ││
│  └────────────────────┘│   │  └────────────────────────┘│
│  ┌────────────────────┐│   │  ┌────────────────────────┐│
│  │ useChildAuth Hook  ││   │  │ useChildAuth Hook      ││
│  │ • user             ││   │  │ • user                 ││
│  │ • isAuthenticated  ││   │  │ • isAuthenticated      ││
│  │ • token            ││   │  │ • token                ││
│  │ • permissions      ││   │  │ • permissions          ││
│  │ • hasPermission    ││   │  │ • hasPermission        ││
│  └────────────────────┘│   │  └────────────────────────┘│
└────────────────────────┘   └───────────────────────────┘
```

## Security Features

✅ **Origin Validation** - Only known child origins can receive auth state
✅ **Token Isolation** - Tokens never exposed to untrusted scripts
✅ **401 Handling** - Stale tokens are cleared on auth errors
✅ **HTTPS Ready** - Production origins can be added to allowlist
✅ **Per-request Auth Skip** - Sensitive requests can skip token attachment

## Files Overview

```
shell/
  ├─ src/app/App.tsx                 (ParentAuthBroadcaster.setupRequestHandler)
  ├─ src/store/authStore.ts          (Broadcasts on login/register/logout)
  └─ src/utils/authSharing.ts        (postMessage protocol - already existed)

user-ui/
  ├─ src/App.tsx                     (Request initial auth + listen for changes)
  ├─ src/store/userStore.ts          (Helpers for accessing parent auth)
  └─ src/services/api/apiClient.ts   (Fetch token from parent in interceptor)

admin-ui/
  ├─ src/App.tsx                     (Request initial auth + listen for changes)
  └─ src/services/api/apiClient.ts   (Fetch token from parent in interceptor)

shared/
  ├─ src/utils/authSharing.ts        (postMessage protocol - NEW)
  └─ src/hooks/useChildAuth.ts       (React hook wrapper - NEW)

Root/
  └─ IFRAME_AUTH_SHARING.md          (Complete documentation - NEW)
```

## Common Issues & Solutions

### Issue: Child not receiving auth state
**Solution:** Verify `ParentAuthBroadcaster.setupRequestHandler()` is called in shell/App.tsx

### Issue: API calls failing with 401
**Solution:** 
- Check that token exists in shell auth store
- Verify `ChildAuthClient.getAuthToken()` returns the token
- Check Network tab for Authorization header

### Issue: Children not syncing on logout
**Solution:** Verify `broadcastAuthToIframes()` is called in authStore logout method

### Issue: postMessage errors in console
**Solution:** Check that iframe src origin is in `allowedOrigins` list in authSharing.ts

## Next Steps (Optional)

- [ ] Add permission-based route guards in child apps
- [ ] Implement token refresh mechanism
- [ ] Add logout hook for child apps to trigger parent logout
- [ ] Create shared loading/error components
- [ ] Add analytics tracking for auth events
- [ ] Implement session timeout notifications

## Troubleshooting Commands

Monitor postMessage in browser console:
```javascript
// Spy on all messages
window.addEventListener('message', (e) => {
  console.log('📨 Message received:', e.data)
})

// Check current auth state in sessionStorage
JSON.parse(sessionStorage.getItem('childAuthState'))

// Check if in iframe
console.log('In iframe:', window.self !== window.top)

// Get parent window
console.log('Parent available:', window.parent !== window.self)
```

---

**Status:** ✅ Complete and Ready for Testing

All authentication state sharing infrastructure is now in place. Users can log in once on the shell app and have their authentication state automatically shared with all iframe-based microfrontends for seamless auth across the entire micro-frontend architecture.
