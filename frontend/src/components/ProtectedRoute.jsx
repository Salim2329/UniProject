import { Navigate, Outlet } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";
import Loading from "./Loading.jsx";

export default function ProtectedRoute({ role, children }) {
  const { user, checking } = useAuth();

  if (checking) return <Loading />;
  if (!user) return <Navigate to="/login" replace />;
  if (role !== undefined && user.role !== role) {
    return <Navigate to="/dashboard" replace />;
  }

  return children ?? <Outlet />;
}