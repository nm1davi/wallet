import {
    collection,
    addDoc,
    serverTimestamp,
    query,
    orderBy,
    getDocs,
    deleteDoc,
    doc,
} from "firebase/firestore";
import { db } from "./config";
import { isDemo, demoApi } from "../demo/demo.js";

const movementsRef = (uid) => collection(db, "users", uid, "movimientos");

export async function addMovement(uid, data) {
    if (isDemo) return demoApi.add(uid, data);
    const created = await addDoc(movementsRef(uid), { ...data, createdAt: serverTimestamp() });
    return created.id;
}

export async function listMovements(uid) {
    if (isDemo) return demoApi.list(uid);
    const snap = await getDocs(query(movementsRef(uid), orderBy("date", "desc")));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function deleteMovement(uid, movementId) {
    if (isDemo) return demoApi.remove(uid, movementId);
    await deleteDoc(doc(db, "users", uid, "movimientos", movementId));
}
