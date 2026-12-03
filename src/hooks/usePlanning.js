import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import {
    getBudgets,
    setBudget,
    listGoals,
    addGoal,
    contributeToGoal,
    deleteGoal,
} from "../firebase/planning.js";

export function useBudgets() {
    const uid = useAuth().user?.uid;
    const [budgets, setBudgets] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const reload = useCallback(async () => {
        if (!uid) return;
        setError("");
        setLoading(true);
        try {
            setBudgets(await getBudgets(uid));
        } catch (e) {
            console.error(e);
            setError("No se pudieron cargar los presupuestos.");
        } finally {
            setLoading(false);
        }
    }, [uid]);

    useEffect(() => {
        reload();
    }, [reload]);

    const save = useCallback(
        async (category, limit) => {
            await setBudget(uid, category, limit);
            setBudgets((prev) => {
                const next = { ...prev };
                if (limit > 0) next[category] = limit;
                else delete next[category];
                return next;
            });
        },
        [uid]
    );

    return { budgets, loading, error, reload, save };
}

export function useGoals() {
    const uid = useAuth().user?.uid;
    const [goals, setGoals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const reload = useCallback(async () => {
        if (!uid) return;
        setError("");
        setLoading(true);
        try {
            setGoals(await listGoals(uid));
        } catch (e) {
            console.error(e);
            setError("No se pudieron cargar las metas.");
        } finally {
            setLoading(false);
        }
    }, [uid]);

    useEffect(() => {
        reload();
    }, [reload]);

    const create = useCallback(async (data) => {
        await addGoal(uid, data);
        await reload();
    }, [uid, reload]);

    const contribute = useCallback(
        async (id, amount) => {
            await contributeToGoal(uid, id, amount);
            setGoals((prev) => prev.map((g) => (g.id === id ? { ...g, saved: (g.saved || 0) + amount } : g)));
        },
        [uid]
    );

    const remove = useCallback(
        async (id) => {
            await deleteGoal(uid, id);
            setGoals((prev) => prev.filter((g) => g.id !== id));
        },
        [uid]
    );

    return { goals, loading, error, reload, create, contribute, remove };
}
