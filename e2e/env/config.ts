// Framework file (see ../../framework-manifest.txt).
// Single source of truth for environment settings. Tests read `env`, never process.env directly.
//
// Values come from, highest precedence first: real environment variables, e2e/.env (git-ignored,
// local overrides and secrets), and the project file ../qa-project.env (committed). A blank value
// counts as unset, so it falls through to the next source (scripts/qa_config.py does the same).
import fs from 'fs';
import path from 'path';
import { config as loadEnvFile, parse } from 'dotenv';

loadEnvFile({ path: path.join(__dirname, '..', '.env'), quiet: true });

const projectFile = path.join(__dirname, '..', '..', 'qa-project.env');
if (fs.existsSync(projectFile)) {
  for (const [key, value] of Object.entries(parse(fs.readFileSync(projectFile)))) {
    if (!process.env[key]?.trim()) process.env[key] = value;
  }
}

function optional(name: string, fallback = ''): string {
  const value = process.env[name]?.trim();
  return value ? value : fallback;
}

function required(name: string): string {
  const value = optional(name);
  if (!value) {
    throw new Error(`${name} is not set. Set it in qa-project.env, e2e/.env or the environment.`);
  }
  return value;
}

function parseViewport(value: string): { width: number; height: number } {
  const match = /^(\d+)x(\d+)$/.exec(value);
  if (!match) throw new Error(`VIEWPORT must be WIDTHxHEIGHT, got "${value}".`);
  return { width: Number(match[1]), height: Number(match[2]) };
}

// Credentials for one role, from <PREFIX>_USERNAME and <PREFIX>_PASSWORD (for example STANDARD_,
// LOCKED_). Returns undefined when either is missing, so an app without sign-in needs none.
function credentials(prefix: string): { username: string; password: string } | undefined {
  const username = optional(`${prefix}_USERNAME`);
  const password = optional(`${prefix}_PASSWORD`);
  return username && password ? { username, password } : undefined;
}

function requireCredentials(prefix: string): { username: string; password: string } {
  const found = credentials(prefix);
  if (!found) {
    throw new Error(
      `${prefix}_USERNAME and ${prefix}_PASSWORD are not set. Set them in qa-project.env, e2e/.env or the environment.`,
    );
  }
  return found;
}

const rawBaseUrl = required('BASE_URL');

export const env = {
  name: optional('E2E_ENV', 'local'),
  projectName: required('PROJECT_NAME'),
  baseUrl: rawBaseUrl.endsWith('/') ? rawBaseUrl : `${rawBaseUrl}/`,
  origin: new URL(rawBaseUrl).origin,
  // Blank for an app without sign-in.
  loginPath: optional('LOGIN_PATH'),
  homePath: required('HOME_PATH'),
  viewport: parseViewport(optional('VIEWPORT', '1280x720')),
  clientStateKey: optional('CLIENT_STATE_KEY'),
  isCi: Boolean(process.env.CI),
  credentials,
  requireCredentials,
} as const;
