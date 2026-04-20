import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';

interface FirebaseAuthResponse {
  idToken: string;
  refreshToken: string;
  localId: string;
  email?: string;
}

interface FirebaseAuthSession extends FirebaseAuthResponse {
  issuedAt: number;
}

@Injectable({ providedIn: 'root' })
export class FirebaseAuthService {
  private readonly enabled = !!environment.firebase.authEnabled && !!environment.firebase.apiKey;
  private readonly storageKey = 'smart-campus:firebase-auth-session';

  isEnabled() {
    return this.enabled;
  }

  authEmail(loginId: string, role: string) {
    const normalized = loginId.trim().toLowerCase();
    if (normalized.includes('@')) {
      return normalized;
    }

    const safeLoginId = normalized.replace(/[^a-z0-9._-]+/g, '-');
    return `${safeLoginId}.${role}@smart-campus.app`;
  }

  getSession() {
    if (typeof window === 'undefined') {
      return null;
    }

    const raw = localStorage.getItem(this.storageKey);
    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw) as FirebaseAuthSession;
    } catch {
      localStorage.removeItem(this.storageKey);
      return null;
    }
  }

  getIdToken() {
    return this.getSession()?.idToken ?? '';
  }

  clearSession() {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(this.storageKey);
    }
  }

  async signIn(email: string, password: string) {
    if (!this.enabled || typeof fetch === 'undefined') {
      return null;
    }

    try {
      const response = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${environment.firebase.apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email,
            password,
            returnSecureToken: true,
          }),
        },
      );

      if (!response.ok) {
        return null;
      }

      const session = {
        ...await response.json() as FirebaseAuthResponse,
        issuedAt: Date.now(),
      };
      this.persistSession(session);
      return session;
    } catch {
      return null;
    }
  }

  async createUser(email: string, password: string) {
    if (!this.enabled || typeof fetch === 'undefined') {
      return null;
    }

    try {
      const response = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${environment.firebase.apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email,
            password,
            returnSecureToken: true,
          }),
        },
      );

      if (!response.ok) {
        return null;
      }

      return {
        ...await response.json() as FirebaseAuthResponse,
        issuedAt: Date.now(),
      };
    } catch {
      return null;
    }
  }

  private persistSession(session: FirebaseAuthSession) {
    if (typeof window !== 'undefined') {
      localStorage.setItem(this.storageKey, JSON.stringify(session));
    }
  }
}
