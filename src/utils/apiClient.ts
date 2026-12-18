const API_BASE_STORAGE_KEY = 'sumino_api_base_url';

export function getApiBaseUrl(): string {
  try {
    const saved = localStorage.getItem(API_BASE_STORAGE_KEY)?.trim();
    if (saved) return saved.replace(/\/+$/, '');
  } catch {
    // ignore storage errors
  }
  const envBase = (import.meta as any).env?.VITE_API_BASE_URL;
  if (typeof envBase === 'string' && envBase.trim()) {
    return envBase.trim().replace(/\/+$/, '');
  }
  return '';
}

export function setApiBaseUrl(url: string): void {
  try {
    const cleaned = url.trim().replace(/\/+$/, '');
    if (cleaned) {
      localStorage.setItem(API_BASE_STORAGE_KEY, cleaned);
    } else {
      localStorage.removeItem(API_BASE_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export function resolveApiUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const base = getApiBaseUrl();
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return base ? `${base}${normalizedPath}` : normalizedPath;
}

export interface SafeFetchResult<T = any> {
  ok: boolean;
  data?: T;
  isStaticHosting?: boolean;
  status?: number;
  error?: string;
}

/**
 * Safely calls an API endpoint and verifies the response is actually JSON
 * (preventing Netlify/static SPA fallback HTML from throwing JSON parse errors).
 */
export async function safeApiFetchJson<T = any>(
  path: string,
  options?: RequestInit
): Promise<SafeFetchResult<T>> {
  const url = resolveApiUrl(path);
  try {
    const res = await fetch(url, options);
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    const rawText = await res.text().catch(() => '');
    const trimmed = rawText.trim();

    if (!contentType.includes('application/json')) {
      const looksLikeHtml =
        trimmed.startsWith('<!') || trimmed.toLowerCase().startsWith('<html');
      return {
        ok: false,
        status: res.status,
        isStaticHosting: looksLikeHtml || res.status === 404 || res.status === 405 || trimmed.length === 0,
        error: looksLikeHtml
          ? 'Backend API server is not attached to this static hosting URL'
          : `Unexpected non-JSON response (${res.status})`
      };
    }

    let data: any = null;
    if (trimmed.length > 0) {
      try {
        data = JSON.parse(trimmed);
      } catch {
        return {
          ok: false,
          status: res.status,
          isStaticHosting: res.status === 404 || res.status === 405,
          error: `Invalid JSON response (${res.status})`
        };
      }
    }

    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        isStaticHosting: res.status === 404 || res.status === 405 || trimmed.length === 0,
        data,
        error: (data && (data.error || data.message)) || `Request failed (${res.status})`
      };
    }

    if (data === null) {
      return {
        ok: false,
        status: res.status,
        isStaticHosting: true,
        error: 'Empty JSON response from server'
      };
    }

    return { ok: true, status: res.status, data };
  } catch (err: any) {
    return {
      ok: false,
      isStaticHosting: true,
      error: err?.message || 'Network request failed'
    };
  }
}
