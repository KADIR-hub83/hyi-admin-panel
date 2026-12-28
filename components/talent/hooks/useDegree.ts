import { useState, useEffect } from "react";
import { dataManagementApi } from "@/lib/services/dataManagementApi";
import type { Degree } from "@/components/talent/types/talent.types";

export const useDegrees = () => {
  const [degrees, setDegrees] = useState<Degree[]>([]);
  const [degreeSearchQuery, setDegreeSearchQuery] = useState("");
  const [degreeOpen, setDegreeOpen] = useState<{ [key: number]: boolean }>({});

  useEffect(() => {
    const fetchDegrees = async () => {
      try {
        const data =
          degreeSearchQuery.length >= 2
            ? await dataManagementApi.getAllDegrees(degreeSearchQuery)
            : await dataManagementApi.getAllDegrees("");

        if (data?.success) {
          setDegrees(data.data);
        } else {
          setDegrees([]);
        }
      } catch (error) {
        console.error("Error fetching degrees:", error);
        setDegrees([]);
      }
    };

    fetchDegrees();
  }, [degreeSearchQuery]);

  return {
    degrees,
    degreeSearchQuery,
    setDegreeSearchQuery,
    degreeOpen,
    setDegreeOpen,
  };
};
