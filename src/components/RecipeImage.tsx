import { TONE_CLASSES, categoryEmoji, categoryTone } from "@/lib/categories";

interface Props {
  src: string | null;
  alt: string;
  category: string;
  className?: string;
  emojiClassName?: string;
  /** Sin foto: muestra sólo el emoji, sin fondo propio (la tarjeta ya lleva el color del tema). */
  plain?: boolean;
}

/** Foto de la receta, o un fondo cálido con el emoji de la categoría si no tiene foto. */
export default function RecipeImage({ src, alt, category, className = "", emojiClassName = "text-5xl", plain = false }: Props) {
  return (
    <div className={`overflow-hidden ${plain ? "" : "bg-subtle"} ${className}`}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} loading="lazy" className="size-full object-cover" />
      ) : (
        <div
          className={`grid size-full place-items-center ${plain ? "" : `bg-gradient-to-br ${TONE_CLASSES[categoryTone(category)].placeholder}`}`}
        >
          <span className={emojiClassName} aria-hidden>
            {categoryEmoji(category)}
          </span>
        </div>
      )}
    </div>
  );
}
