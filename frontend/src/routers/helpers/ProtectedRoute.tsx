import { useAppSelector } from "@/hooks/useRedux";
import type { Role } from "@/lib/types";
import type { RootState } from "@/store/store";
import { Navigate, Outlet } from "react-router";

type ProtectedRouteProps = {
  allowedRoles?: Role[];
  unauthorizedRoles?: Role[];
};

const ProtectedRoute = ({
  allowedRoles,
  unauthorizedRoles,
}: ProtectedRouteProps) => {
  const { access_token, user } = useAppSelector(
    (state: RootState) => state.user,
  );

  if (!access_token || !user) {
    return <Navigate to="/login" />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role as Role)) {
    return <Navigate to="/unauthorized" />;
  }

  if (unauthorizedRoles && unauthorizedRoles.includes(user.role as Role)) {
    return <Navigate to="/unauthorized" />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
