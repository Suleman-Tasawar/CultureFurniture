import { Navigate, useLocation } from "react-router-dom";
import { authClient } from "../lib/auth-client";

export default function ProtectedRoute({
  children,
  requireAdmin = false,
}: {
  children: React.ReactNode;
  requireAdmin?: boolean;
}) {
  const location = useLocation();
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-deep border-t-brass" />
      </div>
    );
  }

  if (!session?.user) {
    return <Navigate to="/auth" state={{ from: location.pathname }} replace />;
  }

  const role = (session.user as { role?: string }).role;
  if (requireAdmin && role !== "admin") {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}
