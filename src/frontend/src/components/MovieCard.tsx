import { Badge } from "@/components/ui/badge";
import { Link } from "@tanstack/react-router";
import { Play } from "lucide-react";
import { MovieType } from "../types";
import type { Movie } from "../types";

interface MovieCardProps {
  movie: Movie;
  index?: number;
}

export function MovieCard({ movie, index = 1 }: MovieCardProps) {
  return (
    <Link
      to="/movie/$slug"
      params={{ slug: movie.slug }}
      className="group relative block rounded-lg overflow-hidden bg-card shadow-card-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      data-ocid={`movie.item.${index}`}
    >
      {/* Poster — 2:3 ratio */}
      <div className="relative aspect-[2/3] overflow-hidden bg-muted">
        <img
          src={movie.thumbnailUrl || "/assets/images/placeholder.svg"}
          alt={movie.title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-foreground/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center gap-3">
          <div className="flex items-center gap-2 bg-primary text-primary-foreground rounded-full px-4 py-2 text-sm font-semibold shadow-hover">
            <Play className="w-4 h-4 fill-current" />
            Watch Now
          </div>
        </div>

        {/* Type badge */}
        <div className="absolute top-2 left-2">
          <Badge
            variant={
              movie.movieType === MovieType.series ? "secondary" : "outline"
            }
            className="text-xs font-semibold uppercase tracking-wide backdrop-blur-sm"
          >
            {movie.movieType === MovieType.series ? "Series" : "Single"}
          </Badge>
        </div>

        {/* Trending badge */}
        {movie.trending && (
          <div className="absolute top-2 right-2">
            <Badge className="bg-primary text-primary-foreground text-xs font-bold uppercase tracking-wide">
              🔥 Hot
            </Badge>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-3 space-y-1.5">
        <h3 className="font-display font-semibold text-sm text-foreground line-clamp-1 group-hover:text-primary transition-colors">
          {movie.title}
        </h3>
        {movie.categories.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {movie.categories.slice(0, 2).map((cat) => (
              <span
                key={cat}
                className="text-[10px] text-muted-foreground uppercase tracking-wider"
              >
                {cat}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
