import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link, useNavigate } from "@tanstack/react-router";
import { ChevronRight, Clock, Play, TrendingUp } from "lucide-react";
import { motion } from "motion/react";
import { type ReactNode, useEffect, useState } from "react";
import { AdPlaceholder } from "../components/AdPlaceholder";
import { MovieGrid } from "../components/MovieGrid";
import { HeroSkeleton } from "../components/Skeletons";
import { useMovies } from "../hooks/useQueries";
import { MovieSortOrder, MovieType } from "../types";
import type { Movie } from "../types";

function HeroBanner({
  movies,
  isLoading,
}: { movies: Movie[] | undefined; isLoading: boolean }) {
  const [featured, setFeatured] = useState<Movie | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (movies && movies.length > 0) {
      const trending = movies.find((m) => m.trending) ?? movies[0];
      setFeatured(trending);
    }
  }, [movies]);

  if (isLoading || !featured) return <HeroSkeleton />;

  return (
    <div className="relative w-full h-[70vh] min-h-[480px] overflow-hidden rounded-xl">
      {/* Background image */}
      <div className="absolute inset-0">
        <img
          src={
            featured.thumbnailUrl ||
            "/assets/generated/hero-cinema.dim_1400x600.jpg"
          }
          alt={featured.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/70 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
      </div>

      {/* Content */}
      <div className="relative h-full flex items-end pb-10 md:pb-16 px-6 md:px-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-xl space-y-4"
        >
          {featured.trending && (
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" />
              <span className="text-primary text-xs font-semibold uppercase tracking-widest">
                Trending Now
              </span>
            </div>
          )}
          <h1 className="font-display font-black text-4xl md:text-5xl text-foreground leading-tight">
            {featured.title}
          </h1>
          <p className="text-muted-foreground text-sm md:text-base line-clamp-3 leading-relaxed">
            {featured.description}
          </p>
          <div className="flex flex-wrap gap-2">
            {featured.categories.slice(0, 3).map((cat) => (
              <Badge key={cat} variant="secondary" className="text-xs">
                {cat}
              </Badge>
            ))}
            <Badge variant="outline" className="text-xs">
              {featured.movieType === MovieType.series ? "Series" : "Movie"}
            </Badge>
          </div>
          <div className="flex items-center gap-3 pt-2">
            <Button
              onClick={() =>
                void navigate({
                  to: "/movie/$slug",
                  params: { slug: featured.slug },
                })
              }
              className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-full px-6 font-semibold gap-2"
              data-ocid="hero.watch_button"
            >
              <Play className="w-4 h-4 fill-current" />
              Watch Now
            </Button>
            <Button
              variant="outline"
              onClick={() => void navigate({ to: "/browse" })}
              className="rounded-full px-6 font-semibold border-border/60"
              data-ocid="hero.browse_button"
            >
              Browse All
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function Section({
  title,
  icon,
  movies,
  isLoading,
  viewAllHref,
}: {
  title: string;
  icon?: ReactNode;
  movies: Movie[] | undefined;
  isLoading: boolean;
  viewAllHref?: string;
}) {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {icon}
          <h2 className="font-display font-bold text-lg md:text-xl text-foreground">
            {title}
          </h2>
        </div>
        {viewAllHref && (
          <Link
            to={viewAllHref}
            className="flex items-center gap-1 text-sm text-primary hover:text-primary/80 transition-colors font-medium"
            data-ocid="section.view_all_link"
          >
            View all <ChevronRight className="w-4 h-4" />
          </Link>
        )}
      </div>
      <MovieGrid movies={movies?.slice(0, 12)} isLoading={isLoading} />
    </section>
  );
}

export default function HomePage() {
  const { data: trendingMovies, isLoading: trendingLoading } = useMovies({
    sort: MovieSortOrder.trending,
  });
  const { data: newestMovies, isLoading: newestLoading } = useMovies({
    sort: MovieSortOrder.newest,
  });
  const { data: seriesMovies, isLoading: seriesLoading } = useMovies({
    movieType: MovieType.series,
  });

  return (
    <div className="space-y-10 pb-10" data-ocid="home.page">
      {/* Hero */}
      <div className="px-4 md:px-6 pt-6">
        <HeroBanner movies={trendingMovies} isLoading={trendingLoading} />
      </div>

      {/* In-feed ad */}
      <div className="flex justify-center px-4">
        <AdPlaceholder zone="in-feed" />
      </div>

      {/* Trending */}
      <div className="px-4 md:px-6">
        <Section
          title="Trending Now"
          icon={<TrendingUp className="w-5 h-5 text-primary" />}
          movies={trendingMovies}
          isLoading={trendingLoading}
          viewAllHref="/browse"
        />
      </div>

      {/* Social ad */}
      <div className="flex justify-center px-4">
        <AdPlaceholder zone="social" />
      </div>

      {/* Newest Releases */}
      <div className="bg-muted/30 py-10 px-4 md:px-6">
        <Section
          title="New Releases"
          icon={<Clock className="w-5 h-5 text-accent" />}
          movies={newestMovies}
          isLoading={newestLoading}
          viewAllHref="/browse"
        />
      </div>

      {/* Series */}
      <div className="px-4 md:px-6">
        <Section
          title="Series to Binge"
          movies={seriesMovies}
          isLoading={seriesLoading}
          viewAllHref="/browse"
        />
      </div>
    </div>
  );
}
