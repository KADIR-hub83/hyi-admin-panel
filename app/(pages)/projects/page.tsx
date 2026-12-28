"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@radix-ui/react-dropdown-menu";
import Crumbs from "@/components/crumbs";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@radix-ui/react-collapsible";
import {
  Trash2,
  Columns3,
  FolderOpen,
  Users,
  UserCheck,
  UserX,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { getCookie } from "@/lib/cookies";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { projectsApi } from "@/lib/services/projectsApi";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { format } from "date-fns";
import {
  formatDateWithTime,
  truncateText,
  PROJECT_DEFAULT_COLUMNS,
} from "@/lib/config/helperFunctions";
import ProjectTaskHistoryDialog from "@/components/projects/ProjectTaskHistoryDialog";
import DateRangePicker from "@/components/ui/date-range-picker";
import PaginationComponent from "@/components/ui/pagination-component";

interface Talent {
  id: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  hyiId: string;
}
interface Projects {
  _id: string;
  projectId?: string;
  projectMongoId?: string;
  projectName?: string;
  status?: string;
  companyId?: string;
  companyName?: string;
  companyFullName?: string;
  phoneNumber?: string | null;
  email: string;
  teamId?: string;
  teamName?: string;
  numberOfTalentsInProject?: number;
  talents: Talent[];
  relationshipManagerAssigned?: boolean;
  relationshipManagers?: string[];
  projectCreatedDate?: string;
  createdAt: string;
}

interface FilterParams {
  projectName?: string;
  projectId?: string;
  companyEmail?: string;
  status?: string;
  createdFrom?: string;
  createdTo?: string;
  clickable?: string;
}

interface Column {
  id: string;
  title: string;
  visible: boolean;
  width: string;
}
interface DateRange {
  from: Date | undefined;
  to: Date | undefined;
}

const DEFAULT_COLUMNS: Column[] = PROJECT_DEFAULT_COLUMNS;

const COLUMN_PREFERENCES_KEY = "project_column_preferences";

const isLocalStorageAvailable = () => {
  try {
    return typeof window !== "undefined" && window.localStorage;
  } catch (error) {
    console.log(error);
    return false;
  }
};

const saveColumnsToStorage = (columns: Column[]) => {
  if (!isLocalStorageAvailable()) return;
  try {
    const columnVisibility = columns.reduce((acc, column) => {
      acc[column.id] = column.visible;
      return acc;
    }, {} as Record<string, boolean>);
    localStorage.setItem(
      COLUMN_PREFERENCES_KEY,
      JSON.stringify(columnVisibility)
    );
  } catch (error) {
    console.error("Error saving columns to localStorage:", error);
  }
};

const loadColumnsFromStorage = (): Column[] => {
  if (!isLocalStorageAvailable()) {
    return DEFAULT_COLUMNS;
  }
  try {
    const stored = localStorage.getItem(COLUMN_PREFERENCES_KEY);
    if (stored) {
      const columnVisibility = JSON.parse(stored) as Record<string, boolean>;
      return DEFAULT_COLUMNS.map((column) => ({
        ...column,
        visible:
          columnVisibility[column.id] !== undefined
            ? columnVisibility[column.id]
            : column.visible,
      }));
    }
  } catch (error) {
    console.error("Error loading columns from localStorage:", error);
  }
  return DEFAULT_COLUMNS;
};

export default function Projects() {
  const token = getCookie("token") || "";
  const [projects, setProjects] = useState<Projects[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [total, setTotal] = useState<number>(0);
  const [filters, setFilters] = useState<FilterParams>({
    projectName: "",
    projectId: "",
    companyEmail: "",
    status: "",
    createdFrom: "",
    createdTo: "",
    clickable: "",
  });
  const [loadingTaskHistory, setLoadingTaskHistory] = useState(false);
  const [openTaskHistoryDialog, setOpenTaskHistoryDialog] = useState(false);
  const [taskHistoryData, setTaskHistoryData] = useState([]);
  const [filterCollapsed, setFilterCollapsed] = useState<boolean>(true);
  const [columns, setColumns] = useState<Column[]>(DEFAULT_COLUMNS);
  const [isClient, setIsClient] = useState(false);
  const [dateRange, setDateRange] = useState<DateRange>({
    from: undefined,
    to: undefined,
  });
  const isResettingRef = useRef(false);

  const breadcrumbs = {
    parents: [{ id: 1, name: "Dashboard", isDashboard: true }],
    title: "Projects List",
  };

  useEffect(() => {
    setIsClient(true);
    // Load columns from localStorage after component mounts on client
    const savedColumns = loadColumnsFromStorage();
    setColumns(savedColumns);
  }, []);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const clickableParam = urlParams.get("clickable");
    if (clickableParam) {
      setFilters((prevFilters) => ({
        ...prevFilters,
        clickable: clickableParam,
      }));
      setCurrentPage(1);
      // Add this line to fetch projects when clickable param is present
      fetchProjects(1, { ...filters, clickable: clickableParam });
    } else {
      // If no clickable parameter, fetch projects immediately
      fetchProjects(1);
    }
  }, []);

  useEffect(() => {
    // Only fetch if not on initial load with clickable parameter
    if (
      currentPage > 1 ||
      !new URLSearchParams(window.location.search).get("clickable")
    ) {
      fetchProjects(currentPage);
    }
  }, [currentPage]);

  useEffect(() => {
    if (isResettingRef.current) {
      fetchProjects(1);
      isResettingRef.current = false;
    }
  }, [filters]);

  const handleFilterChange = (field: keyof FilterParams, value: string) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleDateFilterChange = (range: DateRange) => {
    setDateRange(range);
    const fromDate = range.from ? format(range.from, "yyyy-MM-dd") : "";
    const toDate = range.to ? format(range.to, "yyyy-MM-dd") : "";
    setFilters((prev) => ({
      ...prev,
      createdFrom: fromDate,
      createdTo: fromDate === toDate ? "" : toDate,
    }));
  };

  const applyFilters = () => {
    setCurrentPage(1);
    fetchProjects(1);
  };

  const resetFilters = () => {
    const urlParams = new URLSearchParams(window.location.search);
    const originalClickable = urlParams.get("clickable") || "";
    isResettingRef.current = true;
    setFilters({
      projectName: "",
      projectId: "",
      companyEmail: "",
      status: "",
      createdFrom: "",
      createdTo: "",
      clickable: originalClickable,
    });
    setDateRange({ from: undefined, to: undefined });
    setCurrentPage(1);
    fetchProjects(1);
  };

  const toggleColumnVisibility = (columnId: string) => {
    setColumns((prevColumns) => {
      const newColumns = prevColumns.map((column) =>
        column.id === columnId
          ? { ...column, visible: !column.visible }
          : column
      );
      if (isClient) {
        saveColumnsToStorage(newColumns);
      }
      return newColumns;
    });
  };

  const toggleSelectAll = () => {
    const allVisible = columns.every((col) => col.visible);
    setColumns((prevColumns) => {
      const newColumns = prevColumns.map((column) => ({
        ...column,
        visible: !allVisible,
      }));
      if (isClient) {
        saveColumnsToStorage(newColumns);
      }
      return newColumns;
    });
  };

  const resetColumnVisibility = () => {
    setColumns((prevColumns) => {
      const newColumns = prevColumns.map((column) => ({
        ...column,
        visible: true,
      }));
      if (isClient) {
        saveColumnsToStorage(newColumns);
      }
      return newColumns;
    });
  };

  const fetchProjects = async (
    page: number,
    customFilters?: FilterParams
  ): Promise<void> => {
    setLoading(true);
    try {
      const filtersToUse = customFilters || filters;
      const response = await projectsApi.getAllProjects(
        token,
        page,
        filtersToUse
      );
      if (response && response.data) {
        setProjects(response.data);
        setTotalPages(response.pagination.totalPages || 1);
        setCurrentPage(response.pagination.page || 1);
        setTotal(response.pagination.total || 0);
      } else {
        setError("No projects data found");
      }
    } catch (error) {
      console.error("Error fetching projects", error);
      setError("Failed to fetch projects");
    } finally {
      setLoading(false);
    }
  };

  const fetchTaskHistory = async (projectId: string) => {
    setLoadingTaskHistory(true);
    try {
      const history = await projectsApi.getProjectTaskHistory({ projectId });
      setTaskHistoryData(history?.data || []);
      setOpenTaskHistoryDialog(true);
    } catch (error) {
      console.error("Failed to fetch task history:", error);
      setError("Failed to fetch task history");
    } finally {
      setLoadingTaskHistory(false);
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case "completed":
        return "bg-green-100 text-green-800";
      case "ongoing":
        return "bg-purple-100 text-purple-800";
      case "upcoming":
        return "bg-orange-100 text-orange-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const renderColumnHeaders = () => {
    return (
      <TableRow className="w-full">
        {columns.map(
          (column) =>
            column.visible && (
              <TableHead
                key={column.id}
                className={`${column.width} text-gray-500 bg-gray-100 font-semibold`}
              >
                {column.title}
              </TableHead>
            )
        )}
      </TableRow>
    );
  };

  const renderTableRow = (project: Projects, index: number) => {
    const sno = (currentPage - 1) * 20 + index + 1; // Assuming 10 items per page
    const numberOfTalents = project?.numberOfTalentsInProject || 0;
    const talents = project?.talents || [];

    return (
      <TableRow className="items-center" key={project._id}>
        {columns.find((col) => col.id === "sno")?.visible && (
          <TableCell className="font-medium text-center">{sno}</TableCell>
        )}
        {columns.find((col) => col.id === "id")?.visible && (
          <TableCell className="font-medium">
            {project.projectId || "N/A"}
          </TableCell>
        )}
        {columns.find((col) => col.id === "info")?.visible && (
          <TableCell>
            <div className="font-medium text-sm capitalize">
              {truncateText(project.projectName, 20) || "N/A"}
            </div>
          </TableCell>
        )}
        {columns.find((col) => col.id === "companyId")?.visible && (
          <TableCell>
            <div className="font-medium text-sm capitalize">
              {project.companyId || "N/A"}
            </div>
          </TableCell>
        )}
        {columns.find((col) => col.id === "companyName")?.visible && (
          <TableCell>
            <div className="font-medium text-sm capitalize">
              {project.companyName || "N/A"}
            </div>
          </TableCell>
        )}
        {columns.find((col) => col.id === "signatoryName")?.visible && (
          <TableCell>
            <div className="font-medium text-sm capitalize">
              {truncateText(project.companyFullName, 20) || "N/A"}
            </div>
          </TableCell>
        )}
        {columns.find((col) => col.id === "emailId")?.visible && (
          <TableCell>
            <div className="font-medium text-sm">
              {truncateText(project.email, 20) || "N/A"}
            </div>
          </TableCell>
        )}
        {columns.find((col) => col.id === "phoneNumber")?.visible && (
          <TableCell>
            <div className="font-medium text-sm">
              {project.phoneNumber || "N/A"}
            </div>
          </TableCell>
        )}
        {columns.find((col) => col.id === "teamName")?.visible && (
          <TableCell>
            <div className="font-medium text-sm capitalize">
              {truncateText(project.teamName, 20) || "N/A"}
            </div>
          </TableCell>
        )}
        {columns.find((col) => col.id === "assignedTalents")?.visible && (
          <TableCell>
            <Popover>
              <PopoverTrigger asChild>
                <div className="space-y-1 cursor-pointer hover:underline hover:text-blue-500">
                  <div className="flex items-center gap-1 text-xs text-blue-600">
                    <Users className="h-3 w-3" />
                    {numberOfTalents}{" "}
                    {numberOfTalents === 1 ? "talent" : "talents"}
                  </div>
                </div>
              </PopoverTrigger>
              <PopoverContent className="w-64 shadow-xl p-2">
                {talents.length > 0 ? (
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {talents.map((talent: Talent) => (
                      <div key={talent.id} className="pb-1">
                        <div className="font-semibold text-sm capitalize">
                          {talent.fullName}
                        </div>
                        <div className="text-xs text-gray-600">
                          {talent.email}
                        </div>
                        <div className="text-xs text-gray-600">
                          {talent.phoneNumber}
                        </div>
                        <div className="text-xs text-gray-600">
                          HYI ID: {talent.hyiId}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-sm text-gray-500">
                    No talents assigned
                  </div>
                )}
              </PopoverContent>
            </Popover>
          </TableCell>
        )}
        {columns.find((col) => col.id === "taskHistory")?.visible && (
          <TableCell>
            <button
              onClick={() => fetchTaskHistory(project?.projectMongoId ?? "")}
              className="hover:text-blue-600 hover:underline cursor-pointer"
              disabled={loadingTaskHistory}
            >
              View tasks
            </button>
          </TableCell>
        )}
        {columns.find((col) => col.id === "manager")?.visible && (
          <TableCell>
            <div className="flex items-center gap-1">
              {project.relationshipManagerAssigned ? (
                <UserCheck className="h-4 w-4 text-green-600" />
              ) : (
                <UserX className="h-4 w-4 text-red-400" />
              )}
              {project.relationshipManagers &&
              project.relationshipManagers.length > 0
                ? project.relationshipManagers.join(", ")
                : "Not Assigned"}
            </div>
          </TableCell>
        )}
        {columns.find((col) => col.id === "created")?.visible && (
          <TableCell>
            <div>
              {
                formatDateWithTime(
                  project.projectCreatedDate || project.createdAt
                ).date
              }
            </div>
            <div className="text-xs text-gray-500">
              {
                formatDateWithTime(
                  project.projectCreatedDate || project.createdAt
                ).time
              }
            </div>
          </TableCell>
        )}
        {columns.find((col) => col.id === "status")?.visible && (
          <TableCell className="font-medium">
            {project.status && (
              <span
                className={`inline-block px-2 py-1 rounded-full text-xs font-medium capitalize ${getStatusBadgeColor(
                  project.status
                )}`}
              >
                {project.status}
              </span>
            )}
          </TableCell>
        )}
        {columns.find((col) => col.id === "action")?.visible && (
          <TableCell>
            <div className="flex gap-1">
              <Button
                //onClick={() => handleDelete(project._id)}
                className="mx-1 rounded-xl px-2 py-2"
                size="icon"
                variant="ghost"
                disabled
              >
                <Trash2 className="h-4 w-4 text-white" />
              </Button>
            </div>
          </TableCell>
        )}
      </TableRow>
    );
  };

  return (
    <>
      <Crumbs crumbs={breadcrumbs} />
      <div className="flex justify-between p-4 pb-0">
        <div className="">
          <CardTitle className="text-brand-600">Projects Overview</CardTitle>
          <CardDescription className="mt-2">
            Get a thorough understanding of each project for better
            collaboration, progress management, and tracking.
          </CardDescription>
        </div>
      </div>
      {/* Filters */}
      <Card className="m-4 mt-4">
        <CardContent>
          <Collapsible
            open={!filterCollapsed}
            onOpenChange={(open) => setFilterCollapsed(!open)}
          >
            <CollapsibleTrigger className="text-left w-full cursor-pointer">
              <CardTitle className="text-brand-600">Advanced Filters</CardTitle>
              <CardDescription className="mt-2">
                Filter projects by various criteria to find exactly what you are
                looking for. Use multiple filters to narrow down your search
                results.
              </CardDescription>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="flex flex-col gap-6 sm:gap-2 pt-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-4">
                  <div className="flex flex-col">
                    <Label className="text-sm mb-1">Project ID</Label>
                    <Input
                      placeholder="Enter Project ID"
                      value={filters.projectId || ""}
                      onChange={(e) =>
                        handleFilterChange("projectId", e.target.value)
                      }
                    />
                  </div>
                  <div className="flex flex-col">
                    <DateRangePicker
                      value={dateRange}
                      onChange={handleDateFilterChange}
                      label="Created Date Range"
                      placeholder="Pick a date range"
                    />
                  </div>
                  <div className="flex flex-col">
                    <Label className="text-sm mb-1">Project Name</Label>
                    <Input
                      placeholder="Enter project name"
                      value={filters.projectName || ""}
                      onChange={(e) =>
                        handleFilterChange("projectName", e.target.value)
                      }
                    />
                  </div>
                  <div className="flex flex-col">
                    <Label className="text-sm mb-1">Company Email</Label>
                    <Input
                      placeholder="Enter company email"
                      value={filters.companyEmail || ""}
                      onChange={(e) =>
                        handleFilterChange("companyEmail", e.target.value)
                      }
                    />
                  </div>
                  <div className="flex flex-col">
                    <Label className="text-sm mb-1">Status</Label>
                    <Select
                      value={filters.status || ""}
                      onValueChange={(value) =>
                        handleFilterChange("status", value)
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="upcoming">Upcoming</SelectItem>
                        <SelectItem value="ongoing">Ongoing</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex justify-end gap-2 self-end">
                  <Button variant="outline" size="sm" onClick={resetFilters}>
                    Reset
                  </Button>
                  <Button onClick={applyFilters} size="sm">
                    Apply
                  </Button>
                </div>
              </div>
            </CollapsibleContent>
          </Collapsible>
        </CardContent>
      </Card>

      {/* Projects Table */}
      <Card className="m-4 mt-0">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
          <div>
            <CardTitle className="text-brand-600">Projects List</CardTitle>
            <CardDescription className="mt-2">
              Showing {projects.length} projects of {total} total entries | Page{" "}
              {currentPage} of {totalPages}
            </CardDescription>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="rounded-xl w-full sm:w-auto sm:ml-auto"
              >
                <Columns3 className="h-4 w-4" />
                Columns
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuLabel>Toggle Columns</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem
                checked={columns.every((col) => col.visible)}
                onCheckedChange={() => toggleSelectAll()}
                onSelect={(e) => e.preventDefault()}
              >
                {columns.every((col) => col.visible)
                  ? "Deselect All"
                  : "Select All"}
              </DropdownMenuCheckboxItem>
              <DropdownMenuSeparator />
              {columns.map((column) => (
                <DropdownMenuCheckboxItem
                  key={column.id}
                  checked={column.visible}
                  onCheckedChange={() => toggleColumnVisibility(column.id)}
                  onSelect={(e) => e.preventDefault()}
                >
                  {column.title}
                </DropdownMenuCheckboxItem>
              ))}
              <DropdownMenuSeparator />
              <div className="flex justify-center p-1">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={resetColumnVisibility}
                  className="w-full"
                >
                  Reset
                </Button>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center h-40">
              <div className="text-center">
                <FolderOpen className="h-8 w-8 animate-spin mx-auto mb-2" />
                Loading projects...
              </div>
            </div>
          ) : error ? (
            <div className="flex justify-center items-center h-40 text-red-500">
              {error}
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table className="p-4">
                  <TableHeader>{renderColumnHeaders()}</TableHeader>
                  <TableBody>
                    {projects.length > 0 ? (
                      projects.map((project, index) =>
                        renderTableRow(project, index)
                      )
                    ) : (
                      <TableRow>
                        <TableCell
                          colSpan={columns.filter((col) => col.visible).length}
                          className="text-center py-10"
                        >
                          <div className="flex flex-col items-center gap-2">
                            <FolderOpen className="h-8 w-8 text-gray-400" />
                            <span>No project records found</span>
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
              <PaginationComponent
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
                totalItems={total}
                itemsPerPage={20}
                className="mt-4"
              />
            </>
          )}
        </CardContent>
      </Card>
      <ProjectTaskHistoryDialog
        open={openTaskHistoryDialog}
        onClose={() => setOpenTaskHistoryDialog(false)}
        loadingTaskHistory={loadingTaskHistory}
        taskHistoryData={taskHistoryData}
      />
    </>
  );
}
