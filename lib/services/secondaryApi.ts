import { API_MESSAGES } from "@/lib/config/messages";
import { getCookie, removeCookie } from "@/lib/cookies";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL_SECONDARY;

interface UserProfile {
  fullName: string;
  email: string;
  bio: string;
  title: string;
  location: string;
  avatar: string | null; // Allow both string (URL) and null
}

const DUMMY_DATA: { profile: UserProfile } = {
  profile: {
    fullName: "John Doe",
    email: "john.doe@example.com",
    bio: "Senior Software Engineer with 5+ years of experience in full-stack development",
    title: "Senior Software Engineer",
    location: "San Francisco, CA",
    avatar: null,
  },
};

// Helper function to simulate API delay
const simulateDelay = () => new Promise((resolve) => setTimeout(resolve, 800));

// Helper function to clear auth data and redirect to login
function clearAuthAndRedirect() {
  localStorage.removeItem("token");
  sessionStorage.clear();
  removeCookie("token");
  if (typeof window !== "undefined") {
    window.location.href = "/login";
  }
}

// Helper function to handle API responses
async function handleResponse(response: Response) {
  let errorData;
  try {
    errorData = await response.json();
  } catch {
    errorData = {};
  }

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      clearAuthAndRedirect();
      // Still throw an error for the calling code to handle
      const error = new Error(API_MESSAGES.SESSION_EXPIRED.description);
      error.name = response.status.toString();
      throw error;
    }

    // Use the API's error message if available, otherwise use our default messages
    const errorMessage =
      errorData.message ||
      (() => {
        switch (response.status) {
          case 400:
            return API_MESSAGES.VALIDATION_ERROR.description;
          case 401:
            return API_MESSAGES.SESSION_EXPIRED.description;
          case 403:
            return API_MESSAGES.ACCESS_DENIED.description;
          case 404:
            return API_MESSAGES.NOT_FOUND.description;
          case 500:
            return API_MESSAGES.SERVER_ERROR.description;
          default:
            return API_MESSAGES.UNKNOWN_ERROR.description;
        }
      })();

    const error = new Error(errorMessage);
    error.name = response.status.toString();
    throw error;
  }

  return errorData;
}

export async function secondayApiRequest(
  endpoint: string,
  options: RequestInit = {}
) {
  const defaultHeaders: Record<string, string> = {
    Accept: "application/json",
  };

  if (!(options.body instanceof FormData)) {
    defaultHeaders["Content-Type"] = "application/json";
  }

  const token = getCookie("token");
  if (token) {
    defaultHeaders["Authorization"] = `Bearer ${token}`;
  }

  const config: RequestInit = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  };

  try {
    // For development: return dummy data instead of making actual API calls
    if (process.env.NODE_ENV === "development") {
      await simulateDelay();

      switch (endpoint) {
        case "/user/profile":
          if (options.method === "PUT") {
            const updateData = JSON.parse(options.body as string);
            DUMMY_DATA.profile = { ...DUMMY_DATA.profile, ...updateData };
            return DUMMY_DATA.profile;
          }
          return DUMMY_DATA.profile;

        case "/user/avatar":
          if (options.method === "DELETE") {
            DUMMY_DATA.profile.avatar = null;
            return { success: true };
          }
          if (options.method === "POST" && options.body instanceof FormData) {
            DUMMY_DATA.profile.avatar = "https://example.com/dummy-avatar.jpg";
            return { avatar: DUMMY_DATA.profile.avatar };
          }
          break;
      }
    }

    const response = await fetch(`${BASE_URL}${endpoint}`, config);
    return await handleResponse(response);
  } catch (error) {
    if (error instanceof Error) {
      // Network or connection errors
      if (error.message === "Failed to fetch") {
        throw new Error(API_MESSAGES.NETWORK_ERROR.description);
      }
      if (error.message === "Invalid token.") {
        clearAuthAndRedirect();
      }
      // Re-throw API errors with their original message
      throw error;
    }
    // Unknown errors
    throw new Error(API_MESSAGES.UNKNOWN_ERROR.description);
  }
}
