import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { createActor } from "../backend";
import type {
  CreateMovieArgs,
  ListMoviesFilter,
  Movie,
  MovieId,
} from "../types";

// ── Typed actor hook ──────────────────────────────────────────────────────────
function useBackendActor() {
  return useActor(createActor);
}

// ── Movie queries ─────────────────────────────────────────────────────────────
export function useMovies(filter: ListMoviesFilter = {}) {
  const { actor, isFetching } = useBackendActor();
  return useQuery<Movie[]>({
    queryKey: ["movies", filter],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listMovies(filter);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useMovie(slug: string | undefined) {
  const { actor, isFetching } = useBackendActor();
  return useQuery<Movie | null>({
    queryKey: ["movie", slug],
    queryFn: async () => {
      if (!actor || !slug) return null;
      return actor.getMovie(slug);
    },
    enabled: !!actor && !isFetching && !!slug,
  });
}

export function useSearchMovies(term: string) {
  const { actor, isFetching } = useBackendActor();
  return useQuery<Movie[]>({
    queryKey: ["search", term],
    queryFn: async () => {
      if (!actor || !term.trim()) return [];
      return actor.searchMovies(term);
    },
    enabled: !!actor && !isFetching && term.trim().length > 0,
  });
}

// ── Admin mutations ───────────────────────────────────────────────────────────
export function useCreateMovie() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (args: CreateMovieArgs) => {
      if (!actor) throw new Error("Not connected");
      return actor.createMovie(args);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["movies"] });
    },
  });
}

export function useUpdateMovie() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      args,
    }: { id: MovieId; args: CreateMovieArgs }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateMovie(id, args);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["movies"] });
      void qc.invalidateQueries({ queryKey: ["movie"] });
    },
  });
}

export function useDeleteMovie() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: MovieId) => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteMovie(id);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["movies"] });
    },
  });
}

// ── Admin auth hook ───────────────────────────────────────────────────────────
export function useAdminAuth() {
  const navigate = useNavigate();
  const isAuthenticated = localStorage.getItem("adminAuth") === "true";
  const isAdmin = isAuthenticated;
  const loginStatus = isAuthenticated ? "authenticated" : "unauthenticated";

  const logout = () => {
    localStorage.removeItem("adminAuth");
    void navigate({ to: "/admin/login" });
  };

  return {
    isAuthenticated,
    isAdmin,
    loginStatus,
    logout,
  };
}
