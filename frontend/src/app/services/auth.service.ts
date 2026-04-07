import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { msalInstance, loginRequest } from '../auth/msal-config';
import { AccountInfo, AuthenticationResult } from '@azure/msal-browser';

export interface User {
  userName: string;
  role: string;
  token: string;
  entraIdRoles: string[];
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:5067/api/auth';
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$: Observable<User | null> = this.currentUserSubject.asObservable();
  private msalInitialized = false;

  constructor(private http: HttpClient) {
    this.initMsal();
  }

  private async initMsal(): Promise<void> {
    try {
      await msalInstance.initialize();
      this.msalInitialized = true;
      console.log('[MSAL] ✅ MSAL initialized successfully');

      // Check if there's an existing session
      const storedUser = sessionStorage.getItem('user');
      if (storedUser) {
        try {
          const user: User = JSON.parse(storedUser);
          if (!this.isTokenExpired(user.token)) {
            this.currentUserSubject.next(user);
          } else {
            // Try to silently acquire a new token
            await this.trysilentTokenRefresh();
          }
        } catch {
          this.logout();
        }
      }
    } catch (error) {
      console.error('[MSAL] ❌ Initialization failed:', error);
    }
  }

  private async trysilentTokenRefresh(): Promise<void> {
    try {
      const accounts = msalInstance.getAllAccounts();
      if (accounts.length > 0) {
        const result = await msalInstance.acquireTokenSilent({
          ...loginRequest,
          account: accounts[0]
        });
        this.processEntraIdToken(result);
      } else {
        this.logout();
      }
    } catch {
      this.logout();
    }
  }

  get currentUserValue(): User | null {
    return this.currentUserSubject.value;
  }

  /**
   * Step 1: Validate credentials against the database (backend).
   * Returns a promise that resolves if DB auth succeeds.
   */
  validateCredentials(userName: string, password: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/login`, { userName, password });
  }

  /**
   * Step 2: After DB validation, trigger MSAL popup to authenticate with Entra ID.
   * Gets the token, prints it to console, extracts roles.
   */
  async loginWithEntraId(): Promise<User> {
    if (!this.msalInitialized) {
      await msalInstance.initialize();
      this.msalInitialized = true;
    }

    console.log('[EntraID] 🔐 Initiating Entra ID OIDC login popup...');

    try {
      const result: AuthenticationResult = await msalInstance.loginPopup(loginRequest);
      return this.processEntraIdToken(result);
    } catch (error) {
      console.error('[EntraID] ❌ Login popup failed:', error);
      throw error;
    }
  }

  /**
   * Process the Entra ID token: log it, extract roles, store user.
   */
  private processEntraIdToken(result: AuthenticationResult): User {
    const accessToken = result.accessToken;

    // ========================================
    // 🔑 PRINT THE ENTRA ID TOKEN TO CONSOLE
    // ========================================
    console.log('═══════════════════════════════════════════════════════');
    console.log('🔑 ENTRA ID ACCESS TOKEN:');
    console.log('═══════════════════════════════════════════════════════');
    console.log(accessToken);
    console.log('═══════════════════════════════════════════════════════');

    // Decode the token to extract claims
    const tokenPayload = this.decodeToken(accessToken);
    console.log('📋 TOKEN CLAIMS (decoded payload):');
    console.log(tokenPayload);

    // ========================================
    // 👤 EXTRACT ROLES FROM THE ENTRA ID TOKEN
    // ========================================
    const roles: string[] = tokenPayload?.roles || [];
    console.log('🎭 ROLES FROM ENTRA ID TOKEN:', roles);
    console.log('═══════════════════════════════════════════════════════');

    // Determine primary role
    const primaryRole = roles.includes('Administrator')
      ? 'Administrator'
      : roles.includes('ClinicalStaff')
        ? 'ClinicalStaff'
        : (roles.length > 0 ? roles[0] : 'Unknown');

    // Get username from token claims
    const userName = tokenPayload?.preferred_username
      || tokenPayload?.name
      || result.account?.username
      || 'Unknown';

    const user: User = {
      userName,
      role: primaryRole,
      token: accessToken,
      entraIdRoles: roles
    };

    // Store in sessionStorage and update subject
    sessionStorage.setItem('user', JSON.stringify(user));
    this.currentUserSubject.next(user);

    console.log(`[EntraID] ✅ Authenticated as "${userName}" with role "${primaryRole}"`);

    return user;
  }

  /**
   * Decode a JWT token to get the payload claims.
   */
  private decodeToken(token: string): any {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64).split('').map(c =>
          '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
        ).join('')
      );
      return JSON.parse(jsonPayload);
    } catch {
      console.error('[EntraID] Failed to decode token');
      return null;
    }
  }

  logout(): void {
    const accounts = msalInstance.getAllAccounts();
    if (accounts.length > 0 && this.msalInitialized) {
      msalInstance.logoutPopup({
        account: accounts[0],
        postLogoutRedirectUri: 'http://localhost:4200'
      }).catch(() => {});
    }
    sessionStorage.removeItem('user');
    this.currentUserSubject.next(null);
  }

  getToken(): string | null {
    return this.currentUserValue?.token ?? null;
  }

  getRole(): string | null {
    return this.currentUserValue?.role ?? null;
  }

  getRoles(): string[] {
    return this.currentUserValue?.entraIdRoles ?? [];
  }

  isAdmin(): boolean {
    return this.currentUserValue?.role === 'Administrator';
  }

  isAuthenticated(): boolean {
    const user = this.currentUserValue;
    if (!user || !user.token) return false;
    return !this.isTokenExpired(user.token);
  }

  private isTokenExpired(token: string): boolean {
    try {
      const payload = this.decodeToken(token);
      const expiry = payload.exp * 1000;
      return Date.now() >= expiry;
    } catch {
      return true;
    }
  }
}
