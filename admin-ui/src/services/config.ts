// Environment configuration with type safety
const getEnvVar = (key: keyof ImportMetaEnv): string => {
  const value = import.meta.env[key];
  if (value === undefined) {
    console.warn(`Environment variable ${key} is not set`);
  }
  return value || '';
};

export const config = {
  api: {
    baseUrl: getEnvVar('VITE_API_BASE_URL') || 'http://localhost:1337',
    timeout: 10000,
  },
  app: {
    name: getEnvVar('VITE_APP_NAME') || 'Political Accountability Admin',
    version: getEnvVar('VITE_APP_VERSION') || '1.0.0',
    env: getEnvVar('VITE_APP_ENV') || 'development',
  },
} as const;

// Runtime validation
export const validateConfig = () => {
  const required = ['VITE_API_BASE_URL'] as const;
  
  for (const key of required) {
    if (!import.meta.env[key]) {
      console.warn(`Required environment variable ${key} is not set`);
    }
  }

  console.log('🔧 App Configuration:', {
    environment: config.app.env,
    apiBaseUrl: config.api.baseUrl,
    appName: config.app.name,
  });
};

export type AppConfig = typeof config;