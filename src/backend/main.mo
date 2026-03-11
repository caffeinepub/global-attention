import Map "mo:core/Map";
import Set "mo:core/Set";
import Text "mo:core/Text";
import Iter "mo:core/Iter";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import List "mo:core/List";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Authorization setup
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Data types
  public type Continent = {
    #Africa;
    #Antarctica;
    #Asia;
    #Australia;
    #Europe;
    #NorthAmerica;
    #SouthAmerica;
  };

  public type Article = {
    id : Text;
    title : Text;
    summary : Text;
    source : Text;
    date : Time.Time;
    continent : Continent;
    likes : Nat;
  };

  // Persistent storage
  let articleStore = Map.empty<Text, Article>();
  let userReadArticles = Map.empty<Principal, Set.Set<Text>>();

  func getArticleId(title : Text) : Text { title };

  // Seed articles on first call (no auth required, idempotent)
  public shared func setupInitialArticles() : async () {
    if (articleStore.size() > 0) { return };

    let sampleArticles : [Article] = [
      { id = "african-tech-boom"; title = "African Tech Boom"; summary = "Exploring the rise of technology startups across Africa, from Lagos to Nairobi."; source = "Tech Africa"; date = Time.now(); continent = #Africa; likes = 0 },
      { id = "wildlife-conservation"; title = "Wildlife Conservation Efforts"; summary = "Successful initiatives to protect endangered species across Sub-Saharan Africa."; source = "Wildlife Journal"; date = Time.now(); continent = #Africa; likes = 0 },
      { id = "sahel-solar"; title = "Sahel Solar Energy Push"; summary = "New solar farms bring electricity to remote Sahel communities for the first time."; source = "Africa Energy"; date = Time.now(); continent = #Africa; likes = 0 },
      { id = "antarctic-research"; title = "Antarctic Research Advances"; summary = "Latest findings from scientific expeditions studying ice cores in Antarctica."; source = "Science Daily"; date = Time.now(); continent = #Antarctica; likes = 0 },
      { id = "climate-change-ice"; title = "Record Ice Melt Recorded"; summary = "Scientists document the largest single-season ice loss in Antarctic history."; source = "Climate News"; date = Time.now(); continent = #Antarctica; likes = 0 },
      { id = "asian-economic-growth"; title = "Asian Economic Growth"; summary = "Analysis of rapid economic development across Southeast Asian economies."; source = "Asia Economics"; date = Time.now(); continent = #Asia; likes = 0 },
      { id = "tech-innovations-asia"; title = "Tech Innovations in Asia"; summary = "Breakthrough AI and semiconductor technologies emerging from South Korea and Taiwan."; source = "Tech Asia"; date = Time.now(); continent = #Asia; likes = 0 },
      { id = "india-space"; title = "India Expands Space Program"; summary = "ISRO announces ambitious lunar and Mars missions for the next decade."; source = "Space India"; date = Time.now(); continent = #Asia; likes = 0 },
      { id = "australian-wildlife"; title = "Australian Wildlife Preservation"; summary = "Post-bushfire recovery programs restore habitats for koalas and wombats."; source = "Nature Australia"; date = Time.now(); continent = #Australia; likes = 0 },
      { id = "renewable-energy-australia"; title = "Renewable Energy in Australia"; summary = "Australia hits 40% renewable electricity as new offshore wind projects launch."; source = "Energy Today"; date = Time.now(); continent = #Australia; likes = 0 },
      { id = "pacific-islands"; title = "Pacific Islands Climate Coalition"; summary = "Island nations form a unified bloc to push for stronger global climate commitments."; source = "Pacific News"; date = Time.now(); continent = #Australia; likes = 0 },
      { id = "european-union-news"; title = "European Union Updates"; summary = "EU member states reach compromise on new digital market regulations."; source = "Europe Times"; date = Time.now(); continent = #Europe; likes = 0 },
      { id = "european-tech-scene"; title = "European Tech Innovations"; summary = "Cutting-edge AI startups from Berlin and Stockholm attract record investment."; source = "Tech Europe"; date = Time.now(); continent = #Europe; likes = 0 },
      { id = "ukraine-rebuild"; title = "Ukraine Reconstruction Efforts"; summary = "International partners pledge billions to rebuild infrastructure in war-affected regions."; source = "Europe News"; date = Time.now(); continent = #Europe; likes = 0 },
      { id = "north-american-economy"; title = "North American Economy Trends"; summary = "US and Canada strengthen trade ties amid shifting global supply chains."; source = "Business North America"; date = Time.now(); continent = #NorthAmerica; likes = 0 },
      { id = "cultural-festivals-na"; title = "Cultural Festivals in North America"; summary = "Summer festivals across the US and Canada see record attendance this year."; source = "Culture Magazine"; date = Time.now(); continent = #NorthAmerica; likes = 0 },
      { id = "mexico-green-energy"; title = "Mexico Green Energy Surge"; summary = "Mexico's solar corridor becomes one of the world's most productive renewable zones."; source = "Energy Americas"; date = Time.now(); continent = #NorthAmerica; likes = 0 },
      { id = "south-american-politics"; title = "Political Changes in South America"; summary = "Recent elections shift the political landscape across multiple South American nations."; source = "South America News"; date = Time.now(); continent = #SouthAmerica; likes = 0 },
      { id = "amazon-conservation"; title = "Amazon Rainforest Conservation"; summary = "Deforestation rates in the Brazilian Amazon drop to a 15-year low."; source = "Environment Today"; date = Time.now(); continent = #SouthAmerica; likes = 0 },
      { id = "andes-water"; title = "Andes Glaciers and Water Security"; summary = "Communities in Peru and Bolivia adapt as Andean glaciers continue to shrink."; source = "Water Watch"; date = Time.now(); continent = #SouthAmerica; likes = 0 }
    ];

    for (article in sampleArticles.values()) {
      articleStore.add(article.id, article);
    };
  };

  /// Get all articles for a continent
  public query func getArticlesByContinent(continent : Continent) : async [Article] {
    articleStore.values().toArray().filter(func(article) { article.continent == continent });
  };

  /// Mark article as read for the caller
  public shared ({ caller }) func markArticleRead(articleId : Text) : async () {
    if (not articleStore.containsKey(articleId)) {
      Runtime.trap("Article not found");
    };

    let currentRead = switch (userReadArticles.get(caller)) {
      case (null) { Set.empty<Text>() };
      case (?readSet) { readSet };
    };

    currentRead.add(articleId);
    userReadArticles.add(caller, currentRead);
  };

  /// Get read status for an article by caller
  public query ({ caller }) func isArticleRead(articleId : Text) : async Bool {
    switch (userReadArticles.get(caller)) {
      case (null) { false };
      case (?readSet) { readSet.contains(articleId) };
    };
  };

  /// Like/upvote an article
  public shared func likeArticle(articleId : Text) : async Nat {
    let article = switch (articleStore.get(articleId)) {
      case (null) { Runtime.trap("Article not found") };
      case (?a) { a };
    };

    let updatedArticle = {
      id = article.id;
      title = article.title;
      summary = article.summary;
      source = article.source;
      date = article.date;
      continent = article.continent;
      likes = article.likes + 1;
    };

    articleStore.add(article.id, updatedArticle);
    updatedArticle.likes;
  };

  /// Get number of likes for an article
  public query func getArticleLikes(articleId : Text) : async Nat {
    switch (articleStore.get(articleId)) {
      case (null) { 0 };
      case (?article) { article.likes };
    };
  };

  /// Get all articles
  public query func getAllArticles() : async [Article] {
    articleStore.values().toArray();
  };

  /// Add a new article (admin only)
  public shared ({ caller }) func addArticle(
    title : Text,
    summary : Text,
    source : Text,
    date : Time.Time,
    continent : Continent,
  ) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can add articles");
    };

    let articleId = getArticleId(title);

    if (articleStore.containsKey(articleId)) {
      Runtime.trap("Article with this title already exists");
    };

    let newArticle : Article = {
      id = articleId;
      title;
      summary;
      source;
      date;
      continent;
      likes = 0;
    };

    articleStore.add(articleId, newArticle);
  };

  /// Get all continents
  public query func getContinents() : async [Continent] {
    [#Africa, #Antarctica, #Asia, #Australia, #Europe, #NorthAmerica, #SouthAmerica];
  };

  /// Get count of read articles for a continent for the caller
  public query ({ caller }) func getReadCountForContinent(continent : Continent) : async Nat {
    let continentArticles = articleStore.values().toArray().filter(func(a) { a.continent == continent });

    switch (userReadArticles.get(caller)) {
      case (null) { 0 };
      case (?readSet) {
        let filteredSet = readSet.filter(func(id) { continentArticles.find(func(article) { article.id == id }) != null });
        filteredSet.size();
      };
    };
  };

  /// Get total number of articles
  public query func getTotalArticles() : async Nat {
    articleStore.size();
  };
};
