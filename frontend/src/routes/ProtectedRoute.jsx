import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function ProtectedRoute({ roles }) {
    const { isAuthenticated, role } = useAuth();
    const location = useLocation();

    if (!isAuthenticated) {
        const checkout = /^\/events\/(\d+)\/checkout$/.exec(location.pathname);
        return <Navigate to="/login" replace state={checkout ? {
            from: location.pathname,
            intent: "purchase",
            eventId: checkout[1],
        } : { from: location.pathname }} />;
    }

    if (roles && !roles.includes(role)) {
        const safeHome = role === "scanAgent" ? "/scan-agent" : role === "participant" ? "/user" : "/";
        return <Navigate to={safeHome} replace />;
    }

    return <Outlet />;
}
