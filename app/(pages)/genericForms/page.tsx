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
import { FileText, Logs, MessageCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { getCookie } from "@/lib/cookies";
import { leadManagementApi } from "@/lib/services/leadManagementApi";
import { formatDateWithTime, truncateText } from "@/lib/config/helperFunctions";
import PaginationComponent from "@/components/ui/pagination-component";
import { format } from "date-fns";
import DateRangePicker from "@/components/ui/date-range-picker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import FeedBackDialog from "@/components/genericForms/FeedBackDialog";
import FeedBackListDialog from "@/components/genericForms/FeedBackListDialog";

interface GenericForm {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  message: string;
  formPage: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

interface ApiResponse {
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  success: boolean;
  data: GenericForm[];
}
interface FilterParams {
  name?: string;
  email?: string;
  formPage?: string;
  startDate?: string;
  endDate?: string;
  status?: string;
}

interface DateRange {
  from: Date | undefined;
  to: Date | undefined;
}

export default function GenericForms() {
  const token = getCookie("token") || "";
  const [genericForms, setGenericForms] = useState<GenericForm[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [filters, setFilters] = useState<FilterParams>({
    name: "",
    email: "",
    formPage: "",
    startDate: "",
    endDate: "",
    status: "",
  });
  const [dateRange, setDateRange] = useState<DateRange>({
    from: undefined,
    to: undefined,
  });
  const [filterCollapsed, setFilterCollapsed] = useState<boolean>(true);
  const [selectedFormId, setSelectedFormId] = useState<string>("");
  const [openFeedBackDialog, setOpenFeedBackDialog] = useState(false);
  const [openFeedBackListDialog, setOpenFeedBackListDialog] = useState(false);

  const breadcrumbs = {
    parents: [{ id: 1, name: "Dashboard", isDashboard: true }],
    title: "Generic Form Management",
  };

  useEffect(() => {
    fetchGenericFormData(1, filters);
  }, []);

  useEffect(() => {
    if (
      currentPage > 1 ||
      !new URLSearchParams(window.location.search).get("clickable")
    ) {
      fetchGenericFormData(currentPage, filters);
    }
  }, [currentPage]);

  const handleFilterChange = (field: keyof FilterParams, value: string) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const applyFilters = () => {
    setCurrentPage(1);
    fetchGenericFormData(1, filters); // Pass current filters explicitly
  };

  const resetFilters = () => {
    const clearedFilters: FilterParams = {
      name: "",
      email: "",
      formPage: "",
      startDate: "",
      endDate: "",
      status: "",
    };
    setDateRange({ from: undefined, to: undefined });
    setFilters(clearedFilters);
    setCurrentPage(1);
    fetchGenericFormData(1, clearedFilters); // Pass cleared filters directly
  };

  const fetchGenericFormData = async (
    page: number = currentPage,
    customFilters?: FilterParams
  ): Promise<void> => {
    const activeFilters = customFilters ?? filters; // Use passed filters or fallback to state
    setLoading(true);
    setError(null);
    try {
      const response = (await leadManagementApi.getGenericForms(
        token,
        page,
        activeFilters
      )) as ApiResponse;
      if (response && response.data) {
        setGenericForms(response.data);
        setTotalPages(response.pagination.totalPages || 1);
        setCurrentPage(response.pagination.page || 1);
        setTotalCount(response.pagination.total || 0);
      } else {
        setError("No form data found");
      }
    } catch (error) {
      console.error("Error fetching generic forms", error);
      setError("Failed to fetch generic forms");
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

  const handleFeedback = (formId?: string) => {
    if (!formId) return;
    setSelectedFormId(formId);
    setOpenFeedBackDialog(true);
  };

  const handleFeedbackList = (formId?: string) => {
    if (!formId) return;
    setSelectedFormId(formId);
    setOpenFeedBackListDialog(true);
  };

  const getFormPageColor = (formPage: string) => {
    const colorMap: Record<string, string> = {
      "AGI Enroll Form": "bg-blue-100 text-blue-800",
      "Talent Support Form": "bg-green-100 text-green-800",
      "Registration Form": "bg-purple-100 text-purple-800",
      "Company Form": "bg-orange-100 text-orange-800",
    };
    return colorMap[formPage] || "bg-gray-100 text-gray-800";
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case "open":
        return "bg-green-100 text-green-800";
      case "close":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <>
      <Crumbs crumbs={breadcrumbs} />
      <div className="flex justify-between p-4 pb-0">
        <div className="">
          <CardTitle className="text-brand-600">
            Generic Forms Overview
          </CardTitle>
          <CardDescription className="mt-2">
            Manage and track form submissions across your platform. Monitor form
            activity, user inquiries, and engagement metrics from various forms.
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
                Filter form submissions by various criteria to find exactly what
                you are looking for. Use multiple filters to narrow down your
                search results.
              </CardDescription>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="flex flex-col gap-6 sm:gap-4 pt-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-4">
                  <div className="flex flex-col">
                    <Label className="text-sm mb-1">Name</Label>
                    <Input
                      placeholder="Enter user name"
                      value={filters.name || ""}
                      onChange={(e) =>
                        handleFilterChange("name", e.target.value)
                      }
                    />
                  </div>
                  <div className="flex flex-col">
                    <Label className="text-sm mb-1">Email</Label>
                    <Input
                      placeholder="Enter email address"
                      value={filters.email || ""}
                      onChange={(e) =>
                        handleFilterChange("email", e.target.value)
                      }
                    />
                  </div>
                  <div className="flex flex-col">
                    <Label className="text-sm mb-1">Form Page</Label>
                    <Select
                      value={filters.formPage || "All"}
                      onValueChange={(value) =>
                        handleFilterChange(
                          "formPage",
                          value === "All" ? "" : value
                        )
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select form page" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="All">All</SelectItem>
                        <SelectItem value="Company Form">
                          Company Form
                        </SelectItem>
                        <SelectItem value="Talent Support Form">
                          Talent Support Form
                        </SelectItem>
                        <SelectItem value="AGI Enroll Form">
                          AGI Enroll Form
                        </SelectItem>
                        <SelectItem value="Registration Form">
                          Registration Form
                        </SelectItem>
                        <SelectItem value="Python Form">Python Form</SelectItem>
                      </SelectContent>
                    </Select>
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
                    <Label className="text-sm mb-1">Status</Label>
                    <Select
                      value={filters.status || "All"}
                      onValueChange={(value) =>
                        handleFilterChange(
                          "status",
                          value === "All" ? "" : value
                        )
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="All">All</SelectItem>
                        <SelectItem value="open">Open</SelectItem>
                        <SelectItem value="close">Close</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex justify-end gap-2 self-end">
                  <Button variant="outline" onClick={resetFilters}>
                    Reset
                  </Button>
                  <Button onClick={applyFilters}>Apply</Button>
                </div>
              </div>
            </CollapsibleContent>
          </Collapsible>
        </CardContent>
      </Card>

      {/* Generic Forms Table */}
      <Card className="m-4 mt-0">
        <CardHeader className="flex flex-row items-center justify-between mb-4">
          <div>
            <CardTitle className="text-brand-600">Form Submissions</CardTitle>
            <CardDescription className="mt-2">
              Showing {genericForms.length} forms of {totalCount} total entries
              | Page {currentPage} of {totalPages}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center h-40">
              <div className="text-center">
                <FileText className="h-8 w-8 animate-spin mx-auto mb-2" />
                Loading forms...
              </div>
            </div>
          ) : error ? (
            <div className="flex justify-center items-center h-40 text-red-500">
              {error}
            </div>
          ) : (
            <>
              <Table className="p-4">
                <TableHeader>
                  <TableRow className="w-full">
                    <TableHead className="w-[30px] text-gray-500 font-semibold bg-gray-100">
                      S.No
                    </TableHead>
                    <TableHead className="w-[130px] text-gray-500 font-semibold bg-gray-100">
                      Name
                    </TableHead>
                    <TableHead className="w-[130px] text-gray-500 font-semibold bg-gray-100">
                      Email
                    </TableHead>
                    <TableHead className="w-[130px] text-gray-500 font-semibold bg-gray-100">
                      Contact Info
                    </TableHead>
                    <TableHead className="w-[150px] text-gray-500 bg-gray-100 font-semibold">
                      Form Page
                    </TableHead>
                    <TableHead className="w-[200px] text-gray-500 font-semibold bg-gray-100">
                      Message
                    </TableHead>
                    <TableHead className="w-[120px] text-gray-500 bg-gray-100 font-semibold">
                      Created At
                    </TableHead>
                    <TableHead className="w-[120px] text-gray-500 bg-gray-100 font-semibold">
                      Updated At
                    </TableHead>
                    <TableHead className="w-[120px] text-gray-500 bg-gray-100 font-semibold">
                      Status
                    </TableHead>
                    <TableHead className="w-[120px] text-gray-500 bg-gray-100 font-semibold">
                      Action
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {genericForms.length > 0 ? (
                    genericForms.map((form, index) => (
                      <TableRow className="items-center" key={form._id}>
                        <TableCell className="px-3 py-2">
                          {(currentPage - 1) * 10 + index + 1}
                        </TableCell>
                        <TableCell className="px-3 py-2">
                          <div className="space-y-1">
                            <div className="font-medium capitalize">
                              {form.firstName || "N/A"} {form.lastName}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="px-3 py-2">
                          <div className="space-y-1">
                            <div className="font-medium capitalize">
                              {form.email}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="px-3 py-2">
                          <div className="space-y-1">
                            <div className="font-medium">
                              {form.phoneNumber}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="px-3 py-2">
                          <span
                            className={`inline-flex px-2 py-1 rounded-full font-semibold text-xs ${getFormPageColor(
                              form.formPage
                            )}`}
                          >
                            {form.formPage}
                          </span>
                        </TableCell>
                        <TableCell className="px-3 py-2">
                          <div className="max-w-[250px]">
                            <div
                              className="text-sm truncate"
                              title={form.message}
                            >
                              {truncateText(form.message, 50) || "N/A"}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="px-3 py-2">
                          <div>
                            <div>{formatDateWithTime(form.createdAt).date}</div>
                            <div className="text-xs text-gray-500">
                              {formatDateWithTime(form.createdAt).time}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="px-3 py-2">
                          <div>
                            <div>{formatDateWithTime(form.updatedAt).date}</div>
                            <div className="text-xs text-gray-500">
                              {formatDateWithTime(form.updatedAt).time}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="px-3 py-2">
                          <div className="space-y-1">
                            <span
                              className={`flex justify-center w-20 px-2 py-1 rounded-full font-semibold text-xs capitalize ${getStatusColor(
                                form?.status
                              )}`}
                            >
                              {form?.status || "N/A"}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="px-3 py-2">
                          <div className="flex gap-1">
                            <Button
                              className="mx-1 rounded-xl px-2 py-2"
                              size="icon"
                              variant="ghost"
                              title="Add Comments"
                              onClick={() => handleFeedback(form?._id)}
                            >
                              <MessageCircle className="h-4 w-4" />
                            </Button>
                            <Button
                              className="mx-1 rounded-xl px-2 py-2"
                              size="icon"
                              variant="ghost"
                              title="View Comments"
                              onClick={() => handleFeedbackList(form?._id)}
                            >
                              <Logs className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={10} className="text-center py-10">
                        <div className="flex flex-col items-center gap-2">
                          <FileText className="h-8 w-8 text-gray-400" />
                          <span>No form submissions found</span>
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
                itemsPerPage={10}
                className="mt-4"
              />
            </>
          )}
        </CardContent>
      </Card>
      <FeedBackDialog
        open={openFeedBackDialog}
        onClose={() => setOpenFeedBackDialog(false)}
        selectedFormId={selectedFormId}
        fetchGenericFormData={fetchGenericFormData}
        currentPage={currentPage}
      />
      <FeedBackListDialog
        open={openFeedBackListDialog}
        onClose={() => setOpenFeedBackListDialog(false)}
        selectedFormId={selectedFormId}
      />
    </>
  );
}
