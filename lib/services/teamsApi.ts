import { apiRequest } from "@/lib/services/api";

type TeamFilters = {
  teamId?: string;
  teamName?: string;
  companyName?: string;
  rmName?: string;
  createdFrom?: string;
  createdTo?: string;
  clickable?: string;
};

export const teamsApi = {
  getAllTeams: async (token: string, page: number, filters?: TeamFilters) => {
    try {
      let queryParams = `page=${page}`;
      if (filters) {
        if (filters.teamId)
          queryParams += `&teamId=${encodeURIComponent(filters.teamId)}`;
        if (filters.teamName)
          queryParams += `&teamName=${encodeURIComponent(filters.teamName)}`;
        if (filters.companyName)
          queryParams += `&companyName=${encodeURIComponent(
            filters.companyName
          )}`;
        if (filters.rmName)
          queryParams += `&rmName=${encodeURIComponent(filters.rmName)}`;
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
      const response = await apiRequest(`/teams?${queryParams}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      if (!response) {
        throw new Error("Teams are not fetched");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  getRMList: async (token: string) => {
    try {
      const response = await apiRequest("/rm/list", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      if (!response) {
        throw new Error("rm list is not fetched");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  assignRM: async (data: {
    teamId: string;
    relationshipManagerIds: string[];
  }) => {
    try {
      return await apiRequest("/assign/rm", {
        method: "POST",
        body: JSON.stringify(data),
      });
    } catch (error) {
      throw error;
    }
  },
  unassignRM: async (data: {
    teamId: string;
    relationshipManagerIds: string[];
    reason: string;
  }) => {
    try {
      return await apiRequest("/unassign/rm", {
        method: "POST",
        body: JSON.stringify(data),
      });
    } catch (error) {
      throw error;
    }
  },
  getTeamRMAssignHiostory: async (teamId: string) => {
    try {
      const response = await apiRequest(`/rm/team/history?teamId=${teamId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (!response) {
        throw new Error("rm history is not fetched");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
};
