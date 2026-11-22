"use client";

import { useEffect, useLayoutEffect, useRef, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen, EllipsisVertical, Heart, Pencil, Printer, Share2, Trash2 } from "lucide-react";
import { deleteRecipe, setFavorite } from "@/lib/actions";

interface Props {
  recipeId: number;
  title: string;
  isFavorite: boolean;
  canEdit: boolean;
  canDelete: boolean;
  loggedIn: boolean;
}

const MENU_WIDTH = 224;

/**
 * Botón ⋮ de la tarjeta: las mismas acciones que dentro de la receta (favorita, compartir,
 * imprimir, editar si la cargaste vos y borrar sólo para quien administra) sin tener que entrar.
 * En el celular se abre como una hoja desde abajo; en la compu, como un menú al lado del botón.
 */
export default function CardMenu({ recipeId, title, isFavorite, canEdit, canDelete, loggedIn }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const [toast, setToast] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [, startTransition] = useTransition();
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const href = `/recetas/${recipeId}`;

  const flash = (text: string) => {
    setToast(text);
    setTimeout(() => setToast(null), 3000);
  };

  // Ubica el menú al lado del botón (la tarjeta recorta lo que sobresale, por eso va en un portal).
  useLayoutEffect(() => {
    if (!open || !button.current) return;
    const small = window.matchMedia("(max-width: 639px)").matches;
    setSheet(small);
    if (small) return;
    const r = button.current.getBoundingClientRect();
    const menuHeight = menu.current?.offsetHeight ?? 260;
    const below = r.bottom + 6;
    const top = below + menuHeight > window.innerHeight - 8 ? Math.max(8, r.top - menuHeight - 6) : below;
    const left = Math.min(Math.max(8, r.right - MENU_WIDTH), window.innerWidth - MENU_WIDTH - 8);
    setPos({ top, left });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: MouseEvent | TouchEvent) => {
      const t = e.target as Node;
      if (!menu.current?.contains(t) && !button.current?.contains(t)) setOpen(false);
    };
    const close = () => setOpen(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);
    window.addEventListener("resize", close);
    if (!sheet) window.addEventListener("scroll", close, { passive: true });
    menu.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close);
    };
  }, [open, sheet]);

  const toggleFavorite = () => {
    setOpen(false);
    if (!loggedIn) {
      router.push(`/ingresar?next=${encodeURIComponent(href)}`);
      return;
    }
    startTransition(async () => {
      const res = await setFavorite(recipeId, !isFavorite);
      flash(res.error ?? (isFavorite ? "Sacada de favoritas" : "Guardada en favoritas"));
    });
  };

  const share = async () => {
    setOpen(false);
    const url = `${window.location.origin}${href}`;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // Si cierran el diálogo de compartir, probamos copiar el link.
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      flash("¡Link copiado! Ya podés pegarlo en WhatsApp.");
    } catch {
      flash("No se pudo copiar el link.");
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    const res = await deleteRecipe(recipeId, true);
    setDeleting(false);
    dialog.current?.close();
    if (res.error) flash(res.error);
    else router.refresh();
  };

  const item = "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold hover:bg-subtle focus-visible:bg-subtle focus-visible:outline-none";

  return (
    <>
      <button
        ref={button}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Más acciones para “${title}”`}
        title="Más acciones"
        className="relative z-10 -mt-1 grid size-9 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-black/5 hover:text-ink dark:hover:bg-white/10 print:hidden"
      >
        <EllipsisVertical className="size-5" />
      </button>

      {open &&
        createPortal(
          <div className={sheet ? "fixed inset-0 z-50" : undefined}>
            {sheet && <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />}
            <div
              ref={menu}
              role="menu"
              aria-label={`Acciones para “${title}”`}
              style={sheet ? undefined : { top: pos.top, left: pos.left, width: MENU_WIDTH }}
              className={
                sheet
                  ? "absolute inset-x-0 bottom-0 rounded-t-2xl border-t border-line bg-surface p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-ink shadow-2xl"
                  : "card fixed z-50 p-1 text-ink shadow-xl"
              }
            >
              {sheet && (
                <>
                  <div aria-hidden className="mx-auto mb-2 h-1.5 w-10 rounded-full bg-line" />
                  <p className="mb-1 truncate px-3 font-heading text-lg font-bold">{title}</p>
                </>
              )}
              <Link role="menuitem" href={href} className={item} onClick={() => setOpen(false)}>
                <BookOpen className="size-4 text-accent" /> Ver receta
              </Link>
              <button role="menuitem" type="button" className={item} onClick={toggleFavorite}>
                <Heart className={`size-4 text-accent ${isFavorite ? "fill-current" : ""}`} />
                {isFavorite ? "Sacar de favoritas" : "Guardar en favoritas"}
              </button>
              <button role="menuitem" type="button" className={item} onClick={share}>
                <Share2 className="size-4 text-accent" /> Compartir
              </button>
              <Link role="menuitem" href={`${href}?imprimir=1`} className={item} onClick={() => setOpen(false)}>
                <Printer className="size-4 text-accent" /> Imprimir
              </Link>
              {(canEdit || canDelete) && <hr className="my-1 border-line" />}
              {canEdit && (
                <Link role="menuitem" href={`${href}/editar`} className={item} onClick={() => setOpen(false)}>
                  <Pencil className="size-4 text-accent" /> Editar
                </Link>
              )}
              {canDelete && (
                  <button
                    role="menuitem"
                    type="button"
                    className={item}
                    onClick={() => {
                      setOpen(false);
                      dialog.current?.showModal();
                    }}
                  >
                    <Trash2 className="size-4 text-accent" /> Borrar
                  </button>
              )}
            </div>
          </div>,
          document.body
        )}

      {toast &&
        createPortal(
          <p
            role="status"
            className="fixed inset-x-4 bottom-4 z-50 mx-auto w-fit max-w-full rounded-lg bg-ink px-4 py-2.5 text-center text-sm font-semibold text-surface shadow-lg"
          >
            {toast}
          </p>,
          document.body
        )}

      {canDelete && (
        <dialog ref={dialog} className="card m-auto w-[min(28rem,90vw)] p-6 text-ink shadow-xl backdrop:bg-black/40">
          <h2 className="text-xl font-bold">¿Borrar “{title}”?</h2>
          <p className="mt-2 text-muted">Se borra para todos y no se puede deshacer.</p>
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" className="btn-ghost" onClick={() => dialog.current?.close()} autoFocus>
              Cancelar
            </button>
            <button type="button" className="btn-danger" onClick={confirmDelete} disabled={deleting}>
              {deleting ? "Borrando…" : "Borrar"}
            </button>
          </div>
        </dialog>
      )}
    </>
  );
}
