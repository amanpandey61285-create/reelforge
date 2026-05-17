import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import AccessControl "mo:caffeineai-authorization/access-control";
import Storage "mo:caffeineai-object-storage/Storage";
import TemplateLib "../lib/templates";
import UserLib "../lib/users";
import UserTypes "../types/users";
import TemplateTypes "../types/templates";
import CommonTypes "../types/common";

mixin (
  accessControlState : AccessControl.AccessControlState,
  templates : Map.Map<CommonTypes.TemplateId, TemplateTypes.TemplateInternal>,
  userProfiles : Map.Map<CommonTypes.UserId, UserTypes.UserProfileInternal>,
  state : { var nextTemplateId : Nat },
) {
  // Approve a template (Admin only)
  public shared ({ caller }) func approveTemplate(
    id : CommonTypes.TemplateId
  ) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can approve templates");
    };
    switch (templates.get(id)) {
      case (?t) { t.isApproved := true };
      case null { Runtime.trap("Template not found") };
    };
  };

  // Reject/delete a template (Admin only)
  public shared ({ caller }) func deleteTemplate(
    id : CommonTypes.TemplateId
  ) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can delete templates");
    };
    templates.remove(id);
  };

  // Get all pending (unapproved) templates (Admin only)
  public query ({ caller }) func getPendingTemplates() : async [TemplateTypes.Template] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view pending templates");
    };
    templates.values()
      .filter(func(t) { not t.isApproved })
      .map<TemplateTypes.TemplateInternal, TemplateTypes.Template>(func(t) { TemplateLib.toPublic(t) })
      .toArray();
  };

  // Get all users (Admin only)
  public query ({ caller }) func getAllUsers() : async [UserTypes.UserProfile] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view all users");
    };
    userProfiles.values()
      .map<UserTypes.UserProfileInternal, UserTypes.UserProfile>(func(u) { UserLib.toPublic(u) })
      .toArray();
  };

  // Update a user's role (Admin only)
  public shared ({ caller }) func updateUserRole(
    user : CommonTypes.UserId,
    role : UserTypes.UserRole,
  ) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can update user roles");
    };
    switch (userProfiles.get(user)) {
      case (?p) { p.role := role };
      case null { Runtime.trap("User not found") };
    };
  };


  // Seed sample data for demo (Admin only, idempotent — skips if templates exist)
  public shared ({ caller }) func initSampleData() : async Nat {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can seed sample data");
    };
    // Idempotent: skip if already seeded
    if (templates.size() > 0) { return 0 };

    let emptyBlob : Storage.ExternalBlob = "" : Blob;
    let adminPrincipal = caller;

    // Ensure admin has a profile so creator stats work
    switch (userProfiles.get(adminPrincipal)) {
      case null {
        let profile = UserLib.newProfile(adminPrincipal, { username = "Admin"; bio = "Platform admin"; avatarUrl = "" });
        profile.role := #Admin;
        userProfiles.add(adminPrincipal, profile);
      };
      case (?_) {};
    };

    let seeds : [(Text, Text, CommonTypes.Category, Text, [Text], Text)] = [
      ("Smooth Reel Transition Pack", "12 cinematic reel transitions for CapCut and Premiere Pro", #ReelTransitions, "CapCut", ["transitions", "reel", "smooth"], "https://sample-videos.com/reel-transitions.mp4"),
      ("Neon Motion Graphics Kit", "Glowing neon motion graphics for YouTube intros and shorts", #MotionGraphics, "After Effects", ["neon", "motion", "graphics", "youtube"], "https://sample-videos.com/neon-motion.mp4"),
      ("Paper Tear Effect Bundle", "Realistic paper tear transition effects for viral reels", #PaperEffects, "CapCut", ["paper", "tear", "effect", "viral"], "https://sample-videos.com/paper-tear.mp4"),
      ("Cinematic Text Animation Set", "Bold cinematic title and text animations in 4K", #TextAnimations, "Premiere Pro", ["text", "title", "cinematic", "4k"], "https://sample-videos.com/text-anim.mp4"),
      ("Viral Instagram Preset Pack", "20 trending color grading presets for Instagram reels", #ViralPresets, "Lightroom", ["preset", "instagram", "color", "grading"], "https://sample-videos.com/presets.mp4"),
      ("Epic Sound FX Pack", "50 high-quality cinematic sound effects for any edit", #SoundFX, "Universal", ["sound", "sfx", "cinematic", "epic"], "https://sample-videos.com/sfx.mp4"),
      ("Cinematic Overlay Collection", "Film grain, light leaks, and anamorphic flares pack", #CinematicPacks, "After Effects", ["overlay", "film", "grain", "flare"], "https://sample-videos.com/overlays.mp4"),
      ("YouTube Channel Art Kit", "Banners, thumbnails, and end screen templates for YouTubers", #YouTubeAssets, "Photoshop", ["youtube", "thumbnail", "banner", "channel"], "https://sample-videos.com/yt-assets.mp4"),
      ("CapCut Velocity Edit Pack", "Trending velocity edit templates ready to use in CapCut", #CapCutTemplates, "CapCut", ["capcut", "velocity", "trending", "tiktok"], "https://sample-videos.com/capcut-velocity.mp4"),
      ("Premiere Pro Transition Toolkit", "Professional editing transitions for Premiere Pro editors", #PremiereProTemplates, "Premiere Pro", ["premiere", "transitions", "pro", "editing"], "https://sample-videos.com/premiere-transitions.mp4"),
      ("After Effects Shake Pack", "Camera shake and glitch effects for After Effects", #AfterEffectsPacks, "After Effects", ["shake", "glitch", "ae", "effects"], "https://sample-videos.com/shake.mp4"),
      ("Subtitle Animation Templates", "Modern animated subtitle styles for reels and YouTube", #TextAnimations, "CapCut", ["subtitle", "caption", "animated", "modern"], "https://sample-videos.com/subtitles.mp4"),
      ("Green Screen Asset Bundle", "50+ green screen elements for creative video editing", #MotionGraphics, "After Effects", ["green", "screen", "chroma", "vfx"], "https://sample-videos.com/green-screen.mp4"),
      ("LUT Pack - Cinematic Edition", "25 professional LUTs for cinematic color grading", #ViralPresets, "Universal", ["lut", "color", "grading", "cinematic"], "https://sample-videos.com/luts.mp4"),
    ];

    var added = 0;
    for ((title, desc, cat, tType, tags, previewUrl) in seeds.vals()) {
      let id = state.nextTemplateId;
      state.nextTemplateId += 1;
      let t : TemplateTypes.TemplateInternal = {
        id;
        title;
        description = desc;
        category = cat;
        templateType = tType;
        tags;
        previewVideoUrl = previewUrl;
        thumbnailBlob = emptyBlob;
        fileAssetBlob = emptyBlob;
        creatorId = adminPrincipal;
        var downloadCount = 0;
        var likeCount = 0;
        var isApproved = true;
        createdAt = Time.now();
      };
      templates.add(id, t);
      added += 1;
    };
    added;
  };

  // Get all templates regardless of approval status (Admin only)
  public query ({ caller }) func getAllTemplates() : async [TemplateTypes.Template] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view all templates");
    };
    templates.values()
      .map<TemplateTypes.TemplateInternal, TemplateTypes.Template>(func(t) { TemplateLib.toPublic(t) })
      .toArray();
  };
}
