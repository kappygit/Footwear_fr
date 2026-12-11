function resolveApiBaseUrl(value: string | undefined): string {
  const baseUrl = value?.trim() || '/';
  if (baseUrl.startsWith('/')) {
    return baseUrl;
  }

  try {
    const url = new URL(baseUrl);
    if (url.protocol === 'http:' || url.protocol === 'https:') {
      return url.toString();
    }
  } catch {
    // Report invalid configuration below.
  }

  throw new Error('VITE_API_BASE_URL must be a relative path or an HTTP(S) URL.');
}

export const appConfig = Object.freeze({
  apiBaseUrl: resolveApiBaseUrl(import.meta.env.VITE_API_BASE_URL),
});
