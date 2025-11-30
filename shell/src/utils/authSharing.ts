/**
 * Cross-window Auth Sharing for Iframe-based Microfrontends
 * 
 * Parent (Shell) sends auth state changes to child iframes via postMessage.
 * Child iframes listen for auth updates and can request current auth state.
 * 
 * Message Types:
 * - AUTH_STATE_CHANGED: Parent broadcasts new auth state
 * - AUTH_STATE_REQUEST: Child requests current auth state
 * - AUTH_STATE_RESPONSE: Parent responds with current auth state
 */

export interface AuthMessage {
  type: 'AUTH_STATE_CHANGED' | 'AUTH_STATE_REQUEST' | 'AUTH_STATE_RESPONSE';
  payload?: any;
}

export interface SharedAuthState {
  isAuthenticated: boolean;
  user: {
    id: string;
    email: string;
    name: string;
    role: 'user' | 'admin';
  } | null;
  permissions: string[];
  token: string | null;
}

/**
 * Parent Window (Shell) API
 * Call this from shell app to broadcast auth state to all child iframes
 */
export const ParentAuthBroadcaster = {
  /**
   * Broadcast current auth state to all child iframes
   */
  broadcastAuthState(authState: SharedAuthState) {
    const iframes = document.querySelectorAll('iframe');
    iframes.forEach((iframe) => {
      try {
        const targetOrigin = this.getIframeOrigin(iframe);
        iframe.contentWindow?.postMessage(
          {
            type: 'AUTH_STATE_CHANGED',
            payload: authState,
          } as AuthMessage,
          targetOrigin
        );
      } catch (err) {
        console.warn('Failed to post message to iframe:', err);
      }
    });
  },

  /**
   * Handle requests from child iframes for current auth state
   */
  setupRequestHandler(getCurrentAuthState: () => SharedAuthState) {
    window.addEventListener('message', (event) => {
      // Validate origin for security
      if (!this.isValidChildOrigin(event.origin)) return;

      const message = event.data as AuthMessage;

      if (message.type === 'AUTH_STATE_REQUEST') {
        const authState = getCurrentAuthState();
        (event.source as any)?.postMessage(
          {
            type: 'AUTH_STATE_RESPONSE',
            payload: authState,
          } as AuthMessage,
          event.origin
        );
      }
    });
  },

  /**
   * Extract origin from iframe src attribute
   */
  getIframeOrigin(iframe: HTMLIFrameElement): string {
    const src = iframe.src || iframe.getAttribute('data-src');
    if (!src) return '*';
    
    try {
      const url = new URL(src);
      return `${url.protocol}//${url.host}`;
    } catch {
      return '*';
    }
  },

  /**
   * Validate that origin is from a known child MFE
   * Add your child app origins here
   */
  isValidChildOrigin(origin: string): boolean {
    const allowedOrigins = [
      'http://localhost:5001', // user-ui dev
      'http://localhost:5002', // admin-ui dev
      window.location.origin,   // same origin (production)
      // Add production origins here
      // 'https://yourdomain.com/user-ui',
      // 'https://yourdomain.com/admin-ui',
    ];
    return allowedOrigins.includes(origin);
  },
};

/**
 * Child Window (MFE) API
 * Call this from user-ui or admin-ui apps to access parent's auth state
 */
export const ChildAuthClient = {
  /**
   * Request current auth state from parent
   * Returns a Promise that resolves with auth state
   */
  async requestAuthState(): Promise<SharedAuthState | null> {
    return new Promise((resolve) => {
      const timeout = setTimeout(() => {
        resolve(null); // Timeout after 2 seconds
      }, 2000);

      const handler = (event: MessageEvent) => {
        if (event.data?.type === 'AUTH_STATE_RESPONSE') {
          clearTimeout(timeout);
          window.removeEventListener('message', handler);
          resolve(event.data.payload as SharedAuthState);
        }
      };

      window.addEventListener('message', handler);
      window.parent.postMessage(
        { type: 'AUTH_STATE_REQUEST' } as AuthMessage,
        '*'
      );
    });
  },

  /**
   * Listen for auth state changes from parent
   * Callback is called whenever auth state changes
   */
  onAuthStateChanged(
    callback: (authState: SharedAuthState) => void
  ): () => void {
    const handler = (event: MessageEvent) => {
      if (event.data?.type === 'AUTH_STATE_CHANGED') {
        callback(event.data.payload as SharedAuthState);
      }
    };

    window.addEventListener('message', handler);

    // Return unsubscribe function
    return () => {
      window.removeEventListener('message', handler);
    };
  },

  /**
   * Get auth token from parent (for API calls)
   */
  async getAuthToken(): Promise<string | null> {
    const authState = await this.requestAuthState();
    return authState?.token || null;
  },

  /**
   * Check if user is authenticated
   */
  async isAuthenticated(): Promise<boolean> {
    const authState = await this.requestAuthState();
    return authState?.isAuthenticated || false;
  },

  /**
   * Get current user
   */
  async getCurrentUser(): Promise<SharedAuthState['user']> {
    const authState = await this.requestAuthState();
    return authState?.user || null;
  },

  /**
   * Check if user has permission
   */
  async hasPermission(permissionName: string): Promise<boolean> {
    const authState = await this.requestAuthState();
    return authState?.permissions.includes(permissionName) || false;
  },
};

export default {
  ParentAuthBroadcaster,
  ChildAuthClient,
};
