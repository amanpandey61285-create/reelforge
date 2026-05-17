module {
  public type Timestamp = Int;
  public type TemplateId = Nat;
  public type UserId = Principal;

  public type Category = {
    #ReelTransitions;
    #MotionGraphics;
    #PaperEffects;
    #TextAnimations;
    #ViralPresets;
    #SoundFX;
    #CinematicPacks;
    #YouTubeAssets;
    #CapCutTemplates;
    #PremiereProTemplates;
    #AfterEffectsPacks;
  };

  public type SortOrder = {
    #Trending;
    #Newest;
    #MostLiked;
  };

  public type SubscriptionTier = {
    #Free;
    #Pro;
    #Lifetime;
  };
}
