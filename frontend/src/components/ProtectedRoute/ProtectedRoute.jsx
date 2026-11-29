import { Navigate, Outlet } from "react-router";
import { useAuth } from "../../context/useAuth.js";

const ProtectedRoute = ({
  allowedRoles,
  requireSellerApproval = false,
}) => {
  const { isAuthenticated, loading, user } = useAuth();

  if (loading) {
    return null;
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/" replace />;
  }

  if (
    requireSellerApproval &&
    (user?.role !== "seller" || !user?.isApprovedByAdmin)
  ) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;