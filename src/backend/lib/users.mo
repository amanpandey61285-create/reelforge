import Map "mo:core/Map";
import Time "mo:core/Time";
import Types "../types/users";
import CommonTypes "../types/common";

module {
  public type UserProfileInternal = Types.UserProfileInternal;
  public type UserProfile = Types.UserProfile;
  public type UserProfileInput = Types.UserProfileInput;
  public type UserRole = Types.UserRole;
  public type CreatorStats = Types.CreatorStats;

  // Convert internal to public shared type
  public func toPublic(u : UserProfileInternal) : UserProfile {
    {
      principal = u.principal;
      username = u.username;
      bio = u.bio;
      avatarUrl = u.avatarUrl;
      role = u.role;
      totalDownloads = u.totalDownloads;
      totalLikes = u.totalLikes;
      createdAt = u.createdAt;
    };
  };

  // Create a new user profile
  public func newProfile(
    principal : CommonTypes.UserId,
    input : UserProfileInput,
  ) : UserProfileInternal {
    {
      principal;
      var username = input.username;
      var bio = input.bio;
      var avatarUrl = input.avatarUrl;
      var role = #Free;
      var totalDownloads = 0;
      var totalLikes = 0;
      createdAt = Time.now();
    };
  };

  // Check if user tier allows download (Free has 5/month quota)
  public func canDownload(
    profile : UserProfileInternal,
    tracker : Types.MonthlyDownloadTracker,
    isFreeTemplate : Bool,
  ) : Bool {
    // Pro and Lifetime always can download
    switch (profile.role) {
      case (#Pro) { return true };
      case (#Lifetime) { return true };
      case (#Admin) { return true };
      case (#Creator) {
        // Creators with free role still have quota for paid templates
        // but can download their own templates freely — handled at call site
        return tracker.count < 5;
      };
      case (#Free) {
        if (isFreeTemplate) { return true };
        return tracker.count < 5;
      };
    };
  };

  // Map app UserRole to AccessControl role (for permission checks)
  public func isCreatorOrAdmin(role : UserRole) : Bool {
    switch (role) {
      case (#Creator) { true };
      case (#Admin) { true };
      case (_) { false };
    };
  };
}
