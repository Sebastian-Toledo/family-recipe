"use client";

import { useEffect } from "react";

/** Abre el diálogo de impresión al llegar desde "Imprimir" en una tarjeta (?imprimir=1). */
export default function AutoPrint() {
  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.delete("imprimir");
    window.history.replaceState(null, "", url);
    const id = setTimeout(() => window.print(), 400);
    return () => clearTimeout(id);
  }, []);
  return null;
}
