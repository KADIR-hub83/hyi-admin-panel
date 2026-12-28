import { apiRequest } from "@/lib/services/api";
import { secondayApiRequest } from "@/lib/services/secondaryApi";
const BASE_URL = process.env.NEXT_PUBLIC_API_URL;

type CompanyFilters = {
  hyiId?: string;
  name?: string;
  email?: string;
  companyOpStatus?: string;
  registedAtFrom?: string;
  registedAtTo?: string;
  userType?: string;
  clickable?: string;
  startDate?: string;
  endDate?: string;
  isOtpVerified?: string | boolean;
  country?: string | string[];
  organizationFromIndex?: number;
  export?: boolean;
  phoneNumber?: string;
};

export const companyApi = {
  getAllOnboardingCompleteCompanies: async (
    token: string,
    page: number,
    filters?: CompanyFilters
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
        if (filters.registedAtFrom)
          queryParams += `&registedAtFrom=${encodeURIComponent(
            filters.registedAtFrom
          )}`;
        if (filters.registedAtTo)
          queryParams += `&registedAtTo=${encodeURIComponent(
            filters.registedAtTo
          )}`;
        if (filters.userType)
          queryParams += `&userType=${encodeURIComponent(filters.userType)}`;
        if (filters.companyOpStatus)
          queryParams += `&companyOpStatus=${encodeURIComponent(
            filters.companyOpStatus
          )}`;
        if (filters.country) {
          const countryParam = Array.isArray(filters.country)
            ? filters.country.join(",")
            : filters.country;
          queryParams += `&country=${encodeURIComponent(countryParam)}`;
        }
        if (filters.phoneNumber)
          queryParams += `&phoneNumber=${encodeURIComponent(
            filters.phoneNumber
          )}`;
        if (filters.export)
          queryParams += `&export=${encodeURIComponent(filters.export)}`;
        if (filters.clickable)
          queryParams += `&clickable=${encodeURIComponent(filters.clickable)}`;
      }
      if (filters?.export === true) {
        const response = await fetch(`${BASE_URL}/companies?${queryParams}`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
        if (!response.ok) {
          throw new Error("Export request failed");
        }
        return await response.blob(); // Return blob for file download
      } else {
        const response = await apiRequest(`/companies?${queryParams}`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
        if (!response) {
          throw new Error("Companies are not fetched");
        }
        return response;
      }
    } catch (error) {
      throw error;
    }
  },
  getAllOnboardingIncompleteCompanies: async (
    token: string,
    page: number,
    filters?: CompanyFilters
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
        if (filters.phoneNumber)
          queryParams += `&phoneNumber=${encodeURIComponent(
            filters.phoneNumber
          )}`;
        if (filters.registedAtFrom)
          queryParams += `&registedAtFrom=${encodeURIComponent(
            filters.registedAtFrom
          )}`;
        if (filters.registedAtTo)
          queryParams += `&registedAtTo=${encodeURIComponent(
            filters.registedAtTo
          )}`;
        if (filters.userType)
          queryParams += `&userType=${encodeURIComponent(filters.userType)}`;
        if (filters.companyOpStatus)
          queryParams += `&companyOpStatus=${encodeURIComponent(
            filters.companyOpStatus
          )}`;
        if (filters.country) {
          const countryParam = Array.isArray(filters.country)
            ? filters.country.join(",")
            : filters.country;
          queryParams += `&country=${encodeURIComponent(countryParam)}`;
        }
        if (filters.isOtpVerified)
          queryParams += `&isOtpVerified=${encodeURIComponent(
            filters.isOtpVerified
          )}`;
        if (filters.organizationFromIndex)
          queryParams += `&organizationFromIndex=${encodeURIComponent(
            filters.organizationFromIndex
          )}`;
        if (filters.export)
          queryParams += `&export=${encodeURIComponent(filters.export)}`;
        if (filters.clickable)
          queryParams += `&clickable=${encodeURIComponent(filters.clickable)}`;
      }
      if (filters?.export === true) {
        const response = await fetch(
          `${BASE_URL}/onboarding-incomplete-companies?${queryParams}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );
        if (!response.ok) {
          throw new Error("Export request failed");
        }
        return await response.blob(); // Return the export file as a blob
      } else {
        const response = await apiRequest(
          `/onboarding-incomplete-companies?${queryParams}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );
        if (!response) {
          throw new Error("Companies are not fetched");
        }
        return response;
      }
    } catch (error) {
      throw error;
    }
  },
  getAllTotalCompanies: async (
    token: string,
    page: number,
    filters?: CompanyFilters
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
        if (filters.phoneNumber)
          queryParams += `&phoneNumber=${encodeURIComponent(
            filters.phoneNumber
          )}`;
        if (filters.registedAtFrom)
          queryParams += `&registedAtFrom=${encodeURIComponent(
            filters.registedAtFrom
          )}`;
        if (filters.registedAtTo)
          queryParams += `&registedAtTo=${encodeURIComponent(
            filters.registedAtTo
          )}`;
        if (filters.userType)
          queryParams += `&userType=${encodeURIComponent(filters.userType)}`;
        if (filters.companyOpStatus)
          queryParams += `&companyOpStatus=${encodeURIComponent(
            filters.companyOpStatus
          )}`;
        if (filters.isOtpVerified)
          queryParams += `&isOtpVerified=${encodeURIComponent(
            filters.isOtpVerified
          )}`;
        if (filters.organizationFromIndex)
          queryParams += `&organizationFromIndex=${encodeURIComponent(
            filters.organizationFromIndex
          )}`;
        if (filters.country) {
          const countryParam = Array.isArray(filters.country)
            ? filters.country.join(",")
            : filters.country;
          queryParams += `&country=${encodeURIComponent(countryParam)}`;
        }
        if (filters.export)
          queryParams += `&export=${encodeURIComponent(filters.export)}`;
        if (filters.clickable)
          queryParams += `&clickable=${encodeURIComponent(filters.clickable)}`;
      }
      if (filters?.export === true) {
        const response = await fetch(
          `${BASE_URL}/total/company-registrations?${queryParams}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );
        if (!response.ok) {
          throw new Error("Export request failed");
        }
        return await response.blob(); // Return blob for file download
      } else {
        const response = await apiRequest(
          `/total/company-registrations?${queryParams}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );
        if (!response) {
          throw new Error("Companies are not fetched");
        }
        return response;
      }
    } catch (error) {
      throw error;
    }
  },
  getCompany: async ({ userId }: { userId: string }) => {
    try {
      const response = await apiRequest(`/company/${userId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (!response) {
        throw new Error("company is not fetched");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  deleteCompany: async ({ userId }: { userId: string }) => {
    const response = await apiRequest(`/company/${userId}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (!response) {
      throw new Error("Failed to delete company.");
    }
    return response;
  },
  createCompanyFeedback: async (data: {
    companyId: string;
    feedback: string;
    followupDate?: string;
    companyOpStatus?: string;
  }) => {
    try {
      return await apiRequest("/create/companyOp-feedback", {
        method: "POST",
        body: JSON.stringify(data),
      });
    } catch (error) {
      throw error;
    }
  },
  getCompanyFeedback: async ({ userId }: { userId: string }) => {
    try {
      const response = await apiRequest(`/companyOp-feedback/${userId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response) {
        throw new Error("user data is not found");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  addCompanyProfile: async (data: {
    userId: string;
    type: string;
    companyName: string;
    phoneNumber?: string;
    website: string;
    industryType: string;
    businessType: string;
    companyType: string;
    designation: string;
    projectScale: string;
    country: string;
    address: string;
    tin?: string;
    companyPermanentAccountNumber?: string;
    aadharCard?: string;
    panCard?: string;
    timeZonePreferences: string;
    organizationOnboadCompleted: boolean;
  }) => {
    try {
      return await apiRequest("/add/company/profile", {
        method: "POST",
        body: JSON.stringify(data),
      });
    } catch (error) {
      throw error;
    }
  },
  getCompanyOnboardingTypes: async (queryType: string, searchTerm: string) => {
    try {
      const query = `/company/meta?q=${encodeURIComponent(
        queryType
      )}&search=${encodeURIComponent(searchTerm)}`;
      return await secondayApiRequest(query);
    } catch (error) {
      throw error;
    }
  },
  getDesignations: async (query: string) => {
    try {
      const response = await apiRequest(`/designations?q=${query}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (!response) {
        throw new Error("Designations are not fetched");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
};
