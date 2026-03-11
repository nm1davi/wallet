import { useAuth } from "../context/AuthContext.jsx";
import "./Settings.css";

export default function Settings() {
    const { user, logout } = useAuth();

    const handleLogout = async () => {
        await logout();
    };

    return (
        <div className="settings-page">
            <header className="settings-header">
                <div>
                    <h2 className="settings-title">Ajustes</h2>
                    <p className="settings-subtitle">Cuenta, seguridad y preferencias.</p>
                </div>
            </header>

            <section className="settings-grid">
                {/* Card cuenta */}
                <div className="settings-card">
                    <div className="card-head">
                        <div>
                            <div className="card-title">Cuenta</div>
                            <div className="card-sub">Información de sesión</div>
                        </div>
                        <span className="tag tag-ok">Activa</span>
                    </div>

                    <div className="info-list">
                        <div className="info-row">
                            <div className="info-label">Email</div>
                            <div className="info-value">{user?.email || "-"}</div>
                        </div>
                    </div>

                    <div className="card-actions">
                        <button className="btn-danger" onClick={handleLogout}>
                            Cerrar sesión
                        </button>
                    </div>
                </div>

                {/* Card seguridad */}
                <div className="settings-card accent">
                    <div className="card-head">
                        <div>
                            <div className="card-title">Seguridad</div>
                            <div className="card-sub">Recomendaciones para tu cuenta</div>
                        </div>
                        <span className="tag tag-info">Tips</span>
                    </div>

                    <div className="tips">
                        <div className="tip">
                            <div className="tip-dot" />
                            <div className="tip-text">
                                Usá una contraseña única y guardala en un gestor.
                            </div>
                        </div>
                        <div className="tip">
                            <div className="tip-dot" />
                            <div className="tip-text">
                                Cerrá sesión si compartís la computadora.
                            </div>
                        </div>
                        <div className="tip">
                            <div className="tip-dot" />
                            <div className="tip-text">
                                Revisá movimientos mensualmente para detectar gastos raros.
                            </div>
                        </div>
                    </div>
                </div>

                {/* Próximamente */}
                <div className="settings-card wide">
                    <div className="card-head">
                        <div>
                            <div className="card-title">Próximamente</div>
                            <div className="card-sub">Funciones que se vienen</div>
                        </div>
                        <span className="tag tag-soon">En camino</span>
                    </div>

                    <div className="soon-list">
                        <div className="soon-item">
                            <span className="soon-icon">★</span>
                            <div>
                                <div className="soon-title">Categorías personalizadas</div>
                                <div className="soon-desc">Creá tus rubros y organizá mejor.</div>
                            </div>
                        </div>

                        <div className="soon-item">
                            <span className="soon-icon">⚙</span>
                            <div>
                                <div className="soon-title">Preferencias del dashboard</div>
                                <div className="soon-desc">Elegí qué KPIs y gráficos ver primero.</div>
                            </div>
                        </div>

                        <div className="soon-item">
                            <span className="soon-icon">⤓</span>
                            <div>
                                <div className="soon-title">Exportar movimientos</div>
                                <div className="soon-desc">Descarga CSV/PDF para guardar o compartir.</div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}