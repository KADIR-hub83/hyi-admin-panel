import { secondayApiRequest } from "@/lib/services/secondaryApi";

export const blogsManagementApi = {
  //Blogs
  getLatestBlogs: async () => {
    try {
      const response = await secondayApiRequest("/latest-blogs", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (!response) {
        throw new Error("Blogs are not fetched");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  createBlog: async (data: FormData) => {
    try {
      const response = await secondayApiRequest("/create-blogs", {
        method: "POST",
        body: data,
      });
      if (!response) {
        throw new Error("Blogs is not found");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  getBlogById: async ({ id }: { id: string }) => {
    try {
      const response = await secondayApiRequest(`/get-blog-by-id/${id}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (!response) {
        throw new Error("blog is not fetched");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  updateBlog: async (id: string, data: FormData) => {
    try {
      return await secondayApiRequest(`/update-blog-by-id/${id}`, {
        method: "PUT",
        body: data,
      });
    } catch (error) {
      throw error;
    }
  },
  deleteBlog: async (id: string) => {
    const response = await secondayApiRequest(`/delete-blog-by-id/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (!response) {
      throw new Error("Failed to delete blog.");
    }
    return response;
  },

  //Blog Categories
  getAllBlogCategories: async (query: string) => {
    try {
      const response = await secondayApiRequest(`/blog-categories?q=${query}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (!response) {
        throw new Error("blog categories are not fetched");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  addBlogCategory: async (data: { name: string }[]) => {
    try {
      return await secondayApiRequest("/blog-category", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
    } catch (error) {
      throw error;
    }
  },
  editBlogCategory: async (id: string, data: { name: string }) => {
    try {
      return await secondayApiRequest(`/blog-category/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      });
    } catch (error) {
      throw error;
    }
  },
  deleteBlogCategory: async (id: string) => {
    const response = await secondayApiRequest(`/blog-category/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (!response) {
      throw new Error("Failed to delete blog category.");
    }
    return response;
  },
};
