import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useNavigate, useParams } from "@tanstack/react-router";
import { ArrowLeft, Plus, Save, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import { type FormEvent, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  useAdminAuth,
  useCreateMovie,
  useMovie,
  useUpdateMovie,
} from "../hooks/useQueries";
import { MovieType } from "../types";
import type { CreateMovieArgs, Episode } from "../types";

interface EpisodeForm {
  episodeNumber: string;
  title: string;
  embedLink: string;
  downloadLink: string;
}

const empty: CreateMovieArgs = {
  title: "",
  slug: "",
  description: "",
  thumbnailUrl: "",
  movieType: MovieType.single,
  categories: [],
  trending: false,
  embedLink: "",
  downloadLink: "",
  episodes: [],
};

function toSlug(title: string) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function MovieFormPage() {
  const navigate = useNavigate();
  const { id } = useParams({ strict: false }) as { id?: string };
  const isEdit = !!id;
  const { isAuthenticated, isAdmin } = useAdminAuth();
  const { data: existingMovie } = useMovie(isEdit ? id : undefined);
  const createMutation = useCreateMovie();
  const updateMutation = useUpdateMovie();

  const [form, setForm] = useState<CreateMovieArgs>(empty);
  const [episodes, setEpisodes] = useState<EpisodeForm[]>([]);
  const [categoryInput, setCategoryInput] = useState("");

  useEffect(() => {
    if (existingMovie) {
      setForm({
        title: existingMovie.title,
        slug: existingMovie.slug,
        description: existingMovie.description,
        thumbnailUrl: existingMovie.thumbnailUrl,
        movieType: existingMovie.movieType,
        categories: existingMovie.categories,
        trending: existingMovie.trending,
        embedLink: existingMovie.embedLink ?? "",
        downloadLink: existingMovie.downloadLink ?? "",
        episodes: existingMovie.episodes,
      });
      setEpisodes(
        existingMovie.episodes.map((ep) => ({
          episodeNumber: ep.episodeNumber.toString(),
          title: ep.title,
          embedLink: ep.embedLink,
          downloadLink: ep.downloadLink,
        })),
      );
    }
  }, [existingMovie]);

  if (!isAuthenticated || !isAdmin) {
    void navigate({ to: "/admin/login" });
    return null;
  }

  const set = <K extends keyof CreateMovieArgs>(
    key: K,
    value: CreateMovieArgs[K],
  ) => setForm((f) => ({ ...f, [key]: value }));

  const addEpisode = () =>
    setEpisodes((eps) => [
      ...eps,
      {
        episodeNumber: String(eps.length + 1),
        title: "",
        embedLink: "",
        downloadLink: "",
      },
    ]);

  const updateEp = (i: number, key: keyof EpisodeForm, val: string) =>
    setEpisodes((eps) =>
      eps.map((ep, j) => (j === i ? { ...ep, [key]: val } : ep)),
    );

  const removeEp = (i: number) =>
    setEpisodes((eps) => eps.filter((_, j) => j !== i));

  const addCategory = () => {
    const cat = categoryInput.trim();
    if (cat && !form.categories.includes(cat)) {
      set("categories", [...form.categories, cat]);
    }
    setCategoryInput("");
  };

  const removeCategory = (cat: string) =>
    set(
      "categories",
      form.categories.filter((c) => c !== cat),
    );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const builtEpisodes: Episode[] = episodes.map((ep) => ({
      episodeNumber: BigInt(ep.episodeNumber || "0"),
      title: ep.title,
      embedLink: ep.embedLink,
      downloadLink: ep.downloadLink,
    }));

    const payload: CreateMovieArgs = {
      ...form,
      episodes: builtEpisodes,
      slug: form.slug || toSlug(form.title),
    };

    try {
      if (isEdit && existingMovie) {
        await updateMutation.mutateAsync({
          id: existingMovie.id,
          args: payload,
        });
        toast.success("Movie updated!");
      } else {
        await createMutation.mutateAsync(payload);
        toast.success("Movie created!");
      }
      void navigate({ to: "/admin" });
    } catch {
      toast.error("Something went wrong. Try again.");
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="min-h-screen" data-ocid="movie_form.page">
      <div className="bg-card border-b border-border px-4 py-4">
        <div className="container mx-auto flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => void navigate({ to: "/admin" })}
            data-ocid="movie_form.back_button"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <h1 className="font-display font-bold text-xl text-foreground">
            {isEdit ? "Edit Movie" : "Add New Movie"}
          </h1>
        </div>
      </div>

      <div className="container mx-auto px-4 md:px-6 py-8 max-w-3xl">
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-8">
          {/* Type switcher */}
          <div className="space-y-2">
            <Label>Content Type</Label>
            <Tabs
              value={form.movieType}
              onValueChange={(v) => set("movieType", v as MovieType)}
            >
              <TabsList>
                <TabsTrigger
                  value={MovieType.single}
                  data-ocid="movie_form.type_single"
                >
                  Single Movie
                </TabsTrigger>
                <TabsTrigger
                  value={MovieType.series}
                  data-ocid="movie_form.type_series"
                >
                  Series
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          {/* Basic fields */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-5"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-2">
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  value={form.title}
                  onChange={(e) => {
                    set("title", e.target.value);
                    if (!isEdit) set("slug", toSlug(e.target.value));
                  }}
                  placeholder="Galactic Odyssey"
                  required
                  data-ocid="movie_form.title_input"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="slug">Slug *</Label>
                <Input
                  id="slug"
                  value={form.slug}
                  onChange={(e) => set("slug", e.target.value)}
                  placeholder="galactic-odyssey"
                  required
                  data-ocid="movie_form.slug_input"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
                placeholder="A thrilling adventure…"
                rows={3}
                data-ocid="movie_form.description_textarea"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="thumbnail">Thumbnail URL *</Label>
              <Input
                id="thumbnail"
                value={form.thumbnailUrl}
                onChange={(e) => set("thumbnailUrl", e.target.value)}
                placeholder="https://example.com/poster.jpg"
                required
                data-ocid="movie_form.thumbnail_input"
              />
            </div>

            {/* Single movie links */}
            {form.movieType === MovieType.single && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="embedLink">Embed Link</Label>
                  <Input
                    id="embedLink"
                    value={form.embedLink ?? ""}
                    onChange={(e) => set("embedLink", e.target.value)}
                    placeholder="https://www.youtube.com/embed/…"
                    data-ocid="movie_form.embed_input"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="downloadLink">Download Link</Label>
                  <Input
                    id="downloadLink"
                    value={form.downloadLink ?? ""}
                    onChange={(e) => set("downloadLink", e.target.value)}
                    placeholder="https://example.com/movie.mp4"
                    data-ocid="movie_form.download_input"
                  />
                </div>
              </>
            )}

            {/* Categories */}
            <div className="space-y-2">
              <Label>Categories</Label>
              <div className="flex gap-2">
                <Input
                  value={categoryInput}
                  onChange={(e) => setCategoryInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addCategory();
                    }
                  }}
                  placeholder="Action, Drama…"
                  data-ocid="movie_form.category_input"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={addCategory}
                  data-ocid="movie_form.add_category_button"
                >
                  Add
                </Button>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                {form.categories.map((cat) => (
                  <Badge
                    key={cat}
                    variant="secondary"
                    className="gap-1 cursor-pointer"
                    onClick={() => removeCategory(cat)}
                  >
                    {cat} ×
                  </Badge>
                ))}
              </div>
            </div>

            {/* Trending toggle */}
            <div className="flex items-center gap-3">
              <Switch
                id="trending"
                checked={form.trending}
                onCheckedChange={(v) => set("trending", v)}
                data-ocid="movie_form.trending_switch"
              />
              <Label htmlFor="trending" className="cursor-pointer">
                Mark as Trending
              </Label>
            </div>
          </motion.div>

          {/* Episodes (series only) */}
          {form.movieType === MovieType.series && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-semibold text-base text-foreground">
                  Episodes ({episodes.length})
                </h2>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addEpisode}
                  className="gap-2"
                  data-ocid="movie_form.add_episode_button"
                >
                  <Plus className="w-4 h-4" />
                  Add Episode
                </Button>
              </div>

              <div className="space-y-4">
                {episodes.map((ep, i) => (
                  <div
                    key={`ep-num-${ep.episodeNumber}`}
                    className="bg-card border border-border rounded-lg p-4 space-y-4"
                    data-ocid={`movie_form.episode.${i + 1}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-sm font-semibold text-primary">
                        Episode {ep.episodeNumber}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="w-7 h-7 text-destructive"
                        onClick={() => removeEp(i)}
                        data-ocid={`movie_form.remove_episode.${i + 1}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label className="text-xs">Title</Label>
                        <Input
                          value={ep.title}
                          onChange={(e) => updateEp(i, "title", e.target.value)}
                          placeholder="Episode title"
                          className="h-8 text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Episode #</Label>
                        <Input
                          type="number"
                          value={ep.episodeNumber}
                          onChange={(e) =>
                            updateEp(i, "episodeNumber", e.target.value)
                          }
                          className="h-8 text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Embed Link</Label>
                        <Input
                          value={ep.embedLink}
                          onChange={(e) =>
                            updateEp(i, "embedLink", e.target.value)
                          }
                          placeholder="https://…"
                          className="h-8 text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Download Link</Label>
                        <Input
                          value={ep.downloadLink}
                          onChange={(e) =>
                            updateEp(i, "downloadLink", e.target.value)
                          }
                          placeholder="https://…"
                          className="h-8 text-sm"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Submit */}
          <div className="flex gap-3 pt-2">
            <Button
              type="submit"
              disabled={isPending}
              className="bg-primary text-primary-foreground gap-2 px-8"
              data-ocid="movie_form.submit_button"
            >
              <Save className="w-4 h-4" />
              {isPending ? "Saving…" : isEdit ? "Update Movie" : "Create Movie"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => void navigate({ to: "/admin" })}
              data-ocid="movie_form.cancel_button"
            >
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
