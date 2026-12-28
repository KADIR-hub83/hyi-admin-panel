import { useState, useEffect } from "react";
import { dataManagementApi } from "@/lib/services/dataManagementApi";
import type { LanguageOption } from "@/components/talent/types/talent.types";

export const useLanguages = () => {
  const [languages, setLanguages] = useState<LanguageOption[]>([]);
  const [languageSearchQuery, setLanguageSearchQuery] = useState("");
  const [languageOpen, setLanguageOpen] = useState<{ [key: number]: boolean }>(
    {}
  );

  useEffect(() => {
    const fetchLanguages = async () => {
      try {
        let data;
        if (languageSearchQuery?.length >= 2) {
          data = await dataManagementApi.getAllLanguages(languageSearchQuery);
        } else {
          data = await dataManagementApi.getAllLanguages("");
        }
        if (data?.success) {
          setLanguages(data.data);
        } else {
          setLanguages([]);
        }
      } catch (error) {
        console.error("Error fetching languages:", error);
        setLanguages([]);
      }
    };
    fetchLanguages();
  }, [languageSearchQuery]);

  return {
    languages,
    languageSearchQuery,
    setLanguageSearchQuery,
    languageOpen,
    setLanguageOpen,
  };
};
