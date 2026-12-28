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
import Crumbs from "@/components/crumbs";
import {
  Eye,
  MessageCircle,
  Trash2,
  Logs,
  Columns3,
  Building2,
  Phone,
  MapPin,
  Check,
  X,
  Pencil,
} from "lucide-react";
import { JSX, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { getCookie } from "@/lib/cookies";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { companyApi } from "@/lib/services/companyApi";
import ViewCompanyProfileDialog from "@/components/company/ViewCompanyProfile";
import DeleteCompanyDialog from "@/components/company/DeleteCompanyDialog";
import CompanyFeedBackDialog from "@/components/company/CompanyFeedBackDialog";
import CompanyFeedBackListDialog from "@/components/company/CompanyFeedBackListDialog";
import {
  formatDateWithTime,
  truncateText,
  extractBrowserInfo,
  TOTAL_COMPANY_DEFAULT_COLUMNS,
  getStatusStyles,
} from "@/lib/config/helperFunctions";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import CompanyIncompleteFilters, {
  FilterParams,
} from "@/components/company/CompanyIncompleteFilterCard";
import PaginationComponent from "@/components/ui/pagination-component";

// Define types
interface OnboardingIncompleteCompany {
  _id: string;
  companyId?: string;
  userType?: string;
  companyName: string;
  fullName?: string;
  email: string;
  hyiId: string;
  deviceInfo?: string;
  tin: string;
  panCard: string;
  organisationOnboardVerified: boolean;
  companyOpStatus: string;
  designation: string;
  phoneNumber?: string;
  address?: string;
  companyType: string;
  country: string;
  user: string;
  numberOfProjects?: number;
  numberOfTeams?: number;
  numberOfTalents?: number;
  numberOfRelationshipManagers?: number;
  numberOfPaymentTransactions?: number;
  firstName: string;
  lastName: string;
  createdAt: string;
  updatedAt: string;
  individualName: string;
  isOtpVerified: string | boolean;
  organizationFromIndex: number;
}
interface DateRange {
  from: Date | undefined;
  to: Date | undefined;
}
interface Column {
  id: string;
  title: string;
  visible: boolean;
  width: string;
}

const DEFAULT_COLUMNS: Column[] = TOTAL_COMPANY_DEFAULT_COLUMNS;

// Local storage key for column preferences
const COLUMNS_STORAGE_KEY = "incomplete_company_column_preferences";

const isLocalStorageAvailable = () => {
  try {
    return typeof window !== "undefined" && window.localStorage;
  } catch (error) {
    console.log(error);
    return false;
  }
};

// Utility functions for localStorage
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

export default function OnboardingIncompleteCompany() {
  const router = useRouter();
  const token = getCookie("token") || "";
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>("");
  const [openViewProfileDialog, setOpenViewProfileDialog] = useState(false);
  const [openDeleteCompanyDialog, setOpenDeleteCompanyDialog] = useState(false);
  const [openFeedbackDialog, setOpenFeedbackDialog] = useState(false);
  const [openFeedbackListDialog, setOpenFeedbackListDialog] = useState(false);
  const [companies, setCompanies] = useState<OnboardingIncompleteCompany[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [filters, setFilters] = useState<FilterParams>({
    hyiId: "",
    name: "",
    email: "",
    companyOpStatus: "",
    registedAtFrom: "",
    registedAtTo: "",
    userType: "",
    clickable: "",
    country: "",
    phoneNumber: "",
    isOtpVerified: "",
    organizationFromIndex: undefined,
  });
  const [columns, setColumns] = useState<Column[]>(DEFAULT_COLUMNS);
  const [isClient, setIsClient] = useState(false);
  const [dateRange, setDateRange] = useState<DateRange>({
    from: undefined,
    to: undefined,
  });
  const [filterCollapsed, setFilterCollapsed] = useState<boolean>(true);
  const isResettingRef = useRef(false);

  const breadcrumbs = {
    parents: [{ id: 1, name: "Dashboard", isDashboard: true }],
    title: "Onboarding Incomplete",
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
      // Set the clickable filter and fetch data immediately
      setFilters((prevFilters) => ({
        ...prevFilters,
        clickable: clickableParam,
      }));
      setCurrentPage(1);
      fetchCompanies(1, { ...filters, clickable: clickableParam });
    } else {
      // If no clickable parameter, fetch companies with current filters
      fetchCompanies(1);
    }
  }, []);

  useEffect(() => {
    if (
      currentPage > 1 ||
      !new URLSearchParams(window.location.search).get("clickable")
    ) {
      fetchCompanies(currentPage);
    }
  }, [currentPage]);

  useEffect(() => {
    if (isResettingRef.current) {
      fetchCompanies(1);
      isResettingRef.current = false;
    }
  }, [filters]);

  const handleFilterChange = (
    field: keyof FilterParams,
    value: string | string[]
  ) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const applyFilters = () => {
    setCurrentPage(1);
    fetchCompanies(1);
  };

  const resetFilters = () => {
    const urlParams = new URLSearchParams(window.location.search);
    const originalClickable = urlParams.get("clickable") || "";
    isResettingRef.current = true;
    setFilters({
      hyiId: "",
      name: "",
      email: "",
      companyOpStatus: "",
      registedAtFrom: "",
      registedAtTo: "",
      userType: "",
      clickable: originalClickable,
      country: "",
      phoneNumber: "",
      isOtpVerified: "",
      organizationFromIndex: undefined,
    });
    setDateRange({ from: undefined, to: undefined });
    setCurrentPage(1);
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

  const fetchCompanies = async (
    page: number,
    customFilters?: FilterParams
  ): Promise<void> => {
    setLoading(true);
    try {
      const filtersToUse = customFilters || filters;
      const response = await companyApi.getAllOnboardingIncompleteCompanies(
        token,
        page,
        filtersToUse
      );
      if (response && response.companies) {
        setCompanies(response.companies);
        setTotalPages(response.totalPages || 1);
        setCurrentPage(response.currentPage || 1);
        setTotalCount(response.totalCount || 0);
      } else {
        setError("No onboarding incomplete company data found");
      }
    } catch (error) {
      console.error("Error fetching onboarding incomplete companies", error);
      setError("Failed to fetch onboarding incomplete companies");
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
      registedAtFrom: fromDate,
      registedAtTo: fromDate === toDate ? "" : toDate,
    }));
  };

  const handleExport = async () => {
    setLoading(true);
    try {
      // Ensure export flag is always present and true
      const exportFilters = {
        ...filters,
        export: true, // Always pass export: true
      };
      const blob = await companyApi.getAllOnboardingIncompleteCompanies(
        token,
        1,
        exportFilters
      );
      // Download the file
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `Company_export_${
        new Date().toISOString().split("T")[0]
      }.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Export failed:", error);
      setError("Failed to export company data");
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const formatBoolean = (value?: boolean): JSX.Element => {
    if (value === undefined || value === null) {
      return <span>N/A</span>;
    }
    return value ? (
      <Check className="h-6 w-6 text-green-500 text-center" />
    ) : (
      <X className="h-5 w-5 text-red-500 text-center" />
    );
  };

  const handleViewProfile = (companyId?: string) => {
    if (!companyId) return;
    setSelectedCompanyId(companyId);
    setOpenViewProfileDialog(true);
  };

  const handleEditProfile = (companyId?: string) => {
    router.push(`/onboardIncompleteCompany/${companyId}/editCompany`);
  };

  const handleDelete = (companyId?: string) => {
    if (!companyId) return;
    setSelectedCompanyId(companyId);
    setOpenDeleteCompanyDialog(true);
  };

  const handleFeedback = (companyId?: string) => {
    if (!companyId) return;
    setSelectedCompanyId(companyId);
    setOpenFeedbackDialog(true);
  };

  const handleFeedbackList = (companyId?: string) => {
    if (!companyId) return;
    setSelectedCompanyId(companyId);
    setOpenFeedbackListDialog(true);
  };

  const renderOtpStatus = (
    isOtpVerified: string | boolean | undefined | null
  ) => {
    const isVerified = isOtpVerified === "true" || isOtpVerified === true;
    const isFalse = isOtpVerified === "false" || isOtpVerified === false;
    if (isVerified) {
      return <Check className="h-6 w-6 text-green-500" />;
    } else if (isFalse) {
      return <X className="h-5 w-5 text-red-500" />;
    } else {
      return <span>N/A</span>;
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
                className={`${
                  column.width
                } text-gray-500 bg-gray-100 font-semibold ${
                  column.id === "sno"
                    ? "md:sticky md:left-0 md:z-20 bg-gray-100"
                    : column.id === "registered"
                    ? "md:sticky md:left-[40px] md:z-20 bg-gray-100"
                    : column.id === "id"
                    ? "md:sticky md:left-[150px] md:z-20 bg-gray-100"
                    : column.id === "name"
                    ? "md:sticky md:left-[235px] md:z-20 bg-gray-100"
                    : ""
                }`}
              >
                {column.title}
              </TableHead>
            )
        )}
      </TableRow>
    );
  };

  const renderTableRow = (company: OnboardingIncompleteCompany) => {
    return (
      <TableRow className="items-center" key={company.companyId}>
        {columns.find((col) => col.id === "sno")?.visible && (
          <TableCell className="px-3 py-2 md:sticky md:left-0 md:z-10 md:bg-white">
            {(currentPage - 1) * 50 + companies.indexOf(company) + 1}
          </TableCell>
        )}
        {columns.find((col) => col.id === "registered")?.visible && (
          <TableCell className="px-3 py-2 md:sticky md:left-[40px] md:z-10 md:bg-white">
            <div>{formatDateWithTime(company.createdAt).date}</div>
            <div className="text-xs text-gray-500">
              {formatDateWithTime(company.createdAt).time}
            </div>
          </TableCell>
        )}
        {columns.find((col) => col.id === "id")?.visible && (
          <TableCell className="px-3 py-2 md:sticky md:left-[150px] md:z-10 md:bg-white">
            {company.hyiId || "N/A"}
          </TableCell>
        )}
        {columns.find((col) => col.id === "name")?.visible && (
          <TableCell
            title={company.companyName}
            className="font-medium capitalize px-3 py-2 md:sticky md:left-[235px] md:z-10 md:bg-white"
          >
            {truncateText(company.companyName, 20) || "N/A"}
          </TableCell>
        )}
        {columns.find((col) => col.id === "fullName")?.visible && (
          <TableCell className="font-medium capitalize">
            {truncateText(company.fullName, 20) || "N/A"}
          </TableCell>
        )}
        {columns.find((col) => col.id === "userType")?.visible && (
          <TableCell className="font-bold capitalize">
            {company.userType || "N/A"}
          </TableCell>
        )}
        {columns.find((col) => col.id === "email")?.visible && (
          <TableCell title={company.email} className="font-medium">
            {truncateText(company.email, 20) || "N/A"}
          </TableCell>
        )}
        {columns.find((col) => col.id === "contact")?.visible && (
          <TableCell>
            <div className="space-y-1">
              <div className="flex items-center gap-1 text-sm">
                <Phone className="h-3 w-3" />
                {company.phoneNumber || "N/A"}
              </div>
            </div>
          </TableCell>
        )}
        {columns.find((col) => col.id === "otpVerified")?.visible && (
          <TableCell className="font-medium">
            {renderOtpStatus(company?.isOtpVerified)}
          </TableCell>
        )}
        {columns.find((col) => col.id === "formDropped")?.visible && (
          <TableCell className="font-medium">
            {{
              1: "Basic Details",
              2: "Verification Details",
            }[company?.organizationFromIndex] || "N/A"}
          </TableCell>
        )}
        {columns.find((col) => col.id === "country")?.visible && (
          <TableCell className="font-medium">
            {truncateText(company.country, 20) || "N/A"}
          </TableCell>
        )}
        {columns.find((col) => col.id === "designation")?.visible && (
          <TableCell>{company.designation || "N/A"}</TableCell>
        )}
        {columns.find((col) => col.id === "type")?.visible && (
          <TableCell className="capitalize">
            {truncateText(company.companyType, 25) || "N/A"}
          </TableCell>
        )}
        {columns.find((col) => col.id === "status")?.visible && (
          <TableCell>
            <span
              className={cn(
                "capitalize px-2 py-1 rounded-full text-xs flex justify-center items-center text-center font-semibold w-22",
                getStatusStyles(company.companyOpStatus || "")
              )}
            >
              {truncateText(company.companyOpStatus, 15) || "N/A"}
            </span>
          </TableCell>
        )}
        {columns.find((col) => col.id === "tin")?.visible && (
          <TableCell className="px-3 py-2">{company.tin || "N/A"}</TableCell>
        )}
        {columns.find((col) => col.id === "panCard")?.visible && (
          <TableCell className="px-3 py-2">
            {company.panCard || "N/A"}
          </TableCell>
        )}
        {columns.find((col) => col.id === "verified")?.visible && (
          <TableCell className="px-3 py-2">
            {formatBoolean(company.organisationOnboardVerified)}
          </TableCell>
        )}
        {columns.find((col) => col.id === "projects")?.visible && (
          <TableCell className="text-center">
            {company.numberOfProjects}
          </TableCell>
        )}
        {columns.find((col) => col.id === "teams")?.visible && (
          <TableCell className="text-center">{company.numberOfTeams}</TableCell>
        )}
        {columns.find((col) => col.id === "talents")?.visible && (
          <TableCell className="text-center">
            {company.numberOfTalents}
          </TableCell>
        )}
        {columns.find((col) => col.id === "managers")?.visible && (
          <TableCell className="text-center">
            {company.numberOfRelationshipManagers}
          </TableCell>
        )}
        {columns.find((col) => col.id === "payments")?.visible && (
          <TableCell className="text-center">
            {company.numberOfPaymentTransactions}
          </TableCell>
        )}
        {columns.find((col) => col.id === "updatedAt")?.visible && (
          <TableCell>
            <div>{formatDateWithTime(company.updatedAt).date}</div>
            <div className="text-xs text-gray-500">
              {formatDateWithTime(company.updatedAt).time}
            </div>
          </TableCell>
        )}
        {columns.find((col) => col.id === "address")?.visible && (
          <TableCell>
            <div className="flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              <span className="truncate max-w-[150px]" title={company.address}>
                {company.address || "N/A"}
              </span>
            </div>
          </TableCell>
        )}
        {columns.find((col) => col.id === "deviceInfo")?.visible && (
          <TableCell className="px-3 py-2" title={company.deviceInfo}>
            {extractBrowserInfo(company.deviceInfo)}
          </TableCell>
        )}
        {columns.find((col) => col.id === "action")?.visible && (
          <TableCell>
            <div className="flex gap-1">
              <Button
                onClick={() => handleViewProfile(company?.companyId)}
                className="mx-1 rounded-xl px-2 py-2"
                size="icon"
                variant="ghost"
                disabled={!company?.companyId}
              >
                <Eye className="h-4 w-4 text-white" />
              </Button>
              <Button
                onClick={() => handleEditProfile(company?.companyId)}
                className="mx-1 rounded-xl px-2 py-2"
                size="icon"
                variant="ghost"
                disabled={!company?.companyId}
              >
                <Pencil className="h-4 w-4 text-white" />
              </Button>
              <Button
                onClick={() => handleFeedback(company?.companyId)}
                className="mx-1 rounded-xl px-2 py-2"
                size="icon"
                variant="ghost"
                disabled={!company?.companyId}
              >
                <MessageCircle className="h-4 w-4 text-white" />
              </Button>
              <Button
                onClick={() => handleFeedbackList(company?.companyId)}
                className="mx-1 rounded-xl px-2 py-2"
                size="icon"
                variant="ghost"
                disabled={!company?.companyId}
              >
                <Logs className="h-4 w-4 text-white" />
              </Button>
              <Button
                onClick={() => handleDelete(company?.companyId || company?._id)}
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
      <div className="flex justify-between p-4 pb-0">
        <div className="">
          <CardTitle className="text-brand-600">
            Onboarding Incomplete Companies
          </CardTitle>
          <CardDescription className="mt-2">
            Manage companies that have not completed their onboarding process.
            These companies have started registration but have not finished all
            required steps.
          </CardDescription>
        </div>
      </div>
      {/* Filters */}
      <CompanyIncompleteFilters
        filters={filters}
        onFilterChange={handleFilterChange}
        onApplyFilters={applyFilters}
        onResetFilters={resetFilters}
        dateRange={dateRange}
        onDateRangeChange={handleDateFilterChange}
        filterCollapsed={filterCollapsed}
        onFilterCollapseChange={setFilterCollapsed}
        onExport={handleExport}
      />
      {/* Companies Table */}
      <Card className="m-4 mt-0">
        <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4">
          <div>
            <CardTitle className="text-brand-600">
              Onboarding Incomplete Companies List
            </CardTitle>
            <CardDescription className="mt-2">
              Showing {companies.length} companies of {totalCount} total entries
              | Page {currentPage} of {totalPages}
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
                <Building2 className="h-8 w-8 animate-spin mx-auto mb-2" />
                Loading onboarding incomplete companies...
              </div>
            </div>
          ) : error ? (
            <div className="flex justify-center items-center h-40 text-red-500">
              {error}
            </div>
          ) : (
            <>
              <Table className="p-4">
                <TableHeader>{renderColumnHeaders()}</TableHeader>
                <TableBody>
                  {companies.length > 0 ? (
                    companies.map((company) => renderTableRow(company))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={19} className="text-center py-10">
                        <div className="flex flex-col items-center gap-2">
                          <Building2 className="h-8 w-8 text-gray-400" />
                          <span>
                            No onboarding incomplete company records found
                          </span>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
              <PaginationComponent
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
                totalItems={totalCount}
                itemsPerPage={50}
                className="mt-4"
              />
            </>
          )}
        </CardContent>
      </Card>
      <ViewCompanyProfileDialog
        open={openViewProfileDialog}
        onClose={() => setOpenViewProfileDialog(false)}
        selectedCompanyId={selectedCompanyId}
      />
      <DeleteCompanyDialog
        open={openDeleteCompanyDialog}
        onClose={() => setOpenDeleteCompanyDialog(false)}
        selectedCompanyId={selectedCompanyId}
        fetchCompanies={fetchCompanies}
        currentPage={currentPage}
      />
      <CompanyFeedBackDialog
        open={openFeedbackDialog}
        onClose={() => setOpenFeedbackDialog(false)}
        selectedCompanyId={selectedCompanyId}
        fetchCompanies={fetchCompanies}
        currentPage={currentPage}
      />
      <CompanyFeedBackListDialog
        open={openFeedbackListDialog}
        onClose={() => setOpenFeedbackListDialog(false)}
        selectedCompanyId={selectedCompanyId}
      />
    </>
  );
}
