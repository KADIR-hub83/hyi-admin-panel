import { useState, useEffect } from "react";
import { dataManagementApi } from "@/lib/services/dataManagementApi";
import type {
  CityData,
  CountryWithCities,
} from "@/components/talent/types/talent.types";

export const useCities = (
  defaultCountryCode: string = "",
  defaultCityQuery: string = ""
) => {
  const [cities, setCities] = useState<CityData[]>([]);
  const [countries, setCountries] = useState<CountryWithCities[]>([]);
  const [citySearchQuery, setCitySearchQuery] =
    useState<string>(defaultCityQuery);
  const [cityOpen, setCityOpen] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);

  useEffect(() => {
    const fetchCities = async () => {
      setLoadingCities(true);
      try {
        const response = await dataManagementApi.getAllCountriesAndCities(
          "", // country name (optional)
          defaultCountryCode, // country code
          citySearchQuery // city name
        );

        if (response?.success && Array.isArray(response?.data)) {
          setCountries(response.data);

          const extractedCities: CityData[] = [];

          response.data.forEach((country: CountryWithCities) => {
            if (Array.isArray(country.cities)) {
              country.cities.forEach((cityName: string, index: number) => {
                extractedCities.push({
                  countryId: country._id,
                  countryName: country.name,
                  countryCode: country.iso2,
                  cityName,
                  index,
                });
              });
            }
          });

          setCities(extractedCities);
        } else {
          setCountries([]);
          setCities([]);
        }
      } catch (error) {
        console.error("Error fetching countries and cities:", error);
        setCountries([]);
        setCities([]);
      } finally {
        setLoadingCities(false);
      }
    };

    if (citySearchQuery.length >= 2 || defaultCityQuery.length > 0) {
      fetchCities();
    } else {
      setCities([]);
    }
  }, [citySearchQuery, defaultCountryCode]);

  return {
    cities,
    countries,
    citySearchQuery,
    setCitySearchQuery,
    cityOpen,
    setCityOpen,
    loadingCities,
  };
};
