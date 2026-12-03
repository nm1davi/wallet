import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../firebase/config.js";
import { isDemo, demoUser } from "../demo/demo.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(isDemo ? demoUser : null);
    const [loading, setLoading] = useState(!isDemo);

    useEffect(() => {
        if (isDemo) return undefined;
        return onAuthStateChanged(auth, (u) => {
            setUser(u);
            setLoading(false);
        });
    }, []);

    const value = useMemo(
        () => ({
            user,
            loading,
            isAllowed: !!user,
            logout: () => (isDemo ? Promise.resolve() : signOut(auth)),
        }),
        [user, loading]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
    return ctx;
}
