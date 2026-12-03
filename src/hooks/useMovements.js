import { useCallback, useEffect, useState } from "react";
import { listMovements, deleteMovement } from "../firebase/movements.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function useMovements() {
    const { user } = useAuth();
    const uid = user?.uid;

    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const reload = useCallback(async () => {
        if (!uid) return;
        setError("");
        setLoading(true);
        try {
            setItems(await listMovements(uid));
        } catch (e) {
            console.error(e);
            setError("No se pudieron cargar los movimientos. Revisá tu conexión y reintentá.");
        } finally {
            setLoading(false);
        }
    }, [uid]);

    useEffect(() => {
        reload();
    }, [reload]);

    const remove = useCallback(
        async (id) => {
            await deleteMovement(uid, id);
            setItems((prev) => prev.filter((m) => m.id !== id));
        },
        [uid]
    );

    return { items, loading, error, reload, remove };
}
