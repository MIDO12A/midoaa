const KEY = 'admin_auth';

export function isAuthed(): boolean {
  return localStorage.getItem(KEY) === '1';
}

export function login(identifier: string, password: string): { ok: boolean; errorKey?: string } {
  const id = identifier.trim().toLowerCase();
  // Demo credentials — replace with your real auth provider.
  const validId = id === 'admin@ahla.live' || id === 'admin' || id === '10000';
  if (!validId || password !== 'admin123') {
    return { ok: false, errorKey: 'login.error' };
  }
  localStorage.setItem(KEY, '1');
  return { ok: true };
}

export function logout() {
  localStorage.removeItem(KEY);
}
