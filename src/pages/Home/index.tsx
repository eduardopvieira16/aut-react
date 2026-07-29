import { useRef, useState } from "react";
import {
  useAuthActions,
  useAuthState,
} from "../../context/AuthContext";
import { getAuthErrorMessage } from "../../services/authError";
import {
  Button,
  Container,
  Content,
  ErrorMessage,
  Identity,
  Title,
} from "./styles";

export default function Home(): JSX.Element {
  const { user } = useAuthState();
  const { signOut } = useAuthActions();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [error, setError] = useState("");
  const signingOutRef = useRef(false);

  const handleSignOut = async (): Promise<void> => {
    if (signingOutRef.current) {
      return;
    }

    signingOutRef.current = true;
    setError("");
    setIsSigningOut(true);

    try {
      await signOut();
    } catch (signOutError: unknown) {
      setError(getAuthErrorMessage(signOutError));
    } finally {
      signingOutRef.current = false;
      setIsSigningOut(false);
    }
  };

  return (
    <Container>
      <Content>
        <Title>Autenticação concluída</Title>
        <Identity>
          {user?.displayName}
          <small>{user?.email}</small>
        </Identity>

        {error && <ErrorMessage role="alert">{error}</ErrorMessage>}

        <Button
          type="button"
          onClick={handleSignOut}
          disabled={isSigningOut}
        >
          {isSigningOut ? "Encerrando..." : "Sair"}
        </Button>
      </Content>
    </Container>
  );
}
