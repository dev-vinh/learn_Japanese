export const ENV = {
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api/v1',
  CDN_BASE_URL: import.meta.env.VITE_CDN_BASE_URL ?? 'https://cdn.tenmiencuaban.com',
} as const;
