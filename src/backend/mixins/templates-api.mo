import Map "mo:core/Map";
import Set "mo:core/Set";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import Storage "mo:caffeineai-object-storage/Storage";
import TemplateLib "../lib/templates";
import UserLib "../lib/users";
import TemplateTypes "../types/templates";
import UserTypes "../types/users";
import CommonTypes "../types/common";
import Array "mo:core/Array";

mixin (
  accessControlState : AccessControl.AccessControlState,
  templates : Map.Map<CommonTypes.TemplateId, TemplateTypes.TemplateInternal>,
  userProfiles : Map.Map<CommonTypes.UserId, UserTypes.UserProfileInternal>,
  downloadTrackers : Map.Map<CommonTypes.UserId, UserTypes.MonthlyDownloadTracker>,
  likes : Map.Map<CommonTypes.TemplateId, Set.Set<CommonTypes.UserId>>,
  bookmarks : Map.Map<CommonTypes.UserId, Set.Set<CommonTypes.TemplateId>>,
  state : { var nextTemplateId : Nat },
) {
  // Upload a new template (Creator/Admin only)
  public shared ({ caller }) func uploadTemplate(
    input : TemplateTypes.TemplateUploadInput
  ) : async CommonTypes.TemplateId {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Must be logged in");
    };
    // Ensure user has a profile and is Creator or Admin role
    switch (userProfiles.get(caller)) {
      case (?profile) {
        if (not UserLib.isCreatorOrAdmin(profile.role)) {
          Runtime.trap("Unauthorized: Only creators and admins can upload templates");
        };
      };
      case null {
        Runtime.trap("Profile required: Please create a profile before uploading");
      };
    };
    let id = state.nextTemplateId;
    state.nextTemplateId += 1;
    let template = TemplateLib.newTemplate(id, input, caller);
    // Auto-approve if admin
    if (AccessControl.isAdmin(accessControlState, caller)) {
      template.isApproved := true;
    };
    templates.add(id, template);
    id;
  };

  // Search/browse templates (public)
  public query func searchTemplates(
    filter : TemplateTypes.SearchFilter
  ) : async [TemplateTypes.Template] {
    TemplateLib.search(templates, filter, true);
  };

  // Get single template by id (public)
  public query func getTemplate(
    id : CommonTypes.TemplateId
  ) : async ?TemplateTypes.Template {
    switch (templates.get(id)) {
      case (?t) {
        if (t.isApproved) { ?TemplateLib.toPublic(t) } else { null };
      };
      case null { null };
    };
  };

  // Download a template (auth required, tier-gated)
  public shared ({ caller }) func downloadTemplate(
    id : CommonTypes.TemplateId
  ) : async Storage.ExternalBlob {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Must be logged in to download");
    };
    let template = switch (templates.get(id)) {
      case (?t) { t };
      case null { Runtime.trap("Template not found") };
    };
    if (not template.isApproved) {
      Runtime.trap("Template not available");
    };
    // Get or create user profile
    let profile = switch (userProfiles.get(caller)) {
      case (?p) { p };
      case null { Runtime.trap("Profile required: Please create a profile before downloading") };
    };
    // Check download quota for Free/Creator tier
    let isOwnTemplate = Principal.equal(template.creatorId, caller);
    let needsQuotaCheck = switch (profile.role) {
      case (#Pro) { false };
      case (#Lifetime) { false };
      case (#Admin) { false };
      case (_) { not isOwnTemplate };
    };
    if (needsQuotaCheck) {
      // Compute current month as YYYYMM
      let nowNs = Time.now();
      // 1 month approx = 2629800 seconds = 2629800_000_000_000 ns
      let monthsSinceEpoch = (nowNs / 2_629_800_000_000_000).toNat();
      let tracker = switch (downloadTrackers.get(caller)) {
        case (?t) { t };
        case null {
          let t : UserTypes.MonthlyDownloadTracker = { var month = monthsSinceEpoch; var count = 0 };
          downloadTrackers.add(caller, t);
          t;
        };
      };
      // Reset if new month
      if (tracker.month != monthsSinceEpoch) {
        tracker.month := monthsSinceEpoch;
        tracker.count := 0;
      };
      if (tracker.count >= 5) {
        Runtime.trap("Download limit reached: Free tier allows 5 downloads per month. Upgrade to Pro for unlimited access.");
      };
      tracker.count += 1;
    };
    // Track download stats
    template.downloadCount += 1;
    profile.totalDownloads += 1;
    template.fileAssetBlob;
  };

  // Like a template (auth required)
  public shared ({ caller }) func likeTemplate(
    id : CommonTypes.TemplateId
  ) : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Must be logged in to like templates");
    };
    let template = switch (templates.get(id)) {
      case (?t) { t };
      case null { Runtime.trap("Template not found") };
    };
    let likeSet = switch (likes.get(id)) {
      case (?s) { s };
      case null {
        let s = Set.empty<CommonTypes.UserId>();
        likes.add(id, s);
        s;
      };
    };
    if (not likeSet.contains(caller)) {
      likeSet.add(caller);
      template.likeCount += 1;
      // Update creator's total likes
      switch (userProfiles.get(template.creatorId)) {
        case (?creator) { creator.totalLikes += 1 };
        case null {};
      };
    };
  };

  // Unlike a template (auth required)
  public shared ({ caller }) func unlikeTemplate(
    id : CommonTypes.TemplateId
  ) : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Must be logged in to unlike templates");
    };
    let template = switch (templates.get(id)) {
      case (?t) { t };
      case null { Runtime.trap("Template not found") };
    };
    switch (likes.get(id)) {
      case (?likeSet) {
        if (likeSet.contains(caller)) {
          likeSet.remove(caller);
          if (template.likeCount > 0) {
            template.likeCount -= 1;
          };
          switch (userProfiles.get(template.creatorId)) {
            case (?creator) {
              if (creator.totalLikes > 0) { creator.totalLikes -= 1 };
            };
            case null {};
          };
        };
      };
      case null {};
    };
  };

  // Bookmark a template (auth required)
  public shared ({ caller }) func bookmarkTemplate(
    id : CommonTypes.TemplateId
  ) : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Must be logged in to bookmark templates");
    };
    let bookmarkSet = switch (bookmarks.get(caller)) {
      case (?s) { s };
      case null {
        let s = Set.empty<CommonTypes.TemplateId>();
        bookmarks.add(caller, s);
        s;
      };
    };
    bookmarkSet.add(id);
  };

  // Unbookmark a template (auth required)
  public shared ({ caller }) func unbookmarkTemplate(
    id : CommonTypes.TemplateId
  ) : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Must be logged in");
    };
    switch (bookmarks.get(caller)) {
      case (?bookmarkSet) { bookmarkSet.remove(id) };
      case null {};
    };
  };

  // Get caller's bookmarks (auth required)
  public query ({ caller }) func getMyBookmarks() : async [TemplateTypes.Template] {
    if (caller.isAnonymous()) { return [] };
    switch (bookmarks.get(caller)) {
      case (?bookmarkSet) {
        bookmarkSet.values()
          .filterMap<CommonTypes.TemplateId, TemplateTypes.Template>(func(tid) {
            switch (templates.get(tid)) {
              case (?t) {
                if (t.isApproved) { ?TemplateLib.toPublic(t) } else { null };
              };
              case null { null };
            };
          })
          .toArray();
      };
      case null { [] };
    };
  };

  // Get templates by creator (public)
  public query func getTemplatesByCreator(
    creatorId : CommonTypes.UserId
  ) : async [TemplateTypes.Template] {
    TemplateLib.byCreator(templates, creatorId).filter<TemplateTypes.Template>(func(t : TemplateTypes.Template) : Bool { t.isApproved });
  };

  // Check if caller liked a template (auth required)
  public query ({ caller }) func hasLiked(
    id : CommonTypes.TemplateId
  ) : async Bool {
    if (caller.isAnonymous()) { return false };
    switch (likes.get(id)) {
      case (?likeSet) { likeSet.contains(caller) };
      case null { false };
    };
  };

  // Check if caller bookmarked a template
  public query ({ caller }) func hasBookmarked(
    id : CommonTypes.TemplateId
  ) : async Bool {
    if (caller.isAnonymous()) { return false };
    switch (bookmarks.get(caller)) {
      case (?bookmarkSet) { bookmarkSet.contains(id) };
      case null { false };
    };
  };
}
