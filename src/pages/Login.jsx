import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { Navigate } from "react-router-dom";
import { auth } from "../firebase/config.js";
import { useAuth } from "../context/AuthContext.jsx";
import './Login.css';

export default function Login() {
    const { user, loading, isAllowed } = useAuth();

    // Si ya estás logueado y autorizado, mandarte al dashboard
    if (!loading && user && isAllowed) return <Navigate to="/" replace />;

    const handleLogin = async () => {
        try {
            const provider = new GoogleAuthProvider();
            await signInWithPopup(auth, provider);
        } catch (error) {
            console.error("Error al iniciar sesión con Google:", error);
        }
    };

    return (
        <div className="login-container">
            <div className="image-container">
                <img className="image-logo" src="/Logo-Wallet.png" alt="LOGO DE LA WALLET" />
            </div>
            <div className="container-center">
                <h1 className="sign"><span className="inital-sign">FM</span> WALLET</h1>
                <p className="legend">Tu dinero siempre a un click</p>

                <button onClick={handleLogin} className="button-login">
                    COMENZAR
                </button>

            </div>
        </div>
    );
}