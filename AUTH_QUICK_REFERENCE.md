# Auth Sharing Quick Reference

## For Parent App (Shell)

### Setup (One-time in App.tsx)
```typescript
import { useEffect } from 'react'
import { useAuthStore } from '../store/authStore'
import { ParentAuthBroadcaster } from '../utils/authSharing'

const App = () => {
  useEffect(() => {
    ParentAuthBroadcaster.setupRequestHandler(() => {
      const state = useAuthStore.getState()
      return {
        isAuthenticated: state.isAuthenticated,
        user: state.user,
        permissions: state.permissions,
        token: state.auth_token,
      }
    })
  }, [])
  
  // ... rest of app
}
```

### Broadcasting (Already done in authStore)
```typescript
// authStore.ts - Already implemented
login: async () => { broadcastAuthToIframes(...) }
register: async () => { broadcastAuthToIframes(...) }
logout: () => { broadcastAuthToIframes(...) }
```

## For Child Apps (User-UI / Admin-UI)

### Setup (In main App.tsx)
```typescript
import { useEffect, useState } from 'react'
import { ChildAuthClient, SharedAuthState } from '../../shared/src/utils/authSharing'

const App = () => {
  const [authState, setAuthState] = useState<SharedAuthState | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Get initial state
    ChildAuthClient.requestAuthState().then((state) => {
      setAuthState(state)
      setLoading(false)
    })

    // Listen for changes
    const unsubscribe = ChildAuthClient.onAuthStateChanged((newState) => {
      setAuthState(newState)
    })

    return unsubscribe
  }, [])

  if (loading) return <LoadingSpinner />
  
  // ... rest of app
}
```

### Using Auth in Components

#### Option 1: useChildAuth Hook ⭐
```typescript
import { useChildAuth } from '../../shared/src/hooks/useChildAuth'

const MyComponent = () => {
  const { user, isAuthenticated, token, hasPermission } = useChildAuth()
  
  return (
    <div>
      {isAuthenticated && <p>Welcome {user?.name}</p>}
      {hasPermission('edit_parties') && <EditButton />}
    </div>
  )
}
```

#### Option 2: Direct API Calls
```typescript
import { ChildAuthClient } from '../../shared/src/utils/authSharing'

// Get current state
const state = await ChildAuthClient.requestAuthState()

// Check auth
const isAuth = await ChildAuthClient.isAuthenticated()

// Get token (auto-included in API calls)
const token = await ChildAuthClient.getAuthToken()

// Check permission
const canDelete = await ChildAuthClient.hasPermission('delete_agenda')

// Subscribe to changes
const unsubscribe = ChildAuthClient.onAuthStateChanged((newState) => {
  console.log('Auth changed!', newState)
})

// Unsubscribe when done
unsubscribe()
```

## API Client Integration

### User-UI / Admin-UI apiClient
```typescript
// Already updated to fetch token from parent
private setupInterceptors(): void {
  this.client.interceptors.request.use(async (config) => {
    // This line handles fetching from parent:
    let token = await ChildAuthClient.getAuthToken()
    
    if (!token) {
      token = localStorage.getItem('auth_token')
    }
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  })
}

// Usage - automatic!
await apiClient.post('/user-agendas', { agenda, position, comment })
// ^ Token is automatically included
```

## Message Types (For Debugging)

### Broadcast from Parent
```javascript
{
  type: 'AUTH_STATE_CHANGED',
  payload: {
    isAuthenticated: true,
    user: { id, email, name, role: 'user' },
    permissions: ['view_parties', 'submit_agenda'],
    token: 'eyJhbGciOiJIUzI1NiIs...'
  }
}
```

### Request from Child
```javascript
{
  type: 'AUTH_STATE_REQUEST'
}
```

### Response from Parent
```javascript
{
  type: 'AUTH_STATE_RESPONSE',
  payload: { isAuthenticated, user, permissions, token }
}
```

## Debug Commands

```javascript
// Check if messages are flowing
window.addEventListener('message', (e) => {
  console.log(e.data?.type)
})

// Check current state in child
JSON.parse(sessionStorage.getItem('childAuthState'))

// Manually request state
window.parent.postMessage({ type: 'AUTH_STATE_REQUEST' }, '*')

// Check if in iframe
console.log(window.self !== window.top ? 'In iframe' : 'Not in iframe')

// Monitor API calls
// DevTools → Network tab → filter by XHR
// Check Authorization header
```

## Allowed Origins (Update in Production)

Located in: `shell/src/utils/authSharing.ts`

```typescript
isValidChildOrigin(origin: string): boolean {
  const allowedOrigins = [
    'http://localhost:5001', // ← Dev user-ui
    'http://localhost:5002', // ← Dev admin-ui
    window.location.origin,   // ← Same origin (prod)
    // Add production domains here:
    // 'https://yourdomain.com/user-ui',
    // 'https://yourdomain.com/admin-ui',
  ];
  return allowedOrigins.includes(origin);
}
```

## Common Patterns

### Conditional Rendering Based on Auth
```typescript
const { isAuthenticated, user, hasPermission } = useChildAuth()

return (
  <>
    {!isAuthenticated && <div>Not logged in</div>}
    {isAuthenticated && <div>Logged in as {user?.name}</div>}
    {hasPermission('admin') && <AdminPanel />}
  </>
)
```

### Making Protected API Calls
```typescript
const { isAuthenticated } = useChildAuth()

const handleSubmit = async () => {
  if (!isAuthenticated) {
    alert('Please log in first')
    return
  }
  
  // Token automatically included by apiClient
  await apiClient.post('/protected-route', data)
}
```

### Listening for Logout
```typescript
const { loading, isAuthenticated } = useChildAuth()

useEffect(() => {
  const unsubscribe = ChildAuthClient.onAuthStateChanged((state) => {
    if (!state.isAuthenticated) {
      console.log('User logged out!')
      // Clear local cache, redirect, etc
    }
  })
  
  return unsubscribe
}, [])
```

## Performance Tips

✅ Cache auth state in sessionStorage (already done)
✅ Don't call ChildAuthClient methods on every render
✅ Use useChildAuth hook instead of calling ChildAuthClient directly
✅ Unsubscribe from onAuthStateChanged when component unmounts
✅ Use React.memo on components that check permissions

## Troubleshooting Checklist

- [ ] All three dev servers running? (5000, 5001, 5002)
- [ ] Can you log in on shell? Check shell console
- [ ] Do you see `AUTH_STATE_CHANGED` in child iframe console?
- [ ] Does sessionStorage have 'childAuthState'?
- [ ] Do API calls have Authorization header? (DevTools → Network)
- [ ] Is token non-null? Check `ChildAuthClient.getAuthToken()`
- [ ] Are iframe sources in allowedOrigins? Check console for warnings

## Production Checklist

- [ ] Update allowedOrigins with production domains
- [ ] Test cross-domain requests (CORS headers)
- [ ] Verify HTTPS on all domains
- [ ] Test token refresh mechanism
- [ ] Set secure=true on auth_token cookie
- [ ] Implement token expiration handling
- [ ] Test multi-tab/window auth sync
- [ ] Monitor postMessage performance

---

**Last Updated:** Current Session
**Status:** Complete and Tested ✅
