import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useSearch } from "@tanstack/react-router";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { AdPlaceholder } from "../components/AdPlaceholder";
import { MovieGrid } from "../components/MovieGrid";
import { useMovies, useSearchMovies } from "../hooks/useQueries";
import { MovieSortOrder, MovieType } from "../types";

const CATEGORIES = [
  "Action",
  "Drama",
  "Comedy",
  "Thriller",
  "Horror",
  "Sci-Fi",
  "Romance",
  "Animation",
  "Documentary",
];

export default function BrowsePage() {
  const search = useSearch({ strict: false }) as {
    q?: string;
    category?: string;
    type?: string;
  };
  const [query, setQuery] = useState(search.q ?? "");
  const [debouncedQuery, setDebouncedQuery] = useState(search.q ?? "");
  const [selectedCategory, setSelectedCategory] = useState(
    search.category ?? "",
  );
  const [selectedType, setSelectedType] = useState<"" | "single" | "series">(
    (search.type as "" | "single" | "series") ?? "",
  );
  const [sort, setSort] = useState<MovieSortOrder>(MovieSortOrder.newest);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query), 400);
    return () => clearTimeout(t);
  }, [query]);

  const isSearching = debouncedQuery.trim().length > 0;
  const { data: searchResults, isLoading: searchLoading } =
    useSearchMovies(debouncedQuery);
  const { data: browseMovies, isLoading: browseLoading } = useMovies({
    sort,
    category: selectedCategory || undefined,
    movieType: selectedType
      ? selectedType === "series"
        ? MovieType.series
        : MovieType.single
      : undefined,
  });

  const movies = isSearching ? searchResults : browseMovies;
  const isLoading = isSearching ? searchLoading : browseLoading;

  const clearFilters = useCallback(() => {
    setQuery("");
    setDebouncedQuery("");
    setSelectedCategory("");
    setSelectedType("");
    setSort(MovieSortOrder.newest);
  }, []);

  const hasFilters = !!(query || selectedCategory || selectedType);

  return (
    <div className="min-h-screen" data-ocid="browse.page">
      {/* Top section */}
      <div className="bg-card border-b border-border py-8 px-4 md:px-6">
        <div className="container mx-auto space-y-5">
          <motion.h1
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-display font-black text-3xl text-foreground"
          >
            Browse Movies & Series
          </motion.h1>

          {/* Search */}
          <div className="relative max-w-lg">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search titles…"
              className="pl-10 pr-10 bg-background border-input"
              data-ocid="browse.search_input"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setDebouncedQuery("");
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Type tabs */}
          <Tabs
            value={selectedType || "all"}
            onValueChange={(v) =>
              setSelectedType(v === "all" ? "" : (v as "single" | "series"))
            }
          >
            <TabsList className="bg-muted/40">
              <TabsTrigger value="all" data-ocid="browse.type_filter.all">
                All
              </TabsTrigger>
              <TabsTrigger value="single" data-ocid="browse.type_filter.movies">
                Movies
              </TabsTrigger>
              <TabsTrigger value="series" data-ocid="browse.type_filter.series">
                Series
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Category chips */}
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() =>
                  setSelectedCategory(selectedCategory === cat ? "" : cat)
                }
                className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-full"
                data-ocid={`browse.category.${cat.toLowerCase()}`}
              >
                <Badge
                  variant={selectedCategory === cat ? "default" : "outline"}
                  className="cursor-pointer text-xs px-3 py-1 transition-colors"
                >
                  {cat}
                </Badge>
              </button>
            ))}
          </div>

          {/* Sort + clear */}
          <div className="flex items-center gap-3">
            <SlidersHorizontal className="w-4 h-4 text-muted-foreground shrink-0" />
            <div className="flex gap-2">
              {[MovieSortOrder.newest, MovieSortOrder.trending].map((s) => (
                <Button
                  key={s}
                  variant={sort === s ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSort(s)}
                  className="capitalize text-xs"
                  data-ocid={`browse.sort.${s}`}
                >
                  {s === MovieSortOrder.newest ? "Newest" : "Trending"}
                </Button>
              ))}
            </div>
            {hasFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="text-xs text-muted-foreground"
                data-ocid="browse.clear_filters_button"
              >
                <X className="w-3 h-3 mr-1" />
                Clear filters
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="container mx-auto px-4 md:px-6 py-8 space-y-8">
        {/* Ad */}
        <div className="flex justify-center">
          <AdPlaceholder zone="in-feed" />
        </div>

        <MovieGrid
          movies={movies}
          isLoading={isLoading}
          emptyTitle={
            isSearching
              ? `No results for "${debouncedQuery}"`
              : "No movies found"
          }
          emptyDescription={
            isSearching
              ? "Try a different search term or browse categories below."
              : "No content matches your current filters."
          }
        />
      </div>
    </div>
  );
}
