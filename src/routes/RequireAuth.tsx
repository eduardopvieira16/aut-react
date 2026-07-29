import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuthState } from "../context/AuthContext";
import { LoadingScreen } from "./RouteFeedback";

interface RequireAuthProps {
  allowedRoles?: readonly string[];
}

export default function RequireAuth({
  allowedRoles,
}: RequireAuthProps): JSX.Element {
  const location = useLocation();
  const { status, user } = useAuthState();

  if (status === "loading") {
    return <LoadingScreen message="Verificando sessão..." />;
  }

  if (status !== "authenticated" || !user) {
    return (
      <Navigate
        to="/"
        replace
        state={{
          from: {
            pathname: location.pathname,
            search: location.search,
            hash: location.hash,
          },
        }}
      />
    );
  }

  const hasRequiredRole =
    !allowedRoles?.length ||
    allowedRoles.some((requiredRole) => user.roles.includes(requiredRole));

  if (!hasRequiredRole) {
    return <Navigate to="/forbidden" replace />;
  }

  return <Outlet />;
}
