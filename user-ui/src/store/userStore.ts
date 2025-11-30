/**
 * User UI Auth Store
 * 
 * This store is now automatically synchronized with the Shell app's auth state
 * via the ChildAuthClient (postMessage API). Child components should use the
 * useChildAuth hook to access auth state.
 * 
 * Usage:
 *   import { useChildAuth } from '../../shared/src/hooks/useChildAuth'
 *   const { user, isAuthenticated, token } = useChildAuth()
 */

import { ChildAuthClient, SharedAuthState } from '../../../shared/src/utils/authSharing'

/**
 * Get current auth state from parent app
 */
export async function getParentAuthState(): Promise<SharedAuthState | null> {
  return ChildAuthClient.requestAuthState()
}

/**
 * Listen for auth state changes from parent
 */
export function subscribeToParentAuthChanges(
  callback: (state: SharedAuthState) => void
): () => void {
  return ChildAuthClient.onAuthStateChanged(callback)
}
