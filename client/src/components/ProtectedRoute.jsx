import { useAuth } from "../context/AuthContext.jsx";
import { Navigate, Outlet } from "react-router";

function ProtectedRoute() {
  const auth = useAuth();

  const loading = auth.loading;
  const user = auth.user;

  if (loading) {
    return <p>Loading...</p>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
}
export default ProtectedRoute;
