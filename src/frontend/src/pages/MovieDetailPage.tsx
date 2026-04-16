import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useNavigate, useParams } from "@tanstack/react-router";
import { ArrowLeft, Download, List, Play } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { AdPlaceholder } from "../components/AdPlaceholder";
import { EmptyState } from "../components/EmptyState";
import { DetailSkeleton } from "../components/Skeletons";
import { useMovie } from "../hooks/useQueries";
import { MovieType } from "../types";
import type { Episode } from "../types";

function EmbedPlayer({ src }: { src: string }) {
  return (
    <div className="relative w-full aspect-video bg-black rounded-xl overflow-hidden shadow-hover-dark">
      <iframe
        src={src}
        className="absolute inset-0 w-full h-full"
        allowFullScreen
        allow="autoplay; fullscreen; picture-in-picture"
        title="Video player"
        data-ocid="player.canvas_target"
      />
    </div>
  );
}

function EpisodeList({
  episodes,
  currentEp,
  onSelect,
}: {
  episodes: Episode[];
  currentEp: number;
  onSelect: (ep: Episode) => void;
}) {
  return (
    <div className="space-y-2">
      <h3 className="font-display font-semibold text-sm text-muted-foreground uppercase tracking-wider mb-3">
        Episodes
      </h3>
      <div className="space-y-1 max-h-80 overflow-y-auto pr-1">
        {episodes.map((ep) => (
          <button
            key={ep.episodeNumber.toString()}
            type="button"
            onClick={() => onSelect(ep)}
            className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              Number(ep.episodeNumber) === currentEp
                ? "bg-primary text-primary-foreground font-semibold"
                : "hover:bg-muted/60 text-foreground/80"
            }`}
            data-ocid={`episodes.item.${Number(ep.episodeNumber)}`}
          >
            <span className="font-mono text-xs opacity-60 mr-2">
              E{String(ep.episodeNumber).padStart(2, "0")}
            </span>
            {ep.title}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function MovieDetailPage() {
  const { slug } = useParams({ strict: false }) as { slug: string };
  const navigate = useNavigate();
  const { data: movie, isLoading } = useMovie(slug);
  const [currentEp, setCurrentEp] = useState<Episode | null>(null);

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <DetailSkeleton />
      </div>
    );
  }

  if (!movie) {
    return (
      <EmptyState
        title="Movie not found"
        description="This title doesn't exist or may have been removed."
        action={
          <Button
            onClick={() => void navigate({ to: "/browse" })}
            data-ocid="detail.back_button"
          >
            Browse movies
          </Button>
        }
      />
    );
  }

  const isSeries = movie.movieType === MovieType.series;
  const activeEp = currentEp ?? (isSeries ? (movie.episodes[0] ?? null) : null);
  const embedSrc = activeEp ? activeEp.embedLink : (movie.embedLink ?? "");
  const downloadHref = activeEp
    ? activeEp.downloadLink
    : (movie.downloadLink ?? "");

  return (
    <div className="min-h-screen" data-ocid="detail.page">
      {/* Back button */}
      <div className="container mx-auto px-4 pt-6 pb-2">
        <Button
          variant="ghost"
          onClick={() => window.history.back()}
          className="gap-2 text-muted-foreground hover:text-foreground"
          data-ocid="detail.back_button"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </Button>
      </div>

      <div className="container mx-auto px-4 md:px-6 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Player */}
            {embedSrc ? (
              <motion.div
                key={embedSrc}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
              >
                <EmbedPlayer src={embedSrc} />
              </motion.div>
            ) : (
              <div className="relative w-full aspect-video bg-muted rounded-xl flex items-center justify-center">
                <Play className="w-12 h-12 text-muted-foreground" />
              </div>
            )}

            {/* Download */}
            {downloadHref && (
              <div className="flex items-center gap-3">
                <a
                  href={downloadHref}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button
                    variant="outline"
                    className="gap-2 border-primary/40 text-primary hover:bg-primary/10"
                    data-ocid="detail.download_button"
                  >
                    <Download className="w-4 h-4" />
                    {isSeries
                      ? `Download Episode ${activeEp?.episodeNumber}`
                      : "Download Movie"}
                  </Button>
                </a>
              </div>
            )}

            {/* Ad */}
            <AdPlaceholder zone="in-feed" />

            {/* Description */}
            <div className="bg-card rounded-xl p-6 space-y-4">
              <div className="flex flex-wrap items-start gap-3">
                <h1 className="font-display font-black text-2xl md:text-3xl text-foreground flex-1 min-w-0">
                  {movie.title}
                </h1>
                <div className="flex flex-wrap gap-2 shrink-0">
                  <Badge
                    variant={isSeries ? "secondary" : "outline"}
                    className="uppercase text-xs"
                  >
                    {isSeries ? "Series" : "Movie"}
                  </Badge>
                  {movie.trending && (
                    <Badge className="bg-primary text-primary-foreground text-xs">
                      Trending
                    </Badge>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {movie.categories.map((cat) => (
                  <Badge key={cat} variant="secondary" className="text-xs">
                    {cat}
                  </Badge>
                ))}
              </div>

              <p className="text-muted-foreground leading-relaxed text-sm">
                {movie.description}
              </p>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Episode list for series */}
            {isSeries && movie.episodes.length > 0 && (
              <div className="bg-card rounded-xl p-5">
                <div className="flex items-center gap-2 mb-4">
                  <List className="w-4 h-4 text-primary" />
                  <h2 className="font-display font-bold text-base text-foreground">
                    {movie.episodes.length} Episodes
                  </h2>
                </div>
                <EpisodeList
                  episodes={[...movie.episodes].sort(
                    (a, b) => Number(a.episodeNumber) - Number(b.episodeNumber),
                  )}
                  currentEp={Number(activeEp?.episodeNumber ?? 1)}
                  onSelect={setCurrentEp}
                />
              </div>
            )}

            {/* Sidebar ad */}
            <AdPlaceholder zone="sidebar" />
          </div>
        </div>
      </div>
    </div>
  );
}
