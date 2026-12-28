import { apiRequest } from "@/lib/services/api";

type PaymentFilters = {
  paymentRequestId?: string;
  name?: string;
  hyiId?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  startUpdatedDate?: string;
  endUpdatedDate?: string;
  clickable?: string;
};

type PayInFilters = {
  companyName?: string;
  teamName?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  clickable?: string;
  fullName?: string;
  email?: string;
};

type PayOutFilters = {
  fullName?: string;
  status?: string;
  hyiId?: string;
  startDate?: string;
  endDate?: string;
  clickable?: string;
  paymentRequestId?: string;
};

type AllTransactionFilters = {
  type?: string;
  hyiId?: string;
  companyName?: string;
  teamName?: string;
  fullName?: string;
  startDate?: string;
  endDate?: string;
  clickable?: string;
  status?: string;
  email?: string;
};

export const financeManagementApi = {
  getAllPaymentRequests: async (
    token: string,
    page: number,
    filters?: PaymentFilters
  ) => {
    try {
      let queryParams = `page=${page}`;
      if (filters) {
        if (filters.paymentRequestId)
          queryParams += `&paymentRequestId=${encodeURIComponent(
            filters.paymentRequestId
          )}`;
        if (filters.name)
          queryParams += `&name=${encodeURIComponent(filters.name)}`;
        if (filters.hyiId)
          queryParams += `&hyiId=${encodeURIComponent(filters.hyiId)}`;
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
        if (filters.clickable) {
          queryParams += `&clickable=${encodeURIComponent(filters.clickable)}`;
        }
      }
      const response = await apiRequest(`/payment/requests?${queryParams}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      if (!response) {
        throw new Error("payment requests are not fetched");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  getTalentBankDetails: async ({ userId }: { userId: string }) => {
    try {
      const response = await apiRequest(`/talent/bank/details/${userId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (!response) {
        throw new Error("bank details are not fetched");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  respondPaymentRequest: async (
    id: string,
    data: { status: string; transactionId?: string; statusFeedback?: string }
  ) => {
    try {
      return await apiRequest(`/payment/requests/respond/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      });
    } catch (error) {
      throw error;
    }
  },
  getAllPayInTransactions: async (
    token: string,
    page: number,
    filters?: PayInFilters
  ) => {
    try {
      let queryParams = `page=${page}`;
      if (filters) {
        if (filters.companyName)
          queryParams += `&companyName=${encodeURIComponent(
            filters.companyName
          )}`;
        if (filters.fullName)
          queryParams += `&fullName=${encodeURIComponent(filters.fullName)}`;
        if (filters.email)
          queryParams += `&email=${encodeURIComponent(filters.email)}`;
        if (filters.teamName)
          queryParams += `&teamName=${encodeURIComponent(filters.teamName)}`;
        if (filters.status)
          queryParams += `&status=${encodeURIComponent(filters.status)}`;
        if (filters.startDate)
          queryParams += `&startDate=${encodeURIComponent(filters.startDate)}`;
        if (filters.endDate)
          queryParams += `&endDate=${encodeURIComponent(filters.endDate)}`;
        if (filters.clickable) {
          queryParams += `&clickable=${encodeURIComponent(filters.clickable)}`;
        }
      }
      const response = await apiRequest(`/pay/in/details?${queryParams}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      if (!response) {
        throw new Error("payment transactions are not fetched");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  getAllPayOutTransactions: async (
    token: string,
    page: number,
    filters?: PayOutFilters
  ) => {
    try {
      let queryParams = `page=${page}`;
      if (filters) {
        if (filters.fullName)
          queryParams += `&fullName=${encodeURIComponent(filters.fullName)}`;
        if (filters.status)
          queryParams += `&status=${encodeURIComponent(filters.status)}`;
        if (filters.hyiId)
          queryParams += `&hyiId=${encodeURIComponent(filters.hyiId)}`;
        if (filters.startDate)
          queryParams += `&startDate=${encodeURIComponent(filters.startDate)}`;
        if (filters.endDate)
          queryParams += `&endDate=${encodeURIComponent(filters.endDate)}`;
        if (filters.paymentRequestId)
          queryParams += `&paymentRequestId=${encodeURIComponent(
            filters.paymentRequestId
          )}`;
        if (filters.clickable) {
          queryParams += `&clickable=${encodeURIComponent(filters.clickable)}`;
        }
      }
      const response = await apiRequest(`/pay/out/details?${queryParams}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      if (!response) {
        throw new Error("payment transactions are not fetched");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  getAllTransactions: async (
    token: string,
    page: number,
    filters?: AllTransactionFilters
  ) => {
    try {
      let queryParams = `page=${page}`;
      if (filters) {
        if (filters.type)
          queryParams += `&type=${encodeURIComponent(filters.type)}`;
        if (filters.hyiId)
          queryParams += `&hyiId=${encodeURIComponent(filters.hyiId)}`;
        if (filters.fullName)
          queryParams += `&fullName=${encodeURIComponent(filters.fullName)}`;
        if (filters.email)
          queryParams += `&email=${encodeURIComponent(filters.email)}`;
        if (filters.companyName)
          queryParams += `&companyName=${encodeURIComponent(
            filters.companyName
          )}`;
        if (filters.teamName)
          queryParams += `&teamName=${encodeURIComponent(filters.teamName)}`;
        if (filters.startDate)
          queryParams += `&startDate=${encodeURIComponent(filters.startDate)}`;
        if (filters.endDate)
          queryParams += `&endDate=${encodeURIComponent(filters.endDate)}`;
        if (filters.status)
          queryParams += `&status=${encodeURIComponent(filters.status)}`;
        if (filters.clickable) {
          queryParams += `&clickable=${encodeURIComponent(filters.clickable)}`;
        }
      }
      const response = await apiRequest(`/all/transactions?${queryParams}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      if (!response) {
        throw new Error("All transactions are not fetched");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
};
