import { Navigate, useLocation } from "react-router-dom";
import { useJobex } from "./ui";

export function homeFor(user) {
  return user?.role === "freelancer" ? "/freelancer" : "/client";
}

export function RequireAccess({ role, children }) {
  const { user } = useJobex();
  const location = useLocation();
  const signedIn = Boolean(user && localStorage.getItem("jobex-token"));
  if (!signedIn) {
    return <Navigate to="/sign-in" replace state={{ from: location.pathname + location.search }} />;
  }
  if (role && user.role !== role) {
    return <Navigate to={homeFor(user)} replace />;
  }
  return children;
}
