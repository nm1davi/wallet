import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Icon from "./Icon.jsx";
import "./Layout.css";

const NAV = [
    { to: "/", label: "Inicio", icon: "home", end: true },
    { to: "/movimientos", label: "Movimientos", icon: "list" },
    { to: "/nuevo", label: "Nuevo", icon: "plus" },
    { to: "/planificar", label: "Planificar", icon: "target" },
    { to: "/analisis", label: "Análisis", icon: "chart" },
    { to: "/ajustes", label: "Ajustes", icon: "settings", railOnly: true },
];

function BrandMark() {
    return <img className="brand-mark" src="/favicon.svg" alt="" width="38" height="38" />;
}

export default function Layout() {
    const { logout, user } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate("/login");
    };

    return (
        <div className="shell">
            <aside className="rail">
                <div className="brand">
                    <BrandMark />
                    <span className="brand-name">Wallet</span>
                </div>

                <nav className="rail-nav" aria-label="Principal">
                    {NAV.map((item) => (
                        <NavLink key={item.to} to={item.to} end={item.end} className="rail-link">
                            <Icon name={item.icon} />
                            {item.label}
                        </NavLink>
                    ))}
                </nav>

                <div className="rail-foot">
                    {user?.email && <span className="rail-email" title={user.email}>{user.email}</span>}
                    <button type="button" className="rail-logout" onClick={handleLogout}>
                        <Icon name="logout" size={18} />
                        Cerrar sesión
                    </button>
                </div>
            </aside>

            <main className="content">
                <div className="topbar">
                    <div className="brand">
                        <BrandMark />
                        <span className="brand-name">Wallet</span>
                    </div>
                    <NavLink to="/ajustes" className="topbar-gear" aria-label="Ajustes">
                        <Icon name="settings" size={20} />
                    </NavLink>
                </div>

                <Outlet />
            </main>

            <nav className="tabbar" aria-label="Principal">
                {NAV.filter((item) => !item.railOnly).map((item) => (
                    <NavLink key={item.to} to={item.to} end={item.end} className="tab">
                        <Icon name={item.icon} size={22} />
                        <span>{item.label}</span>
                    </NavLink>
                ))}
            </nav>
        </div>
    );
}
