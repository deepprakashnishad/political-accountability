declare module 'shell/shared' {
  import { useAuthStore } from '../store/authStore';
  import { apiClient, getCurrentAuthHeader } from '../services/api/apiClient';
  import { login, signup, hasPermission } from '../services/api/authClient';

  export type UseAuthStore = typeof useAuthStore;
  export type ApiClient = typeof apiClient;
  export type GetCurrentAuthHeader = typeof getCurrentAuthHeader;
  export type Login = typeof login;
  export type Signup = typeof signup;
  export type HasPermission = typeof hasPermission;
}
