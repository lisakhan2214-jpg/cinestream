import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Episode {
    title: string;
    downloadLink: string;
    episodeNumber: bigint;
    embedLink: string;
}
export interface Movie {
    id: MovieId;
    categories: Array<string>;
    title: string;
    thumbnailUrl: string;
    movieType: MovieType;
    episodes: Array<Episode>;
    createdAt: Timestamp;
    slug: string;
    downloadLink?: string;
    description: string;
    trending: boolean;
    embedLink?: string;
}
export type Timestamp = bigint;
export interface CreateMovieArgs {
    categories: Array<string>;
    title: string;
    thumbnailUrl: string;
    movieType: MovieType;
    episodes: Array<Episode>;
    slug: string;
    downloadLink?: string;
    description: string;
    trending: boolean;
    embedLink?: string;
}
export interface CreateApiKeyArgs {
    requestLimit: bigint;
    ownerName: string;
    allowedDomains: Array<string>;
}
export interface ApiKeyInfo {
    key: string;
    requestLimit: bigint;
    ownerName: string;
    allowedDomains: Array<string>;
    createdAt: Timestamp;
    isActive: boolean;
    requestCount: bigint;
}
export interface HttpResponse {
    body: Uint8Array;
    headers: Array<HeaderField>;
    status_code: number;
}
export interface ListMoviesFilter {
    movieType?: MovieType;
    sort?: MovieSortOrder;
    category?: string;
}
export interface HttpRequest {
    url: string;
    method: string;
    body: Uint8Array;
    headers: Array<HeaderField>;
}
export type HeaderField = [string, string];
export type MovieId = bigint;
export enum MovieSortOrder {
    trending = "trending",
    newest = "newest"
}
export enum MovieType {
    series = "series",
    single = "single"
}
export interface backendInterface {
    createApiKey(args: CreateApiKeyArgs): Promise<ApiKeyInfo>;
    createMovie(args: CreateMovieArgs): Promise<Movie>;
    deleteMovie(id: MovieId): Promise<boolean>;
    getAdminPrincipal(): Promise<Principal>;
    getApiKeyInfo(key: string): Promise<ApiKeyInfo | null>;
    getMovie(slug: string): Promise<Movie | null>;
    http_request(request: HttpRequest): Promise<HttpResponse>;
    listMovies(filter: ListMoviesFilter): Promise<Array<Movie>>;
    revokeApiKey(key: string): Promise<boolean>;
    searchMovies(term: string): Promise<Array<Movie>>;
    setAdmin(newAdmin: Principal): Promise<void>;
    updateMovie(id: MovieId, args: CreateMovieArgs): Promise<boolean>;
    validateApiKey(key: string): Promise<boolean>;
}
