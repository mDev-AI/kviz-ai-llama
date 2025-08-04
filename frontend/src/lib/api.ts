import { useAuth } from '../context/AuthContext'

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api'

export async function apiFetch<T>(path: string, options: RequestInit = {}, token?: string | null): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    }
  })
  if (!res.ok) {
    const text = await res.text()
    let message = text
    try { message = JSON.parse(text).error || text } catch {}
    throw new Error(message || `HTTP ${res.status}`)
  }
  return res.json() as Promise<T>
}

// Hooks for convenience in components
export function useApi() {
  const { token } = useAuth()
  return {
    get: <T,>(path: string) => apiFetch<T>(path, {}, token),
    post: <T,>(path: string, body: unknown) => apiFetch<T>(path, { method: 'POST', body: JSON.stringify(body) }, token),
  }
}
