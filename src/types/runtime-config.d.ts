export {};

declare global {
  interface Window {
    __APP_CONFIG__?: Readonly<{
      AUTH_MODE?: string;
      API_BASE_URL?: string;
      ENABLE_DEVTOOLS_DETERRENT?: string | boolean;
    }>;
  }
}
