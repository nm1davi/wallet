import { Outlet, NavLink, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useEffect, useState } from "react";
import "./Layout.css";

export default function Layout() {
    const { logout, user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const [routing, setRouting] = useState(false);

    const handleLogout = async () => {
        await logout();
        navigate("/login");
    };

    // Transición al cambiar de ruta
    useEffect(() => {
        setRouting(true);
        const t = setTimeout(() => setRouting(false), 650); // duración visual
        return () => clearTimeout(t);
    }, [location.pathname]);

    return (
        <div className="app-shell">
            {/* Loader top */}
            <div className={`top-loader ${routing ? "on" : ""}`} />

            {/* Overlay blur + spinner */}
            <div className={`route-overlay ${routing ? "on" : ""}`}>
                <div className="route-overlay-card">
                    <div className="mini-spinner" />
                    <div className="route-overlay-text">Cargando…</div>
                </div>
            </div>

            <nav className="wallet-nav">
                <div className="brand">
                    <div className="brand-badge">
                        <img src="/Logo-Dashboard.png" alt="FM Wallet" className="brand-logo" />
                    </div>
                </div>

                <div className="nav-links">
                    <NavLink to="/" end className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
                        Dashboard
                    </NavLink>
                    <NavLink to="/movimientos" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
                        Movimientos
                    </NavLink>
                    <NavLink to="/nuevo" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
                        Nuevo
                    </NavLink>
                    <NavLink to="/ajustes" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
                        Ajustes
                    </NavLink>
                </div>

                <div className="nav-right">
                    {user?.email && (
                        <span className="user-chip" title={user.email}>
                            {user.email}
                        </span>
                    )}

                    <button className="logout-btn" onClick={handleLogout}>
                        Cerrar sesión
                    </button>
                </div>
            </nav>

            {/* Transición del contenido */}
            <main className={`app-content ${routing ? "routing" : ""}`}>
                <Outlet />
            </main>
        </div>
    );
}