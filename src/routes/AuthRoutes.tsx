import { Navigate, Route, Routes } from "react-router-dom";
import Forbidden from "../pages/Forbidden";
import Home from "../pages/Home";
import SignIn from "../pages/SignIn";
import GuestRoute from "./GuestRoute";
import RequireAuth from "./RequireAuth";

export default function AuthRoutes(): JSX.Element {
  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route path="/" element={<SignIn />} />
      </Route>

      <Route element={<RequireAuth />}>
        <Route path="/home" element={<Home />} />
        <Route path="/forbidden" element={<Forbidden />} />
      </Route>

      <Route path="/signin" element={<Navigate to="/" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
