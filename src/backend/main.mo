import Types "types/movies-and-api";
import MoviesAndApiMixin "mixins/movies-and-api-api";
import List "mo:core/List";
import Map "mo:core/Map";
import Time "mo:core/Time";
import Principal "mo:core/Principal";

actor {
  // ── Mutable scalar state ──────────────────────────────────────────────────
  // Wrapped in a record so it can be passed into the mixin by reference.
  let state : Types.MutableState = {
    var nextMovieId : Types.MovieId = 0;
    var adminPrincipal : Principal = Principal.fromText("aaaaa-aa");
  };

  // ── Movies state ──────────────────────────────────────────────────────────
  let movies = List.empty<Types.Movie>();

  // ── API keys state ────────────────────────────────────────────────────────
  let apiKeys = Map.empty<Text, Types.ApiKey>();

  // ── Sample data ───────────────────────────────────────────────────────────
  // Pre-populate 4 sample movies so the frontend has data immediately.
  do {
    let now = Time.now();

    // Sample 1 — single movie
    movies.add({
      id = 0;
      title = "Inception";
      slug = "inception";
      thumbnailUrl = "https://upload.wikimedia.org/wikipedia/en/2/2e/Inception_%282010%29_theatrical_poster.jpg";
      description = "A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a CEO.";
      categories = ["Action", "Sci-Fi", "Thriller"];
      movieType = #single;
      embedLink = ?"https://www.youtube.com/embed/YoHD9XEInc0";
      downloadLink = ?"https://example.com/download/inception";
      episodes = [];
      createdAt = now - 1_000_000_000_000;
      trending = true;
    });

    // Sample 2 — single movie
    movies.add({
      id = 1;
      title = "The Dark Knight";
      slug = "the-dark-knight";
      thumbnailUrl = "https://upload.wikimedia.org/wikipedia/en/1/1c/The_Dark_Knight_%282008_film%29.jpg";
      description = "When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.";
      categories = ["Action", "Crime", "Drama"];
      movieType = #single;
      embedLink = ?"https://www.youtube.com/embed/EXeTwQWrcwY";
      downloadLink = ?"https://example.com/download/the-dark-knight";
      episodes = [];
      createdAt = now - 2_000_000_000_000;
      trending = true;
    });

    // Sample 3 — series
    movies.add({
      id = 2;
      title = "Breaking Bad";
      slug = "breaking-bad";
      thumbnailUrl = "https://upload.wikimedia.org/wikipedia/en/0/03/Breaking_Bad_title_card.png";
      description = "A high school chemistry teacher diagnosed with inoperable lung cancer turns to manufacturing and selling methamphetamine in order to secure his family's future.";
      categories = ["Crime", "Drama", "Thriller"];
      movieType = #series;
      embedLink = null;
      downloadLink = null;
      episodes = [
        {
          episodeNumber = 1;
          title = "Pilot";
          embedLink = "https://www.youtube.com/embed/HhesaQXLuRY";
          downloadLink = "https://example.com/download/breaking-bad/s1e1";
        },
        {
          episodeNumber = 2;
          title = "Cat's in the Bag";
          embedLink = "https://www.youtube.com/embed/FtxorlXsJn4";
          downloadLink = "https://example.com/download/breaking-bad/s1e2";
        },
        {
          episodeNumber = 3;
          title = "...And the Bag's in the River";
          embedLink = "https://www.youtube.com/embed/Z53-7HYZseg";
          downloadLink = "https://example.com/download/breaking-bad/s1e3";
        },
      ];
      createdAt = now - 500_000_000_000;
      trending = false;
    });

    // Sample 4 — series
    movies.add({
      id = 3;
      title = "Stranger Things";
      slug = "stranger-things";
      thumbnailUrl = "https://upload.wikimedia.org/wikipedia/en/5/5e/Stranger_Things_season_4.jpg";
      description = "When a young boy disappears, his mother, a police chief and his friends must confront terrifying supernatural forces in order to get him back.";
      categories = ["Drama", "Fantasy", "Horror"];
      movieType = #series;
      embedLink = null;
      downloadLink = null;
      episodes = [
        {
          episodeNumber = 1;
          title = "The Vanishing of Will Byers";
          embedLink = "https://www.youtube.com/embed/mnd7P05MBsM";
          downloadLink = "https://example.com/download/stranger-things/s1e1";
        },
        {
          episodeNumber = 2;
          title = "The Weirdo on Maple Street";
          embedLink = "https://www.youtube.com/embed/8TW7KkFXqHo";
          downloadLink = "https://example.com/download/stranger-things/s1e2";
        },
      ];
      createdAt = now;
      trending = true;
    });

    state.nextMovieId := 4;
  };

  // ── Mixin inclusion ───────────────────────────────────────────────────────
  include MoviesAndApiMixin(movies, state, apiKeys);
};
