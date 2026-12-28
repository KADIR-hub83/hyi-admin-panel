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
import { teamsApi } from "@/lib/services/teamsApi";
import { useEffect, useState } from "react";
import { getCookie } from "@/lib/cookies";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export interface FilterParams {
  teamName?: string;
  teamId?: string;
  companyName?: string;
  rmName?: string;
  createdFrom?: string;
  createdTo?: string;
  clickable?: string;
}

interface RelationshipManager {
  _id: string;
  fullName: string;
  profilePicture: string | null;
}

interface DateRange {
  from: Date | undefined;
  to: Date | undefined;
}

interface TeamsFiltersProps {
  filters: FilterParams;
  dateRange: DateRange;
  filterCollapsed: boolean;
  onFilterChange: (field: keyof FilterParams, value: string) => void;
  onDateFilterChange: (range: DateRange) => void;
  onFilterCollapsedChange: (collapsed: boolean) => void;
  onApplyFilters: () => void;
  onResetFilters: () => void;
}

export default function FilterTotalTalentsCard({
  filters,
  dateRange,
  filterCollapsed,
  onFilterChange,
  onDateFilterChange,
  onFilterCollapsedChange,
  onApplyFilters,
  onResetFilters,
}: TeamsFiltersProps) {
  const token = getCookie("token") || "";
  const [relationshipManagers, setRelationshipManagers] = useState<
    RelationshipManager[]
  >([]);

  useEffect(() => {
    fetchRelationshipManagers();
  }, []);

  const fetchRelationshipManagers = async (): Promise<void> => {
    try {
      const response = await teamsApi.getRMList(token);
      if (response && response.data) {
        setRelationshipManagers(response.data);
      }
    } catch (error) {
      console.error("Error fetching relationship managers", error);
    }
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
              Filter teams by various criteria to find exactly what you are
              looking for. Use multiple filters to narrow down your search
              results.
            </CardDescription>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <div className="flex flex-col gap-6 sm:gap-4 pt-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="flex flex-col">
                  <Label className="text-sm mb-1">Team ID</Label>
                  <Input
                    placeholder="Enter Team ID"
                    value={filters.teamId || ""}
                    onChange={(e) => onFilterChange("teamId", e.target.value)}
                    className="w-full"
                  />
                </div>
                <div className="flex flex-col">
                  <Label className="text-sm mb-1">Team Name</Label>
                  <Input
                    placeholder="Enter team name"
                    value={filters.teamName || ""}
                    onChange={(e) => onFilterChange("teamName", e.target.value)}
                    className="w-full"
                  />
                </div>
                <div className="flex flex-col">
                  <Label className="text-sm mb-1">Company Name</Label>
                  <Input
                    placeholder="Enter company name"
                    value={filters.companyName || ""}
                    onChange={(e) =>
                      onFilterChange("companyName", e.target.value)
                    }
                    className="w-full"
                  />
                </div>
                <div className="flex flex-col">
                  <Label className="text-sm mb-1">Relationship Manager</Label>
                  <Select
                    value={filters.rmName || ""}
                    onValueChange={(value) => onFilterChange("rmName", value)}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select relationship manager" />
                    </SelectTrigger>
                    <SelectContent>
                      {relationshipManagers.map((rm) => (
                        <SelectItem key={rm._id} value={rm?.fullName}>
                          <div className="flex items-center gap-2">
                            <Avatar className="h-6 w-6">
                              <AvatarImage
                                src={rm.profilePicture || ""}
                                alt={rm.fullName || "RM"}
                              />
                              <AvatarFallback className="text-xs">
                                {rm.fullName
                                  ? rm.fullName.charAt(0).toUpperCase()
                                  : "RM"}
                              </AvatarFallback>
                            </Avatar>
                            <span>{rm.fullName || "Unnamed RM"}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col">
                  <DateRangePicker
                    value={dateRange}
                    onChange={onDateFilterChange}
                    label="Created Date Range"
                    placeholder="Pick a date range"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 self-end">
                <Button variant="outline" size="sm" onClick={onResetFilters}>
                  Reset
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
