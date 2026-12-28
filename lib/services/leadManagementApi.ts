import { apiRequest } from "@/lib/services/api";

type FormFilters = {
  name?: string;
  email?: string;
  formPage?: string;
  role?: string;
  startDate?: string;
  endDate?: string;
  status?: string;
  ticketId?: string;
  companyName?: string;
};

export const leadManagementApi = {
  getGenericForms: async (
    token: string,
    page: number,
    filters?: FormFilters
  ) => {
    try {
      let queryParams = `page=${page}`;
      if (filters) {
        if (filters.name)
          queryParams += `&name=${encodeURIComponent(filters.name)}`;
        if (filters.email)
          queryParams += `&email=${encodeURIComponent(filters.email)}`;
        if (filters.formPage) {
          queryParams += `&formPage=${encodeURIComponent(filters.formPage)}`;
        }
        if (filters.startDate) {
          queryParams += `&startDate=${encodeURIComponent(filters.startDate)}`;
        }
        if (filters.endDate) {
          queryParams += `&endDate=${encodeURIComponent(filters.endDate)}`;
        }
        if (filters.status) {
          queryParams += `&status=${encodeURIComponent(filters.status)}`;
        }
      }
      const response = await apiRequest(
        `/generic/form-submission?${queryParams}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );
      if (!response) {
        throw new Error("Gerneric forms are not fetched");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  addGenericFormFeedback: async (
    formId: string,
    data: {
      feedbacks: string;
      status: string;
    }
  ) => {
    try {
      return await apiRequest(`/respond/generic/form/${formId}`, {
        method: "POST",
        body: JSON.stringify(data),
      });
    } catch (error) {
      throw error;
    }
  },
  getGenericFormFeedbacks: async (formId: string) => {
    try {
      const response = await apiRequest(`/genericForm-feedback/${formId}`, {
        method: "GET",
      });
      if (!response) {
        throw new Error("Generic form feedbacks are not fetched");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  getHireTalentForms: async (
    token: string,
    page: number,
    filters?: FormFilters
  ) => {
    try {
      let queryParams = `page=${page}`;
      if (filters) {
        if (filters.name)
          queryParams += `&name=${encodeURIComponent(filters.name)}`;
        if (filters.email)
          queryParams += `&email=${encodeURIComponent(filters.email)}`;
        if (filters.role) {
          queryParams += `&role=${encodeURIComponent(filters.role)}`;
        }
        if (filters.startDate) {
          queryParams += `&startDate=${encodeURIComponent(filters.startDate)}`;
        }
        if (filters.endDate) {
          queryParams += `&endDate=${encodeURIComponent(filters.endDate)}`;
        }
        if (filters.status) {
          queryParams += `&status=${encodeURIComponent(filters.status)}`;
        }
        if (filters.ticketId) {
          queryParams += `&ticketId=${encodeURIComponent(filters.ticketId)}`;
        }
        if (filters.companyName) {
          queryParams += `&companyName=${encodeURIComponent(filters.companyName)}`;
        }
      }
      const response = await apiRequest(
        `/talent/hire/form-submission?${queryParams}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );
      if (!response) {
        throw new Error("Hire talent forms are not fetched");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  addHireTalentFormFeedback: async (
    formId: string,
    data: {
      feedbacks: string;
      status: string;
    }
  ) => {
    try {
      return await apiRequest(`/respond/talent-hire/form/${formId}`, {
        method: "POST",
        body: JSON.stringify(data),
      });
    } catch (error) {
      throw error;
    }
  },
  getHireTalentFormFeedbacks: async (formId: string) => {
    try {
      const response = await apiRequest(`/talent/hire/feedback/${formId}`, {
        method: "GET",
      });
      if (!response) {
        throw new Error("Generic form feedbacks are not fetched");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
};
