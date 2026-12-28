import { apiRequest } from "@/lib/services/api";
import { SerializedEditorState } from "lexical";
import { secondayApiRequest } from "@/lib/services/secondaryApi";
const BASE_URL = process.env.NEXT_PUBLIC_API_URL;

type TicketFilters = {
  ticketId?: string;
  hyiId?: string;
  createdByName?: string;
  title?: string;
  priority?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  startUpdatedDate?: string;
  endUpdatedDate?: string;
  clickable?: string;
  export?: boolean;
  country?: string;
};

export const grievanceApi = {
  getAllTickets: async (
    token: string,
    page: number,
    filters?: TicketFilters
  ) => {
    try {
      let queryParams = `page=${page}`;
      if (filters) {
        if (filters.ticketId)
          queryParams += `&ticketId=${encodeURIComponent(filters.ticketId)}`;
        if (filters.hyiId)
          queryParams += `&hyiId=${encodeURIComponent(filters.hyiId)}`;
        if (filters.createdByName)
          queryParams += `&createdByName=${encodeURIComponent(
            filters.createdByName
          )}`;
        if (filters.title)
          queryParams += `&title=${encodeURIComponent(filters.title)}`;
        if (filters.priority)
          queryParams += `&priority=${encodeURIComponent(filters.priority)}`;
        if (filters.status)
          queryParams += `&status=${encodeURIComponent(filters.status)}`;
        if (filters.startDate)
          queryParams += `&startDate=${encodeURIComponent(filters.startDate)}`;
        if (filters.endDate)
          queryParams += `&endDate=${encodeURIComponent(filters.endDate)}`;
        if (filters.startUpdatedDate)
          queryParams += `&startUpdatedDate=${encodeURIComponent(
            filters.startUpdatedDate
          )}`;
        if (filters.endUpdatedDate)
          queryParams += `&endUpdatedDate=${encodeURIComponent(
            filters.endUpdatedDate
          )}`;
        if (filters.clickable)
          queryParams += `&clickable=${encodeURIComponent(filters.clickable)}`;
        if (filters.country)
          queryParams += `&country=${encodeURIComponent(filters.country)}`;
        if (filters.export)
          queryParams += `&export=${encodeURIComponent(filters.export)}`;
      }
      // Handle export separately (return blob)
      if (filters?.export === true) {
        const response = await fetch(`${BASE_URL}/tickets?${queryParams}`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
        if (!response.ok) {
          throw new Error("Export request failed");
        }
        return await response.blob(); // for file download
      }
      // Default non-export flow
      const response = await apiRequest(`/tickets?${queryParams}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      if (!response) {
        throw new Error("Tickets are not fetched");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  getTicketById: async ({ ticketId }: { ticketId: string }) => {
    try {
      const response = await apiRequest(`/ticket/${ticketId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (!response) {
        throw new Error("ticket is not fetched");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  createTicket: async (data: {
    title: string;
    description: string;
    priority: string;
    issueCategory: string;
    assignedTo: string;
  }) => {
    try {
      const response = await apiRequest("/add/tickets", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      if (!response) {
        throw new Error("Tickets is not found");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  getIssueCategories: async () => {
    try {
      const response = await secondayApiRequest("/issue-categories", {
        method: "GET",
        headers: {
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
  getAllComments: async ({ ticketId }: { ticketId: string }) => {
    try {
      const response = await apiRequest(`/comments/${ticketId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (!response) {
        throw new Error("Comments are not fetched");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  addComment: async (data: {
    ticketId: string;
    text: string | SerializedEditorState;
    commentedBy: string;
  }) => {
    try {
      const response = await apiRequest("/add/comment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      if (!response) {
        throw new Error("Not able to add comment");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  updateTicket: async (
    ticketId: string,
    data: { status: string; closeComment: string }
  ) => {
    try {
      return await apiRequest(`/update/ticket/status/${ticketId}`, {
        method: "PUT",
        body: JSON.stringify(data),
      });
    } catch (error) {
      throw error;
    }
  },
  getAllRegions: async () => {
    try {
      const response = await secondayApiRequest("/region", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (!response) {
        throw new Error("Regions are not fetched");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
};
