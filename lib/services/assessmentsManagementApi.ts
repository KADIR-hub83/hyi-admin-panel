import { apiRequest } from "@/lib/services/api";

interface TransformedQuestion {
  questionText: string;
  options: string[];
  correctAnswer: string;
  difficultyLevel: string;
  skillsRequired: string[];
}

export const assessmentManagementApi = {
  getAllAssessments: async (skills: string[], page: number) => {
    try {
      const queryParams = new URLSearchParams();
      if (skills.length > 0) {
        queryParams.append("skills", skills.join(","));
      }
      queryParams.append("page", page.toString());
      const response = await apiRequest(
        `/all/assessments?${queryParams.toString()}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      if (!response) {
        throw new Error("Assessments are not fetched");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  addAssessment: async (data: FormData) => {
    const response = await apiRequest(`/assessments`, {
      method: "POST",
      body: data,
    });
    if (!response) {
      throw new Error("Failed to add assessments.");
    }
    return response;
  },
  updateAssessment: async (
    id: string,
    data:
      | {
          testName: string;
          testDescription: string;
          totalQuestions: number;
          totalMarks: number;
          timeAllotted: number;
          skillsRequired: string[];
        }
      | FormData
  ) => {
    try {
      if (data instanceof FormData) {
        return await apiRequest(`/assessments/${id}`, {
          method: "PUT",
          body: data,
        });
      } else {
        return await apiRequest(`/assessments/${id}`, {
          method: "PUT",
          body: JSON.stringify(data),
        });
      }
    } catch (error) {
      throw error;
    }
  },
  deleteAssessment: async (id: string) => {
    const response = await apiRequest(`/assessments/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (!response) {
      throw new Error("Failed to delete assessment.");
    }
    return response;
  },
  getAllQuestions: async (skills: string, page: number) => {
    try {
      const queryParams = new URLSearchParams();
      if (skills.trim()) {
        queryParams.append("skills", skills.trim());
      }
      queryParams.append("page", page.toString());
      const response = await apiRequest(
        `/questions/by-skill?${queryParams.toString()}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      if (!response) {
        throw new Error("Questions are not fetched");
      }
      return response;
    } catch (error) {
      throw error;
    }
  },
  addQuestion: async (
    data: {
      questionText: string;
      options: string[];
      correctAnswer: string;
      difficultyLevel: string;
      skillsRequired: string[];
    }[]
  ) => {
    const response = await apiRequest(`/questions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
    if (!response) {
      throw new Error("Failed to add questions.");
    }
    return response;
  },
  updateQuestion: async (
    id: string,
    data: {
      questionText: string;
      options: string[];
      correctAnswer: string;
      difficultyLevel: string;
      skillsRequired: string[];
    }
  ) => {
    try {
      return await apiRequest(`/questions/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      });
    } catch (error) {
      throw error;
    }
  },
  deleteQuestion: async (id: string) => {
    const response = await apiRequest(`/questions/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (!response) {
      throw new Error("Failed to delete question.");
    }
    return response;
  },
  bulkUploadQuestions: async (data: TransformedQuestion[]) => {
    const response = await apiRequest(`/questions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
    if (!response) {
      throw new Error("Failed to upload questions.");
    }
    return response;
  },
};
