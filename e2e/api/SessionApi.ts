import type { APIRequestContext } from '@playwright/test';
import { ApiClient } from './ApiClient';

// The only server endpoint the SecureBank UI calls: the session check.
export class SessionApi {
  private readonly client: ApiClient;

  constructor(request: APIRequestContext) {
    this.client = new ApiClient(request);
  }

  getSession() {
    return this.client.get('/api/auth/get-session');
  }
}
