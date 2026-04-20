import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { FirebaseAuthService } from './firebase-auth.service';

@Injectable({ providedIn: 'root' })
export class FirebaseDbService {
  private readonly enabled = !!environment.firebase.enabled && !!environment.firebase.databaseUrl;
  private readonly baseUrl = environment.firebase.databaseUrl.replace(/\/$/, '');

  constructor(private firebaseAuth: FirebaseAuthService) {}

  isEnabled() {
    return this.enabled;
  }

  async loadDatabase<T extends Record<string, unknown>>() {
    if (!this.enabled || typeof fetch === 'undefined') {
      return null;
    }

    try {
      const response = await fetch(this.resourceUrl('smart-campus'));
      if (!response.ok) {
        return null;
      }
      return await response.json() as T | null;
    } catch {
      return null;
    }
  }

  async writeResource(key: string, value: unknown) {
    if (!this.enabled || typeof fetch === 'undefined') {
      return false;
    }

    try {
      const response = await fetch(this.resourceUrl(`smart-campus/${key}`), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(value),
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  async upsertResourceItem(resource: string, id: string, value: unknown) {
    if (!this.enabled || typeof fetch === 'undefined') {
      return false;
    }

    try {
      const response = await fetch(this.resourceUrl(`smart-campus/${resource}/${id}`), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(value),
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  private resourceUrl(path: string) {
    const token = this.firebaseAuth.getIdToken();
    const url = new URL(`${this.baseUrl}/${path}.json`);
    if (token) {
      url.searchParams.set('auth', token);
    }
    return url.toString();
  }
}
