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

export async function addMovement(uid, data) {
    const ref = collection(db, "users", uid, "movimientos");

    const created = await addDoc(ref, {
        ...data,
        createdAt: serverTimestamp(),
    });

    return created.id;
}

export async function listMovements(uid) {
    const ref = collection(db, "users", uid, "movimientos");
    const q = query(ref, orderBy("date", "desc")); // orden por fecha elegida
    const snap = await getDocs(q);

    return snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
    }));
}

export async function deleteMovement(uid, movementId) {
    const ref = doc(db, "users", uid, "movimientos", movementId);
    await deleteDoc(ref);
}