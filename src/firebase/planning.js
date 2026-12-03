import {
    collection,
    addDoc,
    getDoc,
    getDocs,
    setDoc,
    updateDoc,
    deleteDoc,
    deleteField,
    increment,
    doc,
    orderBy,
    query,
    serverTimestamp,
} from "firebase/firestore";
import { db } from "./config";
import { isDemo, demoPlanning } from "../demo/demo.js";

// Presupuestos: un solo documento { [categoría]: límite mensual }.
const budgetsDoc = (uid) => doc(db, "users", uid, "planes", "presupuestos");
const goalsRef = (uid) => collection(db, "users", uid, "metas");

export async function getBudgets(uid) {
    if (isDemo) return demoPlanning.getBudgets(uid);
    const snap = await getDoc(budgetsDoc(uid));
    return snap.exists() ? snap.data() : {};
}

export async function setBudget(uid, category, limit) {
    if (isDemo) return demoPlanning.setBudget(uid, category, limit);
    await setDoc(budgetsDoc(uid), { [category]: limit > 0 ? limit : deleteField() }, { merge: true });
}

export async function listGoals(uid) {
    if (isDemo) return demoPlanning.listGoals(uid);
    const snap = await getDocs(query(goalsRef(uid), orderBy("createdAt", "asc")));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function addGoal(uid, data) {
    if (isDemo) return demoPlanning.addGoal(uid, data);
    const created = await addDoc(goalsRef(uid), { ...data, saved: 0, createdAt: serverTimestamp() });
    return created.id;
}

export async function contributeToGoal(uid, id, amount) {
    if (isDemo) return demoPlanning.contribute(uid, id, amount);
    await updateDoc(doc(db, "users", uid, "metas", id), { saved: increment(amount) });
}

export async function deleteGoal(uid, id) {
    if (isDemo) return demoPlanning.removeGoal(uid, id);
    await deleteDoc(doc(db, "users", uid, "metas", id));
}
