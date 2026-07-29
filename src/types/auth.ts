export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  roles: readonly string[];
}

export interface SignInCredentials {
  email: string;
  password: string;
}

export interface AuthSessionResponse {
  user: AuthUser;
}

export interface CsrfTokenResponse {
  csrfToken: string;
}
