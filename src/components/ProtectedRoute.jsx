import { Navigate, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import "./ProtectedRoute.css";

export default function ProtectedRoute() {
    const { loading, user, isAllowed, logout } = useAuth();
    const navigate = useNavigate();

    const handleBackToLogin = async () => {
        try {
            await logout();
        } catch (error) {
            console.error("Error al cerrar sesión:", error);
        } finally {
            navigate("/login", { replace: true });
        }
    };

    if (loading) {
        return (
            <div className="gate">
                <div className="gate-card" role="status">
                    <div className="gate-spinner" />
                    <h2 className="gate-title">Verificando acceso</h2>
                    <p className="gate-text">Estamos validando tu sesión y preparando tu billetera.</p>
                </div>
            </div>
        );
    }

    if (!user) return <Navigate to="/login" replace />;

    if (!isAllowed) {
        return (
            <div className="gate">
                <div className="gate-card">
                    <h2 className="gate-title">Acceso denegado</h2>
                    <p className="gate-text">Este correo no está autorizado para ingresar a esta billetera.</p>
                    <p className="gate-email">{user.email || "-"}</p>
                    <button type="button" className="btn" onClick={handleBackToLogin}>
                        Volver al inicio de sesión
                    </button>
                </div>
            </div>
        );
    }

    return <Outlet />;
}
