import CommonTypes "common";

module {
  public type Timestamp = CommonTypes.Timestamp;
  public type MovieId = CommonTypes.MovieId;

  public type Episode = {
    episodeNumber : Nat;
    title : Text;
    embedLink : Text;
    downloadLink : Text;
  };

  public type MovieType = {
    #single;
    #series;
  };

  public type Movie = {
    id : MovieId;
    title : Text;
    slug : Text;
    thumbnailUrl : Text;
    description : Text;
    categories : [Text];
    movieType : MovieType;
    embedLink : ?Text;       // single only
    downloadLink : ?Text;    // single only
    episodes : [Episode];    // series only
    createdAt : Timestamp;
    trending : Bool;
  };

  public type MovieSortOrder = {
    #newest;
    #trending;
  };

  public type ListMoviesFilter = {
    category : ?Text;
    movieType : ?MovieType;
    sort : ?MovieSortOrder;
  };

  public type ApiKey = {
    key : Text;
    ownerName : Text;
    allowedDomains : [Text];
    requestLimit : Nat;
    var requestCount : Nat;
    createdAt : Timestamp;
    var isActive : Bool;
  };

  // Shared (non-mutable) version of ApiKey for API boundaries
  public type ApiKeyInfo = {
    key : Text;
    ownerName : Text;
    allowedDomains : [Text];
    requestLimit : Nat;
    requestCount : Nat;
    createdAt : Timestamp;
    isActive : Bool;
  };

  public type CreateMovieArgs = {
    title : Text;
    slug : Text;
    thumbnailUrl : Text;
    description : Text;
    categories : [Text];
    movieType : MovieType;
    embedLink : ?Text;
    downloadLink : ?Text;
    episodes : [Episode];
    trending : Bool;
  };

  public type CreateApiKeyArgs = {
    ownerName : Text;
    allowedDomains : [Text];
    requestLimit : Nat;
  };

  /// Mutable scalars that cannot be passed as `var` mixin params.
  /// Pass this record by value; mutations propagate because records are heap-allocated.
  public type MutableState = {
    var nextMovieId : MovieId;
    var adminPrincipal : Principal;
  };
};
