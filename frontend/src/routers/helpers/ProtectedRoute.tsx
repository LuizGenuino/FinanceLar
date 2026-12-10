import { useAppSelector } from "@/hooks/useRedux";
import type { Role } from "@/lib/types";
import type { RootState } from "@/store/store";
import { Navigate } from "react-router";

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
    return <Navigate to="/home" />;
  }

  if (unauthorizedRoles && unauthorizedRoles.includes(user.role as Role)) {
    return <Navigate to="/home" />;
  }

  return <Navigate to="/home" />;
};

export default ProtectedRoute;
