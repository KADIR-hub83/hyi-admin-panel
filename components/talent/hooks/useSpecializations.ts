import { useState, useEffect } from "react";
import { dataManagementApi } from "@/lib/services/dataManagementApi";
import type { Specialization } from "@/components/talent/types/talent.types";

export const useSpecializations = () => {
  const [specializations, setSpecializations] = useState<Specialization[]>([]);
  const [specializationSearchQuery, setSpecializationSearchQuery] =
    useState("");
  const [specializationOpen, setSpecializationOpen] = useState<{
    [key: number]: boolean;
  }>({});

  useEffect(() => {
    const fetchSpecializations = async () => {
      try {
        const data =
          specializationSearchQuery.length >= 2
            ? await dataManagementApi.getAllSpecializations(
                specializationSearchQuery
              )
            : await dataManagementApi.getAllSpecializations("");

        if (data?.success) {
          setSpecializations(data.data);
        } else {
          setSpecializations([]);
        }
      } catch (error) {
        console.error("Error fetching specializations:", error);
        setSpecializations([]);
      }
    };

    fetchSpecializations();
  }, [specializationSearchQuery]);

  return {
    specializations,
    specializationSearchQuery,
    setSpecializationSearchQuery,
    specializationOpen,
    setSpecializationOpen,
  };
};
