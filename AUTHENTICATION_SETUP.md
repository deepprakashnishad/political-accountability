# Authentication & Authorization Setup - Political Accountability App

## 🔐 Overview

Complete authentication system for the Political Accountability Platform shell app, including:
- **Backend integration** via `authClient.ts` 
- **State management** via Zustand (authStore)
- **UI Pages** (Login, Signup)
- **Route protection** based on authentication status
- **Permission checking** based on user roles

---

## 📁 Files Created/Updated

### 1. **Backend API Wrapper**
**File:** `shell/src/services/api/authClient.ts`

**Functions:**
- `signup(payload)` — Register new user (POST `/UserLogin`)
- `login(username, password)` — Login user (POST `/UserLogin/login`)
- `hasPermission(person, name)` — Check if user has permission

**Payload Mapping (Frontend → Backend):**
```
Frontend          →  Backend
name              →  n (name)
email             →  e (email)
mobile            →  m (mobile)
password          →  password
role              →  role (optional)
parentId          →  p (parent)
```

**Response from Backend:**
```typescript
{
  id: string,
  n: string,           // name
  e: string,           // email
  m: string,           // mobile
  token: string,       // JWT token
  r: {                 // role
    id: string,
    name: "GUEST" | "MEMBER" | "MODERATOR" | "ADMIN"
  },
  permissions: [       // array of permission objects
    { id: string, name: string }
  ]
}
```

---

### 2. **State Management (Auth Store)**
**File:** `shell/src/store/authStore.ts`

**State:**
```typescript
{
  user: User | null,           // logged-in user
  isAuthenticated: boolean,    // auth status
  isLoading: boolean,          // request in progress
  permissions: string[],       // extracted permission names
}
```

**Methods:**
- `login(email, password)` — Authenticate user
  - Calls backend via `authClient.login()`
  - Stores JWT in `localStorage.auth_token`
  - Extracts user & permissions to store
  
- `register(payload)` — Create new account
  - Calls backend via `authClient.signup()`
  - Same token/user/permission setup as login
  
- `logout()` — Clear auth state
  - Removes token from localStorage
  - Clears user & permissions
  
- `hasPermission(name)` — Check permission
  - Returns boolean
  - Used in components: `useAuthStore.getState().hasPermission('ADMIN')`
  
- `setUser(user)` — Manually set user

---

### 3. **Login Page**
**File:** `shell/src/pages/Login.tsx`

**Features:**
- Form with Email/Mobile + Password fields
- Real-time error handling
- Client-side validation
- Loading states
- Links to signup & demo credentials
- Integrates with `authStore.login()`
- Redirects to `/` on success (App.tsx handles redirect to `/user` or `/admin`)

**Error Display:**
- Shows backend error messages (from API response)
- Shows validation errors from form
- Styled with red borders on invalid fields

---

### 4. **Signup Page**
**File:** `shell/src/pages/Signup.tsx`

**Features:**
- Form with Full Name, Email, Mobile, Role, Password, Confirm Password
- Email OR Mobile required (not both)
- Password validation (min 6 chars, must match confirm)
- Role selection (GUEST/MEMBER/MODERATOR)
- Client & server-side error handling
- Links to login page
- Integrates with `authStore.register()`

---

### 5. **App Routing**
**File:** `shell/src/app/App.tsx`

**Route Structure:**
```
Not Authenticated (unauthenticated user):
  /login       → Login page
  /signup      → Signup page
  /* (all)     → Redirect to /login

Authenticated (logged-in user):
  /user/*      → User UI microfrontend
  /admin/*     → Admin UI microfrontend (if role = admin)
  /            → Redirect to /user or /admin based on role
  /* (all)     → Redirect to /user or /admin based on role
```

**Navigation Component:**
- Shows only when authenticated
- Displays user name, role, and logout button
- Links to Citizen Portal & Admin Portal

---

## 🔄 Authentication Flow

### **Login Flow**
```
1. User visits http://localhost:5000
2. No auth token in localStorage → redirects to /login
3. User enters credentials and clicks "Sign In"
4. Form validates (client-side)
5. authStore.login() called
   → authClient.login() → POST /UserLogin/login
6. Backend validates & returns { person with token }
7. Token saved to localStorage.auth_token
8. User & permissions saved to store
9. App component detects isAuthenticated=true
10. Redirected to /user or /admin (based on role)
```

### **Signup Flow**
```
1. User visits /signup (via link on login page)
2. Fills form (name, email/mobile, password, role)
3. Form validates (client-side)
4. authStore.register() called
   → authClient.signup() → POST /UserLogin
5. Backend creates Person + UserLogin records
6. Backend returns { person with token }
7. Token saved, user & permissions stored
8. Redirected to /
9. App detects isAuthenticated & redirects to /user or /admin
```

### **Protected Routes**
```
Routes requiring authentication:
- /user/*       → UserApp microfrontend
- /admin/*      → AdminApp microfrontend
- / (root)      → Redirects to authenticated routes

Routes accessible without auth:
- /login
- /signup
```

---

## 🛠️ How to Use

### **In Components:**

**Check if user is logged in:**
```tsx
import { useAuthStore } from '../store/authStore'

const MyComponent = () => {
  const { user, isAuthenticated } = useAuthStore()
  
  if (!isAuthenticated) return <div>Please login</div>
  return <div>Welcome, {user?.name}</div>
}
```

**Check user permissions:**
```tsx
const { hasPermission } = useAuthStore()

if (hasPermission('ADMIN')) {
  // Show admin features
}
```

**Programmatic login (outside component):**
```tsx
await useAuthStore.getState().login(email, password)
```

**Programmatic logout:**
```tsx
useAuthStore.getState().logout()
```

---

## 🔑 Token & API Integration

**Token Storage:**
- Stored in `localStorage.auth_token`
- Automatically included in all API requests via `apiClient` interceptor
- Header: `Authorization: Bearer <token>`

**API Client Integration:**
- `shell/src/services/api/apiClient.ts` already includes token in requests
- Interceptor automatically adds `Authorization` header
- On 401 response → token cleared, redirects to `/login`

---

## 🧪 Testing the Flow

### **Demo Credentials** (from backend setup):
```
Citizen:
  Email: user@example.com
  Mobile: (optional)
  Password: password

Admin:
  Email: admin@example.com
  Mobile: (optional)
  Password: password
```

### **Manual Testing Steps:**

1. **Test Signup:**
   - Visit http://localhost:5000/signup
   - Fill form with:
     - Name: John Doe
     - Email: test@example.com
     - Mobile: +1234567890 (or leave empty)
     - Role: GUEST
     - Password: test123
   - Click "Create Account"
   - Should redirect to `/user` and show dashboard

2. **Test Login:**
   - Logout (click Logout button in nav)
   - Visit http://localhost:5000/login
   - Enter email & password
   - Click "Sign In"
   - Should redirect to `/user` (if citizen) or `/admin` (if admin)

3. **Test Protected Routes:**
   - Clear localStorage (F12 → Application → Storage → Clear)
   - Try accessing http://localhost:5000/user
   - Should redirect to `/login`

4. **Test Role-Based Access:**
   - Login as admin
   - Should show "Admin Portal" button in navbar
   - Should allow access to `/admin/*`
   - Should NOT allow regular user to see `/admin` (if enforced)

---

## 🐛 Troubleshooting

### **Login fails with "User not found"**
- Backend `/UserLogin/login` endpoint not working
- Check backend is running on correct port (1337 default)
- Check credentials exist in database

### **Token not persisting**
- Check `localStorage.auth_token` is being set
- Check browser storage is enabled
- Check API is returning `token` in response

### **Redirects to login loop**
- Token might be expired
- API might be returning 401
- Check authClient error handling

### **Cannot reach signup/login pages**
- Check routes are correctly defined in App.tsx
- Ensure Login & Signup components are exported correctly

---

## 📝 Backend Requirements

The backend MUST implement these endpoints:

### **POST /UserLogin (Signup)**
```
Request:
{
  n: "John Doe",          // name
  e: "john@example.com",  // email (or null)
  m: "9876543210",        // mobile (or null)
  password: "secret",
  role: "GUEST",          // optional
  p: "parentUserId"       // optional
}

Response (201 Created):
{
  id: "user123",
  n: "John Doe",
  e: "john@example.com",
  m: "9876543210",
  token: "eyJhbGc...",
  r: { id: "role1", name: "GUEST" },
  permissions: [
    { id: "p1", name: "READ" },
    { id: "p2", name: "WRITE" }
  ]
}
```

### **POST /UserLogin/login (Login)**
```
Request:
{
  username: "john@example.com",  // email or mobile
  password: "secret"
}

Response (200 OK):
{
  id: "user123",
  n: "John Doe",
  e: "john@example.com",
  token: "eyJhbGc...",
  r: { id: "role1", name: "GUEST" },
  permissions: [ ... ]
}
```

---

## ✅ Checklist

- [x] Backend auth endpoints working (`/UserLogin`, `/UserLogin/login`)
- [x] Frontend authClient created with signup/login functions
- [x] Auth store created with login/register/logout/hasPermission
- [x] Login page component created
- [x] Signup page component created
- [x] Routes protected based on authentication status
- [x] Token stored in localStorage
- [x] Token automatically sent with API requests
- [x] Error messages displayed from backend
- [x] Navigation shows user info & logout button

---

## 🚀 Next Steps

1. **Optional:** Add "Remember Me" functionality
2. **Optional:** Add password reset flow
3. **Optional:** Add email/phone verification
4. **Optional:** Add 2FA (two-factor authentication)
5. **Optional:** Add OAuth (Google, GitHub login)
6. **Optional:** Implement role-based route protection (RBAC)
7. **Optional:** Add session timeout & token refresh

---

## 📞 Notes

- The shell app is the **main entry point** for the Political Accountability Platform
- User & Admin UIs are loaded as **microfrontends** (module federation)
- Auth state is **persisted** in localStorage via Zustand
- Token is **automatically injected** in API requests by apiClient
- Backend returns **all user data** including role & permissions on login/signup
