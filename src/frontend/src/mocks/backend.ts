import type { backendInterface, Movie, ApiKeyInfo } from "../backend";
import { MovieType, MovieSortOrder } from "../backend";

const now = BigInt(Date.now()) * BigInt(1_000_000);

const sampleMovies: Movie[] = [
  {
    id: BigInt(0),
    title: "Inception",
    slug: "inception",
    thumbnailUrl:
      "https://upload.wikimedia.org/wikipedia/en/2/2e/Inception_%282010%29_theatrical_poster.jpg",
    description:
      "A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a CEO.",
    categories: ["Action", "Sci-Fi", "Thriller"],
    movieType: MovieType.single,
    embedLink: "https://www.youtube.com/embed/YoHD9XEInc0",
    downloadLink: "https://example.com/download/inception",
    episodes: [],
    createdAt: now - BigInt(1_000_000_000_000),
    trending: true,
  },
  {
    id: BigInt(1),
    title: "The Dark Knight",
    slug: "the-dark-knight",
    thumbnailUrl:
      "https://upload.wikimedia.org/wikipedia/en/1/1c/The_Dark_Knight_%282008_film%29.jpg",
    description:
      "When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.",
    categories: ["Action", "Crime", "Drama"],
    movieType: MovieType.single,
    embedLink: "https://www.youtube.com/embed/EXeTwQWrcwY",
    downloadLink: "https://example.com/download/the-dark-knight",
    episodes: [],
    createdAt: now - BigInt(2_000_000_000_000),
    trending: true,
  },
  {
    id: BigInt(2),
    title: "Breaking Bad",
    slug: "breaking-bad",
    thumbnailUrl:
      "https://upload.wikimedia.org/wikipedia/en/0/03/Breaking_Bad_title_card.png",
    description:
      "A high school chemistry teacher diagnosed with inoperable lung cancer turns to manufacturing and selling methamphetamine in order to secure his family's future.",
    categories: ["Crime", "Drama", "Thriller"],
    movieType: MovieType.series,
    embedLink: undefined,
    downloadLink: undefined,
    episodes: [
      {
        episodeNumber: BigInt(1),
        title: "Pilot",
        embedLink: "https://www.youtube.com/embed/HhesaQXLuRY",
        downloadLink: "https://example.com/download/breaking-bad/s1e1",
      },
      {
        episodeNumber: BigInt(2),
        title: "Cat's in the Bag",
        embedLink: "https://www.youtube.com/embed/FtxorlXsJn4",
        downloadLink: "https://example.com/download/breaking-bad/s1e2",
      },
      {
        episodeNumber: BigInt(3),
        title: "...And the Bag's in the River",
        embedLink: "https://www.youtube.com/embed/Z53-7HYZseg",
        downloadLink: "https://example.com/download/breaking-bad/s1e3",
      },
    ],
    createdAt: now - BigInt(500_000_000_000),
    trending: false,
  },
  {
    id: BigInt(3),
    title: "Stranger Things",
    slug: "stranger-things",
    thumbnailUrl:
      "https://upload.wikimedia.org/wikipedia/en/5/5e/Stranger_Things_season_4.jpg",
    description:
      "When a young boy disappears, his mother, a police chief and his friends must confront terrifying supernatural forces in order to get him back.",
    categories: ["Drama", "Fantasy", "Horror"],
    movieType: MovieType.series,
    embedLink: undefined,
    downloadLink: undefined,
    episodes: [
      {
        episodeNumber: BigInt(1),
        title: "The Vanishing of Will Byers",
        embedLink: "https://www.youtube.com/embed/mnd7P05MBsM",
        downloadLink: "https://example.com/download/stranger-things/s1e1",
      },
      {
        episodeNumber: BigInt(2),
        title: "The Weirdo on Maple Street",
        embedLink: "https://www.youtube.com/embed/8TW7KkFXqHo",
        downloadLink: "https://example.com/download/stranger-things/s1e2",
      },
    ],
    createdAt: now,
    trending: true,
  },
];

export const mockBackend: backendInterface = {
  createApiKey: async () => ({
    key: "mock-api-key-1234",
    requestLimit: BigInt(1000),
    ownerName: "Mock User",
    allowedDomains: ["localhost"],
    createdAt: now,
    isActive: true,
    requestCount: BigInt(0),
  }),

  createMovie: async (args) => ({
    id: BigInt(99),
    ...args,
    createdAt: now,
  }),

  deleteMovie: async () => true,

  getAdminPrincipal: async () => {
    const { Principal } = await import("@icp-sdk/core/principal");
    return Principal.fromText("aaaaa-aa");
  },

  getApiKeyInfo: async () => null,

  getMovie: async (slug) => sampleMovies.find((m) => m.slug === slug) ?? null,

  http_request: async () => ({
    body: new Uint8Array(),
    headers: [],
    status_code: 200,
  }),

  listMovies: async (filter) => {
    let result = [...sampleMovies];
    if (filter.movieType) {
      result = result.filter((m) => m.movieType === filter.movieType);
    }
    if (filter.category) {
      result = result.filter((m) =>
        m.categories.includes(filter.category as string)
      );
    }
    if (filter.sort === MovieSortOrder.trending) {
      result = result.filter((m) => m.trending);
    }
    return result;
  },

  revokeApiKey: async () => true,

  searchMovies: async (term) =>
    sampleMovies.filter((m) =>
      m.title.toLowerCase().includes(term.toLowerCase())
    ),

  setAdmin: async () => undefined,

  updateMovie: async () => true,

  validateApiKey: async () => true,
};
