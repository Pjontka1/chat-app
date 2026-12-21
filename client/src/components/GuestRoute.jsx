import { useAuth } from "../context/AuthContext.jsx";
import { Navigate, Outlet } from "react-router";

function GuestRoute() {
  const auth = useAuth();

  const loading = auth.loading;
  const user = auth.user;

  if (loading) {
    return <p>Loading...</p>;
  }

  if (user) {
    return <Navigate to="/" replace />;
  }
  return <Outlet />;
}
export default GuestRoute;
