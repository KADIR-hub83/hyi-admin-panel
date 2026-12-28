import { apiRequest } from "@/lib/services/api";
import { secondayApiRequest } from "./secondaryApi";
const BASE_URL = process.env.NEXT_PUBLIC_API_URL;
const SECONDARY_BASE_URL = process.env.NEXT_PUBLIC_API_URL_SECONDARY;

interface Experience {
  companyName: string;
  designation: string;
  workSince: string;
  workTill: string;
  currentlyWorking: boolean;
}

interface SalaryInfo {
  currency: string;
  price: string;
}

interface Preference {
  desiredSalary?: SalaryInfo;
  desiredSalaryPerMonth?: SalaryInfo;
  availableHours?: {
    from: string;
    to: string;
  };
  employmentPreference?: string;
  preferredWorkOn?: string;
  preferredLanguage?: string;
  hoursPerWeek?: string;
  workPreference?: string[];
}

interface TechnicalSkill {
  _id?: string;
  skill: string;
  experience: string;
}

interface Education {
  _id?: string;
  university: string;
  degree: string;
  specialization: string;
  passingOutYear: string;
}

interface Project {
  projectTitle: string;
  year: string;
  projectLink: string;
  technicalSkillUsed: string[];
  projectDescription: string;
}

interface Certification {
  _id?: string;
  title: string;
  issuedBy: string;
  issuedDate: string | null;
  website: string;
  uploadCertificate: string | null;
}

interface Language {
  _id?: string;
  language: string;
  proficiency: string;
}

interface TalentFormData {
  _id?: string;
  fullName: string;
  phoneNumber: string;
  email: string;
  hyiId?: string;
  profilePicture?: string | null;
  profileSummary?: string;
  dateOfBirth: string;
  gender: string;
  country: string;
  city: string;
  talentOpStatus: string;
  talentRating?: number;
  walletBalance?: number;
  github?: string;
  linkedin?: string;
  portfolio?: string;
  preference: Preference;
  experience: Experience[];
  technicalSkills: TechnicalSkill[];
  otherSkills: string[];
  projects: Project[];
  education: Education[];
  certification: Certification[];
  languages: Language[];
}

type TalentFilters = {
  hyiId?: string;
  name?: string;
  email?: string;
  talentOpStatus?: string;
  registedAtFrom?: string;
  registedAtTo?: string;
  clickable?: string;
  phoneNumber?: string;
  country?: string | string[];
  countryCode?: string | string[];
  city?: string | string[];
  experienceFrom?: number;
  experienceTo?: number;
  designation?: string | string[];
  gender?: string;
  employmentPreference?: string;
  technicalSkills?: string[];
  timeZone?: string | string[];
  salaryFrom?: string;
  salaryTo?: string;
  salaryPerMonthFrom?: string;
  salaryPerMonthTo?: string;
  isOtpVerified?: string;
  talentFormIndex?: number;
  followupDateFrom?: string;
  followupDateTo?: string;
};

type ExportTalentFilters = {
  registedAtFrom?: string;
  registedAtTo?: string;
};

export const talentApi = {
  getAllOnboardingCompleteTalents: async (
    token: string,
    page: number,
    filters: TalentFilters & { export?: boolean }
  ) => {
    const queryParts: string[] = [];
    // Add pagination only if not exporting
    if (!filters.export) {
      queryParts.push(`page=${page}`);
    }
    // Add all filter parameters manually
    Object.entries(filters).forEach(([key, value]) => {
      if (
        value !== undefined &&
        value !== null &&
        value.toString().trim() !== ""
      ) {
        queryParts.push(`${key}=${value}`);
      }
    });
    const queryString = queryParts.join("&");
    const url = `${BASE_URL}/talents?${queryString}`;
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });
    if (!response.ok) {
      throw new Error("Failed to fetch talents");
    }
    if (filters.export) {
      return response.blob();
    }
    return response.json();
  },
  getTotalTalents: async (
    token: string,
    page: number,
    filters: TalentFilters & { export?: boolean } = {}
  ) => {
    try {
      const queryParts: string[] = [];
      if (!filters.export) {
        queryParts.push(`page=${page}`);
      }
      Object.entries(filters).forEach(([key, value]) => {
        if (
          value !== undefined &&
          value !== null &&
          value.toString().trim() !== ""
        ) {
          queryParts.push(`${key}=${value}`);
        }
      });
      const queryString = queryParts.join("&");
      const url = `${BASE_URL}/total/talent-registrations?${queryString}`;
      const headers = {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      };
      if (filters.export) {
        const response = await fetch(url, { method: "GET", headers });
        if (!response.ok) {
          throw new Error("Export request failed");
        }
        return await response.blob();
      } else {
        const response = await apiRequest(
          `/total/talent-registrations?${queryString}`,
          {
            method: "GET",
            headers,
          }
        );
        if (!response) {
          throw new Error("Total Talents are not fetched");
        }
        return response;
      }
    } catch (error) {
      throw error;
    }
  },
  getAllOnboardingIncompleteTalents: async (
    token: string,
    page: number,
    filters: TalentFilters & { export?: boolean } = {}
  ) => {
    try {
      const queryParts: string[] = [];
      if (!filters.export) {
        queryParts.push(`page=${page}`);
      }
      Object.entries(filters).forEach(([key, value]) => {
        if (
          value !== undefined &&
          value !== null &&
          value.toString().trim() !== ""
        ) {
          queryParts.push(`${key}=${value}`);
        }
      });
      const queryString = queryParts.join("&");
      const url = `${BASE_URL}/onboarding-incomplete-talents?${queryString}`;
      const headers = {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      };
      if (filters.export) {
        const response = await fetch(url, { method: "GET", headers });
        if (!response.ok) {
          throw new Error("Export request failed");
        }
        return await response.blob();
      } else {
        const response = await apiRequest(
          `/onboarding-incomplete-talents?${queryString}`,
          {
            method: "GET",
            headers,
          }
        );
        if (!response) {
          throw new Error("Onboarding Incomplete Talents are not fetched");
        }
        return response;
      }
    } catch (error) {
      throw error;
    }
  },
  getUserData: async (token: string) => {
    try {
      const response = await apiRequest(`/get-user-data`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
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
  editUserData: async (data: FormData) => {
    try {
      const response = await apiRequest(`/edit-user-data`, {
        method: "POST",
        body: data,
      });
      if (!response) {
        throw new Error("user data is not found");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  getTalent: async ({ userId }: { userId: string }) => {
    try {
      const response = await apiRequest(`/talent/${userId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (!response) {
        throw new Error("Talents are not fetched");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  updateTalent: async ({
    userId,
    data,
  }: {
    userId: string;
    data: TalentFormData;
  }) => {
    try {
      const response = await apiRequest(`/talent/${userId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      if (!response) {
        throw new Error("Talent could not be updated");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  deleteTalent: async ({ userId }: { userId: string }) => {
    const response = await apiRequest(`/talent/${userId}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (!response) {
      throw new Error("Failed to delete talent.");
    }
    return response;
  },
  createTalentFeedback: async (data: {
    talentId: string;
    feedback: string;
    followupDate?: string;
    talentOpStatus?: string;
  }) => {
    try {
      return await apiRequest("/create/talentOp-feedback", {
        method: "POST",
        body: JSON.stringify(data),
      });
    } catch (error) {
      throw error;
    }
  },
  getTalentFeedback: async ({ userId }: { userId: string }) => {
    try {
      const response = await apiRequest(`/talentOp-feedback/${userId}`, {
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
  getTalentWalletHistory: async ({ userId }: { userId: string }) => {
    try {
      const response = await apiRequest(`/talent/wallet/history/${userId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (!response) {
        throw new Error("wallet history is not found");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  getTalentTaskHistory: async ({ userId }: { userId: string }) => {
    try {
      const response = await apiRequest(`/talent/task/history/${userId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (!response) {
        throw new Error("task history is not found");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  getTalentProjectHistory: async ({ userId }: { userId: string }) => {
    try {
      const response = await apiRequest(`/talent/project/history/${userId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (!response) {
        throw new Error("project history is not found");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  getTalentAssessmentHistory: async ({ userId }: { userId: string }) => {
    try {
      const response = await apiRequest(
        `/talent/assessment/history/${userId}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      if (!response) {
        throw new Error("assessment history is not found");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  getTalentTeamHistory: async ({ userId }: { userId: string }) => {
    try {
      const response = await apiRequest(`/talent/team/history/${userId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (!response) {
        throw new Error("team history is not found");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  getTalentInternationalDetails: async ({ userId }: { userId: string }) => {
    try {
      const response = await apiRequest(
        `/talent/international/details/${userId}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      if (!response) {
        throw new Error("International details is not found");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  getTalentExportData: async (filters?: ExportTalentFilters) => {
    const queryParams = new URLSearchParams();
    if (filters?.registedAtFrom)
      queryParams.append("registedAtFrom", filters.registedAtFrom);
    if (filters?.registedAtTo)
      queryParams.append("registedAtTo", filters.registedAtTo);
    const queryString = queryParams.toString();
    const response = await fetch(
      `${BASE_URL}/download/talents${queryString ? `?${queryString}` : ""}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    if (!response.ok) {
      const text = await response.text();
      throw new Error(text || "Export failed");
    }
    const text = await response.text();
    if (!text.trim().startsWith("HyiId")) {
      throw new Error("Unexpected response format");
    }
    const blob = new Blob([text], { type: "text/csv" });
    return blob;
  },
  getPublicTalent: async (userId: string) => {
    try {
      const response = await secondayApiRequest(
        `/get-talent-public-profile/${userId}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      return {
        firstName: response.firstName || "",
        lastName: response.lastName || "",
        fullName: response.fullName || "",
        middleName: response.middleName || "",
        gender: response.gender || "",
        dateOfBirth: response.dateOfBirth || "",
        user: response.user || "",
        profilePicture: response.profilePicture || "",
        phoneNumber: response.phoneNumber || "",
        country: response.country || "",
        city: response.city || "",
        profileSummary: response.profileSummary || "",
        resume: response.resume || "",
        technicalSkills: response.technicalSkills || "",
        latestDesignation: response.latestDesignation || "",
        otherSkills: response.otherSkills || "",
        experience: response.experience || "",
        preference: response.preference || "",
        projects: response.projects || "",
        education: response.education || "",
        certification: response.certification || "",
        languages: response.languages || "",
        socialLinks: {
          github: response.github || "",
          linkedin: response.linkedin || "",
          portfolio: response.portfolio || "",
        },
      };
    } catch (error) {
      throw error;
    }
  },
  downloadResumes: async (jobseekerIds: string[]) => {
    try {
      const response = await fetch(`${SECONDARY_BASE_URL}/download-resumes`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ jobseekerIds }),
      });
      if (!response.ok) {
        const contentType = response.headers.get("Content-Type") || "";
        if (contentType.includes("application/json")) {
          const errorData = await response.json();
          throw new Error(errorData.message || "Failed to download resumes");
        } else {
          const errorText = await response.text();
          throw new Error(
            `HTTP error! status: ${response.status} - ${errorText}`
          );
        }
      }
      // Get file name from response header or assign default
      const contentDisposition = response.headers.get("content-disposition");
      let originalFilename = "resumes.zip";
      if (contentDisposition) {
        const match = contentDisposition.match(/filename="?(.+?)"?$/);
        if (match && match[1]) {
          originalFilename = match[1];
        }
      }
      // Add date-time suffix
      const now = new Date();
      const timestamp = now
        .toISOString()
        .replace(/[-:]/g, "")
        .replace(/\..+/, "")
        .replace("T", "_");
      const dotIndex = originalFilename.lastIndexOf(".");
      const filenameWithTimestamp =
        dotIndex !== -1
          ? `${originalFilename.slice(
              0,
              dotIndex
            )}_${timestamp}${originalFilename.slice(dotIndex)}`
          : `${originalFilename}_${timestamp}`;

      const blob = await response.blob();
      if (blob.size === 0) {
        throw new Error("Downloaded file is empty");
      }
      // Check if single file or zip
      const contentType = blob.type;
      const isZip = contentType === "application/zip";
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      // If only one file is requested and response is not a zip
      if (jobseekerIds.length === 1 && !isZip) {
        // Derive file extension from MIME type
        const mimeToExt: Record<string, string> = {
          "application/pdf": ".pdf",
          "application/msword": ".doc",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
            ".docx",
          "application/octet-stream": ".bin", // fallback
        };
        const ext = mimeToExt[contentType] || "";
        link.download = `resume_${timestamp}${ext}`;
      } else {
        // Zip file with timestamp
        link.download = filenameWithTimestamp;
      }
      link.style.display = "none";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      return { success: true, filename: link.download };
    } catch (error) {
      console.error("Download failed with error:", error);
      throw error;
    }
  },
};
