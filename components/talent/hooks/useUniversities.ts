import { useState, useEffect } from "react";
import { dataManagementApi } from "@/lib/services/dataManagementApi";
import type { UniversityOption } from "@/components/talent/types/talent.types";

export const useUniversities = () => {
  const [universities, setUniversities] = useState<UniversityOption[]>([]);
  const [universitySearchQuery, setUniversitySearchQuery] = useState("");
  const [universityOpen, setUniversityOpen] = useState<{ [key: number]: boolean }>({});

  useEffect(() => {
    const fetchUniversities = async () => {
      try {
        let data;
        if (universitySearchQuery?.length >= 2) {
          data = await dataManagementApi.getAllUniversities(universitySearchQuery);
        } else {
          data = await dataManagementApi.getAllUniversities("");
        }

        if (data?.success) {
          setUniversities(data.data);
        } else {
          setUniversities([]);
        }
      } catch (error) {
        console.error("Error fetching universities:", error);
        setUniversities([]);
      }
    };

    fetchUniversities();
  }, [universitySearchQuery]);

  return {
    universities,
    universitySearchQuery,
    setUniversitySearchQuery,
    universityOpen,
    setUniversityOpen,
  };
};
