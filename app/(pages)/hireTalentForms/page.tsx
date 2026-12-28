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
import { useEffect, useRef, useState } from "react";
import { getCookie } from "@/lib/cookies";
import { leadManagementApi } from "@/lib/services/leadManagementApi";
import { formatDateWithTime, truncateText } from "@/lib/config/helperFunctions";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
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
import FeedBackDialog from "@/components/hireTalentForms/FeedBackDialog";
import FeedBackListDialog from "@/components/hireTalentForms/FeedBackListDialog";

interface HireTalentForm {
  _id: string;
  ticketId: string;
  name: string;
  email: string;
  phoneNumber: string;
  companyName: string;
  companySize: string;
  role: string;
  talentDuration: string;
  talentSkills: string[];
  status: string;
  submittedAt: string;
  __v: number;
}

interface ApiResponse {
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  success: boolean;
  data: HireTalentForm[];
}
interface HireTalentFormFilters {
  name?: string;
  email?: string;
  role?: string;
  startDate?: string;
  endDate?: string;
  status?: string;
  ticketId?: string;
  companyName?: string;
}
interface DateRange {
  from: Date | undefined;
  to: Date | undefined;
}

export default function HireTalentForms() {
  const token = getCookie("token") || "";
  const [hireTalentForms, setHireTalentForms] = useState<HireTalentForm[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [filters, setFilters] = useState<HireTalentFormFilters>({
    name: "",
    email: "",
    role: "",
    startDate: "",
    endDate: "",
    ticketId: "",
    companyName: "",
  });
  const [dateRange, setDateRange] = useState<DateRange>({
    from: undefined,
    to: undefined,
  });
  const [filterCollapsed, setFilterCollapsed] = useState<boolean>(true);
  const [selectedFormId, setSelectedFormId] = useState<string>("");
  const [openFeedBackDialog, setOpenFeedBackDialog] = useState(false);
  const [openFeedBackListDialog, setOpenFeedBackListDialog] = useState(false);
  const isResettingRef = useRef(false);

  const breadcrumbs = {
    parents: [{ id: 1, name: "Dashboard", isDashboard: true }],
    title: "Hire Talent Form Management",
  };

  useEffect(() => {
    fetchHireTalentFormData(currentPage);
  }, [currentPage]);

  useEffect(() => {
    if (
      currentPage > 1 ||
      !new URLSearchParams(window.location.search).get("clickable")
    ) {
      fetchHireTalentFormData(currentPage);
    }
  }, [currentPage]);

  useEffect(() => {
    if (isResettingRef.current) {
      fetchHireTalentFormData(1);
      isResettingRef.current = false;
    }
  }, [filters]);

  const handleFilterChange = (
    field: keyof HireTalentFormFilters,
    value: string
  ) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const applyFilters = () => {
    setCurrentPage(1);
    fetchHireTalentFormData(1);
  };

  const resetFilters = () => {
    isResettingRef.current = true;
    setFilters({
      name: "",
      email: "",
      role: "",
      startDate: "",
      endDate: "",
      ticketId: "",
      companyName: "",
    });
    setDateRange({ from: undefined, to: undefined });
    setCurrentPage(1);
    fetchHireTalentFormData(1);
  };

  const fetchHireTalentFormData = async (page: number): Promise<void> => {
    setLoading(true);
    try {
      const response = (await leadManagementApi.getHireTalentForms(
        token,
        page,
        filters
      )) as ApiResponse;
      if (response && response.data) {
        setHireTalentForms(response.data);
        setTotalPages(response.pagination.totalPages || 1);
        setCurrentPage(response.pagination.page || 1);
        setTotalCount(response.pagination.total || 0);
      } else {
        setError("No hire talent form data found");
      }
    } catch (error) {
      console.error("Error fetching hire talent forms", error);
      setError("Failed to fetch hire talent forms");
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

  const getRoleColor = (role: string) => {
    const colorMap: Record<string, string> = {
      Designer: "bg-blue-100 text-blue-800",
      Developer: "bg-green-100 text-green-800",
      "Project Manager": "bg-purple-100 text-purple-800",
      "Project-Manager": "bg-purple-100 text-purple-800",
      "Research-Analyst": "bg-orange-100 text-orange-800",
      "Research Analyst": "bg-orange-100 text-orange-800",
      "Business-Analyst": "bg-yellow-100 text-yellow-800",
      "Business Analyst": "bg-yellow-100 text-yellow-800",
      "Software-Architect": "bg-red-100 text-red-800",
      Mentor: "bg-teal-100 text-teal-800",
    };
    return colorMap[role] || "bg-gray-100 text-gray-800";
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
            Hire Talent Forms Overview
          </CardTitle>
          <CardDescription className="mt-2">
            Manage and track talent hiring form submissions. Monitor hiring
            requests, company requirements, and talent acquisition metrics
            across your platform.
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
                Filter hire talent form submissions by various criteria to find
                exactly what you are looking for. Use multiple filters to narrow
                down your search results.
              </CardDescription>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="flex flex-col gap-6 sm:gap-4 pt-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-4">
                  <div className="flex flex-col">
                    <Label className="text-sm mb-1">Ticket ID</Label>
                    <Input
                      placeholder="Enter ticket ID"
                      value={filters.ticketId || ""}
                      onChange={(e) =>
                        handleFilterChange("ticketId", e.target.value)
                      }
                    />
                  </div>
                  <div className="flex flex-col">
                    <Label className="text-sm mb-1">Name</Label>
                    <Input
                      placeholder="Enter candidate name"
                      value={filters.name || ""}
                      onChange={(e) =>
                        handleFilterChange("name", e.target.value)
                      }
                    />
                  </div>
                  <div className="flex flex-col">
                    <Label className="text-sm mb-1">Company Name</Label>
                    <Input
                      placeholder="Enter company name"
                      value={filters.companyName || ""}
                      onChange={(e) =>
                        handleFilterChange("companyName", e.target.value)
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
                    <Label className="text-sm mb-1">Role</Label>
                    <Input
                      type="text"
                      placeholder="Enter role"
                      value={filters.role || ""}
                      onChange={(e) =>
                        handleFilterChange("role", e.target.value)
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

      {/* Hire Talent Forms Table */}
      <Card className="m-4 mt-0">
        <CardHeader className="flex flex-row items-center justify-between mb-4">
          <div>
            <CardTitle className="text-brand-600">
              Hire Talent Submissions
            </CardTitle>
            <CardDescription className="mt-2">
              Showing {hireTalentForms.length} applications of {totalCount}{" "}
              total entries | Page {currentPage} of {totalPages}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center h-40">
              <div className="text-center">
                <FileText className="h-8 w-8 animate-spin mx-auto mb-2" />
                Loading hire talent forms...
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
                    <TableHead className="w-[80px] text-gray-500 font-semibold bg-gray-100">
                      Ticket ID
                    </TableHead>
                    <TableHead className="w-[120px] text-gray-500 font-semibold bg-gray-100">
                      Name
                    </TableHead>
                    <TableHead className="w-[130px] text-gray-500 font-semibold bg-gray-100">
                      Email
                    </TableHead>
                    <TableHead className="w-[120px] text-gray-500 font-semibold bg-gray-100">
                      Phone
                    </TableHead>
                    <TableHead className="w-[120px] text-gray-500 bg-gray-100 font-semibold">
                      Company
                    </TableHead>
                    <TableHead className="w-[100px] text-gray-500 bg-gray-100 font-semibold">
                      Role
                    </TableHead>
                    <TableHead className="w-[100px] text-gray-500 bg-gray-100 font-semibold">
                      Size
                    </TableHead>
                    <TableHead className="w-[120px] text-gray-500 bg-gray-100 font-semibold">
                      Duration
                    </TableHead>
                    <TableHead className="w-[150px] text-gray-500 bg-gray-100 font-semibold">
                      Skills
                    </TableHead>
                    <TableHead className="w-[120px] text-gray-500 bg-gray-100 font-semibold">
                      Created At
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
                  {hireTalentForms.length > 0 ? (
                    hireTalentForms.map((form, index) => (
                      <TableRow className="items-center" key={form._id}>
                        <TableCell className="px-3 py-2">
                          {(currentPage - 1) * 10 + index + 1}
                        </TableCell>
                        <TableCell className="px-3 py-2">
                          <div className="px-2 py-1 font-medium">
                            {form.ticketId}
                          </div>
                        </TableCell>
                        <TableCell className="px-3 py-2">
                          <div className="font-medium capitalize">
                            {form.name || "N/A"}
                          </div>
                        </TableCell>
                        <TableCell className="px-3 py-2">
                          <div className="font-medium">{form.email}</div>
                        </TableCell>
                        <TableCell className="px-3 py-2">
                          <div className="font-medium">{form.phoneNumber}</div>
                        </TableCell>
                        <TableCell className="px-3 py-2">
                          <div className="font-medium">{form.companyName}</div>
                        </TableCell>
                        <TableCell className="px-3 py-2">
                          <span
                            className={`flex justify-center items-center px-2 py-1 rounded-full font-semibold text-xs w-30 ${getRoleColor(
                              form.role
                            )}`}
                          >
                            {truncateText(form.role, 20)}
                          </span>
                        </TableCell>
                        <TableCell className="px-3 py-2">
                          <div className="font-medium">{form.companySize}</div>
                        </TableCell>
                        <TableCell className="px-3 py-2">
                          <div className="font-medium">
                            {form.talentDuration}
                          </div>
                        </TableCell>
                        <TableCell className="px-3 py-2">
                          <div className="max-w-[200px] text-sm font-medium">
                            {form.talentSkills &&
                            form.talentSkills.length > 0 ? (
                              <div className="flex flex-wrap gap-1">
                                {form.talentSkills
                                  .slice(0, 2)
                                  .map((skill, skillIndex) => (
                                    <Badge
                                      key={skillIndex}
                                      variant="secondary"
                                      className="capitalize bg-brand-100 text-brand-600 font-semibold text-xs"
                                    >
                                      {skill}
                                    </Badge>
                                  ))}
                                {form.talentSkills.length > 2 && (
                                  <Popover>
                                    <PopoverTrigger asChild>
                                      <Button
                                        variant="link"
                                        className="text-xs text-gray-500 hover:text-blue-600 p-0 h-auto hover:underline"
                                      >
                                        +{form.talentSkills.length - 2} more
                                      </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-2">
                                      <div className="flex flex-wrap gap-1 max-w-[250px]">
                                        {form.talentSkills.map((skill, idx) => (
                                          <Badge
                                            key={idx}
                                            variant="secondary"
                                            className="capitalize bg-brand-100 text-brand-600 font-semibold text-xs"
                                          >
                                            {skill}
                                          </Badge>
                                        ))}
                                      </div>
                                    </PopoverContent>
                                  </Popover>
                                )}
                              </div>
                            ) : (
                              "No skills"
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="px-3 py-2">
                          <div>
                            <div>
                              {formatDateWithTime(form.submittedAt).date}
                            </div>
                            <div className="text-xs text-gray-500">
                              {formatDateWithTime(form.submittedAt).time}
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
                      <TableCell colSpan={13} className="text-center py-10">
                        <div className="flex flex-col items-center gap-2">
                          <FileText className="h-8 w-8 text-gray-400" />
                          <span>No hire talent submissions found</span>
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
        fetchHireTalentFormData={fetchHireTalentFormData}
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
