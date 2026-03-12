import { useState, useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { X, ImagePlus, Save, ArrowLeft, Upload } from "lucide-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import {
  useAdminCreateBlog,
  useAdminUpdateBlog,
  useAdminGetBlogById,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

const blogSchema = z.object({
  title: z.string().min(1, "Title is required").max(500),
  slug: z.string().min(1, "Slug is required").max(500).regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens"),
  shortDescription: z.string().min(1, "Short description is required"),
  content: z.string().min(1, "Content is required"),
  author: z.string().min(1, "Author is required"),
  coverImage: z.string().optional(),
  isPublished: z.boolean().default(false),
});

type BlogForm = z.infer<typeof blogSchema>;

function generateSlug(title: string) {
  return title.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-").trim().slice(0, 100);
}

interface BlogEditorProps {
  isEdit?: boolean;
}

export default function BlogEditor({ isEdit = false }: BlogEditorProps) {
  const params = useParams<{ id: string }>();
  const id = isEdit && params.id ? parseInt(params.id) : undefined;
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);

  const { data: existingBlog, isLoading: loadingBlog } = useAdminGetBlogById(
    id ?? 0,
    { query: { enabled: isEdit && !!id } }
  );

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BlogForm>({
    resolver: zodResolver(blogSchema),
    defaultValues: { isPublished: false, author: "Admin" },
  });

  const titleValue = watch("title");

  useEffect(() => {
    if (!slugManuallyEdited && titleValue && !isEdit) {
      setValue("slug", generateSlug(titleValue));
    }
  }, [titleValue, slugManuallyEdited, isEdit, setValue]);

  useEffect(() => {
    if (existingBlog) {
      reset({
        title: existingBlog.title,
        slug: existingBlog.slug,
        shortDescription: existingBlog.shortDescription,
        content: existingBlog.content,
        author: existingBlog.author,
        coverImage: existingBlog.coverImage ?? "",
        isPublished: existingBlog.isPublished,
      });
      setTags(existingBlog.tags ?? []);
      setSlugManuallyEdited(true);
    }
  }, [existingBlog, reset]);

  const createMutation = useAdminCreateBlog({
    mutation: {
      onSuccess: (blog) => {
        toast({ title: "Blog created!", description: `"${blog.title}" was saved.` });
        queryClient.invalidateQueries({ queryKey: ["/api/admin/blogs"] });
        setLocation("/admin/blogs");
      },
      onError: (err: any) => {
        toast({ title: "Failed to create blog", description: err?.message, variant: "destructive" });
      },
    },
  });

  const updateMutation = useAdminUpdateBlog({
    mutation: {
      onSuccess: (blog) => {
        toast({ title: "Blog updated!", description: `"${blog.title}" was saved.` });
        queryClient.invalidateQueries({ queryKey: ["/api/admin/blogs"] });
        setLocation("/admin/blogs");
      },
      onError: (err: any) => {
        toast({ title: "Failed to update blog", description: err?.message, variant: "destructive" });
      },
    },
  });

  const addTag = () => {
    const tag = tagInput.trim().toLowerCase();
    if (tag && !tags.includes(tag)) {
      setTags([...tags, tag]);
    }
    setTagInput("");
  };

  const removeTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag));
  };

  const handleTagKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag();
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageUploading(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: formData, credentials: "include" });
      if (!res.ok) throw new Error("Upload failed");
      const data = await res.json() as { url: string };
      setValue("coverImage", data.url);
      toast({ title: "Image uploaded!" });
    } catch {
      toast({ title: "Upload failed", variant: "destructive" });
    } finally {
      setImageUploading(false);
    }
  };

  const onSubmit = (data: BlogForm) => {
    const payload = { ...data, tags, coverImage: data.coverImage || null };
    if (isEdit && id) {
      updateMutation.mutate({ id, data: payload });
    } else {
      createMutation.mutate({ data: payload });
    }
  };

  if (isEdit && loadingBlog) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      </AdminLayout>
    );
  }

  const isPending = createMutation.isPending || updateMutation.isPending || isSubmitting;
  const coverImageValue = watch("coverImage");

  return (
    <AdminLayout>
      <div className="max-w-4xl space-y-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setLocation("/admin/blogs")}
            className="p-2 rounded-xl hover:bg-muted transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-3xl font-bold">{isEdit ? "Edit Post" : "New Post"}</h1>
            <p className="text-muted-foreground text-sm mt-0.5">
              {isEdit ? "Update your blog post content and settings" : "Write and publish a new blog post"}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Title */}
          <div className="bg-card rounded-2xl border p-6 space-y-5">
            <h2 className="font-semibold">Post Details</h2>
            
            <div>
              <label className="block text-sm font-semibold mb-2">Title *</label>
              <input
                {...register("title")}
                className="w-full px-4 py-3 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all text-lg font-medium"
                placeholder="Enter post title..."
              />
              {errors.title && <p className="text-destructive text-sm mt-1">{errors.title.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">Slug *</label>
              <div className="flex">
                <span className="inline-flex items-center px-3 border border-r-0 rounded-l-xl bg-muted text-muted-foreground text-sm">/blog/</span>
                <input
                  {...register("slug", {
                    onChange: () => setSlugManuallyEdited(true),
                  })}
                  className="flex-1 px-4 py-3 rounded-r-xl border bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all text-sm font-mono"
                  placeholder="my-post-slug"
                />
              </div>
              {errors.slug && <p className="text-destructive text-sm mt-1">{errors.slug.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">Short Description *</label>
              <textarea
                {...register("shortDescription")}
                rows={2}
                className="w-full px-4 py-3 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all resize-none text-sm"
                placeholder="Brief summary of your post (shown in listing cards)..."
              />
              {errors.shortDescription && <p className="text-destructive text-sm mt-1">{errors.shortDescription.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">Author *</label>
              <input
                {...register("author")}
                className="w-full px-4 py-3 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                placeholder="Author name"
              />
              {errors.author && <p className="text-destructive text-sm mt-1">{errors.author.message}</p>}
            </div>
          </div>

          {/* Content */}
          <div className="bg-card rounded-2xl border p-6">
            <label className="block text-sm font-semibold mb-3">Content * <span className="text-muted-foreground font-normal">(HTML or Markdown)</span></label>
            <textarea
              {...register("content")}
              rows={20}
              className="w-full px-4 py-3 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all font-mono text-sm resize-y"
              placeholder="Write your post content here in HTML or Markdown..."
            />
            {errors.content && <p className="text-destructive text-sm mt-1">{errors.content.message}</p>}
          </div>

          {/* Tags */}
          <div className="bg-card rounded-2xl border p-6 space-y-4">
            <h2 className="font-semibold">Tags</h2>
            <div className="flex gap-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleTagKeyDown}
                placeholder="Add tags (press Enter or comma)"
                className="flex-1 px-4 py-2.5 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all text-sm"
              />
              <button
                type="button"
                onClick={addTag}
                className="px-4 py-2.5 rounded-xl bg-primary/10 text-primary font-semibold text-sm hover:bg-primary/20 transition-colors"
              >
                Add
              </button>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium"
                  >
                    {tag}
                    <button type="button" onClick={() => removeTag(tag)} className="hover:text-primary/60 transition-colors">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Cover Image */}
          <div className="bg-card rounded-2xl border p-6 space-y-4">
            <h2 className="font-semibold">Cover Image</h2>
            
            {coverImageValue && (
              <div className="relative rounded-xl overflow-hidden aspect-[3/1] bg-muted border">
                <img src={coverImageValue} alt="Cover preview" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setValue("coverImage", "")}
                  className="absolute top-2 right-2 p-1.5 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1">
                <input
                  {...register("coverImage")}
                  className="w-full px-4 py-2.5 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all text-sm"
                  placeholder="Enter image URL or upload below"
                />
              </div>
              <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border bg-muted cursor-pointer hover:bg-muted/80 transition-colors font-semibold text-sm shrink-0">
                {imageUploading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    Upload Image
                  </>
                )}
                <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={imageUploading} />
              </label>
            </div>
          </div>

          {/* Publish & Submit */}
          <div className="bg-card rounded-2xl border p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <div className="relative">
                <input
                  type="checkbox"
                  {...register("isPublished")}
                  className="sr-only peer"
                />
                <div className="w-12 h-6 bg-muted rounded-full peer peer-checked:bg-primary transition-colors" />
                <div className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform peer-checked:translate-x-6" />
              </div>
              <div>
                <p className="font-semibold text-sm">Publish immediately</p>
                <p className="text-xs text-muted-foreground">Make this post publicly visible</p>
              </div>
            </label>

            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center gap-2 px-8 py-3 bg-primary text-primary-foreground rounded-xl font-bold hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/20"
            >
              {isPending ? (
                <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {isPending ? "Saving..." : isEdit ? "Update Post" : "Save Post"}
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
