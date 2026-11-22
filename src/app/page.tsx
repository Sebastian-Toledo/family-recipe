import Link from "next/link";
import { Suspense } from "react";
import { categoryCounts, listRecipes } from "@/lib/recipes";
import { categoryEmoji } from "@/lib/categories";
import { getUser } from "@/lib/session";
import { RecipeGrid, RecipeGridSkeleton } from "@/components/RecipeCard";
import SearchBox from "@/components/SearchBox";
import EmptyState from "@/components/EmptyState";
import Namaste from "@/components/Namaste";
import HeroPhoto from "@/components/HeroPhoto";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/site";

type SearchParams = Promise<{ q?: string; categoria?: string }>;

function chipHref(category: string | null, q: string) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (category) params.set("categoria", category);
  const qs = params.toString();
  return qs ? `/?${qs}` : "/";
}

export default async function HomePage({ searchParams }: { searchParams: SearchParams }) {
  const { q = "", categoria = "" } = await searchParams;
  const categories = await categoryCounts();
  const total = categories.reduce((sum, c) => sum + c.count, 0);

  return (
    <>
      {/* Portada: la foto y, de fondo, los colores del tema elegido. */}
      <section className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-brand-200 via-pop-100 to-alt-300 px-5 py-8 sm:px-8 md:py-12 lg:px-12 dark:from-brand-500/35 dark:via-pop-500/10 dark:to-alt-500/30">
        <div aria-hidden className="pointer-events-none absolute -top-24 -left-24 size-72 rounded-full bg-brand-400/30 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -right-20 -bottom-28 size-80 rounded-full bg-alt-500/30 blur-3xl" />
        <div className="relative grid items-center gap-8 md:grid-cols-[1fr_auto] md:gap-12">
          <div className="text-center md:order-first md:text-left">
            <h1 className="text-4xl font-bold sm:text-5xl lg:text-6xl">{SITE_NAME}</h1>
            <p className="mx-auto mt-3 max-w-xl text-lg text-ink/75 md:mx-0">{SITE_TAGLINE}</p>
            <Suspense>
              <SearchBox className="md:mx-0" />
            </Suspense>
          </div>
          <div className="order-first md:order-none">
            <HeroPhoto />
          </div>
        </div>
      </section>

      {categories.length > 0 && (
        <nav aria-label="Categorías" className="-mx-4 mb-8 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
          {[{ category: "", count: total }, ...categories].map((c) => {
            const active = c.category === categoria;
            return (
              <Link
                key={c.category || "todas"}
                href={chipHref(c.category || null, q)}
                aria-current={active ? "page" : undefined}
                scroll={false}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? "border-brand-500 bg-brand-500 text-white"
                    : "border-brand-500/60 text-accent hover:bg-brand-50 dark:hover:bg-subtle"
                }`}
              >
                {c.category ? `${categoryEmoji(c.category)} ${c.category}` : "Todas"} ({c.count})
              </Link>
            );
          })}
        </nav>
      )}

      {/* La key hace que el esqueleto de carga aparezca en cada búsqueda nueva. */}
      <Suspense key={`${q}|${categoria}`} fallback={<RecipeGridSkeleton />}>
        <Results q={q} category={categoria} />
      </Suspense>

      <Namaste />
    </>
  );
}

async function Results({ q, category }: { q: string; category: string }) {
  const user = await getUser();
  const recipes = await listRecipes({ q, category }, user);

  if (recipes.length > 0) return <RecipeGrid recipes={recipes} loggedIn={Boolean(user)} />;

  if (q || category) {
    return (
      <EmptyState emoji="🔍" title="No encontramos recetas">
        Probá con otra palabra o elegí otra categoría.
      </EmptyState>
    );
  }
  return (
    <EmptyState emoji="📖" title="Todavía no hay recetas">
      {user ? (
        <Link href="/recetas/nueva" className="btn-primary mt-2">
          Cargar la primera receta
        </Link>
      ) : (
        "Muy pronto vas a encontrar acá las recetas de mamá."
      )}
    </EmptyState>
  );
}
