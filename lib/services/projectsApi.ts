import { apiRequest } from "@/lib/services/api";

type ProjectFilters = {
  projectName?: string;
  projectId?: string;
  companyEmail?: string;
  status?: string;
  createdFrom?: string;
  createdTo?: string;
  clickable?: string;
};

export const projectsApi = {
  getAllProjects: async (
    token: string,
    page: number,
    filters?: ProjectFilters
  ) => {
    try {
      let queryParams = `page=${page}`;
      if (filters) {
        if (filters.projectName)
          queryParams += `&projectName=${encodeURIComponent(
            filters.projectName
          )}`;
        if (filters.projectId)
          queryParams += `&projectId=${encodeURIComponent(filters.projectId)}`;
        if (filters.companyEmail)
          queryParams += `&companyEmail=${encodeURIComponent(
            filters.companyEmail
          )}`;
        if (filters.status)
          queryParams += `&status=${encodeURIComponent(filters.status)}`;
        if (filters.createdFrom)
          queryParams += `&createdFrom=${encodeURIComponent(
            filters.createdFrom
          )}`;
        if (filters.createdTo) {
          queryParams += `&createdTo=${encodeURIComponent(filters.createdTo)}`;
        }
        if (filters.clickable) {
          queryParams += `&clickable=${encodeURIComponent(filters.clickable)}`;
        }
      }
      const response = await apiRequest(`/projects?${queryParams}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      if (!response) {
        throw new Error("Projects are not fetched");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  getProjectTaskHistory: async ({ projectId }: { projectId: string }) => {
    try {
      const response = await apiRequest(
        `/talent/project/task/history/${projectId}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      if (!response) {
        throw new Error("Project task history is not found");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
};
