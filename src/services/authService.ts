import { env } from "../config/env";
import type {
  AuthSessionResponse,
  AuthUser,
  CsrfTokenResponse,
  SignInCredentials,
} from "../types/auth";
import { AuthError } from "./authError";

export interface AuthService {
  getCurrentUser(signal?: AbortSignal): Promise<AuthUser | null>;
  signIn(credentials: SignInCredentials): Promise<AuthUser>;
  signOut(): Promise<void>;
}

const JSON_HEADERS = {
  Accept: "application/json",
  "Content-Type": "application/json",
} as const;

let csrfToken: string | null = null;
let csrfRequest: Promise<string> | null = null;

function buildApiUrl(path: string): string {
  return `${env.apiBaseUrl}${path}`;
}

async function parseJson<T>(response: Response): Promise<T> {
  try {
    return (await response.json()) as T;
  } catch {
    throw new AuthError(
      "unexpected_error",
      "O servidor retornou uma resposta inválida.",
      response.status,
    );
  }
}

function isAuthUser(value: unknown): value is AuthUser {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Partial<AuthUser>;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.email === "string" &&
    typeof candidate.displayName === "string" &&
    Array.isArray(candidate.roles) &&
    candidate.roles.every((role) => typeof role === "string")
  );
}

async function parseSessionResponse(response: Response): Promise<AuthUser> {
  const payload = await parseJson<Partial<AuthSessionResponse>>(response);

  if (!isAuthUser(payload.user)) {
    throw new AuthError(
      "unexpected_error",
      "O servidor retornou uma sessão inválida.",
      response.status,
    );
  }

  return payload.user;
}

function mapHttpError(response: Response, operation: "session" | "signin" | "signout"): AuthError {
  if (response.status === 401) {
    return new AuthError(
      operation === "signin" ? "invalid_credentials" : "unauthenticated",
      "A autenticação não foi aceita.",
      response.status,
    );
  }

  if (response.status === 403) {
    return new AuthError(
      "csrf_failed",
      "A validação CSRF falhou.",
      response.status,
    );
  }

  if (response.status === 429) {
    return new AuthError(
      "rate_limited",
      "O limite de tentativas foi excedido.",
      response.status,
    );
  }

  return new AuthError(
    "unexpected_error",
    "O serviço de autenticação retornou um erro.",
    response.status,
  );
}

async function fetchWithNetworkHandling(
  input: RequestInfo,
  init: RequestInit,
): Promise<Response> {
  try {
    return await fetch(input, init);
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }

    throw new AuthError(
      "network_error",
      "Falha de comunicação com o serviço de autenticação.",
    );
  }
}

async function requestCsrfToken(signal?: AbortSignal): Promise<string> {
  const response = await fetchWithNetworkHandling(buildApiUrl("/auth/csrf"), {
    method: "GET",
    credentials: "include",
    headers: { Accept: "application/json" },
    signal,
  });

  if (!response.ok) {
    throw mapHttpError(response, "session");
  }

  const payload = await parseJson<CsrfTokenResponse>(response);

  if (!payload.csrfToken) {
    throw new AuthError(
      "configuration_error",
      "O endpoint CSRF não retornou um token.",
    );
  }

  csrfToken = payload.csrfToken;
  return payload.csrfToken;
}

async function ensureCsrfToken(signal?: AbortSignal): Promise<string> {
  if (csrfToken) {
    return csrfToken;
  }

  if (!csrfRequest) {
    csrfRequest = requestCsrfToken(signal).finally(() => {
      csrfRequest = null;
    });
  }

  return csrfRequest;
}

const apiAuthService: AuthService = {
  async getCurrentUser(signal?: AbortSignal): Promise<AuthUser | null> {
    await ensureCsrfToken();

    const response = await fetchWithNetworkHandling(buildApiUrl("/auth/session"), {
      method: "GET",
      credentials: "include",
      headers: { Accept: "application/json" },
      signal,
    });

    if (response.status === 401) {
      return null;
    }

    if (!response.ok) {
      throw mapHttpError(response, "session");
    }

    return parseSessionResponse(response);
  },

  async signIn(credentials: SignInCredentials): Promise<AuthUser> {
    const token = await ensureCsrfToken();
    const response = await fetchWithNetworkHandling(buildApiUrl("/auth/session"), {
      method: "POST",
      credentials: "include",
      headers: {
        ...JSON_HEADERS,
        "X-CSRF-Token": token,
      },
      body: JSON.stringify(credentials),
    });

    if (!response.ok) {
      throw mapHttpError(response, "signin");
    }

    const user = await parseSessionResponse(response);

    // Força a obtenção de um token associado à nova sessão no próximo mutation.
    csrfToken = null;

    return user;
  },

  async signOut(): Promise<void> {
    const token = await ensureCsrfToken();
    const response = await fetchWithNetworkHandling(buildApiUrl("/auth/session"), {
      method: "DELETE",
      credentials: "include",
      headers: {
        Accept: "application/json",
        "X-CSRF-Token": token,
      },
    });

    if (!response.ok && response.status !== 401) {
      throw mapHttpError(response, "signout");
    }

    csrfToken = null;
  },
};

const MOCK_SESSION_KEY = "auth-react:mock-session";

function readMockSession(): AuthUser | null {
  try {
    const serialized = sessionStorage.getItem(MOCK_SESSION_KEY);

    if (!serialized) {
      return null;
    }

    const parsed = JSON.parse(serialized) as unknown;

    if (!isAuthUser(parsed)) {
      sessionStorage.removeItem(MOCK_SESSION_KEY);
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

function writeMockSession(user: AuthUser | null): void {
  try {
    if (user) {
      sessionStorage.setItem(MOCK_SESSION_KEY, JSON.stringify(user));
    } else {
      sessionStorage.removeItem(MOCK_SESSION_KEY);
    }
  } catch {
    // O modo mock continua funcional mesmo quando o armazenamento está bloqueado.
  }
}

function createMockUser(email: string): AuthUser {
  const normalizedEmail = email.trim().toLowerCase();
  const localPart = normalizedEmail.split("@")[0] || "Usuário";
  const displayName = localPart
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

  return {
    id: `mock:${normalizedEmail}`,
    email: normalizedEmail,
    displayName: displayName || "Usuário",
    roles: ["user"],
  };
}

function assertMockModeAllowed(): void {
  if (process.env.NODE_ENV === "production") {
    throw new AuthError(
      "configuration_error",
      "O modo mock não pode ser utilizado em produção.",
    );
  }
}

const mockAuthService: AuthService = {
  async getCurrentUser(): Promise<AuthUser | null> {
    assertMockModeAllowed();
    return readMockSession();
  },

  async signIn(credentials: SignInCredentials): Promise<AuthUser> {
    assertMockModeAllowed();

    const user = createMockUser(credentials.email);
    writeMockSession(user);
    return user;
  },

  async signOut(): Promise<void> {
    assertMockModeAllowed();
    writeMockSession(null);
  },
};

export const authService: AuthService =
  env.authMode === "api" ? apiAuthService : mockAuthService;
