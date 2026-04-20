import fs from 'node:fs';
import path from 'node:path';

const environmentPath = path.resolve('src/environments/environment.prod.ts');
const environmentFile = fs.readFileSync(environmentPath, 'utf8');
const apiKeyMatch = environmentFile.match(/apiKey:\s*'([^']+)'/);
const authEnabledMatch = environmentFile.match(/authEnabled:\s*(true|false)/);
const apiKey = apiKeyMatch?.[1] ?? '';
const authEnabled = authEnabledMatch?.[1] === 'true';

if (!authEnabled || !apiKey) {
  console.error('Firebase Auth is not enabled in src/environments/environment.prod.ts');
  process.exit(1);
}

const serverFile = fs.readFileSync(path.resolve('server/server.js'), 'utf8');
const match = serverFile.match(/const defaultDb = (\{[\s\S]*?\n\});\n\nfunction ensureDb/);

if (!match) {
  console.error('Unable to read seeded smart-campus database from server/server.js');
  process.exit(1);
}

const db = Function(`return ${match[1]}`)();
const accounts = Array.isArray(db.accounts) ? db.accounts : [];

function authEmail(loginId, role) {
  const normalized = String(loginId).trim().toLowerCase();
  if (normalized.includes('@')) {
    return normalized;
  }

  const safeLoginId = normalized.replace(/[^a-z0-9._-]+/g, '-');
  return `${safeLoginId}.${role}@smart-campus.app`;
}

let created = 0;
let existing = 0;
let failed = 0;

for (const account of accounts) {
  const response = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: authEmail(account.loginId, account.role),
      password: account.password,
      returnSecureToken: true,
    }),
  });

  const payload = await response.json();
  if (response.ok) {
    created += 1;
    continue;
  }

  if (payload?.error?.message === 'EMAIL_EXISTS') {
    existing += 1;
    continue;
  }

  failed += 1;
  console.error(`Failed for ${account.role}:${account.loginId} -> ${payload?.error?.message ?? 'UNKNOWN_ERROR'}`);
}

console.log(JSON.stringify({ created, existing, failed, total: accounts.length }, null, 2));
