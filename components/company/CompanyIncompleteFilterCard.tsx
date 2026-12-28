"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@radix-ui/react-dropdown-menu";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@radix-ui/react-collapsible";
import DateRangePicker from "@/components/ui/date-range-picker";
import { FileDown } from "lucide-react";
import { useCountries } from "@/components/talent/hooks/useCountry";
import { opStatus } from "@/lib/config/helperFunctions";
import { MultiSelectWithBadges } from "@/components/ui/multi-select";

// Define types
export interface FilterParams {
  hyiId?: string;
  name?: string;
  email?: string;
  companyOpStatus?: string;
  registedAtFrom?: string;
  registedAtTo?: string;
  userType?: string;
  clickable?: string;
  country?: string | string[];
  phoneNumber?: string;
  isOtpVerified?: string;
  organizationFromIndex?: number;
}

interface DateRange {
  from: Date | undefined;
  to: Date | undefined;
}

interface CompanyFiltersProps {
  filters: FilterParams;
  onFilterChange: (field: keyof FilterParams, value: string | string[]) => void;
  onApplyFilters: () => void;
  onResetFilters: () => void;
  dateRange: DateRange;
  onDateRangeChange: (range: DateRange) => void;
  filterCollapsed?: boolean;
  onFilterCollapseChange?: (collapsed: boolean) => void;
  onExport: () => void;
}

export default function CompanyIncompleteFilters({
  filters,
  onFilterChange,
  onApplyFilters,
  onResetFilters,
  dateRange,
  onDateRangeChange,
  filterCollapsed = true,
  onFilterCollapseChange,
  onExport,
}: CompanyFiltersProps) {
  const { countries, countrySearchQuery, setCountrySearchQuery } =
    useCountries();
  const [isCollapsed, setIsCollapsed] = useState(filterCollapsed);

  const handleCollapseChange = (open: boolean) => {
    const newCollapsed = !open;
    setIsCollapsed(newCollapsed);
    onFilterCollapseChange?.(newCollapsed);
  };

  const countryOptions = countries.map((country) => ({
    value: country.name,
    label: country.name,
  }));

  const handleCountryChange = (selectedCountries: string[]) => {
    onFilterChange("country", selectedCountries);
  };

  const getSelectedCountries = (): string[] => {
    if (Array.isArray(filters.country)) return filters.country;
    return filters.country ? [filters.country] : [];
  };

  return (
    <Card className="m-4 mt-4">
      <CardContent>
        <Collapsible open={!isCollapsed} onOpenChange={handleCollapseChange}>
          <CollapsibleTrigger className="text-left w-full cursor-pointer">
            <CardTitle className="text-brand-600">Advanced Filters</CardTitle>
            <CardDescription className="mt-2">
              Filter companies by various criteria to find exactly what you are
              looking for. Use multiple filters to narrow down your search
              results.
            </CardDescription>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <div className="flex flex-col gap-4 pt-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-6">
                <div className="flex flex-col">
                  <Label className="text-sm mb-1">HYI ID</Label>
                  <Input
                    placeholder="Enter HYI ID"
                    value={filters.hyiId || ""}
                    onChange={(e) => onFilterChange("hyiId", e.target.value)}
                    className="w-full"
                  />
                </div>
                <div className="flex flex-col">
                  <Label className="text-sm mb-1">Name</Label>
                  <Input
                    placeholder="Enter name"
                    value={filters.name || ""}
                    onChange={(e) => onFilterChange("name", e.target.value)}
                    className="w-full"
                  />
                </div>
                <div className="flex flex-col">
                  <Label className="text-sm mb-1">Email</Label>
                  <Input
                    placeholder="Enter email"
                    value={filters.email || ""}
                    onChange={(e) => onFilterChange("email", e.target.value)}
                    className="w-full"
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
                  <DateRangePicker
                    value={dateRange}
                    onChange={onDateRangeChange}
                    label="Registered Date Range"
                    placeholder="Pick a date range"
                  />
                </div>
                <div className="flex flex-col">
                  <Label className="text-sm mb-1">Status</Label>
                  <Select
                    value={filters.companyOpStatus || "All"}
                    onValueChange={(value) =>
                      onFilterChange(
                        "companyOpStatus",
                        value === "All" ? "" : value
                      )
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="All">All</SelectItem>
                      {opStatus.map((status) => (
                        <SelectItem key={status} value={status}>
                          {status.charAt(0).toUpperCase() + status.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col">
                  <Label className="text-sm mb-1">User Type</Label>
                  <Select
                    value={filters.userType || "All"}
                    onValueChange={(value) =>
                      onFilterChange("userType", value === "All" ? "" : value)
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="All">All</SelectItem>
                      <SelectItem value="company">Company</SelectItem>
                      <SelectItem value="individual">Individual</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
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
                    value={filters.organizationFromIndex?.toString() || "All"}
                    onValueChange={(value) =>
                      onFilterChange(
                        "organizationFromIndex",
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
                      <SelectItem value="2">Verification Details</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex justify-end gap-2 self-end">
                <Button variant="outline" onClick={onResetFilters} size="sm">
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
