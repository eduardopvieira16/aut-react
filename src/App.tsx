import { env } from "./config/env";
import { AuthProvider } from "./context/AuthContext";
import AuthRoutes from "./routes/AuthRoutes";
import { useDevToolsDeterrent } from "./security/useDevToolsDeterrent";
import GlobalStyle from "./styles/styleGlobal";

export default function App(): JSX.Element {
  useDevToolsDeterrent({
    enabled: env.enableDevToolsDeterrent,
    blockContextMenu: true,
  });

  return (
    <AuthProvider>
      <GlobalStyle />
      <AuthRoutes />
    </AuthProvider>
  );
}
