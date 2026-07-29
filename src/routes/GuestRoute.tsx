import { Navigate, Outlet } from "react-router-dom";
import { useAuthState } from "../context/AuthContext";
import { LoadingScreen } from "./RouteFeedback";

export default function GuestRoute(): JSX.Element {
  const { status } = useAuthState();

  if (status === "loading") {
    return <LoadingScreen message="Carregando autenticação..." />;
  }

  return status === "authenticated" ? (
    <Navigate to="/home" replace />
  ) : (
    <Outlet />
  );
}
