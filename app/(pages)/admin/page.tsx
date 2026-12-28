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
import { Eye, Trash2, Columns3, Users, Plus, Pencil } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { getCookie } from "@/lib/cookies";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { adminApi } from "@/lib/services/adminApi";
import CreateAdminDialog from "@/components/admin/CreateAdminDialog";
import ViewAdminDialog from "@/components/admin/ViewAdminDialog";
import DeleteAdminDialog from "@/components/admin/DeleteAdminDialog";
import EditAdminDialog from "@/components/admin/EditAdminDialog";
import { formatDateWithTime } from "@/lib/config/helperFunctions";
import { dataManagementApi } from "@/lib/services/dataManagementApi";
import DateRangePicker from "@/components/ui/date-range-picker";
import { format } from "date-fns";
import PaginationComponent from "@/components/ui/pagination-component";

interface Admin {
  _id: string;
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  email: string;
  hyiId?: string;
  userType: string;
  createdAt: string;
}
interface ApiResponse {
  success: boolean;
  message: string;
  pagination: {
    totalPages: number;
    total: number;
    page: number;
  };
  data: Admin[];
}

interface FilterParams {
  hyiId?: string;
  name?: string;
  email?: string;
  startDate?: string;
  endDate?: string;
  userType?: string;
}
interface Column {
  id: string;
  title: string;
  visible: boolean;
  width: string;
}
interface UserTypes {
  _id: string;
  name: string;
}
interface DateRange {
  from: Date | undefined;
  to: Date | undefined;
}

// Default columns configuration
const DEFAULT_COLUMNS: Column[] = [
  { id: "sno", title: "S.No", visible: true, width: "w-[40px]" },
  { id: "id", title: "User ID", visible: true, width: "w-[10%]" },
  {
    id: "info",
    title: "User Name",
    visible: true,
    width: "w-[25%]",
  },
  {
    id: "contact",
    title: "Contact",
    visible: true,
    width: "w-[20%]",
  },
  { id: "type", title: "User Type", visible: true, width: "w-[20%]" },
  {
    id: "created",
    title: "Created Date",
    visible: true,
    width: "w-[15%]",
  },
  { id: "action", title: "Action", visible: true, width: "w-[10%]" },
];

// Local storage key for column preferences
const COLUMNS_STORAGE_KEY = "admin_column_preferences";

// Helper function to check if localStorage is available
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
    localStorage.setItem(COLUMNS_STORAGE_KEY, JSON.stringify(columnVisibility));
  } catch (error) {
    console.error("Error saving columns to localStorage:", error);
  }
};

const loadColumnsFromStorage = (): Column[] => {
  if (!isLocalStorageAvailable()) {
    return DEFAULT_COLUMNS;
  }
  try {
    const stored = localStorage.getItem(COLUMNS_STORAGE_KEY);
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

export default function Admin() {
  const token = getCookie("token") || "";
  const [selectedAdminId, setselectedAdminId] = useState<string>("");
  const [openCreateAdminDialog, setOpenCreateAdminDialog] = useState(false);
  const [openEditAdminDialog, setOpenEditAdminDialog] = useState(false);
  const [openViewAdminDialog, setOpenViewAdminDialog] = useState(false);
  const [openDeleteAdminDialog, setOpenDeleteAdminDialog] = useState(false);
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [total, setTotal] = useState<number>(0);
  const [filters, setFilters] = useState<FilterParams>({
    hyiId: "",
    name: "",
    email: "",
    startDate: "",
    endDate: "",
    userType: "",
  });
  const [dateRange, setDateRange] = useState<DateRange>({
    from: undefined,
    to: undefined,
  });
  const [filterCollapsed, setFilterCollapsed] = useState<boolean>(true);
  const [columns, setColumns] = useState<Column[]>(DEFAULT_COLUMNS);
  const [isClient, setIsClient] = useState(false);
  const [userTypes, setUserTypes] = useState<UserTypes[]>([]);
  const isResettingRef = useRef(false);

  const breadcrumbs = {
    parents: [{ id: 1, name: "Dashboard", link: "/dashboard" }],
    title: "Users List",
  };

  useEffect(() => {
    fetchUserTypes();
  }, []);

  const fetchUserTypes = async (): Promise<void> => {
    try {
      const response = await dataManagementApi.getAllRoles(token);
      setUserTypes(response);
    } catch (error) {
      console.error("Error fetching Roles", error);
    }
  };

  // Handle client-side hydration
  useEffect(() => {
    setIsClient(true);
    // Load columns from localStorage after component mounts on client
    const savedColumns = loadColumnsFromStorage();
    setColumns(savedColumns);
  }, []);

  useEffect(() => {
    fetchAdmins(currentPage);
  }, [currentPage]);

  useEffect(() => {
    if (isResettingRef.current) {
      fetchAdmins(1);
      isResettingRef.current = false;
    }
  }, [filters]);

  const handleFilterChange = (field: keyof FilterParams, value: string) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const applyFilters = () => {
    setCurrentPage(1);
    fetchAdmins(1);
  };

  const resetFilters = () => {
    isResettingRef.current = true;
    setFilters({
      hyiId: "",
      name: "",
      email: "",
      startDate: "",
      endDate: "",
      userType: "",
    });
    setCurrentPage(1);
    setDateRange({ from: undefined, to: undefined });
    fetchAdmins(1);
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

  const fetchAdmins = async (page: number): Promise<void> => {
    setLoading(true);
    try {
      const response = (await adminApi.getAllAdmins(
        token,
        page,
        filters
      )) as ApiResponse;
      if (response && response.data) {
        setAdmins(response.data);
        setTotalPages(response.pagination.totalPages || 1);
        setCurrentPage(response.pagination.page || 1);
        setTotal(response.pagination.total || 0);
      } else {
        setError("No roles data found");
      }
    } catch (error) {
      console.error("Error fetching users", error);
      setError("Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  const handleDateFilterChange = (range: DateRange) => {
    setDateRange(range);
    const fromDate = range.from ? format(range.from, "yyyy-MM-dd") : "";
    const toDate = range.to ? format(range.to, "yyyy-MM-dd") : "";
    setFilters((prev) => ({
      ...prev,
      startDate: fromDate,
      endDate: fromDate === toDate ? "" : toDate,
    }));
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleViewAdmin = (AdminId?: string) => {
    if (!AdminId) return;
    setselectedAdminId(AdminId);
    setOpenViewAdminDialog(true);
  };

  const handleDelete = (AdminId?: string) => {
    if (!AdminId) return;
    setselectedAdminId(AdminId);
    setOpenDeleteAdminDialog(true);
  };

  const handleEditAdmin = (AdminId?: string) => {
    if (!AdminId) return;
    setselectedAdminId(AdminId);
    setOpenEditAdminDialog(true);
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

  const renderTableRow = (admin: Admin, index: number) => {
    return (
      <TableRow className="items-center" key={admin._id}>
        {columns.find((col) => col.id === "sno")?.visible && (
          <TableCell className="px-3 py-2">
            {(currentPage - 1) * 10 + index + 1}
          </TableCell>
        )}
        {columns.find((col) => col.id === "id")?.visible && (
          <TableCell className="font-medium">{admin.hyiId || "N/A"}</TableCell>
        )}
        {columns.find((col) => col.id === "info")?.visible && (
          <TableCell>
            <div className="space-y-1">
              <div className="font-medium capitalize">
                {admin.firstName && admin.lastName
                  ? `${admin.firstName} ${admin.lastName}`
                  : admin.firstName || admin.lastName || "N/A"}
              </div>
            </div>
          </TableCell>
        )}
        {columns.find((col) => col.id === "contact")?.visible && (
          <TableCell>
            <div className="space-y-1">
              <div className="text-sm">{admin.email || "N/A"}</div>
              <div className="text-xs text-gray-500">
                {admin.phoneNumber || "N/A"}
              </div>
            </div>
          </TableCell>
        )}
        {columns.find((col) => col.id === "type")?.visible && (
          <TableCell className="capitalize">
            <span className="inline-block w-24 text-center truncate px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">
              {admin.userType || "N/A"}
            </span>
          </TableCell>
        )}
        {columns.find((col) => col.id === "created")?.visible && (
          <TableCell>
            <div>{formatDateWithTime(admin.createdAt).date}</div>
            <div className="text-xs text-gray-500">
              {formatDateWithTime(admin.createdAt).time}
            </div>
          </TableCell>
        )}
        {columns.find((col) => col.id === "action")?.visible && (
          <TableCell>
            <div className="flex gap-1">
              <Button
                onClick={() => handleViewAdmin(admin._id)}
                className="mx-1 rounded-xl px-2 py-2"
                size="icon"
                variant="ghost"
              >
                <Eye className="h-4 w-4 text-white" />
              </Button>
              <Button
                onClick={() => handleEditAdmin(admin._id)}
                className="mx-1 rounded-xl px-2 py-2"
                size="icon"
                variant="ghost"
              >
                <Pencil className="h-4 w-4 text-white" />
              </Button>
              <Button
                onClick={() => handleDelete(admin._id)}
                className="mx-1 rounded-xl px-2 py-2"
                size="icon"
                variant="ghost"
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
      {/* Header Section - Responsive */}
      <div className="flex flex-col sm:flex-row justify-between p-4 pb-0 gap-4">
        <div className="flex-1 min-w-0">
          <CardTitle className="text-brand-600">Users Overview</CardTitle>
          <CardDescription className="mt-2">
            Discover all users and permissions across the platform, allowing
            efficient team management and access control.
          </CardDescription>
        </div>
        <div className="flex-shrink-0">
          <Button
            className="rounded-xl w-full sm:w-auto sm:ml-6 sm:mt-2 sm:mb-2"
            size={"sm"}
            onClick={() => setOpenCreateAdminDialog(true)}
          >
            <Plus className="h-4 w-4 mr-2" />
            <span className="sm:inline">Create User</span>
          </Button>
        </div>
      </div>

      {/* Filters - Responsive */}
      <Card className="m-4 mt-4">
        <CardContent>
          <Collapsible
            open={!filterCollapsed}
            onOpenChange={(open) => setFilterCollapsed(!open)}
          >
            <CollapsibleTrigger className="text-left w-full cursor-pointer">
              <CardTitle className="text-brand-600">Advanced Filters</CardTitle>
              <CardDescription className="mt-2">
                Filter Admins by various criteria to find exactly what you are
                looking for. Use multiple filters to narrow down your search
                results.
              </CardDescription>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="flex flex-col gap-6 sm:gap-2 pt-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-4">
                  <div className="flex flex-col">
                    <Label className="text-sm mb-1 block">User ID</Label>
                    <Input
                      placeholder="Enter User ID"
                      value={filters.hyiId || ""}
                      onChange={(e) =>
                        handleFilterChange("hyiId", e.target.value)
                      }
                      className="w-full"
                    />
                  </div>
                  <div className="flex flex-col">
                    <Label className="text-sm mb-1 block">Name</Label>
                    <Input
                      placeholder="Enter name"
                      value={filters.name || ""}
                      onChange={(e) =>
                        handleFilterChange("name", e.target.value)
                      }
                      className="w-full"
                    />
                  </div>
                  <div className="flex flex-col">
                    <Label className="text-sm mb-1 block">Email</Label>
                    <Input
                      placeholder="Enter email"
                      value={filters.email || ""}
                      onChange={(e) =>
                        handleFilterChange("email", e.target.value)
                      }
                      className="w-full"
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
                    <Label className="text-sm mb-1 block">User Type</Label>
                    <Select
                      value={filters.userType || ""}
                      onValueChange={(value) =>
                        handleFilterChange("userType", value)
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select user type" />
                      </SelectTrigger>
                      <SelectContent>
                        {userTypes.map((type) => (
                          <SelectItem key={type._id} value={type.name}>
                            {type.name.charAt(0).toUpperCase() +
                              type.name.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex justify-end gap-2 self-end">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={resetFilters}
                    className="flex-1 sm:flex-none"
                  >
                    Reset
                  </Button>
                  <Button
                    size="sm"
                    onClick={applyFilters}
                    className="flex-1 sm:flex-none"
                  >
                    Apply
                  </Button>
                </div>
              </div>
            </CollapsibleContent>
          </Collapsible>
        </CardContent>
      </Card>

      {/* Users Table - Responsive */}
      <Card className="m-4 mt-0">
        <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-brand-600">Users List</CardTitle>
            <CardDescription className="mt-2">
              Showing {admins.length} Users of {total} total entries | Page{" "}
              {currentPage} of {totalPages}
            </CardDescription>
          </div>
          <div className="flex-shrink-0 w-full sm:w-auto">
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
                {columns.map((column) => (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    checked={column.visible}
                    onCheckedChange={() => toggleColumnVisibility(column.id)}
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
          </div>
        </CardHeader>
        <CardContent className="p-4 sm:p-6">
          {loading ? (
            <div className="flex justify-center items-center h-40">
              <div className="text-center">
                <Users className="h-8 w-8 animate-spin mx-auto mb-2" />
                <p className="text-sm sm:text-base">Loading Users...</p>
              </div>
            </div>
          ) : error ? (
            <div className="flex justify-center items-center h-40 text-red-500">
              <p className="text-sm sm:text-base text-center px-4">{error}</p>
            </div>
          ) : (
            <>
              {/* Mobile Card View - Visible on small screens */}
              <div className="block sm:hidden space-y-4">
                {admins.length > 0 ? (
                  admins.map((admin, index) => (
                    <Card key={admin._id || index} className="p-4">
                      <div className="space-y-2">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-medium text-sm">
                              {admin.firstName && admin.lastName
                                ? `${admin.firstName} ${admin.lastName}`
                                : admin.firstName || admin.lastName || "N/A"}
                            </p>
                            <p className="text-xs text-gray-600">
                              {admin.email || "N/A"}
                            </p>
                          </div>
                          <div className="flex gap-1">
                            {/* Add action buttons for mobile - customize based on your needs */}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleViewAdmin(admin._id)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEditAdmin(admin._id)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(admin._id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                        <div className="text-xs text-gray-500">
                          <p>ID: {admin.hyiId || "N/A"}</p>
                          <p>Type: {admin.userType || "N/A"}</p>
                        </div>
                      </div>
                    </Card>
                  ))
                ) : (
                  <div className="flex flex-col items-center gap-2 py-10">
                    <Users className="h-8 w-8 text-gray-400" />
                    <span className="text-sm">No user records found</span>
                  </div>
                )}
              </div>

              {/* Desktop Table View - Hidden on mobile */}
              <div className="hidden sm:block overflow-x-auto">
                <Table className="min-w-full">
                  <TableHeader>{renderColumnHeaders()}</TableHeader>
                  <TableBody>
                    {admins.length > 0 ? (
                      admins.map((admin, index) => renderTableRow(admin, index))
                    ) : (
                      <TableRow>
                        <TableCell
                          colSpan={columns.filter((col) => col.visible).length}
                          className="text-center py-10"
                        >
                          <div className="flex flex-col items-center gap-2">
                            <Users className="h-8 w-8 text-gray-400" />
                            <span>No user records found</span>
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
                itemsPerPage={10}
                className="mt-4"
              />
            </>
          )}
        </CardContent>
      </Card>
      <CreateAdminDialog
        open={openCreateAdminDialog}
        onClose={() => setOpenCreateAdminDialog(false)}
        fetchAdmins={fetchAdmins}
        currentPage={currentPage}
      />
      <ViewAdminDialog
        open={openViewAdminDialog}
        onClose={() => setOpenViewAdminDialog(false)}
        selectedAdminId={selectedAdminId}
      />
      <DeleteAdminDialog
        open={openDeleteAdminDialog}
        onClose={() => setOpenDeleteAdminDialog(false)}
        selectedAdminId={selectedAdminId}
        fetchAdmins={fetchAdmins}
        currentPage={currentPage}
      />
      <EditAdminDialog
        open={openEditAdminDialog}
        onClose={() => setOpenEditAdminDialog(false)}
        selectedAdminId={selectedAdminId}
        fetchAdmins={fetchAdmins}
        currentPage={currentPage}
      />
    </>
  );
}
