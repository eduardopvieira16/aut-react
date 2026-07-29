export type AuthMode = "api" | "mock";

type RuntimeConfig = NonNullable<Window["__APP_CONFIG__"]>;

function getRuntimeConfig(): RuntimeConfig {
  return typeof window === "undefined" ? {} : window.__APP_CONFIG__ ?? {};
}

const runtimeConfig = getRuntimeConfig();
const rawAuthMode = runtimeConfig.AUTH_MODE ?? process.env.REACT_APP_AUTH_MODE;

function resolveAuthMode(): AuthMode {
  if (rawAuthMode === "api" || rawAuthMode === "mock") {
    return rawAuthMode;
  }

  if (rawAuthMode) {
    throw new Error(`AUTH_MODE inválido: ${rawAuthMode}`);
  }

  return process.env.NODE_ENV === "production" ? "api" : "mock";
}

function normalizeBaseUrl(value: string | undefined): string {
  const normalized = (value ?? "/api").trim();

  if (!normalized) {
    throw new Error("API_BASE_URL não pode ser vazio.");
  }

  return normalized.length > 1 && normalized.endsWith("/")
    ? normalized.slice(0, -1)
    : normalized;
}

function resolveBoolean(
  runtimeValue: string | boolean | undefined,
  buildTimeValue: string | undefined,
): boolean {
  const value = runtimeValue ?? buildTimeValue;

  if (typeof value === "boolean") {
    return value;
  }

  if (value === undefined || value === "false") {
    return false;
  }

  if (value === "true") {
    return true;
  }

  throw new Error(`Valor booleano inválido: ${value}`);
}

export const env = Object.freeze({
  authMode: resolveAuthMode(),
  apiBaseUrl: normalizeBaseUrl(
    runtimeConfig.API_BASE_URL ?? process.env.REACT_APP_API_BASE_URL,
  ),
  enableDevToolsDeterrent: resolveBoolean(
    runtimeConfig.ENABLE_DEVTOOLS_DETERRENT,
    process.env.REACT_APP_ENABLE_DEVTOOLS_DETERRENT,
  ),
});
