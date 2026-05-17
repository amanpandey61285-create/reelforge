import Map "mo:core/Map";
import List "mo:core/List";
import Set "mo:core/Set";
import Time "mo:core/Time";
import Types "../types/templates";
import CommonTypes "../types/common";
import Int "mo:core/Int";
import Principal "mo:core/Principal";

module {
  public type TemplateInternal = Types.TemplateInternal;
  public type Template = Types.Template;
  public type TemplateUploadInput = Types.TemplateUploadInput;
  public type SearchFilter = Types.SearchFilter;

  // Convert internal mutable type to shared public type
  public func toPublic(t : TemplateInternal) : Template {
    {
      id = t.id;
      title = t.title;
      description = t.description;
      category = t.category;
      templateType = t.templateType;
      tags = t.tags;
      previewVideoUrl = t.previewVideoUrl;
      thumbnailBlob = t.thumbnailBlob;
      fileAssetBlob = t.fileAssetBlob;
      creatorId = t.creatorId;
      downloadCount = t.downloadCount;
      likeCount = t.likeCount;
      isApproved = t.isApproved;
      createdAt = t.createdAt;
    };
  };

  // Create a new template from upload input
  public func newTemplate(
    id : CommonTypes.TemplateId,
    input : TemplateUploadInput,
    creatorId : CommonTypes.UserId,
  ) : TemplateInternal {
    {
      id;
      title = input.title;
      description = input.description;
      category = input.category;
      templateType = input.templateType;
      tags = input.tags;
      previewVideoUrl = input.previewVideoUrl;
      thumbnailBlob = input.thumbnailBlob;
      fileAssetBlob = input.fileAssetBlob;
      creatorId;
      var downloadCount = 0;
      var likeCount = 0;
      var isApproved = false;
      createdAt = Time.now();
    };
  };

  // Filter and sort templates according to search filter
  public func search(
    templates : Map.Map<CommonTypes.TemplateId, TemplateInternal>,
    filter : SearchFilter,
    approvedOnly : Bool,
  ) : [Template] {
    let results = templates.values().filter(
      func(t) {
        // Approval filter
        if (approvedOnly and not t.isApproved) { return false };
        // Category filter
        switch (filter.category) {
          case (?cat) { if (t.category != cat) { return false } };
          case null {};
        };
        // Keyword filter (title, description, tags)
        switch (filter.keyword) {
          case (?kw) {
            let kwLower = kw.toLower();
            let inTitle = t.title.toLower().contains(#text kwLower);
            let inDesc = t.description.toLower().contains(#text kwLower);
            let inTags = t.tags.any(func(tag) { tag.toLower().contains(#text kwLower) });
            if (not inTitle and not inDesc and not inTags) { return false };
          };
          case null {};
        };
        true;
      }
    );
    let arr = results.toArray();
    let sorted = switch (filter.sortOrder) {
      case (#Trending) {
        arr.sort(func(a, b) {
          if (a.downloadCount > b.downloadCount) { #less }
          else if (a.downloadCount < b.downloadCount) { #greater }
          else { #equal };
        });
      };
      case (#Newest) {
        arr.sort(func(a, b) {
          Int.compare(b.createdAt, a.createdAt);
        });
      };
      case (#MostLiked) {
        arr.sort(func(a, b) {
          if (a.likeCount > b.likeCount) { #less }
          else if (a.likeCount < b.likeCount) { #greater }
          else { #equal };
        });
      };
    };
    sorted.map<TemplateInternal, Template>(func(t) { toPublic(t) });
  };

  // Get templates by creator
  public func byCreator(
    templates : Map.Map<CommonTypes.TemplateId, TemplateInternal>,
    creatorId : CommonTypes.UserId,
  ) : [Template] {
    templates.values()
      .filter(func(t) { Principal.equal(t.creatorId, creatorId) })
      .map<TemplateInternal, Template>(func(t) { toPublic(t) })
      .toArray();
  };
}
