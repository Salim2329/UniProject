import { Navigate, Outlet, useLocation } from "react-router-dom";
import { PageLoader } from "../../components/ui/index.js";
import { homePathFor, useAuth } from "./authContext.js";

export default function RequireAuth({ role }) {
  const { user, checking } = useAuth();
  const location = useLocation();

  if (checking) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (role && user.role !== role) return <Navigate to={homePathFor(user)} replace />;

  return <Outlet />;
}
