"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { SerializedEditorState } from "lexical";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Save,
  X,
  ImageIcon,
  Check,
  ChevronsUpDown,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import Crumbs from "@/components/crumbs";
import { toast } from "sonner";
import { Editor } from "@/components/blocks/editor-00/editor";
import { blogsManagementApi } from "@/lib/services/blogsManagementApi";
import { convertEditorStateToHtml } from "@/lib/config/convertToHTML";
import { LexicalEditor } from "lexical";

interface BlogCategory {
  _id: string;
  name: string;
  __v: number;
}

interface BlogFormData {
  title: string;
  content: SerializedEditorState;
  description: string;
  slug: string;
  featuredImage: File | null;
  featured: boolean;
  metaTitle: string;
  metaDescription: string;
  category: string;
}

interface EditorTextNode {
  text?: string;
  type?: string;
  children?: EditorTextNode[];
}

interface EditorChild {
  children?: EditorTextNode[];
  type?: string;
}

interface EditorRoot {
  children?: EditorChild[];
}

interface TypedSerializedEditorState {
  root?: EditorRoot;
}

// Initial editor state
const initialEditorValue = {
  root: {
    children: [
      {
        children: [],
        direction: "ltr",
        format: "",
        indent: 0,
        type: "paragraph",
        version: 1,
      },
    ],
    direction: "ltr",
    format: "",
    indent: 0,
    type: "root",
    version: 1,
  },
} as unknown as SerializedEditorState;

export default function AddBlog() {
  const router = useRouter();
  const editorRef = useRef<LexicalEditor | null>(null);
  const [formData, setFormData] = useState<BlogFormData>({
    title: "",
    content: initialEditorValue,
    description: "",
    slug: "",
    featuredImage: null,
    featured: false,
    metaTitle: "",
    metaDescription: "",
    category: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [categorySearchQuery, setCategorySearchQuery] = useState("");
  const [isCategoryPopoverOpen, setIsCategoryPopoverOpen] = useState(false);
  const [isLoadingCategories, setIsLoadingCategories] = useState(false);

  const breadcrumbs = {
    parents: [
      { id: 1, name: "Dashboard", link: "/dashboard" },
      { id: 2, name: "Blogs", link: "/blogs" },
    ],
    title: "Add New Blog",
  };

  // Fetch categories on component mount and when search query changes
  useEffect(() => {
    const fetchCategories = async () => {
      setIsLoadingCategories(true);
      try {
        const response = await blogsManagementApi.getAllBlogCategories(
          categorySearchQuery
        );
        if (response.success && response.data) {
          setCategories(response.data);
        }
      } catch (error) {
        console.error("Error fetching categories:", error);
        toast.error("Failed to load categories");
      } finally {
        setIsLoadingCategories(false);
      }
    };
    fetchCategories();
  }, [categorySearchQuery]);

  // Debounce category search
  useEffect(() => {
    const timer = setTimeout(() => {
      // The search query is already being used in the above useEffect
    }, 300);
    return () => clearTimeout(timer);
  }, [categorySearchQuery]);

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .trim();
  };

  const handleTitleChange = (title: string) => {
    setFormData((prev) => ({
      ...prev,
      title,
      slug: generateSlug(title),
    }));
  };

  const handleEditorChange = (editorState: SerializedEditorState) => {
    setFormData((prev) => ({
      ...prev,
      content: editorState,
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setFormData((prev) => ({ ...prev, featuredImage: file }));
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreviewImage(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setPreviewImage(null);
    }
  };

  const removeImage = () => {
    setFormData((prev) => ({ ...prev, featuredImage: null }));
    setPreviewImage(null);
    const fileInput = document.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;
    if (fileInput) {
      fileInput.value = "";
    }
  };

  const handleFeaturedChange = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      featured: value === "yes",
    }));
  };

  const handleCategorySelect = (categoryId: string) => {
    setFormData((prev) => ({
      ...prev,
      category: categoryId,
    }));
    setIsCategoryPopoverOpen(false);
  };

  // Get selected category name for display
  const getSelectedCategoryName = () => {
    const selectedCategory = categories.find(
      (cat) => cat._id === formData.category
    );
    return selectedCategory ? selectedCategory.name : "Select category...";
  };

  // Helper function to check if editor has content with proper typing
  const hasEditorContent = (editorState: SerializedEditorState): boolean => {
    try {
      const root = (editorState as TypedSerializedEditorState).root;
      if (!root || !root.children || root.children.length === 0) return false;
      const checkNodeForContent = (node: EditorTextNode): boolean => {
        // If it's a text node, check if it has text
        if (node.type === "text") {
          return node.text !== undefined && node.text.trim().length > 0;
        }
        // If it has children, recursively check them
        if (node.children && node.children.length > 0) {
          return node.children.some((child: EditorTextNode) =>
            checkNodeForContent(child)
          );
        }
        return false;
      };
      return root.children.some((child: EditorChild) =>
        checkNodeForContent(child as EditorTextNode)
      );
    } catch (error) {
      console.error("Error checking editor content:", error);
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (
      !formData.title.trim() ||
      !hasEditorContent(formData.content) ||
      !formData.description.trim() ||
      !formData.metaTitle.trim() ||
      !formData.metaDescription.trim() ||
      !formData.category.trim()
    ) {
      toast.error("Please fill in all required fields");
      return;
    }
    if (!editorRef.current) {
      toast.error("Editor not initialized");
      return;
    }
    setIsSubmitting(true);
    try {
      const htmlContent = convertEditorStateToHtml(editorRef.current);
      const formDataToSend = new FormData();
      formDataToSend.append("title", formData.title.trim());
      formDataToSend.append("content", htmlContent);
      formDataToSend.append("description", formData.description.trim());
      formDataToSend.append("slug", formData.slug.trim());
      formDataToSend.append("featured", formData.featured.toString());
      formDataToSend.append("metaTitle", formData.metaTitle.trim());
      formDataToSend.append("metaDescription", formData.metaDescription.trim());
      formDataToSend.append("category", formData.category.trim());
      if (formData.featuredImage) {
        formDataToSend.append("featuredImage", formData.featuredImage);
      }

      const response = await blogsManagementApi.createBlog(formDataToSend);
      if (response.success) {
        toast.success("Blog created successfully!");
        router.push("/blogs");
      }
    } catch (error) {
      console.error("Error creating blog:", error);
      toast.error("Failed to create blog. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    router.push("/blogs");
  };

  // Prevent form submission on keyboard shortcuts
  const handleFormKeyDown = (e: React.KeyboardEvent) => {
    // Allow Ctrl+Z (undo) and Ctrl+Y (redo) to work in the editor
    if (e.ctrlKey && (e.key === "z" || e.key === "y")) {
      return; // Don't prevent these - let them pass through to the editor
    }
    // Prevent other keyboard shortcuts
    if (e.ctrlKey && (e.key === "s" || e.key === "b" || e.key === "i")) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (e.key === "Enter" && e.target !== e.currentTarget) {
      const target = e.target as HTMLElement;
      if (
        target.tagName !== "BUTTON" &&
        !target.getAttribute("type")?.includes("submit")
      ) {
        e.preventDefault();
        e.stopPropagation();
      }
    }
  };

  return (
    <>
      <Crumbs crumbs={breadcrumbs} />
      <div className="p-4">
        <div className="flex items-center gap-4 mb-6">
          <div>
            <CardTitle>Create New Blog</CardTitle>
            <CardDescription>
              Create a new blog post with all the necessary details.
            </CardDescription>
          </div>
        </div>
        <form
          onSubmit={handleSubmit}
          onKeyDown={handleFormKeyDown}
          className="space-y-6"
        >
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Blog Content</CardTitle>
                  <CardDescription>
                    Enter the main content and details for your blog post.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-2">
                    <Label htmlFor="title" className="text-sm font-medium">
                      Blog Title *
                    </Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) => handleTitleChange(e.target.value)}
                      placeholder="Enter blog title"
                      className="text-lg"
                      onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="slug" className="text-sm font-medium">
                      Slug *
                    </Label>
                    <Input
                      id="slug"
                      value={formData.slug}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          slug: e.target.value,
                        }))
                      }
                      placeholder="blog-url-slug"
                      onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="category" className="text-sm font-medium">
                      Category *
                    </Label>
                    <Popover
                      open={isCategoryPopoverOpen}
                      onOpenChange={setIsCategoryPopoverOpen}
                    >
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={isCategoryPopoverOpen}
                          className="justify-between"
                        >
                          {getSelectedCategoryName()}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent
                        className="w-full p-0 popover-content"
                        align="start"
                      >
                        <Command>
                          <CommandInput
                            placeholder="Search categories..."
                            value={categorySearchQuery}
                            onValueChange={setCategorySearchQuery}
                          />
                          <CommandList>
                            <CommandEmpty>
                              {isLoadingCategories
                                ? "Loading..."
                                : "No categories found."}
                            </CommandEmpty>
                            <CommandGroup>
                              {categories.map((category) => (
                                <CommandItem
                                  key={category._id}
                                  value={category.name}
                                  onSelect={() =>
                                    handleCategorySelect(category._id)
                                  }
                                >
                                  <Check
                                    className={cn(
                                      "mr-2 h-4 w-4",
                                      formData.category === category._id
                                        ? "opacity-100"
                                        : "opacity-0"
                                    )}
                                  />
                                  {category.name}
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>
                  <div className="grid gap-2">
                    <Label
                      htmlFor="description"
                      className="text-sm font-medium"
                    >
                      Description *
                    </Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          description: e.target.value,
                        }))
                      }
                      placeholder="Enter blog description"
                      rows={3}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                        }
                      }}
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="content" className="text-sm font-medium">
                      Content *
                    </Label>
                    <div className="border rounded-md">
                      <Editor
                        ref={editorRef}
                        editorSerializedState={formData.content}
                        onSerializedChange={handleEditorChange}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* SEO Settings */}
              <Card>
                <CardHeader>
                  <CardTitle>SEO Settings</CardTitle>
                  <CardDescription>
                    Configure meta information for better search engine
                    optimization.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-2">
                    <Label htmlFor="metaTitle" className="text-sm font-medium">
                      Meta Title *
                    </Label>
                    <Input
                      id="metaTitle"
                      value={formData.metaTitle}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          metaTitle: e.target.value,
                        }))
                      }
                      placeholder="Enter meta title for SEO"
                      maxLength={60}
                      onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
                    />
                    <p className="text-xs text-muted-foreground">
                      {formData.metaTitle.length}/60 characters
                    </p>
                  </div>

                  <div className="grid gap-2">
                    <Label
                      htmlFor="metaDescription"
                      className="text-sm font-medium"
                    >
                      Meta Description *
                    </Label>
                    <Textarea
                      id="metaDescription"
                      value={formData.metaDescription}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          metaDescription: e.target.value,
                        }))
                      }
                      placeholder="Enter meta description for SEO"
                      rows={3}
                      maxLength={160}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                        }
                      }}
                    />
                    <p className="text-xs text-muted-foreground">
                      {formData.metaDescription.length}/160 characters
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Featured Image */}
              <Card>
                <CardHeader>
                  <CardTitle>Featured Image</CardTitle>
                  <CardDescription>
                    Upload an image to feature with your blog post.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-2">
                    <Label htmlFor="image" className="text-sm font-medium">
                      Upload Image
                    </Label>
                    <Input
                      id="image"
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                    />
                  </div>
                  {previewImage ? (
                    <div className="relative">
                      <img
                        src={previewImage}
                        alt="Preview"
                        className="w-full h-48 object-cover rounded border"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        className="absolute top-2 right-2"
                        onClick={removeImage}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ) : (
                    <div className="border-2 border-dashed border-gray-300 rounded p-8 text-center">
                      <ImageIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-sm text-muted-foreground">
                        No image selected
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Featured Status */}
              <Card>
                <CardHeader>
                  <CardTitle>Blog Settings</CardTitle>
                  <CardDescription>
                    Configure additional settings for your blog post.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-3">
                    <Label className="text-sm font-medium">
                      Featured Post *
                    </Label>
                    <RadioGroup
                      value={formData.featured ? "yes" : "no"}
                      onValueChange={handleFeaturedChange}
                      className="flex gap-4"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="yes" id="featured-yes" />
                        <Label htmlFor="featured-yes" className="text-sm">
                          Yes
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="no" id="featured-no" />
                        <Label htmlFor="featured-no" className="text-sm">
                          No
                        </Label>
                      </div>
                    </RadioGroup>
                    <p className="text-xs text-muted-foreground">
                      Featured posts appear prominently on the homepage
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Actions */}
              <Card>
                <CardHeader>
                  <CardTitle>Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button
                    type="submit"
                    className="w-full gap-2"
                    disabled={
                      isSubmitting ||
                      !formData.title.trim() ||
                      !hasEditorContent(formData.content) ||
                      !formData.description.trim() ||
                      !formData.metaTitle.trim() ||
                      !formData.metaDescription.trim() ||
                      !formData.category.trim()
                    }
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Submitting
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4" />
                        Save
                      </>
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    onClick={handleCancel}
                    disabled={isSubmitting}
                  >
                    Cancel
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </form>
      </div>
    </>
  );
}
