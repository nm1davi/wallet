/** Color de una barra según el uso: verde hasta 80%, violeta hasta 100%, rojo al superarlo. */
export const toneFor = (ratio) => (ratio >= 1 ? "over" : ratio >= 0.8 ? "warn" : "ok");
