/**
 * Admin authentication via Next.js API route.
 * Credentials are validated server-side from environment variables.
 * No Firestore query needed — no permissions issues.
 *
 * Session stored in sessionStorage:
 *   { email, name, loggedIn: true }
 */

const SESSION_KEY = 'admin_session'

export async function adminLogin(email, password) {
  const res = await fetch('/api/admin-login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })

  const data = await res.json()

  if (!res.ok) {
    throw new Error(data.error || 'Invalid admin credentials')
  }

  const session = { email: data.email, name: data.name, loggedIn: true }

  if (typeof window !== 'undefined') {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session))
  }

  return session
}

export function getAdminSession() {
  if (typeof window === 'undefined') return null
  try {
    const raw = sessionStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const session = JSON.parse(raw)
    return session?.loggedIn ? session : null
  } catch {
    return null
  }
}

export function clearAdminSession() {
  if (typeof window !== 'undefined') {
    sessionStorage.removeItem(SESSION_KEY)
  }
}
