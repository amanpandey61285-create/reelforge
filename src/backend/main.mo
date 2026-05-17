import Map "mo:core/Map";
import Set "mo:core/Set";
import AccessControl "mo:caffeineai-authorization/access-control";
import MixinAuthorization "mo:caffeineai-authorization/MixinAuthorization";
import MixinObjectStorage "mo:caffeineai-object-storage/Mixin";
import Stripe "mo:caffeineai-stripe/stripe";
import OutCall "mo:caffeineai-http-outcalls/outcall";
import Runtime "mo:core/Runtime";
import TemplateTypes "types/templates";
import UserTypes "types/users";
import CommonTypes "types/common";
import MixinTemplates "mixins/templates-api";
import MixinUsers "mixins/users-api";
import MixinAdmin "mixins/admin-api";

actor {
  // --- Authorization ---
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // --- Object Storage ---
  include MixinObjectStorage();

  // --- Core State ---
  let templates = Map.empty<CommonTypes.TemplateId, TemplateTypes.TemplateInternal>();
  let userProfiles = Map.empty<CommonTypes.UserId, UserTypes.UserProfileInternal>();
  let downloadTrackers = Map.empty<CommonTypes.UserId, UserTypes.MonthlyDownloadTracker>();

  // likes: templateId -> set of principals who liked it
  let likes = Map.empty<CommonTypes.TemplateId, Set.Set<CommonTypes.UserId>>();
  // bookmarks: userId -> set of template ids bookmarked
  let bookmarks = Map.empty<CommonTypes.UserId, Set.Set<CommonTypes.TemplateId>>();

  // Mutable counters wrapped in a record for mixin sharing
  let state = { var nextTemplateId : Nat = 0 };

  // --- Stripe Configuration ---
  var stripeConfiguration : ?Stripe.StripeConfiguration = null;

  public query func isStripeConfigured() : async Bool {
    stripeConfiguration != null;
  };

  public shared ({ caller }) func setStripeConfiguration(
    config : Stripe.StripeConfiguration
  ) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can configure Stripe");
    };
    stripeConfiguration := ?config;
  };

  public func getStripeSessionStatus(
    sessionId : Text
  ) : async Stripe.StripeSessionStatus {
    let config = switch (stripeConfiguration) {
      case (null) { Runtime.trap("Stripe not configured") };
      case (?c) { c };
    };
    await Stripe.getSessionStatus(config, sessionId, transform);
  };

  public shared ({ caller }) func createCheckoutSession(
    items : [Stripe.ShoppingItem],
    successUrl : Text,
    cancelUrl : Text,
  ) : async Text {
    let config = switch (stripeConfiguration) {
      case (null) { Runtime.trap("Stripe not configured") };
      case (?c) { c };
    };
    await Stripe.createCheckoutSession(config, caller, items, successUrl, cancelUrl, transform);
  };

  public query func transform(
    input : OutCall.TransformationInput
  ) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  // --- Domain Mixins ---
  include MixinTemplates(
    accessControlState,
    templates,
    userProfiles,
    downloadTrackers,
    likes,
    bookmarks,
    state,
  );

  include MixinUsers(accessControlState, userProfiles, templates);

  include MixinAdmin(accessControlState, templates, userProfiles, state);
}
