import type { ReactNode } from "react";
import type { Movie } from "../types";
import { EmptyState } from "./EmptyState";
import { MovieCard } from "./MovieCard";
import { MovieCardSkeleton } from "./Skeletons";

interface MovieGridProps {
  movies: Movie[] | undefined;
  isLoading: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
}

const SKELETON_KEYS = Array.from({ length: 12 }, (_, i) => `skeleton-${i}`);

export function MovieGrid({
  movies,
  isLoading,
  emptyTitle = "No movies found",
  emptyDescription = "Try adjusting your filters or check back later.",
  emptyAction,
}: MovieGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-4">
        {SKELETON_KEYS.map((key) => (
          <MovieCardSkeleton key={key} />
        ))}
      </div>
    );
  }

  if (!movies || movies.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-4">
      {movies.map((movie, i) => (
        <MovieCard key={movie.id.toString()} movie={movie} index={i + 1} />
      ))}
    </div>
  );
}
