"use client";

import { useEffect, useRef, useState } from "react";
import { HERO_PHOTO, SITE_NAME } from "@/lib/site";
import Logo from "./Logo";

/** Foto de la portada, enmarcada con los colores del tema. Si no hay foto, muestra el logo grande. */
export default function HeroPhoto() {
  const [failed, setFailed] = useState(false);
  const img = useRef<HTMLImageElement>(null);

  // La foto puede fallar antes de que React esté listo para escuchar el error.
  useEffect(() => {
    const el = img.current;
    if (el?.complete && el.naturalWidth === 0) setFailed(true);
  }, []);

  return (
    <div className="relative mx-auto size-52 shrink-0 sm:size-64 lg:size-80">
      {/* Manchas de color del tema detrás de la foto. */}
      <div aria-hidden className="absolute -inset-3 rotate-6 rounded-[2.5rem] bg-gradient-to-br from-brand-400 to-alt-500 opacity-80" />
      <div aria-hidden className="absolute -inset-3 -rotate-3 rounded-[2.5rem] bg-gradient-to-tr from-pop-300 to-brand-300 opacity-60 mix-blend-multiply dark:mix-blend-screen" />
      <div className="relative size-full overflow-hidden rounded-[2rem] border-4 border-surface bg-subtle shadow-xl">
        {failed ? (
          <div className="grid size-full place-items-center bg-gradient-to-br from-brand-100 to-alt-100 dark:from-brand-500/30 dark:to-alt-500/20">
            <Logo className="size-1/2" />
          </div>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img ref={img} src={HERO_PHOTO} alt={SITE_NAME} onError={() => setFailed(true)} className="size-full object-cover" />
        )}
      </div>
    </div>
  );
}
