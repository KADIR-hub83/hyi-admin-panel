import { useState, useEffect } from "react";
import { dataManagementApi } from "@/lib/services/dataManagementApi";
import type { Designation } from "@/components/talent/types/talent.types";

export const useDesignations = () => {
  const [designations, setDesignations] = useState<Designation[]>([]);
  const [designationSearchQuery, setDesignationSearchQuery] = useState("");
  const [designationOpen, setDesignationOpen] = useState<{
    [key: number]: boolean;
  }>({});

  useEffect(() => {
    const fetchDesignations = async () => {
      try {
        const filters =
          designationSearchQuery.length >= 2
            ? { designation: designationSearchQuery }
            : {};

        const data = await dataManagementApi.getAllDesignations(1, filters); // Page 1 as default

        if (data?.success) {
          setDesignations(data.data);
        } else {
          setDesignations([]);
        }
      } catch (error) {
        console.error("Error fetching designations:", error);
        setDesignations([]);
      }
    };

    fetchDesignations();
  }, [designationSearchQuery]);

  return {
    designations,
    designationSearchQuery,
    setDesignationSearchQuery,
    designationOpen,
    setDesignationOpen,
  };
};

export const useSingleDesignations = () => {
  const [designations, setDesignations] = useState<Designation[]>([]);
  const [designationSearchQuery, setDesignationSearchQuery] = useState("");
  const [designationOpen, setDesignationOpen] = useState(false);

  useEffect(() => {
    const fetchDesignations = async () => {
      try {
        const filters =
          designationSearchQuery.length >= 2
            ? { designation: designationSearchQuery }
            : {};

        const data = await dataManagementApi.getAllDesignations(1, filters); // Page 1 as default

        if (data?.success) {
          setDesignations(data.data);
        } else {
          setDesignations([]);
        }
      } catch (error) {
        console.error("Error fetching designations:", error);
        setDesignations([]);
      }
    };

    fetchDesignations();
  }, [designationSearchQuery]);

  return {
    designations,
    designationSearchQuery,
    setDesignationSearchQuery,
    designationOpen,
    setDesignationOpen,
  };
};

