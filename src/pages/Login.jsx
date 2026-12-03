import { useState } from "react";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { Navigate } from "react-router-dom";
import { auth } from "../firebase/config.js";
import { useAuth } from "../context/AuthContext.jsx";
import "./Login.css";

export default function Login() {
    const { user, loading, isAllowed } = useAuth();
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    if (!loading && user && isAllowed) return <Navigate to="/" replace />;

    const handleLogin = async () => {
        setError("");
        setBusy(true);
        try {
            await signInWithPopup(auth, new GoogleAuthProvider());
        } catch (e) {
            console.error("Error al iniciar sesión con Google:", e);
            if (e?.code !== "auth/popup-closed-by-user") setError("No pudimos iniciar sesión. Probá de nuevo.");
        } finally {
            setBusy(false);
        }
    };

    return (
        <main className="login">
            <div className="login-glow" aria-hidden="true" />

            <section className="login-card">
                <img className="login-mark" src="/favicon.svg" alt="" width="64" height="64" />
                <h1 className="login-title">FM WALLET</h1>
                <p className="login-text">Tu dinero siempre a un click. Registrá ingresos y gastos y mirá en qué se va cada mes.</p>

                <button type="button" className="btn btn-primary login-btn" onClick={handleLogin} disabled={busy}>
                    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                        <path fill="#fff" d="M21.6 12.2c0-.7-.1-1.3-.2-1.9H12v3.6h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.300 3-7.200ZM12 22c2.700 0 5-.9 6.600-2.500l-3.200-2.500c-.9.600-2 1-3.400 1-2.600 0-4.800-1.800-5.600-4.100H3.100v2.600A10 10 0 0 0 12 22ZM6.400 14c-.2-.6-.3-1.300-.3-2s.1-1.400.3-2V7.400H3.100a10 10 0 0 0 0 9.200L6.400 14ZM12 5.900c1.500 0 2.800.5 3.800 1.500l2.800-2.800A10 10 0 0 0 3.100 7.400L6.400 10c.8-2.300 3-4.100 5.600-4.100Z" />
                    </svg>
                    {busy ? "Conectando…" : "Continuar con Google"}
                </button>

                {error && <p className="form-error login-error">{error}</p>}
            </section>
        </main>
    );
}
