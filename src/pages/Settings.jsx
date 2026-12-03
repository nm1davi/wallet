import { useAuth } from "../context/AuthContext.jsx";
import Icon from "../components/Icon.jsx";
import "./Settings.css";

const TIPS = [
    "Usá una contraseña única y guardala en un gestor.",
    "Cerrá sesión si compartís la computadora.",
    "Revisá tus movimientos una vez al mes para detectar gastos raros.",
];

const SOON = [
    { icon: "sparkles", title: "Categorías personalizadas", desc: "Creá tus propios rubros y organizá mejor." },
    { icon: "settings", title: "Preferencias del inicio", desc: "Elegí qué datos y gráficos ver primero." },
    { icon: "pencil", title: "Editar movimientos", desc: "Corregí un monto, una fecha o una nota sin borrar y volver a cargar." },
];

export default function Settings() {
    const { user, logout } = useAuth();
    const initial = (user?.email || "?").charAt(0).toUpperCase();

    return (
        <div className="set">
            <header className="page-head">
                <div>
                    <p className="page-kicker">Cuenta, seguridad y novedades</p>
                    <h1 className="page-title">Ajustes</h1>
                </div>
            </header>

            <section className="set-grid">
                <div className="card">
                    <div className="card-head">
                        <h2 className="card-title">Cuenta</h2>
                        <span className="badge">Sesión activa</span>
                    </div>

                    <div className="who">
                        <span className="avatar" aria-hidden="true">
                            {initial}
                        </span>
                        <div className="who-text">
                            <span className="who-label">Correo</span>
                            <span className="who-email">{user?.email || "-"}</span>
                        </div>
                    </div>

                    <button type="button" className="btn btn-danger" onClick={logout}>
                        <Icon name="logout" size={18} />
                        Cerrar sesión
                    </button>
                </div>

                <div className="card">
                    <div className="card-head">
                        <h2 className="card-title">Seguridad</h2>
                    </div>
                    <ul className="tips">
                        {TIPS.map((t) => (
                            <li key={t}>
                                <Icon name="shield" size={18} />
                                {t}
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="card set-wide">
                    <div className="card-head">
                        <h2 className="card-title">Próximamente</h2>
                        <span className="card-sub">Lo que se viene</span>
                    </div>
                    <div className="soon">
                        {SOON.map((s) => (
                            <div key={s.title} className="soon-item">
                                <span className="soon-icon">
                                    <Icon name={s.icon} size={20} />
                                </span>
                                <div>
                                    <div className="soon-title">{s.title}</div>
                                    <div className="soon-desc">{s.desc}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
}
