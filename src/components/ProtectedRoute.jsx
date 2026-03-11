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
            <div className="protected-screen">
                <div className="protected-card loading-card">
                    <div className="protected-spinner" />
                    <h2 className="protected-title">Verificando acceso</h2>
                    <p className="protected-text">
                        Estamos validando tu sesión y preparando tu billetera.
                    </p>
                </div>
            </div>
        );
    }

    if (!user) return <Navigate to="/login" replace />;

    if (!isAllowed) {
        return (
            <div className="protected-screen">
                <div className="protected-card denied-card">
                    <div className="protected-icon">!</div>

                    <div className="protected-badge">Acceso restringido</div>

                    <h2 className="protected-title">Acceso denegado</h2>

                    <p className="protected-text">
                        Este correo no está autorizado para ingresar a esta billetera virtual.
                    </p>

                    <div className="protected-email-box">
                        <span className="protected-label">Correo detectado</span>
                        <span className="protected-email">{user?.email || "-"}</span>
                    </div>

                    <div className="protected-actions">
                        <button className="protected-btn secondary" onClick={handleBackToLogin}>
                            Volver al login
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return <Outlet />;
}