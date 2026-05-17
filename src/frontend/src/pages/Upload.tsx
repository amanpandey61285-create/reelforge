import type { Category } from "@/backend";
import { ExternalBlob } from "@/backend";
import { Layout } from "@/components/Layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/use-auth";
import { useUploadTemplate } from "@/hooks/use-backend";
import { CATEGORY_META } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  CheckCircle2,
  CloudUpload,
  ExternalLink,
  Image as ImageIcon,
  Lock,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";

interface FormState {
  title: string;
  description: string;
  category: Category | "";
  templateType: string;
  tags: string;
  previewVideoUrl: string;
}

interface FormErrors {
  title?: string;
  description?: string;
  category?: string;
  file?: string;
  thumbnail?: string;
}

function FileDropZone({
  label,
  accept,
  icon: Icon,
  file,
  progress,
  onFile,
  onClear,
  ocidBase,
}: {
  label: string;
  accept: string;
  icon: React.ElementType;
  file: File | null;
  progress?: number;
  onFile: (f: File) => void;
  onClear: () => void;
  ocidBase: string;
}) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const dropped = e.dataTransfer.files[0];
      if (dropped) onFile(dropped);
    },
    [onFile],
  );

  return (
    <div
      data-ocid={`${ocidBase}.dropzone`}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      className={cn(
        "relative rounded-xl border-2 border-dashed p-6 transition-all duration-300 cursor-pointer text-center",
        dragging
          ? "border-primary bg-primary/10"
          : file
            ? "border-primary/60 bg-primary/5"
            : "border-border hover:border-primary/50 hover:bg-primary/5",
      )}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
      // biome-ignore lint/a11y/useSemanticElements: div acts as interactive dropzone
      role="button"
      tabIndex={0}
      aria-label={`${label} drop zone`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="sr-only"
        data-ocid={`${ocidBase}.upload_button`}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onFile(f);
        }}
      />

      {file ? (
        <div className="flex flex-col items-center gap-2">
          <Icon className="h-8 w-8 text-primary" />
          <p className="text-sm font-semibold text-foreground truncate max-w-xs">
            {file.name}
          </p>
          <p className="text-xs text-muted-foreground">
            {(file.size / 1024 / 1024).toFixed(2)} MB
          </p>
          {progress !== undefined && progress > 0 && progress < 100 && (
            <div className="w-full max-w-xs bg-muted rounded-full h-1.5 mt-1">
              <div
                className="h-1.5 rounded-full bg-primary transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClear();
            }}
            className="absolute top-2 right-2 h-6 w-6 rounded-full bg-muted/80 flex items-center justify-center hover:bg-destructive/20 transition-colors"
            aria-label="Remove file"
            data-ocid={`${ocidBase}.remove_button`}
          >
            <X className="h-3.5 w-3.5 text-muted-foreground" />
          </button>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2 pointer-events-none">
          <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
            <Icon className="h-6 w-6 text-primary" />
          </div>
          <p className="text-sm font-semibold text-foreground">{label}</p>
          <p className="text-xs text-muted-foreground">
            Drag & drop or click to browse
          </p>
        </div>
      )}
    </div>
  );
}

export default function UploadPage() {
  const { isAuthenticated, login } = useAuth();
  const _navigate = useNavigate();
  const uploadMutation = useUploadTemplate();

  const [form, setForm] = useState<FormState>({
    title: "",
    description: "",
    category: "",
    templateType: "",
    tags: "",
    previewVideoUrl: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [templateFile, setTemplateFile] = useState<File | null>(null);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [fileProgress, setFileProgress] = useState(0);
  const [thumbProgress, setThumbProgress] = useState(0);
  const [successId, setSuccessId] = useState<bigint | null>(null);

  const set = (key: keyof FormState) => (val: string) =>
    setForm((f) => ({ ...f, [key]: val }));

  const validate = (): boolean => {
    const e: FormErrors = {};
    if (!form.title.trim()) e.title = "Template name is required.";
    if (!form.description.trim()) e.description = "Description is required.";
    if (!form.category) e.category = "Please select a category.";
    if (!templateFile) e.file = "Please upload a template file.";
    if (!thumbnailFile) e.thumbnail = "Please upload a thumbnail image.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      const fileBlob = ExternalBlob.fromBytes(
        new Uint8Array(await templateFile!.arrayBuffer()),
      ).withUploadProgress((p) => setFileProgress(Math.round(p * 100)));

      const thumbBlob = ExternalBlob.fromBytes(
        new Uint8Array(await thumbnailFile!.arrayBuffer()),
      ).withUploadProgress((p) => setThumbProgress(Math.round(p * 100)));

      const result = await uploadMutation.mutateAsync({
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category as Category,
        templateType: form.templateType.trim(),
        tags: form.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        previewVideoUrl: form.previewVideoUrl.trim(),
        fileAssetBlob: fileBlob,
        thumbnailBlob: thumbBlob,
      });

      setSuccessId(result);
      toast.success("Template uploaded!", {
        description: "Your template is under review and will be live shortly.",
      });
    } catch (err) {
      toast.error("Upload failed", {
        description: err instanceof Error ? err.message : "Please try again.",
      });
    }
  };

  // ── Auth guard ────────────────────────────────────────────────────────────
  if (!isAuthenticated) {
    return (
      <Layout>
        <div
          data-ocid="upload.auth_guard"
          className="flex flex-col items-center justify-center min-h-[60vh] gap-6"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="glass rounded-2xl p-10 max-w-md w-full text-center"
          >
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Lock className="h-8 w-8 text-primary" />
            </div>
            <h2 className="text-2xl font-display font-bold text-foreground mb-2">
              Sign in to Upload
            </h2>
            <p className="text-sm text-muted-foreground mb-6">
              Create an account or sign in to start sharing your templates with
              thousands of creators.
            </p>
            <div className="flex flex-col gap-3">
              <Button
                onClick={login}
                className="w-full glow-hover"
                data-ocid="upload.login_button"
              >
                <Sparkles className="h-4 w-4 mr-2" />
                Sign In with Internet Identity
              </Button>
              <Button asChild variant="outline" className="w-full">
                <Link to="/pricing" data-ocid="upload.pricing_link">
                  View Plans
                </Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </Layout>
    );
  }

  // ── Success state ─────────────────────────────────────────────────────────
  if (successId !== null) {
    return (
      <Layout>
        <div
          data-ocid="upload.success_state"
          className="flex flex-col items-center justify-center min-h-[60vh] gap-6"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, type: "spring" }}
            className="glass rounded-2xl p-10 max-w-md w-full text-center"
          >
            <div className="h-16 w-16 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="h-9 w-9 text-emerald-400" />
            </div>
            <h2 className="text-2xl font-display font-bold text-foreground mb-2">
              Template Uploaded!
            </h2>
            <p className="text-sm text-muted-foreground mb-6">
              Your template is under review and will be published once approved
              by our team.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button asChild className="flex-1 glow-hover">
                <Link
                  to="/template/$id"
                  params={{ id: successId.toString() }}
                  data-ocid="upload.view_template_link"
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  View Template
                </Link>
              </Button>
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => {
                  setSuccessId(null);
                  setTemplateFile(null);
                  setThumbnailFile(null);
                  setFileProgress(0);
                  setThumbProgress(0);
                  setForm({
                    title: "",
                    description: "",
                    category: "",
                    templateType: "",
                    tags: "",
                    previewVideoUrl: "",
                  });
                }}
                data-ocid="upload.upload_another_button"
              >
                Upload Another
              </Button>
            </div>
          </motion.div>
        </div>
      </Layout>
    );
  }

  // ── Upload form ───────────────────────────────────────────────────────────
  return (
    <Layout>
      <div
        data-ocid="upload.page"
        className="fade-in max-w-3xl mx-auto px-4 sm:px-6 py-10"
      >
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-8"
        >
          <div className="flex items-center gap-2 mb-2">
            <Upload className="h-5 w-5 text-primary" />
            <Badge variant="secondary" className="text-xs">
              Creator Upload
            </Badge>
          </div>
          <h1 className="text-3xl sm:text-4xl font-display font-bold text-foreground">
            Upload <span className="gradient-text">Template</span>
          </h1>
          <p className="text-muted-foreground mt-2">
            Share your best work with 50,000+ creators worldwide.
          </p>
        </motion.div>

        <form onSubmit={handleSubmit} noValidate className="space-y-8">
          {/* ── File uploads ── */}
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.05 }}
            className="glass rounded-2xl p-6 space-y-4"
          >
            <h2 className="font-display font-semibold text-foreground flex items-center gap-2">
              <CloudUpload className="h-4 w-4 text-primary" />
              Files
            </h2>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <FileDropZone
                  label="Template File"
                  accept="video/mp4,video/*,.zip,.aep,.prproj"
                  icon={CloudUpload}
                  file={templateFile}
                  progress={fileProgress}
                  onFile={setTemplateFile}
                  onClear={() => setTemplateFile(null)}
                  ocidBase="upload.template_file"
                />
                {errors.file && (
                  <p
                    data-ocid="upload.template_file.field_error"
                    className="text-xs text-destructive mt-1.5"
                  >
                    {errors.file}
                  </p>
                )}
              </div>

              <div>
                <FileDropZone
                  label="Thumbnail Image"
                  accept="image/*"
                  icon={ImageIcon}
                  file={thumbnailFile}
                  progress={thumbProgress}
                  onFile={setThumbnailFile}
                  onClear={() => setThumbnailFile(null)}
                  ocidBase="upload.thumbnail"
                />
                {errors.thumbnail && (
                  <p
                    data-ocid="upload.thumbnail.field_error"
                    className="text-xs text-destructive mt-1.5"
                  >
                    {errors.thumbnail}
                  </p>
                )}
              </div>
            </div>
          </motion.section>

          {/* ── Template details ── */}
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="glass rounded-2xl p-6 space-y-5"
          >
            <h2 className="font-display font-semibold text-foreground flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              Template Details
            </h2>

            {/* Title */}
            <div className="space-y-1.5">
              <Label htmlFor="title" className="text-sm font-medium">
                Template Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="title"
                value={form.title}
                onChange={(e) => set("title")(e.target.value)}
                placeholder="e.g. Cinematic Glitch Transition Pack"
                className={cn(
                  "bg-input/60 border-border/60 focus:border-primary/60",
                  errors.title && "border-destructive",
                )}
                data-ocid="upload.title.input"
              />
              {errors.title && (
                <p
                  data-ocid="upload.title.field_error"
                  className="text-xs text-destructive"
                >
                  {errors.title}
                </p>
              )}
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <Label htmlFor="description" className="text-sm font-medium">
                Description <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="description"
                value={form.description}
                onChange={(e) => set("description")(e.target.value)}
                placeholder="Describe your template — what it includes, how to use it, compatible apps..."
                rows={4}
                className={cn(
                  "bg-input/60 border-border/60 focus:border-primary/60 resize-none",
                  errors.description && "border-destructive",
                )}
                data-ocid="upload.description.textarea"
              />
              {errors.description && (
                <p
                  data-ocid="upload.description.field_error"
                  className="text-xs text-destructive"
                >
                  {errors.description}
                </p>
              )}
            </div>

            {/* Category + Type */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium">
                  Category <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={form.category}
                  onValueChange={(v) => set("category")(v)}
                >
                  <SelectTrigger
                    data-ocid="upload.category.select"
                    className={cn(
                      "bg-input/60 border-border/60 focus:border-primary/60",
                      errors.category && "border-destructive",
                    )}
                  >
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORY_META.map((c) => (
                      <SelectItem key={c.key} value={c.key}>
                        {c.icon} {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.category && (
                  <p
                    data-ocid="upload.category.field_error"
                    className="text-xs text-destructive"
                  >
                    {errors.category}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="templateType" className="text-sm font-medium">
                  Template Type
                </Label>
                <Input
                  id="templateType"
                  value={form.templateType}
                  onChange={(e) => set("templateType")(e.target.value)}
                  placeholder="e.g. After Effects, CapCut, Premiere"
                  className="bg-input/60 border-border/60 focus:border-primary/60"
                  data-ocid="upload.template_type.input"
                />
              </div>
            </div>

            {/* Tags */}
            <div className="space-y-1.5">
              <Label htmlFor="tags" className="text-sm font-medium">
                Tags
                <span className="text-xs text-muted-foreground ml-1.5">
                  (comma-separated)
                </span>
              </Label>
              <Input
                id="tags"
                value={form.tags}
                onChange={(e) => set("tags")(e.target.value)}
                placeholder="e.g. transition, cinematic, glitch, viral"
                className="bg-input/60 border-border/60 focus:border-primary/60"
                data-ocid="upload.tags.input"
              />
            </div>

            {/* Preview Video URL */}
            <div className="space-y-1.5">
              <Label htmlFor="previewVideoUrl" className="text-sm font-medium">
                Preview Video URL
                <span className="text-xs text-muted-foreground ml-1.5">
                  (YouTube / Vimeo)
                </span>
              </Label>
              <Input
                id="previewVideoUrl"
                value={form.previewVideoUrl}
                onChange={(e) => set("previewVideoUrl")(e.target.value)}
                placeholder="https://youtube.com/watch?v=..."
                className="bg-input/60 border-border/60 focus:border-primary/60"
                data-ocid="upload.preview_url.input"
              />
            </div>
          </motion.section>

          {/* ── Submit ── */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.15 }}
            className="flex justify-end"
          >
            <Button
              type="submit"
              size="lg"
              disabled={uploadMutation.isPending}
              className="glow-hover px-8 min-w-[160px]"
              data-ocid="upload.submit_button"
            >
              {uploadMutation.isPending ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 rounded-full border-2 border-primary-foreground/40 border-t-primary-foreground animate-spin" />
                  Uploading…
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Upload className="h-4 w-4" />
                  Publish Template
                </span>
              )}
            </Button>
          </motion.div>
        </form>
      </div>
    </Layout>
  );
}
