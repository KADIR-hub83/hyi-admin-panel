import { useState, useEffect } from "react";
import { dataManagementApi } from "@/lib/services/dataManagementApi";
import type { Skill } from "@/components/talent/types/talent.types";

export const useSkills = () => {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [skillSearchQuery, setSkillSearchQuery] = useState("");
  const [skillOpen, setSkillOpen] = useState(false);

  useEffect(() => {
    const fetchSkills = async () => {
      try {
        const query = skillSearchQuery.length >= 2 ? skillSearchQuery : "";
        const data = await dataManagementApi.getAllSkills(query);

        if (data?.success) {
          setSkills(data.data);
        } else {
          setSkills([]);
        }
      } catch (error) {
        console.error("Error fetching skills:", error);
        setSkills([]);
      }
    };

    fetchSkills();
  }, [skillSearchQuery]);

  return {
    skills,
    skillSearchQuery,
    setSkillSearchQuery,
    skillOpen,
    setSkillOpen,
  };
};
