import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { authService } from "../services/authService";
import type {
  AuthStatus,
  AuthUser,
  SignInCredentials,
} from "../types/auth";

interface AuthStateContextValue {
  status: AuthStatus;
  user: AuthUser | null;
  isSignedIn: boolean;
}

interface AuthActionsContextValue {
  signIn(credentials: SignInCredentials): Promise<void>;
  signOut(): Promise<void>;
}

interface AuthProviderProps {
  children: ReactNode;
}

const AuthStateContext = createContext<AuthStateContextValue | undefined>(
  undefined,
);
const AuthActionsContext = createContext<AuthActionsContextValue | undefined>(
  undefined,
);

export function AuthProvider({ children }: AuthProviderProps): JSX.Element {
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    authService
      .getCurrentUser(controller.signal)
      .then((currentUser) => {
        if (!active) {
          return;
        }

        setUser(currentUser);
        setStatus(currentUser ? "authenticated" : "unauthenticated");
      })
      .catch((error: unknown) => {
        if (!active || (error instanceof DOMException && error.name === "AbortError")) {
          return;
        }

        setUser(null);
        setStatus("unauthenticated");
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  const signIn = useCallback(
    async (credentials: SignInCredentials): Promise<void> => {
      const authenticatedUser = await authService.signIn(credentials);
      setUser(authenticatedUser);
      setStatus("authenticated");
    },
    [],
  );

  const signOut = useCallback(async (): Promise<void> => {
    await authService.signOut();
    setUser(null);
    setStatus("unauthenticated");
  }, []);

  const stateValue = useMemo<AuthStateContextValue>(
    () => ({
      status,
      user,
      isSignedIn: status === "authenticated" && user !== null,
    }),
    [status, user],
  );

  const actionsValue = useMemo<AuthActionsContextValue>(
    () => ({ signIn, signOut }),
    [signIn, signOut],
  );

  return (
    <AuthStateContext.Provider value={stateValue}>
      <AuthActionsContext.Provider value={actionsValue}>
        {children}
      </AuthActionsContext.Provider>
    </AuthStateContext.Provider>
  );
}

export function useAuthState(): AuthStateContextValue {
  const context = useContext(AuthStateContext);

  if (!context) {
    throw new Error("useAuthState deve ser usado dentro de AuthProvider.");
  }

  return context;
}

export function useAuthActions(): AuthActionsContextValue {
  const context = useContext(AuthActionsContext);

  if (!context) {
    throw new Error("useAuthActions deve ser usado dentro de AuthProvider.");
  }

  return context;
}

export function useAuth(): AuthStateContextValue & AuthActionsContextValue {
  return {
    ...useAuthState(),
    ...useAuthActions(),
  };
}
