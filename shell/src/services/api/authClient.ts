import { apiClient } from './apiClient';

export interface SignupPayload {
  name: string; // maps to req.body.n
  email?: string; // maps to req.body.e
  mobile?: string; // maps to req.body.m
  password: string; // req.body.password
  role?: string; // optional
  parentId?: string; // req.body.p
}

export interface Person {
  id: string;
  n?: string; // name
  e?: string; // email
  m?: string; // mobile
  token?: string;
  r?: any; // role
  permissions?: Array<{ id: string; name?: string }>; 
  [key: string]: any;
}

/**
 * Register a new user
 * POST /UserLogin
 * The backend expects fields like: n (name), e (email), m (mobile), password, role, p (parent)
 */
export async function signup(payload: SignupPayload): Promise<Person> {
  const body: any = {
    n: payload.name,
    e: payload.email || null,
    m: payload.mobile || null,
    password: payload.password,
  };
  if (payload.role) body.role = payload.role;
  if (payload.parentId) body.p = payload.parentId;

  const data = await apiClient.post<Person>('/UserLogin', body, { skipAuth: true });
  return data;
}

/**
 * Login a user
 * POST /UserLogin/login
 * Accepts { username, password } OR Basic Authorization header. We'll use body-based login.
 * On success backend returns `person` object with `token` field.
 */
export async function login(username: string, password: string): Promise<Person> {
  const body = {
    username,
    password,
  };
  const data = await apiClient.post<Person>('/UserLogin/login', body, { skipAuth: true });
  return data;
}

/**
 * Check if a person (from backend) has a permission
 * This is a frontend helper that inspects the `permissions` populated on the person object
 */
export function hasPermission(person: Person | null | undefined, permissionName: string): boolean {
  if (!person) return false;
  const perms = person.permissions || [];
  return perms.some((p) => p?.name === permissionName || p?.id === permissionName);
}

export default {
  signup,
  login,
  hasPermission,
};
