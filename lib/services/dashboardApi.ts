import { apiRequest } from "@/lib/services/api";

export const dashboardApi = {
  getAllDashboardData: async (token: string) => {
    try {
      const response = await apiRequest(`/dashboard-matrix/super-admin`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      if (!response) {
        throw new Error("dashboard data is not found");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  getAllSalesDashboardData: async (token: string) => {
    try {
      const response = await apiRequest(`/dashboard-matrix/sales`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      if (!response) {
        throw new Error("dashboard data is not found");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  getAllFinanceDashboardData: async (token: string) => {
    try {
      const response = await apiRequest(`/dashboard-matrix/finance`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      if (!response) {
        throw new Error("dashboard data is not found");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  getAllGrievanceDashboardData: async (token: string) => {
    try {
      const response = await apiRequest(`/dashboard-matrix/grievance`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      if (!response) {
        throw new Error("dashboard data is not found");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  getAllOperationsDashboardData: async (token: string) => {
    try {
      const response = await apiRequest(`/dashboard-matrix/operations`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      if (!response) {
        throw new Error("dashboard data is not found");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
};
