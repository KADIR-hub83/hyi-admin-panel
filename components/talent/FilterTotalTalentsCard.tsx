"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@radix-ui/react-dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@radix-ui/react-collapsible";
import DateRangePicker from "@/components/ui/date-range-picker";
import { FileDown } from "lucide-react";
import { useCountries } from "@/components/talent/hooks/useCountry";
import { useCities } from "@/components/talent/hooks/useCities";
import { useSingleDesignations } from "@/components/talent/hooks/useDesignations";
import { useSkills } from "@/components/talent/hooks/useSkills";
import { useTimeZones } from "@/components/talent/hooks/useTimeZones";
import { MultiSelectWithBadges } from "@/components/ui/multi-select";

// Define types
export interface FilterParams {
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
}

interface DateRange {
  from: Date | undefined;
  to: Date | undefined;
}

interface TalentFiltersProps {
  filters: FilterParams;
  dateRange: DateRange;
  followUpDateRange: DateRange;
  filterCollapsed: boolean;
  opStatus: string[];
  onFilterChange: (
    field: keyof FilterParams,
    value: string | number | string[]
  ) => void;
  onDateFilterChange: (range: DateRange) => void;
  onFollowUpDateFilterChange: (range: DateRange) => void;
  onFilterCollapsedChange: (collapsed: boolean) => void;
  onApplyFilters: () => void;
  onResetFilters: () => void;
  onExport: () => void;
}

export default function FilterTotalTalentsCard({
  filters,
  dateRange,
  followUpDateRange,
  filterCollapsed,
  opStatus,
  onFilterChange,
  onDateFilterChange,
  onFollowUpDateFilterChange,
  onFilterCollapsedChange,
  onApplyFilters,
  onResetFilters,
  onExport,
}: TalentFiltersProps) {
  const { countries, countrySearchQuery, setCountrySearchQuery } =
    useCountries();
  const { designations, designationSearchQuery, setDesignationSearchQuery } =
    useSingleDesignations();
  const { skills, skillSearchQuery, setSkillSearchQuery } = useSkills();
  const { timeZones, timeZoneSearchQuery, setTimeZoneSearchQuery } =
    useTimeZones();
  const { cities, citySearchQuery, setCitySearchQuery, loadingCities } =
    useCities(
      Array.isArray(filters.countryCode)
        ? filters.countryCode.join(",")
        : filters.countryCode || "",
      ""
    );

  const experienceRangeOptions = [
    { label: "1-2 years", value: "1-2" },
    { label: "2-3 years", value: "2-3" },
    { label: "3-5 years", value: "3-5" },
    { label: "5-7 years", value: "5-7" },
    { label: "7-10 years", value: "7-10" },
    { label: "10-20 years", value: "10-20" },
  ];

  // Convert countries to options format
  const countryOptions = (countries || []).map((country) => ({
    value: country.name,
    label: country.name,
  }));

  // Convert cities to options format
  const cityOptions = (cities || []).map((city) => ({
    value: city.cityName,
    label: city.cityName,
  }));

  // Convert designations to options format
  const designationOptions = (designations || []).flatMap((designation) =>
    (designation?.occupations || []).map((occupation) => ({
      value: occupation,
      label: occupation,
    }))
  );

  // Convert timezones to options format
  const timeZoneOptions = (timeZones || []).map((tz) => ({
    value: tz.name.split("UTC")[1]?.replace(/^[+-]/, "") || tz.name,
    label: tz.name,
  }));

  // Convert skills to options format
  const skillOptions = (skills || []).map((skill) => ({
    value: skill.name,
    label: skill.name,
  }));

  // Handle country selection
  const handleCountryChange = (selectedCountries: string[]) => {
    onFilterChange("country", selectedCountries);

    // Get country codes for selected countries
    const selectedCountryCodes = selectedCountries
      .map((countryName) => {
        const country = countries.find((c) => c.name === countryName);
        return country?.iso2 || "";
      })
      .filter((code) => code !== "");

    onFilterChange("countryCode", selectedCountryCodes);

    // Reset city when countries change
    onFilterChange("city", []);
  };

  // Handle city selection
  const handleCityChange = (selectedCities: string[]) => {
    onFilterChange("city", selectedCities);
  };

  // Handle designation selection
  const handleDesignationChange = (selectedDesignations: string[]) => {
    onFilterChange("designation", selectedDesignations);
  };

  // Handle timezone selection
  const handleTimeZoneChange = (selectedTimeZones: string[]) => {
    onFilterChange("timeZone", selectedTimeZones);
  };

  // Handle skills selection
  const handleSkillsChange = (selectedSkills: string[]) => {
    onFilterChange("technicalSkills", selectedSkills);
  };

  // Helper functions to get selected values as arrays
  const getSelectedCountries = (): string[] => {
    if (Array.isArray(filters.country)) return filters.country;
    return filters.country ? [filters.country] : [];
  };

  const getSelectedCities = (): string[] => {
    if (Array.isArray(filters.city)) return filters.city;
    return filters.city ? [filters.city] : [];
  };

  const getSelectedDesignations = (): string[] => {
    if (Array.isArray(filters.designation)) return filters.designation;
    return filters.designation ? [filters.designation] : [];
  };

  const getSelectedTimeZones = (): string[] => {
    if (Array.isArray(filters.timeZone)) return filters.timeZone;
    return filters.timeZone ? [filters.timeZone] : [];
  };

  return (
    <Card className="m-4 mt-4">
      <CardContent>
        <Collapsible
          open={!filterCollapsed}
          onOpenChange={(open) => onFilterCollapsedChange(!open)}
        >
          <CollapsibleTrigger className="text-left w-full cursor-pointer">
            <CardTitle className="text-brand-600">Advanced Filters</CardTitle>
            <CardDescription className="mt-2">
              Filter top-tier professionals across tech, design, business,
              engineering, and more on our platform. Use multiple filters to
              narrow down your search results.
            </CardDescription>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <div className="flex flex-col gap-4 pt-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-6">
                <div className="flex flex-col">
                  <Label className="text-sm mb-1">Talent ID</Label>
                  <Input
                    className="w-full"
                    placeholder="Enter HYI ID"
                    value={filters.hyiId || ""}
                    onChange={(e) => onFilterChange("hyiId", e.target.value)}
                  />
                </div>
                <div className="flex flex-col">
                  <Label className="text-sm mb-1">Name</Label>
                  <Input
                    className="w-full"
                    placeholder="Enter name"
                    value={filters.name || ""}
                    onChange={(e) => onFilterChange("name", e.target.value)}
                  />
                </div>
                <div className="flex flex-col">
                  <Label className="text-sm mb-1">Email</Label>
                  <Input
                    className="w-full"
                    placeholder="Enter email"
                    value={filters.email || ""}
                    onChange={(e) => onFilterChange("email", e.target.value)}
                  />
                </div>
                <div className="flex flex-col">
                  <Label className="text-sm mb-1">Phone Number</Label>
                  <Input
                    placeholder="Enter Phone Number"
                    value={filters.phoneNumber || ""}
                    onChange={(e) =>
                      onFilterChange("phoneNumber", e.target.value)
                    }
                  />
                </div>
                <div className="flex flex-col">
                  <Label className="text-sm mb-1">Status</Label>
                  <Select
                    value={filters.talentOpStatus || ""}
                    onValueChange={(value) =>
                      onFilterChange("talentOpStatus", value)
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      {opStatus.map((status) => (
                        <SelectItem key={status} value={status}>
                          {status.charAt(0).toUpperCase() + status.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col">
                  <DateRangePicker
                    value={dateRange}
                    onChange={onDateFilterChange}
                    label="Registered Date Range"
                    placeholder="Pick a date range"
                  />
                </div>
                <div className="flex flex-col">
                  <DateRangePicker
                    value={followUpDateRange}
                    onChange={onFollowUpDateFilterChange}
                    label="Follow Up Date Range"
                    placeholder="Pick a date range"
                  />
                </div>
                <div className="flex flex-col">
                  <Label className="text-sm mb-1">Country</Label>
                  <MultiSelectWithBadges
                    options={countryOptions}
                    selected={getSelectedCountries()}
                    onSelectionChange={handleCountryChange}
                    placeholder="Select countries..."
                    searchPlaceholder="Search countries..."
                    emptyMessage="No countries found."
                    searchQuery={countrySearchQuery}
                    onSearchChange={setCountrySearchQuery}
                    className="text-muted-foreground hover:text-muted-foreground rounded-md"
                  />
                </div>
                <div className="flex flex-col">
                  <Label className="text-sm mb-1">City</Label>
                  <MultiSelectWithBadges
                    options={cityOptions}
                    selected={getSelectedCities()}
                    onSelectionChange={handleCityChange}
                    placeholder="Select cities..."
                    searchPlaceholder="Search cities..."
                    emptyMessage="No cities found."
                    searchQuery={citySearchQuery}
                    onSearchChange={setCitySearchQuery}
                    disabled={getSelectedCountries().length === 0}
                    loading={loadingCities}
                    className="text-muted-foreground hover:text-muted-foreground rounded-md"
                  />
                </div>
                <div className="flex flex-col">
                  <Label className="text-sm mb-1">Time Zone</Label>
                  <MultiSelectWithBadges
                    options={timeZoneOptions}
                    selected={getSelectedTimeZones()}
                    onSelectionChange={handleTimeZoneChange}
                    placeholder="Select timezones..."
                    searchPlaceholder="Search timezones..."
                    emptyMessage="No timezones found."
                    searchQuery={timeZoneSearchQuery}
                    onSearchChange={setTimeZoneSearchQuery}
                    className="text-muted-foreground hover:text-muted-foreground rounded-md"
                  />
                </div>
                <div className="flex flex-col">
                  <Label className="text-sm mb-1">Experience Range</Label>
                  <Select
                    value={
                      filters.experienceFrom && filters.experienceTo
                        ? `${filters.experienceFrom}-${filters.experienceTo}`
                        : "All"
                    }
                    onValueChange={(value) => {
                      if (value === "All") {
                        onFilterChange("experienceFrom", "");
                        onFilterChange("experienceTo", "");
                      } else {
                        const [from, to] = value.split("-").map(Number);
                        onFilterChange("experienceFrom", from);
                        onFilterChange("experienceTo", to);
                      }
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select experience" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="All">All</SelectItem>
                      {experienceRangeOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col">
                  <Label className="text-sm mb-1">Designation</Label>
                  <MultiSelectWithBadges
                    options={designationOptions}
                    selected={getSelectedDesignations()}
                    onSelectionChange={handleDesignationChange}
                    placeholder="Select designations..."
                    searchPlaceholder="Search designations..."
                    emptyMessage="No designations found."
                    searchQuery={designationSearchQuery}
                    onSearchChange={setDesignationSearchQuery}
                    className="text-muted-foreground hover:text-muted-foreground rounded-md"
                  />
                </div>
                <div className="flex flex-col">
                  <Label className="text-sm mb-1">Gender</Label>
                  <Select
                    value={filters.gender || "All"}
                    onValueChange={(value) =>
                      onFilterChange("gender", value === "All" ? "" : value)
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="All">All</SelectItem>
                      <SelectItem value="Female">Female</SelectItem>
                      <SelectItem value="Male">Male</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col">
                  <Label className="text-sm mb-1">Skills</Label>
                  <MultiSelectWithBadges
                    options={skillOptions}
                    selected={filters.technicalSkills || []}
                    onSelectionChange={handleSkillsChange}
                    placeholder="Select skills..."
                    searchPlaceholder="Search skills..."
                    emptyMessage="No skills found."
                    searchQuery={skillSearchQuery}
                    onSearchChange={setSkillSearchQuery}
                    className="text-muted-foreground hover:text-muted-foreground rounded-md"
                  />
                </div>
                <div className="flex flex-col">
                  <Label className="text-sm mb-1">Employment Preference</Label>
                  <Select
                    value={filters.employmentPreference || "All"}
                    onValueChange={(value) =>
                      onFilterChange(
                        "employmentPreference",
                        value === "All" ? "" : value
                      )
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select preference" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="All">All</SelectItem>
                      <SelectItem value="Part-Time">
                        Part-Time (hourly basis)
                      </SelectItem>
                      <SelectItem value="Full-Time">Full-Time</SelectItem>
                      <SelectItem value="Both">Both</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {(filters.employmentPreference === "Part-Time" ||
                  filters.employmentPreference === "Both") && (
                  <>
                    <div className="flex flex-col">
                      <Label className="text-sm mb-1">
                        Hourly Rate From (USD $)
                      </Label>
                      <Input
                        type="number"
                        placeholder="Enter hourly from"
                        value={filters.salaryFrom || ""}
                        onChange={(e) =>
                          onFilterChange("salaryFrom", e.target.value)
                        }
                      />
                    </div>
                    <div className="flex flex-col">
                      <Label className="text-sm mb-1">
                        Hourly Rate To (USD $)
                      </Label>
                      <Input
                        type="number"
                        placeholder="Enter hourly to"
                        value={filters.salaryTo || ""}
                        onChange={(e) =>
                          onFilterChange("salaryTo", e.target.value)
                        }
                      />
                    </div>
                  </>
                )}
                {(filters.employmentPreference === "Full-Time" ||
                  filters.employmentPreference === "Both") && (
                  <>
                    <div className="flex flex-col">
                      <Label className="text-sm mb-1">
                        Monthly Rate From (USD $)
                      </Label>
                      <Input
                        type="number"
                        placeholder="Enter monthly from"
                        value={filters.salaryPerMonthFrom || ""}
                        onChange={(e) =>
                          onFilterChange("salaryPerMonthFrom", e.target.value)
                        }
                      />
                    </div>
                    <div className="flex flex-col">
                      <Label className="text-sm mb-1">
                        Monthly Rate To (USD $)
                      </Label>
                      <Input
                        type="number"
                        placeholder="Enter monthly to"
                        value={filters.salaryPerMonthTo || ""}
                        onChange={(e) =>
                          onFilterChange("salaryPerMonthTo", e.target.value)
                        }
                      />
                    </div>
                  </>
                )}
                <div className="flex flex-col">
                  <Label className="text-sm mb-1">OTP Verified</Label>
                  <Select
                    value={filters.isOtpVerified || "All"}
                    onValueChange={(value) =>
                      onFilterChange(
                        "isOtpVerified",
                        value === "All" ? "" : value
                      )
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="All">All</SelectItem>
                      <SelectItem value="true">Verified</SelectItem>
                      <SelectItem value="false">Not Verified</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col">
                  <Label className="text-sm mb-1">Form Dropped</Label>
                  <Select
                    value={filters.talentFormIndex?.toString() || "All"}
                    onValueChange={(value) =>
                      onFilterChange(
                        "talentFormIndex",
                        value === "All" ? "" : value
                      )
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select Value" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="All">All</SelectItem>
                      <SelectItem value="1">Basic Details</SelectItem>
                      <SelectItem value="2">Work Experience</SelectItem>
                      <SelectItem value="3">Education Details</SelectItem>
                      <SelectItem value="4">Additional Details</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex justify-end gap-2 self-end">
                <Button variant="outline" size="sm" onClick={onResetFilters}>
                  Reset
                </Button>
                <Button onClick={onExport} size="sm">
                  <FileDown className="w-4 h-4" />
                  Export
                </Button>
                <Button onClick={onApplyFilters} size="sm">
                  Apply
                </Button>
              </div>
            </div>
          </CollapsibleContent>
        </Collapsible>
      </CardContent>
    </Card>
  );
}
