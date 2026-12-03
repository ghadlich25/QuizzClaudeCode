export function getAppUrl(): string {
  const fromEnv = import.meta.env.VITE_APP_URL;
  if (fromEnv) return fromEnv;
  return new URL(import.meta.env.BASE_URL, window.location.origin).toString();
}
