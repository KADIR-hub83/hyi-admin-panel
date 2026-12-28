"use client";

import { blogsManagementApi } from "@/lib/services/blogsManagementApi";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@radix-ui/react-dropdown-menu";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Edit, Plus, Trash2, Search, FileText } from "lucide-react";
import Crumbs from "@/components/crumbs";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@radix-ui/react-collapsible";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { truncateText } from "@/lib/config/helperFunctions";

interface Blog {
  _id: string;
  title: string;
  content: string;
  description: string;
  slug: string;
  featured?: boolean;
  featuredImage?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface ApiResponse {
  success: boolean;
  message: string;
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    data: Blog[];
  };
  data?: Blog[] | Blog;
}

export default function Blogs() {
  const router = useRouter();
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [allBlogs, setAllBlogs] = useState<Blog[]>([]); // Store original data for search reset
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [filterCollapsed, setFilterCollapsed] = useState<boolean>(true);

  const breadcrumbs = {
    parents: [{ id: 1, name: "Dashboard", link: "/dashboard" }],
    title: "Blogs List",
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async (): Promise<void> => {
    setLoading(true);
    try {
      const response: ApiResponse = await blogsManagementApi.getLatestBlogs();
      if (response.success) {
        // Handle both response structures
        let blogData: Blog[] = [];
        if (response.pagination?.data) {
          // New structure with pagination
          blogData = response.pagination.data;
        } else if (Array.isArray(response.data)) {
          // Direct data array
          blogData = response.data;
        } else if (response.data && !Array.isArray(response.data)) {
          // Single blog object
          blogData = [response.data];
        }
        setBlogs(blogData);
        setAllBlogs(blogData); // Store original data
      }
    } catch (error) {
      console.error("Error fetching blogs", error);
      toast.error("Failed to fetch blogs");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    if (!searchQuery.trim()) {
      setBlogs(allBlogs);
      return;
    }
    const filteredBlogs = allBlogs.filter(
      (blog) =>
        blog.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        blog.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        blog.slug.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setBlogs(filteredBlogs);
  };

  const resetSearch = () => {
    setSearchQuery("");
    setBlogs(allBlogs); // Reset to original data instead of refetching
  };

  const handleAddBlog = () => {
    router.push("/blogs/addBlog");
  };

  const handleEdit = (blog: Blog) => {
    router.push(`/blogs/${blog._id}/editBlog`);
  };

  const handleDelete = async (blogId: string) => {
    try {
      await blogsManagementApi.deleteBlog(blogId);
      const updatedBlogs = allBlogs.filter((b) => b._id !== blogId);
      setBlogs(updatedBlogs);
      setAllBlogs(updatedBlogs);
      toast.success("Blog deleted successfully!");
    } catch (error) {
      console.error("Error deleting blog:", error);
      toast.error("Failed to delete blog. Please try again.");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSearch();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600"></div>
      </div>
    );
  }

  return (
    <>
      <Crumbs crumbs={breadcrumbs} />
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 p-4 pb-0">
        <div>
          <CardTitle className="text-brand-600">Blogs Overview</CardTitle>
          <CardDescription className="mt-2">
            Manage and organize your blog content. Create, edit, and publish
            blog posts to engage with your audience and share valuable insights.
          </CardDescription>
        </div>
        <Button
          className="rounded-xl w-full sm:w-auto sm:ml-6 mt-2 sm:mt-0"
          size={"sm"}
          onClick={handleAddBlog}
        >
          <Plus />
          Add Blog
        </Button>
      </div>
      <Card className="m-4 mt-4">
        <CardContent>
          <Collapsible
            open={!filterCollapsed}
            onOpenChange={(open) => setFilterCollapsed(!open)}
          >
            <CollapsibleTrigger className="text-left w-full cursor-pointer">
              <CardTitle className="text-brand-600">Search Blogs</CardTitle>
              <CardDescription className="mt-2">
                Search for blogs by title, description, or slug to find exactly
                what you are looking for. Use the search functionality to
                quickly locate specific blog posts.
              </CardDescription>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="flex flex-wrap gap-4 items-end pt-6">
                <div className="w-full sm:w-1/2 md:w-1/3 min-w-[200px]">
                  <Label className="text-sm mb-1">Search Term</Label>
                  <Input
                    placeholder="Enter title, description, or slug to search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyPress={handleKeyPress}
                  />
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                  <Button variant="outline" onClick={resetSearch}>
                    Reset
                  </Button>
                  <Button onClick={handleSearch}>
                    <Search className="h-4 w-4" />
                    Search
                  </Button>
                </div>
              </div>
            </CollapsibleContent>
          </Collapsible>
        </CardContent>
      </Card>
      <Card className="m-4 mt-0">
        <CardHeader className="flex flex-row items-center justify-between mb-2">
          <div>
            <CardTitle className="text-brand-600">Blogs List</CardTitle>
            <CardDescription className="mt-2">
              Showing {blogs.length} blogs{" "}
              {searchQuery && `for "${searchQuery}"`}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          {blogs.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                {searchQuery
                  ? `No blogs found for "${searchQuery}"`
                  : "No blogs found. Create your first blog post!"}
              </p>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow className="w-full bg-gray-100 font-semibold">
                    <TableHead className="w-[5%] text-gray-500">S.No</TableHead>
                    <TableHead className="w-60%] text-gray-500">
                      Title
                    </TableHead>
                    <TableHead className="w-20%] text-gray-500">
                      Featured
                    </TableHead>
                    <TableHead className="w-[10%] text-gray-500">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {blogs.map((blog, index) => (
                    <TableRow key={blog._id}>
                      <TableCell className="font-medium">{index + 1}</TableCell>
                      <TableCell title={blog.title}>
                        <div className="font-medium">
                          {truncateText(blog.title, 70)}
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">
                        {blog.featured ? "Yes" : "No"}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(blog)}
                            className="gap-2"
                          >
                            <Edit className="h-4 w-4" />
                            Edit
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="outline"
                                size="sm"
                                className="gap-2 text-destructive hover:text-destructive"
                              >
                                <Trash2 className="h-4 w-4" />
                                Delete
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Blog</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete {blog.title}?
                                  This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  className="bg-destructive text-white hover:bg-destructive/90"
                                  onClick={() => handleDelete(blog._id)}
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </>
          )}
        </CardContent>
      </Card>
    </>
  );
}
