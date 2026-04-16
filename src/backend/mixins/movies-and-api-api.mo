import Types "../types/movies-and-api";
import HttpTypes "../types/http";
import Lib "../lib/movies-and-api";
import List "mo:core/List";
import Map "mo:core/Map";
import Text "mo:core/Text";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";

// Mixin: exposes the public canister API for movies and API-key management.
// State is injected: movies list, mutableState record (nextMovieId + adminPrincipal), apiKeys map.
mixin (
  movies : List.List<Types.Movie>,
  state : Types.MutableState,
  apiKeys : Map.Map<Text, Types.ApiKey>,
) {

  // ── Admin: Movie CRUD ─────────────────────────────────────────────────────

  public shared ({ caller }) func createMovie(args : Types.CreateMovieArgs) : async Types.Movie {
    if (not Principal.equal(caller, state.adminPrincipal)) {
      Runtime.trap("Unauthorized: admin only");
    };
    let (movie, newId) = Lib.createMovie(movies, state.nextMovieId, args);
    state.nextMovieId := newId;
    movie;
  };

  public shared ({ caller }) func updateMovie(id : Types.MovieId, args : Types.CreateMovieArgs) : async Bool {
    if (not Principal.equal(caller, state.adminPrincipal)) {
      Runtime.trap("Unauthorized: admin only");
    };
    Lib.updateMovie(movies, id, args);
  };

  public shared ({ caller }) func deleteMovie(id : Types.MovieId) : async Bool {
    if (not Principal.equal(caller, state.adminPrincipal)) {
      Runtime.trap("Unauthorized: admin only");
    };
    Lib.deleteMovie(movies, id);
  };

  // ── Public: Movie queries ─────────────────────────────────────────────────

  public query func getMovie(slug : Text) : async ?Types.Movie {
    Lib.getMovieBySlug(movies, slug);
  };

  public query func listMovies(filter : Types.ListMoviesFilter) : async [Types.Movie] {
    Lib.listMovies(movies, filter);
  };

  public query func searchMovies(term : Text) : async [Types.Movie] {
    Lib.searchMovies(movies, term);
  };

  // ── Admin: API key management ─────────────────────────────────────────────

  public shared ({ caller }) func createApiKey(args : Types.CreateApiKeyArgs) : async Types.ApiKeyInfo {
    if (not Principal.equal(caller, state.adminPrincipal)) {
      Runtime.trap("Unauthorized: admin only");
    };
    Lib.createApiKey(apiKeys, args);
  };

  public shared ({ caller }) func getApiKeyInfo(key : Text) : async ?Types.ApiKeyInfo {
    if (not Principal.equal(caller, state.adminPrincipal)) {
      Runtime.trap("Unauthorized: admin only");
    };
    Lib.getApiKeyInfo(apiKeys, key);
  };

  public shared ({ caller }) func revokeApiKey(key : Text) : async Bool {
    if (not Principal.equal(caller, state.adminPrincipal)) {
      Runtime.trap("Unauthorized: admin only");
    };
    Lib.revokeApiKey(apiKeys, key);
  };

  // ── Public: API key validation ────────────────────────────────────────────

  public shared func validateApiKey(key : Text) : async Bool {
    Lib.validateApiKey(apiKeys, key);
  };

  // ── Admin: set admin principal ────────────────────────────────────────────

  public shared ({ caller }) func setAdmin(newAdmin : Principal) : async () {
    if (not Principal.equal(caller, state.adminPrincipal)) {
      Runtime.trap("Unauthorized: admin only");
    };
    state.adminPrincipal := newAdmin;
  };

  public query func getAdminPrincipal() : async Principal {
    state.adminPrincipal;
  };

  // ── HTTP interface (public query endpoint) ────────────────────────────────
  // Implements the IC http_request query method for:
  //   GET /api/movies[?api_key=&category=&type=&sort=]
  //   GET /api/movie/:slug?api_key=
  // API key must be provided via ?api_key= query param.
  // Domain restriction is checked against Origin/Referer headers.

  public query func http_request(request : HttpTypes.HttpRequest) : async HttpTypes.HttpResponse {
    let jsonHeaders : [HttpTypes.HeaderField] = [
      ("Content-Type", "application/json"),
      ("Access-Control-Allow-Origin", "*"),
    ];

    func ok(body : Blob) : HttpTypes.HttpResponse {
      { status_code = 200; headers = jsonHeaders; body };
    };

    func err(status : Nat16, message : Text) : HttpTypes.HttpResponse {
      let body = ("{\"error\":\"" # message # "\"}").encodeUtf8();
      { status_code = status; headers = jsonHeaders; body };
    };

    // Parse URL
    let urlParts = request.url.split(#char '?').toArray();
    let path = if (urlParts.size() > 0) { urlParts[0] } else { request.url };
    let queryStr = if (urlParts.size() > 1) { urlParts[1] } else { "" };
    let queryParams = parseQueryParams(queryStr);

    // Require api_key
    let apiKeyStr = switch (findParam(queryParams, "api_key")) {
      case null { return err(400, "Missing api_key parameter") };
      case (?k) { k };
    };

    // Look up key
    let keyEntry = switch (apiKeys.get(apiKeyStr)) {
      case null { return err(401, "Invalid API key") };
      case (?k) { k };
    };

    // Check active
    if (not keyEntry.isActive) {
      return err(401, "API key is inactive");
    };

    // Check rate limit
    if (keyEntry.requestLimit > 0 and keyEntry.requestCount >= keyEntry.requestLimit) {
      return err(429, "Rate limit exceeded");
    };

    // Domain restriction check
    let originDomain = extractOriginDomain(request.headers);
    if (not isDomainAllowed(keyEntry.allowedDomains, originDomain)) {
      return err(403, "Domain not allowed");
    };

    // Route: GET /api/movies
    if (path == "/api/movies") {
      let categoryParam = findParam(queryParams, "category");
      let typeParam = findParam(queryParams, "type");
      let sortParam = findParam(queryParams, "sort");

      let movieType : ?Types.MovieType = switch (typeParam) {
        case (? "single") { ?(#single) };
        case (? "series") { ?(#series) };
        case _ { null };
      };

      let sort : ?Types.MovieSortOrder = switch (sortParam) {
        case (? "trending") { ?(#trending) };
        case (? "newest") { ?(#newest) };
        case _ { null };
      };

      let filter : Types.ListMoviesFilter = {
        category = categoryParam;
        movieType;
        sort;
      };

      let result = Lib.listMovies(movies, filter);
      ok(Lib.moviesToJson(result));

    // Route: GET /api/movie/:slug
    } else if (path.startsWith(#text "/api/movie/")) {
      let slug = switch (path.stripStart(#text "/api/movie/")) {
        case (?s) { s };
        case null { return err(400, "Invalid path") };
      };

      if (slug == "") {
        return err(400, "Missing movie slug");
      };

      switch (Lib.getMovieBySlug(movies, slug)) {
        case null { err(404, "Movie not found") };
        case (?movie) { ok(Lib.movieToJson(movie)) };
      };

    } else {
      err(404, "Endpoint not found");
    };
  };

  // ── URL parsing helpers ───────────────────────────────────────────────────

  func parseQueryParams(qs : Text) : [(Text, Text)] {
    if (qs == "") { return [] };
    let pairs = qs.split(#char '&');
    pairs.toArray().filterMap<Text, (Text, Text)>(func(pair : Text) : ?(Text, Text) {
      let kv = pair.split(#char '=').toArray();
      if (kv.size() == 2) { ?(kv[0], kv[1]) }
      else if (kv.size() == 1 and kv[0] != "") { ?(kv[0], "") }
      else { null };
    });
  };

  func findParam(params : [(Text, Text)], key : Text) : ?Text {
    let found = params.find(func((k, _v) : (Text, Text)) : Bool { k == key });
    switch (found) {
      case null { null };
      case (?(_, v)) { ?v };
    };
  };

  func extractOriginDomain(headers : [(Text, Text)]) : ?Text {
    let originHeader = headers.find(func(h : (Text, Text)) : Bool {
      h.0.toLower() == "origin";
    });
    switch (originHeader) {
      case (?(_, v)) { return ?stripSchemeAndPath(v) };
      case null {};
    };
    let refererHeader = headers.find(func(h : (Text, Text)) : Bool {
      h.0.toLower() == "referer";
    });
    switch (refererHeader) {
      case (?(_, v)) { return ?stripSchemeAndPath(v) };
      case null {};
    };
    null;
  };

  func stripSchemeAndPath(url : Text) : Text {
    let withoutScheme = switch (url.stripStart(#text "https://")) {
      case (?t) { t };
      case null {
        switch (url.stripStart(#text "http://")) {
          case (?t) { t };
          case null { url };
        };
      };
    };
    // Keep only host part (strip path)
    let parts = withoutScheme.split(#char '/').toArray();
    if (parts.size() > 0) { parts[0] } else { withoutScheme };
  };

  func isDomainAllowed(allowedDomains : [Text], originDomain : ?Text) : Bool {
    if (allowedDomains.size() == 0) { return true };
    switch (originDomain) {
      case null { true }; // No origin header = allow (server-to-server calls)
      case (?domain) {
        allowedDomains.find(func(d : Text) : Bool { d == domain }) != null;
      };
    };
  };
};
