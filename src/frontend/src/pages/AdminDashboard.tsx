import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  BarChart2,
  Film,
  LogOut,
  Pencil,
  Plus,
  Trash2,
  TrendingUp,
} from "lucide-react";
import { motion } from "motion/react";
import { type ReactNode, useState } from "react";
import { toast } from "sonner";
import { ConfirmModal } from "../components/ConfirmModal";
import { useAdminAuth, useDeleteMovie, useMovies } from "../hooks/useQueries";
import { MovieType } from "../types";
import type { Movie } from "../types";

const SKELETON_KEYS = ["sk-a", "sk-b", "sk-c", "sk-d", "sk-e", "sk-f"];

function StatCard({
  label,
  value,
  icon,
}: { label: string; value: number; icon: ReactNode }) {
  return (
    <div className="bg-card border border-border rounded-xl p-5 flex items-center gap-4">
      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
        {icon}
      </div>
      <div>
        <p className="text-2xl font-display font-bold text-foreground">
          {value}
        </p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

function MovieRow({
  movie,
  onDelete,
  index,
}: { movie: Movie; onDelete: (m: Movie) => void; index: number }) {
  const navigate = useNavigate();
  return (
    <div
      className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/30 transition-colors group"
      data-ocid={`admin_movies.item.${index}`}
    >
      <img
        src={movie.thumbnailUrl || "/assets/images/placeholder.svg"}
        alt={movie.title}
        className="w-10 h-14 object-cover rounded shrink-0 bg-muted"
        loading="lazy"
      />
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm text-foreground truncate">
          {movie.title}
        </p>
        <div className="flex items-center gap-2 mt-1">
          <Badge variant="outline" className="text-[10px] py-0">
            {movie.movieType === MovieType.series ? "Series" : "Movie"}
          </Badge>
          {movie.trending && <TrendingUp className="w-3 h-3 text-primary" />}
          <span className="text-[10px] text-muted-foreground truncate">
            {movie.categories.join(", ")}
          </span>
        </div>
      </div>
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
        <Button
          variant="ghost"
          size="icon"
          className="w-8 h-8 text-muted-foreground hover:text-foreground"
          onClick={() =>
            void navigate({
              to: "/admin/movies/$id/edit",
              params: { id: movie.id.toString() },
            })
          }
          data-ocid={`admin_movies.edit_button.${index}`}
        >
          <Pencil className="w-4 h-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="w-8 h-8 text-muted-foreground hover:text-destructive"
          onClick={() => onDelete(movie)}
          data-ocid={`admin_movies.delete_button.${index}`}
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin, logout } = useAdminAuth();
  const { data: movies, isLoading } = useMovies();
  const deleteMutation = useDeleteMovie();
  const [deleteTarget, setDeleteTarget] = useState<Movie | null>(null);

  if (!isAuthenticated || !isAdmin) {
    void navigate({ to: "/admin/login" });
    return null;
  }

  const totalMovies =
    movies?.filter((m) => m.movieType === MovieType.single).length ?? 0;
  const totalSeries =
    movies?.filter((m) => m.movieType === MovieType.series).length ?? 0;
  const totalTrending = movies?.filter((m) => m.trending).length ?? 0;

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const ok = await deleteMutation.mutateAsync(deleteTarget.id);
    if (ok) {
      toast.success(`"${deleteTarget.title}" deleted`);
    } else {
      toast.error("Failed to delete");
    }
    setDeleteTarget(null);
  };

  return (
    <div className="min-h-screen bg-background" data-ocid="admin.page">
      {/* Admin header */}
      <div className="bg-card border-b border-border px-4 md:px-6 py-4">
        <div className="container mx-auto flex items-center justify-between">
          <div>
            <h1 className="font-display font-bold text-xl text-foreground">
              Admin Dashboard
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              Manage CineStream content
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/admin/movies/new">
              <Button
                className="gap-2 bg-primary text-primary-foreground"
                data-ocid="admin.add_movie_button"
              >
                <Plus className="w-4 h-4" />
                Add Movie
              </Button>
            </Link>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                logout();
              }}
              className="gap-2"
              data-ocid="admin.logout_button"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 md:px-6 py-8 space-y-8">
        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-2 md:grid-cols-3 gap-4"
        >
          <StatCard
            label="Total Movies"
            value={totalMovies}
            icon={<Film className="w-5 h-5 text-primary" />}
          />
          <StatCard
            label="Total Series"
            value={totalSeries}
            icon={<BarChart2 className="w-5 h-5 text-accent" />}
          />
          <StatCard
            label="Trending"
            value={totalTrending}
            icon={<TrendingUp className="w-5 h-5 text-primary" />}
          />
        </motion.div>

        {/* Movie list */}
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-border flex items-center justify-between">
            <h2 className="font-display font-semibold text-base text-foreground">
              All Content ({movies?.length ?? 0})
            </h2>
          </div>
          <div className="p-3 space-y-1">
            {isLoading
              ? SKELETON_KEYS.map((k) => (
                  <Skeleton key={k} className="h-16 w-full rounded-lg" />
                ))
              : (movies ?? []).map((movie, i) => (
                  <MovieRow
                    key={movie.id.toString()}
                    movie={movie}
                    onDelete={setDeleteTarget}
                    index={i + 1}
                  />
                ))}
          </div>
        </div>
      </div>

      <ConfirmModal
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete movie?"
        description={`"${deleteTarget?.title}" will be permanently removed from CineStream.`}
        confirmLabel="Delete"
        onConfirm={() => void handleDelete()}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
