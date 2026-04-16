import Types "../types/movies-and-api";
import List "mo:core/List";
import Map "mo:core/Map";
import Time "mo:core/Time";
import Text "mo:core/Text";
import Char "mo:core/Char";
import Nat "mo:core/Nat";

module {
  // ── Slug helper ───────────────────────────────────────────────────────────

  /// Lowercase, replace spaces with hyphens, strip non-alphanumeric (keep hyphens).
  public func makeSlug(title : Text) : Text {
    let lower = title.toLower();
    let replaced = lower.map(func(c : Char) : Char {
      if (c == ' ') { '-' } else { c };
    });
    Text.fromIter(
      replaced.toIter().filter(func(c : Char) : Bool {
      let n = c.toNat32();
        // a-z: 97-122, 0-9: 48-57, hyphen: 45
        (n >= 97 and n <= 122) or (n >= 48 and n <= 57) or n == 45;
      })
    );
  };

  // ── Movie operations ──────────────────────────────────────────────────────

  public func createMovie(
    movies : List.List<Types.Movie>,
    nextId : Nat,
    args : Types.CreateMovieArgs,
  ) : (Types.Movie, Nat) {
    // Ensure slug uniqueness — append id if duplicate exists
    let slugToUse = switch (movies.find(func(m : Types.Movie) : Bool { m.slug == args.slug })) {
      case (?_) { args.slug # "-" # nextId.toText() };
      case null { args.slug };
    };
    let movie : Types.Movie = {
      id = nextId;
      title = args.title;
      slug = slugToUse;
      thumbnailUrl = args.thumbnailUrl;
      description = args.description;
      categories = args.categories;
      movieType = args.movieType;
      embedLink = args.embedLink;
      downloadLink = args.downloadLink;
      episodes = args.episodes;
      createdAt = Time.now();
      trending = args.trending;
    };
    movies.add(movie);
    (movie, nextId + 1);
  };

  public func updateMovie(
    movies : List.List<Types.Movie>,
    id : Types.MovieId,
    args : Types.CreateMovieArgs,
  ) : Bool {
    let idx = movies.findIndex(func(m : Types.Movie) : Bool { m.id == id });
    switch (idx) {
      case null { false };
      case (?i) {
        let existing = movies.at(i);
        movies.put(
          i,
          {
            existing with
            title = args.title;
            slug = args.slug;
            thumbnailUrl = args.thumbnailUrl;
            description = args.description;
            categories = args.categories;
            movieType = args.movieType;
            embedLink = args.embedLink;
            downloadLink = args.downloadLink;
            episodes = args.episodes;
            trending = args.trending;
          },
        );
        true;
      };
    };
  };

  public func deleteMovie(
    movies : List.List<Types.Movie>,
    id : Types.MovieId,
  ) : Bool {
    let sizeBefore = movies.size();
    let kept = movies.filter(func(m : Types.Movie) : Bool { m.id != id });
    if (kept.size() == sizeBefore) {
      false;
    } else {
      movies.clear();
      movies.append(kept);
      true;
    };
  };

  public func getMovieBySlug(
    movies : List.List<Types.Movie>,
    slug : Text,
  ) : ?Types.Movie {
    movies.find(func(m : Types.Movie) : Bool { m.slug == slug });
  };

  public func listMovies(
    movies : List.List<Types.Movie>,
    filter : Types.ListMoviesFilter,
  ) : [Types.Movie] {
    // Step 1: filter by category
    let afterCategory = switch (filter.category) {
      case null { movies.toArray() };
      case (?cat) {
        let catLower = cat.toLower();
        movies.toArray().filter(func(m : Types.Movie) : Bool {
          m.categories.find(func(c : Text) : Bool {
            c.toLower().contains(#text catLower);
          }) != null;
        });
      };
    };

    // Step 2: filter by movie type
    let afterType = switch (filter.movieType) {
      case null { afterCategory };
      case (?mt) {
        afterCategory.filter(func(m : Types.Movie) : Bool { m.movieType == mt });
      };
    };

    // Step 3: sort
    switch (filter.sort) {
      case (? #trending) {
        // Trending first, then by newest
        afterType.sort(func(a : Types.Movie, b : Types.Movie) : { #less; #equal; #greater } {
          if (a.trending and not b.trending) { #less }
          else if (not a.trending and b.trending) { #greater }
          else {
            if (a.createdAt > b.createdAt) { #less }
            else if (a.createdAt < b.createdAt) { #greater }
            else { #equal };
          };
        });
      };
      case _ {
        // Default: newest first (createdAt desc)
        afterType.sort(func(a : Types.Movie, b : Types.Movie) : { #less; #equal; #greater } {
          if (a.createdAt > b.createdAt) { #less }
          else if (a.createdAt < b.createdAt) { #greater }
          else { #equal };
        });
      };
    };
  };

  public func searchMovies(
    movies : List.List<Types.Movie>,
    term : Text,
  ) : [Types.Movie] {
    let termLower = term.toLower();
    movies.toArray().filter(func(m : Types.Movie) : Bool {
      m.title.toLower().contains(#text termLower);
    });
  };

  // ── API key operations ────────────────────────────────────────────────────

  /// Generate a simple deterministic key from owner name, count, and current time.
  func genKey(ownerName : Text, count : Nat) : Text {
    let seed = Time.now();
    let raw = ownerName # count.toText() # seed.toText();
    let h = raw.foldLeft(
      0 : Nat,
      func(acc : Nat, c : Char) : Nat {
        (acc * 31 + Nat.fromNat32(c.toNat32())) % 0xFFFFFFFF;
      },
    );
    "ak-" # h.toText();
  };

  public func createApiKey(
    apiKeys : Map.Map<Text, Types.ApiKey>,
    args : Types.CreateApiKeyArgs,
  ) : Types.ApiKeyInfo {
    let key = genKey(args.ownerName, apiKeys.size());
    let now = Time.now();
    let entry : Types.ApiKey = {
      key;
      ownerName = args.ownerName;
      allowedDomains = args.allowedDomains;
      requestLimit = args.requestLimit;
      var requestCount = 0;
      createdAt = now;
      var isActive = true;
    };
    apiKeys.add(key, entry);
    {
      key;
      ownerName = entry.ownerName;
      allowedDomains = entry.allowedDomains;
      requestLimit = entry.requestLimit;
      requestCount = 0;
      createdAt = now;
      isActive = true;
    };
  };

  /// Returns true if the key is valid, active, and under limit (increments count).
  public func validateApiKey(
    apiKeys : Map.Map<Text, Types.ApiKey>,
    key : Text,
  ) : Bool {
    switch (apiKeys.get(key)) {
      case null { false };
      case (?entry) {
        if (not entry.isActive) { return false };
        if (entry.requestLimit > 0 and entry.requestCount >= entry.requestLimit) {
          return false;
        };
        entry.requestCount += 1;
        true;
      };
    };
  };

  public func getApiKeyInfo(
    apiKeys : Map.Map<Text, Types.ApiKey>,
    key : Text,
  ) : ?Types.ApiKeyInfo {
    switch (apiKeys.get(key)) {
      case null { null };
      case (?entry) {
        ?{
          key = entry.key;
          ownerName = entry.ownerName;
          allowedDomains = entry.allowedDomains;
          requestLimit = entry.requestLimit;
          requestCount = entry.requestCount;
          createdAt = entry.createdAt;
          isActive = entry.isActive;
        };
      };
    };
  };

  public func revokeApiKey(
    apiKeys : Map.Map<Text, Types.ApiKey>,
    key : Text,
  ) : Bool {
    switch (apiKeys.get(key)) {
      case null { false };
      case (?entry) {
        entry.isActive := false;
        true;
      };
    };
  };

  // ── JSON serialisation helpers ────────────────────────────────────────────

  func escapeJson(t : Text) : Text {
    t.replace(#text "\\", "\\\\").replace(#text "\"", "\\\"").replace(#text "\n", "\\n").replace(#text "\r", "\\r");
  };

  func episodeToJson(ep : Types.Episode) : Text {
    "{\"episodeNumber\":" # ep.episodeNumber.toText() #
    ",\"title\":\"" # escapeJson(ep.title) # "\"" #
    ",\"embedLink\":\"" # escapeJson(ep.embedLink) # "\"" #
    ",\"downloadLink\":\"" # escapeJson(ep.downloadLink) # "\"}";
  };

  func optTextToJson(fieldName : Text, v : ?Text) : Text {
    switch (v) {
      case null { "\"" # fieldName # "\":null" };
      case (?t) { "\"" # fieldName # "\":\"" # escapeJson(t) # "\"" };
    };
  };

  func movieTypeToJson(mt : Types.MovieType) : Text {
    switch (mt) {
      case (#single) { "\"single\"" };
      case (#series) { "\"series\"" };
    };
  };

  public func movieToJsonText(m : Types.Movie) : Text {
    let categoriesJson = "[" # m.categories.map(func(c : Text) : Text { "\"" # escapeJson(c) # "\"" }).values().join(",") # "]";
    let episodesJson = "[" # m.episodes.map(func(ep : Types.Episode) : Text { episodeToJson(ep) }).values().join(",") # "]";
    "{" #
    "\"id\":" # m.id.toText() # "," #
    "\"title\":\"" # escapeJson(m.title) # "\"," #
    "\"slug\":\"" # escapeJson(m.slug) # "\"," #
    "\"thumbnailUrl\":\"" # escapeJson(m.thumbnailUrl) # "\"," #
    "\"description\":\"" # escapeJson(m.description) # "\"," #
    "\"categories\":" # categoriesJson # "," #
    "\"movieType\":" # movieTypeToJson(m.movieType) # "," #
    optTextToJson("embedLink", m.embedLink) # "," #
    optTextToJson("downloadLink", m.downloadLink) # "," #
    "\"episodes\":" # episodesJson # "," #
    "\"createdAt\":" # m.createdAt.toText() # "," #
    "\"trending\":" # (if (m.trending) { "true" } else { "false" }) #
    "}";
  };

  public func moviesToJson(ms : [Types.Movie]) : Blob {
    let inner = ms.map(func(m : Types.Movie) : Text { movieToJsonText(m) }).values().join(",");
    ("[" # inner # "]").encodeUtf8();
  };

  public func movieToJson(movie : Types.Movie) : Blob {
    movieToJsonText(movie).encodeUtf8();
  };
};
