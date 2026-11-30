import type { Category, Product } from '../types';

// The hosted Render API by default; set EXPO_PUBLIC_API_URL to use a local backend instead.
export const API_URL = (process.env.EXPO_PUBLIC_API_URL || 'https://fanuna-api.onrender.com/api').replace(/\/$/, '');
export class ApiError extends Error {
  constructor(message: string, public status: number) { super(message); }
}
let onUnauthorized = () => {};
export const setUnauthorizedHandler = (handler: () => void) => { onUnauthorized = handler; };
export async function request<T>(path: string, options: RequestInit = {}, token?: string): Promise<T> {
  const safe = !options.method || options.method === 'GET';
  // Render's free plan can take up to a minute to wake, so reads keep retrying for longer.
  const deadline = Date.now() + (safe ? 75000 : 60000);
  while (true) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), Math.min(60000, Math.max(1, deadline - Date.now())));
    let response: Response;
    let body: unknown;
    try {
      response = await fetch(`${API_URL}${path}`, { ...options, signal: controller.signal, headers: { Accept: 'application/json', ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) } });
      body = await response.json();
    } catch {
      if (safe && Date.now() < deadline) { await new Promise(resolve => setTimeout(resolve, 1000)); continue; }
      throw new ApiError('Cannot reach Fanuna. Check your internet connection and try again.', 0);
    } finally { clearTimeout(timer); }
    if (!response.ok) {
      // 502–504 come from the hosting gateway while the server is still starting.
      if (safe && response.status >= 502 && response.status <= 504 && Date.now() < deadline) { await new Promise(resolve => setTimeout(resolve, 2000)); continue; }
      if (response.status === 401 && token) onUnauthorized();
      const message = body && typeof body === 'object' && 'error' in body ? String(body.error) : `Request failed (${response.status}).`;
      throw new ApiError(message, response.status);
    }
    return body as T;
  }
}
export const normalizeProduct = (p: Product): Product => ({ ...p, category: p.category || '', images: p.images?.length ? p.images : p.imageUrl ? [p.imageUrl] : [] });
export async function fetchCatalog() {
  const [products, categories] = await Promise.all([request<Product[]>('/products'), request<Category[]>('/categories')]);
  return { products: products.map(normalizeProduct), categories };
}
export const money = (value: number) => `${new Intl.NumberFormat('fr-DZ', { maximumFractionDigits: 2 }).format(value)} DA`;
