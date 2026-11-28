import type { APIRequestContext, APIResponse } from '@playwright/test';
import { env } from '../env/config';

// Thin wrapper over Playwright's request context. Paths are relative to the site origin, not /bank/.
export class ApiClient {
  constructor(private readonly request: APIRequestContext) {}

  async get(path: string): Promise<APIResponse> {
    return this.request.get(new URL(path, env.origin).toString());
  }
}
