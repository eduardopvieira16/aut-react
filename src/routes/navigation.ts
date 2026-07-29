export interface AuthLocationState {
  from?: {
    pathname?: string;
    search?: string;
    hash?: string;
  };
}

export function getSafeRedirectPath(
  state: AuthLocationState | null | undefined,
  fallback = "/home",
): string {
  const pathname = state?.from?.pathname;

  if (
    !pathname ||
    !pathname.startsWith("/") ||
    pathname.startsWith("//") ||
    pathname.includes("\\")
  ) {
    return fallback;
  }

  return `${pathname}${state?.from?.search ?? ""}${state?.from?.hash ?? ""}`;
}
