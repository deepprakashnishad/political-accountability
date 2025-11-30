# Cross-Iframe Auth State Sharing

This document explains how authentication state from the shell (parent) app is shared with iframe-based microfrontends (user-ui and admin-ui).

## Architecture

```
Shell App (Parent) - Port 5000
  ├─ Auth Store (Zustand)
  ├─ Login/Signup Pages
  ├─ Auth Token Management
  └─ PostMessage Broadcaster
      ├─ Broadcasts AUTH_STATE_CHANGED to all iframes
      └─ Handles AUTH_STATE_REQUEST from children

        ↓ postMessage API ↓

User-UI (Child) - Port 5001          Admin-UI (Child) - Port 5002
  ├─ Listens for auth changes        ├─ Listens for auth changes
  ├─ Can request auth state          ├─ Can request auth state
  └─ Uses token for API calls        └─ Uses token for API calls
```

## How It Works

### 1. Parent (Shell) App Broadcasts Auth State

When a user logs in, registers, or logs out on the shell app, the `authStore` automatically broadcasts the new auth state to all iframe children:

```typescript
// shell/src/app/App.tsx - Sets up request handler on mount
useEffect(() => {
  ParentAuthBroadcaster.setupRequestHandler(() => {
    const state = useAuthStore.getState()
    return {
      isAuthenticated: state.isAuthenticated,
      user: state.user,
      permissions: state.permissions,
      token: state.auth_token, // ⚠️ Note: auth_token not token
    }
  })
}, [])
```

When login/register/logout happens:
```typescript
// shell/src/store/authStore.ts
login: async (email, password) => {
  // ... authenticate
  broadcastAuthToIframes(newAuthState) // ← Broadcasts to iframes
}

register: async (payload) => {
  // ... register
  broadcastAuthToIframes(newAuthState) // ← Broadcasts to iframes
}

logout: () => {
  // ... clear state
  broadcastAuthToIframes(emptyAuthState) // ← Broadcasts logout
}
```

### 2. Child Apps (User-UI / Admin-UI) Receive Auth State

Child apps listen for auth state changes on mount:

```typescript
// user-ui/src/App.tsx and admin-ui/src/App.tsx
useEffect(() => {
  // Request initial auth state from parent
  ChildAuthClient.requestAuthState().then((state) => {
    setAuthState(state)
    setLoading(false)
  })

  // Listen for future auth state changes
  const unsubscribe = ChildAuthClient.onAuthStateChanged((newState) => {
    setAuthState(newState)
  })

  return unsubscribe
}, [])
```

### 3. API Calls Use Parent's Token

Both user-ui and admin-ui apiClients now fetch the token from the parent:

```typescript
// user-ui/src/services/api/apiClient.ts
private setupInterceptors(): void {
  this.client.interceptors.request.use(
    async (config) => {
      // Try to get token from parent iframe first
      let token = await ChildAuthClient.getAuthToken()
      
      // Fallback to localStorage if no token from parent
      if (!token) {
        token = localStorage.getItem('auth_token')
      }
      
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
      return config
    },
    // ...
  )
}
```

## Message Protocol

The system uses HTML5 postMessage API with the following message types:

### AUTH_STATE_CHANGED (Parent → Children)
Sent when user logs in, registers, or logs out:
```typescript
{
  type: 'AUTH_STATE_CHANGED',
  payload: {
    isAuthenticated: boolean,
    user: { id, email, name, role },
    permissions: string[],
    token: string | null
  }
}
```

### AUTH_STATE_REQUEST (Child → Parent)
Sent when a child needs current auth state:
```typescript
{
  type: 'AUTH_STATE_REQUEST'
}
```

### AUTH_STATE_RESPONSE (Parent → Child)
Response to AUTH_STATE_REQUEST:
```typescript
{
  type: 'AUTH_STATE_RESPONSE',
  payload: {
    isAuthenticated: boolean,
    user: { id, email, name, role },
    permissions: string[],
    token: string | null
  }
}
```

## Using Auth State in Child Components

### Option 1: Use the Hook (Recommended)
```typescript
import { useChildAuth } from '../../shared/src/hooks/useChildAuth'

const MyComponent: React.FC = () => {
  const { user, isAuthenticated, token, hasPermission } = useChildAuth()
  
  if (!isAuthenticated) {
    return <div>Not authenticated</div>
  }
  
  return <div>Welcome, {user?.name}</div>
}
```

### Option 2: Use ChildAuthClient Directly
```typescript
import { ChildAuthClient } from '../../shared/src/utils/authSharing'

const MyComponent: React.FC = () => {
  useEffect(() => {
    ChildAuthClient.requestAuthState().then((state) => {
      console.log('Current auth:', state)
    })
  }, [])
}
```

### Option 3: Subscribe to Changes
```typescript
import { ChildAuthClient } from '../../shared/src/utils/authSharing'

const MyComponent: React.FC = () => {
  useEffect(() => {
    const unsubscribe = ChildAuthClient.onAuthStateChanged((newState) => {
      console.log('Auth changed:', newState)
    })
    
    return unsubscribe
  }, [])
}
```

## Security Considerations

### Origin Validation
The parent validates that messages come from known child origins:

```typescript
// shell/src/utils/authSharing.ts
isValidChildOrigin(origin: string): boolean {
  const allowedOrigins = [
    'http://localhost:5001', // user-ui dev
    'http://localhost:5002', // admin-ui dev
    window.location.origin,   // same origin (production)
    // Add production origins here
  ];
  return allowedOrigins.includes(origin);
}
```

**Important:** Update the allowed origins list in production with your actual domain names!

### Token Security
- Tokens are never exposed to untrusted scripts
- Only authenticated API calls include the token
- Failed API requests (401) clear the token
- Only the parent (shell) manages token storage

## Testing the Auth Flow

### 1. Start all dev servers:
```bash
cd shell && npm run dev        # Port 5000
cd user-ui && npm run dev      # Port 5001
cd admin-ui && npm run dev     # Port 5002
```

### 2. Test in browser console:

**Check if parent is broadcasting:**
```javascript
window.addEventListener('message', (e) => {
  if (e.data?.type === 'AUTH_STATE_CHANGED') {
    console.log('✅ Received auth state:', e.data.payload)
  }
})
```

**Check if child can request state:**
```javascript
window.parent.postMessage({ type: 'AUTH_STATE_REQUEST' }, '*')
```

**Monitor Network tab:**
- Look for authorization headers on API requests
- Verify they contain `Bearer <token>`

## Troubleshooting

### Children not receiving auth state
1. ✅ Verify `ParentAuthBroadcaster.setupRequestHandler()` is called in shell/src/app/App.tsx
2. ✅ Check browser console for postMessage errors
3. ✅ Verify iframe src matches allowed origins
4. ✅ Check that auth state change methods call `broadcastAuthToIframes()`

### API calls failing with 401
1. ✅ Verify token is present in shell's auth store
2. ✅ Check Network tab → API request headers for Authorization
3. ✅ Verify backend is receiving and validating the token correctly
4. ✅ Check that ChildAuthClient.getAuthToken() returns non-null value

### iframe failing to load
1. ✅ Verify iframe URL is correct (localhost:5001/5002 for dev)
2. ✅ Check console for CORS errors
3. ✅ Verify dev servers are running
4. ✅ Verify iframe origin is in allowlist

## Files Modified

```
shell/
  ├─ src/app/App.tsx                    (Added ParentAuthBroadcaster setup)
  ├─ src/store/authStore.ts             (Added broadcast calls on auth change)
  └─ src/utils/authSharing.ts           (Already existed, used here)

user-ui/
  ├─ src/App.tsx                        (Added ChildAuthClient integration)
  └─ src/services/api/apiClient.ts      (Added parent token fetching)

admin-ui/
  ├─ src/App.tsx                        (Added ChildAuthClient integration)
  └─ src/services/api/apiClient.ts      (Added parent token fetching)

shared/
  ├─ src/utils/authSharing.ts           (New - postMessage protocol)
  └─ src/hooks/useChildAuth.ts          (New - React hook for children)
```

## Example Flow

### Login Flow:
1. User enters credentials on `/login` page
2. Shell calls `authStore.login(email, password)`
3. `login` method:
   - Calls backend API → gets token + user data
   - Stores in Zustand state
   - Calls `broadcastAuthToIframes()` → sends AUTH_STATE_CHANGED to iframes
4. User-UI receives AUTH_STATE_CHANGED message
5. User-UI updates local state and displays loading → redirects
6. User makes API call in user-ui component
7. apiClient intercepts request → calls `ChildAuthClient.getAuthToken()`
8. Adds `Authorization: Bearer <token>` header
9. Backend receives and validates token ✅

### Logout Flow:
1. User clicks Logout button in shell app
2. Shell calls `authStore.logout()`
3. `logout` method:
   - Clears user/token/permissions from store
   - Calls `broadcastAuthToIframes()` → sends AUTH_STATE_CHANGED with empty state
4. User-UI receives AUTH_STATE_CHANGED
5. User-UI clears local state → redirects to login
6. All subsequent API calls from user-ui fail auth (no token) ✅

## Next Steps

- ✅ Shell app broadcasts auth state to iframes
- ✅ Child apps listen and update local state
- ✅ API clients use parent's token
- 🟡 (Optional) Create a shared Zustand store that syncs with parent
- 🟡 (Optional) Add permission-based route protection in child apps
- 🟡 (Optional) Implement token refresh mechanism
