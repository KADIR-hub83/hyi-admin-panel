import { apiRequest } from "@/lib/services/api";
import { secondayApiRequest } from "@/lib/services/secondaryApi";

type AdminsFilters = {
  hyiId?: string;
  name?: string;
  email?: string;
  startDate?: string;
  endDate?: string;
  userType?: string;
};

export const adminApi = {
  createAdmin: async (data: {
    email: string;
    userType: string;
    firstName: string;
    lastName: string;
    phoneNumber?: string;
    companyName?: string;
    companyDesignation?: string;
  }) => {
    try {
      return await apiRequest("/create/role", {
        method: "POST",
        body: JSON.stringify(data),
      });
    } catch (error) {
      throw error;
    }
  },
  getAllAdmins: async (
    token: string,
    page: number,
    filters?: AdminsFilters
  ) => {
    try {
      let queryParams = `page=${page}`;
      if (filters) {
        if (filters.hyiId)
          queryParams += `&hyiId=${encodeURIComponent(filters.hyiId)}`;
        if (filters.name)
          queryParams += `&name=${encodeURIComponent(filters.name)}`;
        if (filters.email)
          queryParams += `&email=${encodeURIComponent(filters.email)}`;
        if (filters.startDate)
          queryParams += `&startDate=${encodeURIComponent(filters.startDate)}`;
        if (filters.endDate)
          queryParams += `&endDate=${encodeURIComponent(filters.endDate)}`;
        if (filters.userType) {
          queryParams += `&userType=${encodeURIComponent(filters.userType)}`;
        }
      }
      const response = await apiRequest(`/userTypes?${queryParams}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      if (!response) {
        throw new Error("Admins are not fetched");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  getAdmin: async ({ userId }: { userId: string }) => {
    try {
      const response = await apiRequest(`/userType/${userId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (!response) {
        throw new Error("Admin is not fetched");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  deleteAdmin: async ({ userId }: { userId: string }) => {
    const response = await apiRequest(`/userType/${userId}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (!response) {
      throw new Error("Failed to delete Admin.");
    }
    return response;
  },
  editAdmin: async (
    data: {
      userType: string;
      firstName: string;
      lastName: string;
      phoneNumber: string;
    },
    userId: string
  ) => {
    try {
      return await apiRequest(`/userType/${userId}`, {
        method: "POST",
        body: JSON.stringify(data),
      });
    } catch (error) {
      throw error;
    }
  },
  checkEmail: async (email: string) => {
    try {
      return await secondayApiRequest("/check-email", {
        method: "POST",
        body: JSON.stringify({
          email,
        }),
      });
    } catch (error) {
      throw error;
    }
  },
};
