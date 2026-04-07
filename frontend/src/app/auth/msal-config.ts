import { PublicClientApplication, Configuration, LogLevel } from '@azure/msal-browser';

// !! REPLACE these with your actual Azure App Registration values !!
const CLIENT_ID = '<YOUR_CLIENT_ID>';
const TENANT_ID = '<YOUR_TENANT_ID>';

export const msalConfig: Configuration = {
  auth: {
    clientId: CLIENT_ID,
    authority: `https://login.microsoftonline.com/${TENANT_ID}`,
    redirectUri: 'http://localhost:4200',
    postLogoutRedirectUri: 'http://localhost:4200'
  },
  cache: {
    cacheLocation: 'sessionStorage'
  },
  system: {
    loggerOptions: {
      loggerCallback: (level, message, containsPii) => {
        if (containsPii) return;
        switch (level) {
          case LogLevel.Error:
            console.error('[MSAL]', message);
            break;
          case LogLevel.Warning:
            console.warn('[MSAL]', message);
            break;
          case LogLevel.Info:
            console.info('[MSAL]', message);
            break;
          case LogLevel.Verbose:
            console.debug('[MSAL]', message);
            break;
        }
      },
      logLevel: LogLevel.Info,
      piiLoggingEnabled: false
    }
  }
};

// The scope your API is exposing — must match Entra ID "Expose an API" configuration
export const loginRequest = {
  scopes: [`api://${CLIENT_ID}/default-scope`]
};

// Create the MSAL instance
export const msalInstance = new PublicClientApplication(msalConfig);
