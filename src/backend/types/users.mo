import CommonTypes "common";

module {
  public type UserId = CommonTypes.UserId;
  public type Timestamp = CommonTypes.Timestamp;
  public type SubscriptionTier = CommonTypes.SubscriptionTier;

  public type UserRole = {
    #Free;
    #Pro;
    #Lifetime;
    #Creator;
    #Admin;
  };

  // Internal representation (mutable fields)
  public type UserProfileInternal = {
    principal : UserId;
    var username : Text;
    var bio : Text;
    var avatarUrl : Text;
    var role : UserRole;
    var totalDownloads : Nat;
    var totalLikes : Nat;
    createdAt : Timestamp;
  };

  // Public/shared representation
  public type UserProfile = {
    principal : UserId;
    username : Text;
    bio : Text;
    avatarUrl : Text;
    role : UserRole;
    totalDownloads : Nat;
    totalLikes : Nat;
    createdAt : Timestamp;
  };

  public type UserProfileInput = {
    username : Text;
    bio : Text;
    avatarUrl : Text;
  };

  // Download quota tracking for Free tier
  public type MonthlyDownloadTracker = {
    var month : Nat;  // YYYYMM format
    var count : Nat;
  };

  public type CreatorStats = {
    totalDownloads : Nat;
    totalLikes : Nat;
    totalTemplates : Nat;
    approvedTemplates : Nat;
  };
}
