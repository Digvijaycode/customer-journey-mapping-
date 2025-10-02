import { Navigate } from "react-router-dom";

function ProtectedRoute({ children, adminOnly = false }) {
  const isLoggedIn = localStorage.getItem("loggedIn") === "true";
  const isAdmin = localStorage.getItem("adminLoggedIn") === "true";

  if (!isLoggedIn && !isAdmin) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && !isAdmin) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default ProtectedRoute;