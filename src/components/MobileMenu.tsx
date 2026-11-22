"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, Menu, Plus, X } from "lucide-react";
import { initials, useSignOut } from "./UserMenu";

interface Props {
  links: { href: string; label: string }[];
  user: { name: string; email: string } | null;
  signUpOpen: boolean;
}

export default function MobileMenu({ links, user, signUpOpen }: Props) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const signOut = useSignOut();

  // Al navegar, se cierra.
  useEffect(() => setOpen(false), [pathname]);

  // Con el menú abierto: la página de atrás no se desplaza y Escape lo cierra.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="md:hidden">
      <button type="button" className="btn-ghost px-2" aria-label="Abrir menú" aria-expanded={open} onClick={() => setOpen(true)}>
        <Menu className="size-6" />
      </button>
      {/* Va en un portal: el encabezado tiene desenfoque de fondo y eso "encerraría" al menú dentro suyo. */}
      {open &&
        createPortal(
          <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Menú">
            <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
            <div className="absolute inset-y-0 right-0 flex w-80 max-w-[85vw] flex-col gap-1 overflow-y-auto border-l border-line bg-surface p-4 pb-[max(1rem,env(safe-area-inset-bottom))] text-ink shadow-2xl">
              <div className="mb-2 flex items-center justify-between gap-2">
                {user ? (
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-500 text-sm font-bold text-white">
                      {initials(user.name)}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">{user.name}</span>
                      <span className="block truncate text-sm text-muted">{user.email}</span>
                    </span>
                  </div>
                ) : (
                  <span className="font-heading text-lg font-bold">Menú</span>
                )}
                <button type="button" className="btn-ghost shrink-0 px-2" aria-label="Cerrar menú" onClick={() => setOpen(false)} autoFocus>
                  <X className="size-6" />
                </button>
              </div>
              <div aria-hidden className="mb-2 h-1 rounded-full bg-gradient-to-r from-brand-500 to-alt-500" />
              {links.map((link) => {
                const active = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={`btn-ghost justify-start py-3 text-base ${active ? "bg-subtle text-accent" : ""}`}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <hr className="my-2 border-line" />
              {user ? (
                <>
                  <Link href="/recetas/nueva" className="btn-primary py-3">
                    <Plus className="size-4" /> Nueva receta
                  </Link>
                  <button type="button" onClick={signOut} className="btn-outline mt-1 py-3">
                    <LogOut className="size-4" /> Cerrar sesión
                  </button>
                </>
              ) : (
                <>
                  <Link href="/ingresar" className={`py-3 ${signUpOpen ? "btn-outline" : "btn-primary"}`}>
                    Ingresar
                  </Link>
                  {signUpOpen && (
                    <Link href="/registrarse" className="btn-primary mt-1 py-3">
                      Crear cuenta
                    </Link>
                  )}
                </>
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
