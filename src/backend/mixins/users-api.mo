import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import UserLib "../lib/users";
import UserTypes "../types/users";
import TemplateTypes "../types/templates";
import CommonTypes "../types/common";

mixin (
  accessControlState : AccessControl.AccessControlState,
  userProfiles : Map.Map<CommonTypes.UserId, UserTypes.UserProfileInternal>,
  templates : Map.Map<CommonTypes.TemplateId, TemplateTypes.TemplateInternal>,
) {
  // Get caller's own profile
  public query ({ caller }) func getCallerUserProfile() : async ?UserTypes.UserProfile {
    switch (userProfiles.get(caller)) {
      case (?p) { ?UserLib.toPublic(p) };
      case null { null };
    };
  };

  // Save/update caller's profile
  public shared ({ caller }) func saveCallerUserProfile(
    input : UserTypes.UserProfileInput
  ) : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Must be logged in");
    };
    switch (userProfiles.get(caller)) {
      case (?existing) {
        existing.username := input.username;
        existing.bio := input.bio;
        existing.avatarUrl := input.avatarUrl;
      };
      case null {
        let profile = UserLib.newProfile(caller, input);
        userProfiles.add(caller, profile);
      };
    };
  };

  // Get any user's public profile
  public query func getUserProfile(
    user : CommonTypes.UserId
  ) : async ?UserTypes.UserProfile {
    switch (userProfiles.get(user)) {
      case (?p) { ?UserLib.toPublic(p) };
      case null { null };
    };
  };

  // Get creator stats (public)
  public query func getCreatorStats(
    creatorId : CommonTypes.UserId
  ) : async ?UserTypes.CreatorStats {
    switch (userProfiles.get(creatorId)) {
      case (?p) {
        var total = 0;
        var approved = 0;
        for (t in templates.values()) {
          if (Principal.equal(t.creatorId, creatorId)) {
            total += 1;
            if (t.isApproved) { approved += 1 };
          };
        };
        ?{
          totalDownloads = p.totalDownloads;
          totalLikes = p.totalLikes;
          totalTemplates = total;
          approvedTemplates = approved;
        };
      };
      case null { null };
    };
  };
}
