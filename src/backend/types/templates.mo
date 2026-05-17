import CommonTypes "common";
import Storage "mo:caffeineai-object-storage/Storage";

module {
  public type TemplateId = CommonTypes.TemplateId;
  public type UserId = CommonTypes.UserId;
  public type Category = CommonTypes.Category;
  public type Timestamp = CommonTypes.Timestamp;

  // Internal representation (mutable fields for counters)
  public type TemplateInternal = {
    id : TemplateId;
    title : Text;
    description : Text;
    category : Category;
    templateType : Text;
    tags : [Text];
    previewVideoUrl : Text;
    thumbnailBlob : Storage.ExternalBlob;
    fileAssetBlob : Storage.ExternalBlob;
    creatorId : UserId;
    var downloadCount : Nat;
    var likeCount : Nat;
    var isApproved : Bool;
    createdAt : Timestamp;
  };

  // Public/shared representation (no var fields, safe to return)
  public type Template = {
    id : TemplateId;
    title : Text;
    description : Text;
    category : Category;
    templateType : Text;
    tags : [Text];
    previewVideoUrl : Text;
    thumbnailBlob : Storage.ExternalBlob;
    fileAssetBlob : Storage.ExternalBlob;
    creatorId : UserId;
    downloadCount : Nat;
    likeCount : Nat;
    isApproved : Bool;
    createdAt : Timestamp;
  };

  // Input type for uploads
  public type TemplateUploadInput = {
    title : Text;
    description : Text;
    category : Category;
    templateType : Text;
    tags : [Text];
    previewVideoUrl : Text;
    thumbnailBlob : Storage.ExternalBlob;
    fileAssetBlob : Storage.ExternalBlob;
  };

  public type SearchFilter = {
    keyword : ?Text;
    category : ?Category;
    sortOrder : CommonTypes.SortOrder;
  };
}
