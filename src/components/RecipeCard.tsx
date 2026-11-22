import Link from "next/link";
import { Clock, Heart, User } from "lucide-react";
import CardFavoriteButton from "./CardFavoriteButton";
import CardMenu from "./CardMenu";
import type { RecipeSummary } from "@/lib/recipes";
import { TONE_CLASSES, categoryTone } from "@/lib/categories";
import RecipeImage from "./RecipeImage";

export function RecipeCard({ recipe, loggedIn = false }: { recipe: RecipeSummary; loggedIn?: boolean }) {
  const tone = TONE_CLASSES[categoryTone(recipe.category)];
  return (
    // El color del tema va en toda la tarjeta (no sólo en la imagen).
    <article
      className={`card group relative flex flex-col overflow-hidden bg-gradient-to-b shadow-sm transition hover:-translate-y-1 hover:shadow-lg ${tone.card}`}
    >
      <div className="relative p-2 pb-0">
        <RecipeImage
          src={recipe.imageUrl}
          alt=""
          category={recipe.category}
          className="h-44 rounded-lg sm:h-48"
          emojiClassName="text-6xl drop-shadow-sm"
          plain
        />
        {loggedIn ? (
          <CardFavoriteButton recipeId={recipe.id} title={recipe.title} isFavorite={recipe.isFavorite} />
        ) : recipe.isFavorite && (
          <span className="absolute top-5 right-5 rounded-full bg-white p-1.5 shadow" title="Favorita">
            <Heart className="size-4 fill-brand-500 text-brand-500" aria-label="Favorita" />
          </span>
        )}
      </div>
      <div className="flex flex-1 items-start gap-2 p-4 pr-2">
        <div className="min-w-0 flex-1">
          <p className={`text-xs font-bold tracking-wider uppercase ${tone.label}`}>{recipe.category}</p>
          <h3 className="mt-1 line-clamp-2 text-lg font-bold">
            <Link href={`/recetas/${recipe.id}`} className="after:absolute after:inset-0">
              {recipe.title}
            </Link>
          </h3>
          <div className="mt-3 flex items-center gap-4 text-sm text-muted">
            {recipe.author && (
              <span className="flex min-w-0 items-center gap-1">
                <User className="size-4 shrink-0" /> <span className="truncate">{recipe.author}</span>
              </span>
            )}
            {recipe.prepTime && (
              <span className="flex shrink-0 items-center gap-1">
                <Clock className="size-4" /> {recipe.prepTime}
              </span>
            )}
          </div>
        </div>
        <CardMenu
          recipeId={recipe.id}
          title={recipe.title}
          isFavorite={recipe.isFavorite}
          canEdit={recipe.canEdit}
          canDelete={recipe.canDelete}
          loggedIn={loggedIn}
        />
      </div>
    </article>
  );
}

export function RecipeGrid({ recipes, loggedIn = false }: { recipes: RecipeSummary[]; loggedIn?: boolean }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
      {recipes.map((recipe) => (
        <RecipeCard key={recipe.id} recipe={recipe} loggedIn={loggedIn} />
      ))}
    </div>
  );
}

export function RecipeGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4" aria-busy="true" aria-label="Cargando recetas">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="card overflow-hidden p-2">
          <div className="h-44 animate-pulse rounded-lg bg-subtle sm:h-48" />
          <div className="space-y-3 p-2 pt-4">
            <div className="h-3 w-1/3 animate-pulse rounded bg-subtle" />
            <div className="h-5 w-3/4 animate-pulse rounded bg-subtle" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-subtle" />
          </div>
        </div>
      ))}
    </div>
  );
}
