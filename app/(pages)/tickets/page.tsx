"use client";

import { useRouter } from "next/navigation";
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
  Eye,
  Ticket,
  Plus,
  FileDown,
  Check,
  ChevronsUpDown,
} from "lucide-react";
import { useEffect, useState } from "react";
import { getCookie } from "@/lib/cookies";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { grievanceApi } from "@/lib/services/grievanceApi";
import { formatDateWithTime, truncateText } from "@/lib/config/helperFunctions";
import { format } from "date-fns";
import DateRangePicker from "@/components/ui/date-range-picker";
import PaginationComponent from "@/components/ui/pagination-component";
import { useCountries } from "@/components/talent/hooks/useCountry";
import { cn } from "@/lib/utils";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";

interface IssueCategory {
  _id: string;
  name: string;
  description: string;
  authorityEmail: string;
  defaultAssignee: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface User {
  _id: string;
  email: string;
  userType?: string;
  firstName?: string;
  lastName?: string;
  country?: string;
  hyiId?: string;
}

interface TicketData {
  _id: string;
  ticketId: string;
  title: string;
  description: string;
  priority: string;
  status: string;
  issueCategory: IssueCategory;
  createdBy: User;
  assignedTo: User;
  isAssigned: boolean;
  attachments: File | null;
  createdAt: string;
  updatedAt: string;
}

interface ApiResponse {
  meta: {
    total: number;
    openTicketCount?: number;
    highPriorityCount?: number;
    page: number;
    totalPages: number;
  };
  data: TicketData[];
}

interface FilterParams {
  ticketId?: string;
  hyiId?: string;
  createdByName?: string;
  title?: string;
  priority?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  startUpdatedDate?: string;
  endUpdatedDate?: string;
  clickable?: string;
  country?: string;
}
interface DateRange {
  from: Date | undefined;
  to: Date | undefined;
}

export default function Tickets() {
  const token = getCookie("token") || "";
  const router = useRouter();
  const [tickets, setTickets] = useState<TicketData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [filters, setFilters] = useState<FilterParams>({
    ticketId: "",
    hyiId: "",
    createdByName: "",
    title: "",
    priority: "",
    status: "",
    startDate: "",
    endDate: "",
    startUpdatedDate: "",
    endUpdatedDate: "",
    clickable: "",
    country: "",
  });
  const {
    countries,
    countrySearchQuery,
    setCountrySearchQuery,
    countryOpen,
    setCountryOpen,
  } = useCountries();
  const [dateRange, setDateRange] = useState<DateRange>({
    from: undefined,
    to: undefined,
  });
  const [updatedDateRange, setUpdatedDateRange] = useState<DateRange>({
    from: undefined,
    to: undefined,
  });
  const [filterCollapsed, setFilterCollapsed] = useState<boolean>(true);

  const breadcrumbs = {
    parents: [{ id: 1, name: "Dashboard", isDashboard: true }],
    title: "Ticket Management",
  };

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const clickableParam = urlParams.get("clickable");

    if (clickableParam && !filters.clickable) {
      // Set the clickable filter and it will trigger fetch in the next render
      setFilters((prevFilters) => ({
        ...prevFilters,
        clickable: clickableParam,
      }));
      setCurrentPage(1);
    } else {
      // Fetch tickets for normal cases
      fetchTickets(currentPage);
    }
  }, [currentPage, filters.clickable]);

  const getDynamicTitle = (clickable?: string): string => {
    if (!clickable) return "Ticket Management";
    const words = clickable.replace(/([a-z])([A-Z])/g, "$1 $2"); // insert space before capital letters
    const capitalized = words
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
    return `${capitalized} Overview`;
  };

  const handleFilterChange = (field: keyof FilterParams, value: string) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const applyFilters = () => {
    setCurrentPage(1);
    fetchTickets(1, filters);
  };

  const resetFilters = () => {
    const urlParams = new URLSearchParams(window.location.search);
    const originalClickable = urlParams.get("clickable") || "";
    const clearedFilters: FilterParams = {
      ticketId: "",
      hyiId: "",
      title: "",
      priority: "",
      status: "",
      startDate: "",
      endDate: "",
      startUpdatedDate: "",
      endUpdatedDate: "",
      clickable: originalClickable,
      country: "",
    };
    setDateRange({ from: undefined, to: undefined });
    setUpdatedDateRange({ from: undefined, to: undefined });
    setFilters(clearedFilters);
    setCurrentPage(1);
    fetchTickets(1, clearedFilters); // Use cleared filters explicitly
  };

  const fetchTickets = async (
    page: number,
    customFilters?: FilterParams
  ): Promise<void> => {
    const activeFilters = customFilters ?? filters;
    setLoading(true);
    setError(null);
    try {
      const response = (await grievanceApi.getAllTickets(
        token,
        page,
        activeFilters
      )) as ApiResponse;
      if (response && response.data) {
        setTickets(response.data);
        setTotalPages(response.meta.totalPages || 1);
        setCurrentPage(response.meta.page || 1);
        setTotalCount(response.meta.total || 0);
      } else {
        setError("No ticket data found");
      }
    } catch (error) {
      console.error("Error fetching tickets", error);
      setError("Failed to fetch tickets");
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    setLoading(true);
    try {
      // Ensure export flag is always present and true
      const exportFilters = {
        ...filters,
        export: true,
      };
      const blob = await grievanceApi.getAllTickets(token, 1, exportFilters);
      // Download the file
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `Ticket_export_${
        new Date().toISOString().split("T")[0]
      }.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Export failed:", error);
      setError("Failed to export tickets data");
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

  const handleUpdatedDateFilterChange = (range: DateRange) => {
    setUpdatedDateRange(range);
    const fromDate = range.from ? format(range.from, "yyyy-MM-dd") : "";
    const toDate = range.to ? format(range.to, "yyyy-MM-dd") : "";
    setFilters((prev) => ({
      ...prev,
      startUpdatedDate: fromDate,
      endUpdatedDate: fromDate === toDate ? "" : toDate,
    }));
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleAddTicket = () => {
    router.push("/tickets/addTicket");
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case "open":
        return "bg-green-100 text-green-800";
      case "closed":
        return "bg-red-100 text-red-800";
      case "hold":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority?.toLowerCase()) {
      case "high":
        return "bg-red-100 text-red-800";
      case "medium":
        return "bg-yellow-100 text-yellow-800";
      case "low":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const handleViewTicket = (ticket: TicketData) => {
    router.push(`/tickets/${ticket._id}/editTicket`);
  };

  return (
    <>
      <Crumbs crumbs={breadcrumbs} />
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 pb-0">
        <div>
          <CardTitle className="text-brand-600">
            {getDynamicTitle(filters.clickable)}
          </CardTitle>
          <CardDescription className="mt-2">
            Manage and track support tickets, customer inquiries, and technical
            issues. Monitor ticket status, priorities, and resolution times
            across your platform.
          </CardDescription>
        </div>
        <Button
          className="rounded-xl sm:ml-6 mt-2 sm:mt-0"
          size="sm"
          onClick={handleAddTicket}
        >
          <Plus className="h-4 w-4" />
          Create Ticket
        </Button>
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
                Filter tickets by various criteria to find exactly what you are
                looking for. Use multiple filters to narrow down your search
                results.
              </CardDescription>
            </CollapsibleTrigger>

            <CollapsibleContent>
              <div className="flex flex-col gap-6 sm:gap-4 pt-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-4">
                  <div className="flex flex-col">
                    <Label className="text-sm mb-1">Ticket ID</Label>
                    <Input
                      placeholder="Enter Ticket ID"
                      value={filters.ticketId || ""}
                      onChange={(e) =>
                        handleFilterChange("ticketId", e.target.value)
                      }
                    />
                  </div>
                  <div className="flex flex-col">
                    <Label className="text-sm mb-1">Talent ID</Label>
                    <Input
                      placeholder="Enter Talent ID"
                      value={filters.hyiId || ""}
                      onChange={(e) =>
                        handleFilterChange("hyiId", e.target.value)
                      }
                    />
                  </div>
                  <div className="flex flex-col">
                    <Label className="text-sm mb-1">Created By Name</Label>
                    <Input
                      placeholder="Enter Name"
                      value={filters.createdByName || ""}
                      onChange={(e) =>
                        handleFilterChange("createdByName", e.target.value)
                      }
                    />
                  </div>
                  <div className="flex flex-col">
                    <Label className="text-sm mb-1">Title</Label>
                    <Input
                      placeholder="Enter ticket title"
                      value={filters.title || ""}
                      onChange={(e) =>
                        handleFilterChange("title", e.target.value)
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
                    <DateRangePicker
                      value={updatedDateRange}
                      onChange={handleUpdatedDateFilterChange}
                      label="Updated Date Range"
                      placeholder="Pick a date range"
                    />
                  </div>
                  <div className="flex flex-col">
                    <Label className="text-sm mb-1">Priority</Label>
                    <Select
                      value={filters.priority || ""}
                      onValueChange={(value) =>
                        handleFilterChange("priority", value)
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select priority" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="low">Low</SelectItem>
                      </SelectContent>
                    </Select>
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
                        <SelectItem value="open">Open</SelectItem>
                        <SelectItem value="hold">Hold</SelectItem>
                        <SelectItem value="closed">Closed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex flex-col">
                    <Label className="text-sm mb-1">Country</Label>
                    <Popover open={countryOpen} onOpenChange={setCountryOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={countryOpen}
                          className="w-full justify-between rounded-md text-muted-foreground hover:text-muted-foreground"
                          type="button"
                        >
                          {filters?.country || "Select country..."}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-full p-0 popover-content" align="start">
                        <Command>
                          <CommandInput
                            placeholder="Search Countries..."
                            value={countrySearchQuery}
                            onValueChange={setCountrySearchQuery}
                          />
                          <CommandList>
                            <CommandEmpty>No country found.</CommandEmpty>
                            <CommandGroup>
                              {countries.map((c) => (
                                <CommandItem
                                  key={c._id}
                                  value={c.name}
                                  onSelect={() => {
                                    handleFilterChange("country", c.name);
                                    setCountryOpen(false);
                                    setCountrySearchQuery("");
                                  }}
                                >
                                  <Check
                                    className={cn(
                                      "mr-2 h-4 w-4",
                                      filters.country === c.name
                                        ? "opacity-100"
                                        : "opacity-0"
                                    )}
                                  />
                                  {c.name}
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>
                <div className="flex justify-end gap-2 self-end">
                  <Button variant="outline" size="sm" onClick={resetFilters}>
                    Reset
                  </Button>
                  <Button onClick={handleExport} size="sm">
                    <FileDown className="w-4 h-4" />
                    Export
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
      {/* Tickets Table */}
      <Card className="m-4 mt-0">
        <CardHeader className="flex flex-row items-center justify-between mb-4">
          <div>
            <CardTitle className="text-brand-600">Ticket List</CardTitle>
            <CardDescription className="mt-2">
              Showing {tickets.length} tickets of {totalCount} total entries |
              Page {currentPage} of {totalPages}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center h-40">
              <div className="text-center">
                <Ticket className="h-8 w-8 animate-spin mx-auto mb-2" />
                Loading tickets...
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
                    <TableHead className="w-[20px] text-gray-500 font-semibold bg-gray-100">
                      S.No
                    </TableHead>
                    <TableHead className="w-[100px] text-gray-500 font-semibold bg-gray-100">
                      Ticket ID
                    </TableHead>
                    <TableHead className="w-[130px] text-gray-500 font-semibold  bg-gray-100">
                      User Type/ ID
                    </TableHead>
                    <TableHead className="w-[150px] text-gray-500 font-semibold bg-gray-100">
                      User Details
                    </TableHead>
                    <TableHead className="w-[130px] text-gray-500 font-semibold bg-gray-100">
                      Country
                    </TableHead>
                    <TableHead className="w-[250px] text-gray-500 bg-gray-100 font-semibold">
                      Title
                    </TableHead>
                    <TableHead className="w-[80px] text-gray-500 bg-gray-100 font-semibold">
                      Created Date
                    </TableHead>
                    <TableHead className="w-[80px] text-gray-500 bg-gray-100 font-semibold">
                      Updated Date
                    </TableHead>
                    <TableHead className="w-[100px] text-gray-500 bg-gray-100 font-semibold">
                      Priority
                    </TableHead>
                    <TableHead className="w-[100px] text-gray-500 bg-gray-100 font-semibold">
                      Status
                    </TableHead>
                    <TableHead className="w-[50px] text-gray-500 bg-gray-100 font-semibold">
                      Action
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tickets.length > 0 ? (
                    tickets.map((ticket, index) => (
                      <TableRow className="items-center" key={ticket._id}>
                        <TableCell className="px-3 py-2">
                          {(currentPage - 1) * 10 + index + 1}
                        </TableCell>
                        <TableCell className="px-3 py-2 font-medium">
                          {ticket?.ticketId}
                        </TableCell>
                        <TableCell className="px-3 py-2">
                          <div className="space-y-1">
                            <div className="font-medium capitalize">
                              {ticket?.createdBy?.userType || "N/A"}
                            </div>
                            <div className="text-xs text-gray-500">
                              {ticket?.createdBy?.hyiId || "N/A"}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="px-3 py-2">
                          <div className="space-y-1">
                            <div className="font-medium capitalize">
                              {ticket?.createdBy?.firstName || "N/A"}{" "}
                              {ticket?.createdBy?.lastName}
                            </div>
                            <div className="text-xs text-gray-500">
                              <div>{ticket.createdBy?.email}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="px-3 py-2">
                          <div className="font-medium capitalize">
                            {ticket?.createdBy?.country || "N/A"}
                          </div>
                        </TableCell>
                        <TableCell className="px-3 py-2">
                          <div className="max-w-[200px]">
                            <div
                              className="font-medium truncate capitalize"
                              title={ticket?.title}
                            >
                              {truncateText(ticket?.title, 40)}
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                              {ticket?.issueCategory?.name}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="px-3 py-2 font-medium">
                          <div>
                            {formatDateWithTime(ticket?.createdAt).date}
                          </div>
                          <div className="text-xs text-gray-500">
                            {formatDateWithTime(ticket?.createdAt).time}
                          </div>
                        </TableCell>
                        <TableCell className="px-3 py-2 font-medium">
                          <div>
                            {formatDateWithTime(ticket?.updatedAt).date}
                          </div>
                          <div className="text-xs text-gray-500">
                            {formatDateWithTime(ticket?.updatedAt).time}
                          </div>
                        </TableCell>
                        <TableCell className="px-3 py-2">
                          <span
                            className={`flex justify-center w-20 px-2 py-1 rounded-full font-semibold text-xs capitalize ${getPriorityColor(
                              ticket?.priority
                            )}`}
                          >
                            {ticket?.priority}
                          </span>
                        </TableCell>
                        <TableCell className="px-3 py-2">
                          <span
                            className={`flex justify-center w-20 px-2 py-1 rounded-full font-semibold text-xs capitalize ${getStatusColor(
                              ticket?.status
                            )}`}
                          >
                            {ticket?.status}
                          </span>
                        </TableCell>
                        <TableCell className="px-3 py-2">
                          <Button
                            size="sm"
                            onClick={() => handleViewTicket(ticket)}
                            className="gap-2"
                          >
                            <Eye className="h-4 w-4" />
                            View
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={11} className="text-center py-10">
                        <div className="flex flex-col items-center gap-2">
                          <Ticket className="h-8 w-8 text-gray-400" />
                          <span>No ticket records found</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
              {/* Pagination Component */}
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
    </>
  );
}
