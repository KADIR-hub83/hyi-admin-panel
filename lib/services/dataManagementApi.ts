import { apiRequest } from "@/lib/services/api";
import { secondayApiRequest } from "./secondaryApi";

export const dataManagementApi = {
  //Designations
  getAllDesignations: async (
    page: number,
    filters?: { designation?: string; description?: string }
  ) => {
    try {
      const queryParams = new URLSearchParams();
      queryParams.append("page", page.toString());
      if (filters?.designation && filters.designation.trim()) {
        queryParams.append("q", filters.designation.trim());
      }
      const response = await apiRequest(
        `/designations?${queryParams.toString()}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      if (!response) {
        throw new Error("Designations are not fetched");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  addDesignation: async (data: {
    description: string;
    occupations: string[];
  }) => {
    try {
      return await apiRequest("/designation", {
        method: "POST",
        body: JSON.stringify(data),
      });
    } catch (error) {
      throw error;
    }
  },
  deleteDesignation: async (id: string) => {
    const response = await apiRequest(`/designation/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (!response) {
      throw new Error("Failed to delete designation.");
    }
    return response;
  },
  editDesignation: async (
    id: string,
    data: { description: string; occupations: string[] }
  ) => {
    try {
      return await apiRequest(`/designation/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      });
    } catch (error) {
      throw error;
    }
  },

  //Skills
  getAllSkills: async (query: string) => {
    try {
      const response = await apiRequest(`/skills?q=${query}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (!response) {
        throw new Error("Skills are not fetched");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  addSkill: async (data: { name: string }) => {
    try {
      return await apiRequest("/skill", {
        method: "POST",
        body: JSON.stringify(data),
      });
    } catch (error) {
      throw error;
    }
  },
  editSkill: async (id: string, data: { name: string }) => {
    try {
      return await apiRequest(`/skill/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      });
    } catch (error) {
      throw error;
    }
  },
  deleteSkill: async (id: string) => {
    const response = await apiRequest(`/skill/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (!response) {
      throw new Error("Failed to delete skill.");
    }
    return response;
  },

  //Languages
  getAllLanguages: async (query: string) => {
    try {
      const response = await apiRequest(`/get-languages?q=${encodeURIComponent(query)}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (!response) {
        throw new Error("Languages are not fetched");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  addLanguage: async (data: { name: string }[]) => {
    try {
      return await apiRequest("/language", {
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
  editLanguage: async (id: string, data: { name: string }) => {
    try {
      return await apiRequest(`/language/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      });
    } catch (error) {
      throw error;
    }
  },
  deleteLanguage: async (id: string) => {
    const response = await apiRequest(`/language/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (!response) {
      throw new Error("Failed to delete Language.");
    }
    return response;
  },

  //Degrees
  getAllDegrees: async (query: string) => {
    try {
      const response = await apiRequest(`/get-degrees?q=${encodeURIComponent(query)}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (!response) {
        throw new Error("Degrees are not fetched");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  addDegree: async (data: { degree_title: string }[]) => {
    try {
      return await apiRequest("/degree", {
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
  editDegree: async (id: string, data: { degree_title: string }) => {
    try {
      return await apiRequest(`/degree/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      });
    } catch (error) {
      throw error;
    }
  },
  deleteDegree: async (id: string) => {
    const response = await apiRequest(`/degree/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (!response) {
      throw new Error("Failed to delete degree.");
    }
    return response;
  },

  //Countries
  getAllCountries: async (country: string, code: string) => {
    try {
      const response = await apiRequest(
        `/country-cities?country=${country}&code=${code}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      if (!response) {
        throw new Error("Country cities are not fetched");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  addCountry: async (data: { name: string; iso2: string }) => {
    try {
      return await apiRequest("/country-cities", {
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
  editCountry: async (id: string, data: { name: string }) => {
    try {
      return await apiRequest(`/country-cities/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      });
    } catch (error) {
      throw error;
    }
  },
  deleteCountry: async (id: string) => {
    const response = await apiRequest(`/country-cities/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (!response) {
      throw new Error("Failed to delete country.");
    }
    return response;
  },

  //Cities
  getAllCountriesAndCities: async (
    country: string,
    code: string,
    city: string
  ) => {
    try {
      const response = await apiRequest(
        `/country-cities?country=${country}&code=${code}&city=${city}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      if (!response) {
        throw new Error("Country cities are not fetched");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  getAllCountriesList: async (query: string) => {
    try {
      const response = await secondayApiRequest(
        `/country-cities?country=${query}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      return response;
    } catch (error) {
      throw error;
    }
  },
  addCities: async (data: {
    name: string;
    iso2: string;
    cities: { name: string }[];
  }) => {
    try {
      return await apiRequest("/country-cities", {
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
  updateCities: async (
    id: string,
    data: { name: string; iso2: string; cities: { name: string }[] }
  ) => {
    try {
      return await apiRequest(`/country-cities/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
    } catch (error) {
      throw error;
    }
  },
  getAllCountryCodes: async (query: string) => {
    try {
      const response = await apiRequest(`/country-code?q=${query}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (!response) {
        throw new Error("Country codes are not fetched");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },

  //Roles
  getAllRoles: async (token: string) => {
    try {
      const response = await apiRequest("/get-user-types", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      if (!response) {
        throw new Error("Languages are not fetched");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  createRole: async (data: { name: string }) => {
    try {
      return await apiRequest("/create-user-type", {
        method: "POST",
        body: JSON.stringify(data),
      });
    } catch (error) {
      throw error;
    }
  },
  getRoleById: async ({ userId }: { userId: string }) => {
    try {
      const response = await apiRequest(`/get-user-type/${userId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (!response) {
        throw new Error("role is not fetched");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  deleteRole: async ({ userId }: { userId: string }) => {
    const response = await apiRequest(`/delete-user-type/${userId}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (!response) {
      throw new Error("Failed to delete role.");
    }
    return response;
  },
  editRole: async (
    data: {
      name: string;
    },
    userId: string
  ) => {
    try {
      return await apiRequest(`/update-user-type/${userId}`, {
        method: "PUT",
        body: JSON.stringify(data),
      });
    } catch (error) {
      throw error;
    }
  },

  //Specializations
  getAllSpecializations: async (query: string) => {
    try {
      const response = await apiRequest(`/specializations?q=${query}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (!response) {
        throw new Error("Specializations are not fetched");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  addSpecialization: async (data: { name: string }[]) => {
    try {
      return await apiRequest("/specialization", {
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
  editSpecializatione: async (id: string, data: { name: string }) => {
    try {
      return await apiRequest(`/specialization/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      });
    } catch (error) {
      throw error;
    }
  },
  deleteSpecialization: async (id: string) => {
    const response = await apiRequest(`/specialization/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (!response) {
      throw new Error("Failed to delete specialization.");
    }
    return response;
  },

  //Universities
  getAllUniversities: async (query: string) => {
    try {
      const response = await apiRequest(`/get-universities?q=${encodeURIComponent(query)}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (!response) {
        throw new Error("Universities are not fetched");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  addUniversity: async (data: { name: string }[]) => {
    try {
      return await apiRequest("/university", {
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
  editUniversity: async (id: string, data: { name: string }) => {
    try {
      return await apiRequest(`/university/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      });
    } catch (error) {
      throw error;
    }
  },
  deleteUniversity: async (id: string) => {
    const response = await apiRequest(`/university/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (!response) {
      throw new Error("Failed to delete university.");
    }
    return response;
  },

  //Time Zones
  getAllTimeZones: async (query: string) => {
    try {
      const response = await apiRequest(`/timeZones?q=${query}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (!response) {
        throw new Error("Time Zones are not fetched");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  addTimeZone: async (data: { name: string }[]) => {
    try {
      return await apiRequest("/timeZone", {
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
  editTimeZone: async (id: string, data: { name: string }) => {
    try {
      return await apiRequest(`/timeZone/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      });
    } catch (error) {
      throw error;
    }
  },
  deleteTimeZone: async (id: string) => {
    const response = await apiRequest(`/timeZone/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (!response) {
      throw new Error("Failed to delete timeZone.");
    }
    return response;
  },
};
