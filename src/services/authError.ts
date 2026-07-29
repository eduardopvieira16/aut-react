export type AuthErrorCode =
  | "invalid_credentials"
  | "unauthenticated"
  | "rate_limited"
  | "csrf_failed"
  | "network_error"
  | "configuration_error"
  | "unexpected_error";

export class AuthError extends Error {
  constructor(
    public readonly code: AuthErrorCode,
    message: string,
    public readonly status?: number,
  ) {
    super(message);
    this.name = "AuthError";
  }
}

export function getAuthErrorMessage(error: unknown): string {
  if (!(error instanceof AuthError)) {
    return "Não foi possível concluir a autenticação. Tente novamente.";
  }

  switch (error.code) {
    case "invalid_credentials":
      return "E-mail ou senha inválidos.";
    case "rate_limited":
      return "Muitas tentativas de acesso. Aguarde antes de tentar novamente.";
    case "csrf_failed":
      return "A sessão de segurança expirou. Atualize a página e tente novamente.";
    case "network_error":
      return "Não foi possível conectar ao serviço de autenticação.";
    case "configuration_error":
      return "O serviço de autenticação não está configurado corretamente.";
    case "unauthenticated":
    case "unexpected_error":
    default:
      return "Não foi possível concluir a autenticação. Tente novamente.";
  }
}
