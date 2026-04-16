// Re-export types from the generated backend interface
export type {
  Movie,
  Episode,
  ApiKeyInfo,
  CreateMovieArgs,
  ListMoviesFilter,
  MovieId,
  Timestamp,
} from "../backend";
export { MovieType, MovieSortOrder } from "../backend";

export interface ThemeContextValue {
  theme: "dark" | "light";
  toggleTheme: () => void;
}

export interface AdZone {
  zone: "top-banner" | "sidebar" | "in-feed" | "social" | "footer";
  width?: number | string;
  height?: number | string;
  className?: string;
}
