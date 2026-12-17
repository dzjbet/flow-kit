declare module "virtual:flow-api" {
  const api: Record<string, {
    name: string; types: string[]; optional: boolean; fallback?: string; description?: string;
  }[]>;
  export default api;
}
