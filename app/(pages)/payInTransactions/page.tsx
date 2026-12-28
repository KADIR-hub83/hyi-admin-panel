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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import Crumbs from "@/components/crumbs";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@radix-ui/react-collapsible";
import { CreditCard, Users, Eye, User, Building } from "lucide-react";
import { useEffect, useState } from "react";
import { getCookie } from "@/lib/cookies";
import { financeManagementApi } from "@/lib/services/financeManagementApi";
import { formatDateWithTime, truncateText } from "@/lib/config/helperFunctions";
import { format } from "date-fns";
import DateRangePicker from "@/components/ui/date-range-picker";
import PaginationComponent from "@/components/ui/pagination-component";

interface TalentBreakdown {
  hyiId: string;
  firstName: string;
  lastName: string;
  availableMonths?: number;
  availableHours?: number;
  total: number;
}
interface CreditUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
}

interface PayInTransaction {
  companyName: string;
  companyFristName: string;
  companyLastName: string;
  companyEmail: string;
  companyPhoneNumber: string;
  teamName: string;
  paymentId: string;
  breakdown: TalentBreakdown[];
  invoiceUrl: string;
  createdAt: string;
  status: string;
  grandTotal: number;
  usdReferenceTotal: number;
  exchangeRate: number;
  isCreditPayment: boolean;
  creditUser: CreditUser | null;
}

interface PayInTransactionsResponse {
  success: boolean;
  total: number;
  page: number;
  currentCount: number;
  totalPages: number;
  data: PayInTransaction[];
}

interface PayInFilters {
  companyName?: string;
  teamName?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  clickable?: string;
  fullName?: string;
  email?: string;
}
interface DateRange {
  from: Date | undefined;
  to: Date | undefined;
}

export default function PayInTransactions() {
  const token = getCookie("token") || "";
  const [payInTransactions, setPayInTransactions] = useState<
    PayInTransaction[]
  >([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [currentCount, setCurrentCount] = useState<number>(0);
  const [filters, setFilters] = useState<PayInFilters>({
    companyName: "",
    teamName: "",
    status: "",
    startDate: "",
    endDate: "",
    clickable: "",
    fullName: "",
    email: "",
  });
  const [dateRange, setDateRange] = useState<DateRange>({
    from: undefined,
    to: undefined,
  });
  const [filterCollapsed, setFilterCollapsed] = useState<boolean>(true);

  const breadcrumbs = {
    parents: [{ id: 1, name: "Dashboard", isDashboard: true }],
    title: "PayIn Transactions",
  };

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const clickableParam = urlParams.get("clickable") || "";
    const initialFilters: PayInFilters = {
      ...filters,
      clickable: clickableParam,
    };
    setFilters(initialFilters);
    setCurrentPage(1);
    fetchPayInTransactions(1, initialFilters);
  }, []);

  useEffect(() => {
    if (
      currentPage > 1 ||
      !new URLSearchParams(window.location.search).get("clickable")
    ) {
      // Only fetch if not the initial page (to avoid duplicate call)
      fetchPayInTransactions(currentPage, filters);
    }
  }, [currentPage]);

  const getDynamicTitle = (clickable?: string): string => {
    if (!clickable) return "PayIn Transactions Overview";
    const words = clickable.replace(/([a-z])([A-Z])/g, "$1 $2");
    const capitalized = words
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
    return `${capitalized} Overview`;
  };

  const handleFilterChange = (field: keyof PayInFilters, value: string) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const applyFilters = () => {
    setCurrentPage(1);
    fetchPayInTransactions(1, filters);
  };

  const resetFilters = () => {
    const urlParams = new URLSearchParams(window.location.search);
    const originalClickable = urlParams.get("clickable") || "";
    const clearedFilters: PayInFilters = {
      companyName: "",
      teamName: "",
      status: "",
      startDate: "",
      endDate: "",
      clickable: originalClickable,
      fullName: "",
      email: "",
    };
    setDateRange({ from: undefined, to: undefined });
    setFilters(clearedFilters);
    setCurrentPage(1);
    fetchPayInTransactions(1, clearedFilters);
  };

  const fetchPayInTransactions = async (
    page: number = currentPage,
    customFilters?: PayInFilters
  ): Promise<void> => {
    const activeFilters = customFilters ?? filters; // Use passed filters or fall back to current state
    setLoading(true);
    setError(null);
    try {
      const response: PayInTransactionsResponse =
        await financeManagementApi.getAllPayInTransactions(
          token,
          page,
          activeFilters
        );
      if (response.success && response.data) {
        setPayInTransactions(response.data);
        setTotalPages(response.totalPages);
        setTotalCount(response.total);
        setCurrentCount(response.currentCount);
      } else {
        throw new Error("Invalid response format");
      }
    } catch (error) {
      console.error("Error fetching PayIn Transactions", error);
      setError("Failed to fetch PayIn Transactions");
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

  const formatAmount = (amount?: number) => {
    if (!amount && amount !== 0) return "N/A"; // Handles null, undefined, or missing
    if (isNaN(amount)) return "N/A"; // Handles NaN
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const formatINRAmount = (amount?: number) => {
    if (!amount && amount !== 0) return "N/A";
    if (isNaN(amount)) return "N/A";
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(amount);
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      created: {
        variant: "secondary" as const,
        color: "bg-blue-100 text-blue-800",
      },
      paid: {
        variant: "default" as const,
        color: "bg-green-100 text-green-800",
      },
      failed: {
        variant: "destructive" as const,
        color: "bg-red-100 text-red-800",
      },
    };
    const config =
      statusConfig[status as keyof typeof statusConfig] || statusConfig.created;
    return (
      <Badge
        variant={config.variant}
        className={`capitalize ${config.color} w-20 justify-center`}
      >
        {status}
      </Badge>
    );
  };

  const handleViewInvoice = (invoiceUrl: string) => {
    if (invoiceUrl) {
      window.open(invoiceUrl, "_blank");
    } else {
      console.warn("No invoice URL provided");
    }
  };

  const renderTalentBreakdown = (breakdown: TalentBreakdown[]) => {
    return (
      <div className="space-y-3 min-w-80 max-w-full">
        <h4 className="font-semibold text-sm border-b pb-2">
          Talent Breakdown
        </h4>
        {breakdown.map((talent, index) => (
          <div
            key={`${talent.hyiId}-${index}`}
            className="bg-gray-50 p-3 rounded-md"
          >
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-2 gap-2">
              <div>
                <p className="font-medium text-sm capitalize">
                  {talent.firstName || "N/A"} {talent.lastName}
                </p>
                <p className="text-xs text-gray-500 break-all">
                  {talent.hyiId}
                </p>
              </div>
              <div className="text-left sm:text-right">
                <p className="font-semibold text-sm">
                  {formatINRAmount(talent.total)}
                </p>
              </div>
            </div>
            <div className="text-xs text-gray-600 space-y-1">
              {talent.availableMonths ? (
                <div>Available Months: {talent.availableMonths}</div>
              ) : null}
              {talent.availableHours ? (
                <div>Available Hours: {talent.availableHours}</div>
              ) : null}
              {!talent.availableMonths && !talent.availableHours && (
                <div>Duration: N/A</div>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderColumnHeaders = () => {
    return (
      <TableRow className="w-full bg-gray-100 font-semibold">
        <TableHead className="w-[5%] text-gray-500">S.NO</TableHead>
        <TableHead className="w-[14%] text-gray-500">
          Company / Talent
        </TableHead>
        <TableHead className="w-[16%] text-gray-500">Contact Details</TableHead>
        <TableHead className="w-[12%] text-gray-500">Team Name</TableHead>
        <TableHead className="w-[12%] text-gray-500">Amount</TableHead>
        <TableHead className="w-[12%] text-gray-500">Created Date</TableHead>
        <TableHead className="w-[12%] text-gray-500">Payment ID</TableHead>
        <TableHead className="w-[10%] text-gray-500">Status</TableHead>
        <TableHead className="w-[10%] text-gray-500">Talents</TableHead>
        <TableHead className="w-[12%] text-gray-500">Action</TableHead>
      </TableRow>
    );
  };

  const renderTableRow = (transaction: PayInTransaction, index: number) => {
    const globalIndex = (currentPage - 1) * currentCount + index + 1;

    return (
      <TableRow
        className="items-center"
        key={`${transaction.paymentId}-${index}`}
      >
        <TableCell className="font-medium">{globalIndex}</TableCell>
        <TableCell>
          {transaction?.isCreditPayment && transaction?.creditUser ? (
            <div className="space-y-1">
              <div className="font-medium text-sm capitalize flex items-center gap-1">
                <User className="h-3 w-3" />
                {truncateText(
                  `${transaction?.creditUser?.firstName || "N/A"} ${
                    transaction?.creditUser?.lastName || ""
                  }`,
                  25
                )}
              </div>
              <Badge
                variant="outline"
                className="text-blue-600 bg-blue-50 rounded-full border border-blue-200"
              >
                Credit Payment
              </Badge>
            </div>
          ) : (
            <div className="space-y-1">
              <div className="font-medium text-sm capitalize flex items-center gap-1">
                <Building className="h-3 w-3" />
                {truncateText(transaction.companyName, 25) || "N/A"}
              </div>
              <div className="text-xs text-gray-500">
                {truncateText(
                  `${transaction.companyFristName || "N/A"} ${
                    transaction.companyLastName || ""
                  }`,
                  25
                )}
              </div>
            </div>
          )}
        </TableCell>
        <TableCell>
          {transaction.isCreditPayment && transaction.creditUser ? (
            <div className="space-y-1">
              <div className="font-medium text-sm">
                {truncateText(transaction?.creditUser?.email, 25) || "N/A"}
              </div>
              <div className="text-xs text-gray-500">
                {truncateText(transaction?.creditUser?.phoneNumber, 25)}
              </div>
            </div>
          ) : (
            <div className="space-y-1">
              <div className="font-medium text-sm">
                {transaction?.companyEmail || "N/A"}
              </div>
              <div className="text-xs text-gray-500">
                {transaction?.companyPhoneNumber}
              </div>
            </div>
          )}
        </TableCell>
        <TableCell>
          <div className="font-medium text-sm capitalize">
            {truncateText(transaction.teamName, 25) || "N/A"}
          </div>
        </TableCell>
        <TableCell>
          <div className="space-y-1">
            <div className="font-semibold text-green-600">
              {formatINRAmount(transaction.grandTotal)}
            </div>
            <div className="text-xs text-gray-500">
              {formatAmount(transaction.usdReferenceTotal)}
            </div>
            {!transaction?.isCreditPayment && (
              <div className="text-xs text-gray-400">
                Rate: ₹{transaction?.exchangeRate.toFixed(2)}
              </div>
            )}
          </div>
        </TableCell>
        <TableCell>
          <div>{formatDateWithTime(transaction.createdAt).date}</div>
          <div className="text-xs text-gray-500">
            {formatDateWithTime(transaction.createdAt).time}
          </div>
        </TableCell>
        <TableCell>
          <div className="font-medium text-sm">
            {transaction.paymentId || "N/A"}
          </div>
        </TableCell>
        <TableCell>{getStatusBadge(transaction.status)}</TableCell>
        <TableCell>
          <div className="flex items-center gap-2">
            {transaction.breakdown.length > 0 ? (
              <Popover>
                <PopoverTrigger asChild>
                  <Button size="sm" className="gap-2 w-16">
                    <Users className="h-4 w-4" />
                    <span className="font-medium">
                      {transaction.breakdown.length}
                    </span>
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-4" align="start">
                  {renderTalentBreakdown(transaction.breakdown)}
                </PopoverContent>
              </Popover>
            ) : (
              <span>N/A</span>
            )}
          </div>
        </TableCell>
        <TableCell>
          <div className="flex gap-2">
            <Button
              size="sm"
              onClick={() => handleViewInvoice(transaction.invoiceUrl)}
              className="gap-2"
              disabled={
                transaction.status?.toLowerCase() !== "paid" ||
                !transaction.invoiceUrl
              }
            >
              <Eye className="h-4 w-4" />
              Invoice
            </Button>
          </div>
        </TableCell>
      </TableRow>
    );
  };

  return (
    <>
      <Crumbs crumbs={breadcrumbs} />
      <div className="flex justify-between p-4 pb-0">
        <div className="">
          <CardTitle className="text-brand-600">
            {getDynamicTitle(filters.clickable)}
          </CardTitle>
          <CardDescription className="mt-2">
            Manage and monitor all PayIn transactions across the platform,
            including payment statuses and invoice details.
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
                Filter PayIn transactions by various criteria to find exactly
                what you are looking for. Use filters to narrow down your search
                results.
              </CardDescription>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="flex flex-col gap-6 sm:gap-4 pt-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-4">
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
                    <Label className="text-sm mb-1">Full Name</Label>
                    <Input
                      placeholder="Enter full name"
                      value={filters.fullName || ""}
                      onChange={(e) =>
                        handleFilterChange("fullName", e.target.value)
                      }
                    />
                  </div>
                  <div className="flex flex-col">
                    <Label className="text-sm mb-1">Email</Label>
                    <Input
                      placeholder="Enter email"
                      value={filters.email || ""}
                      onChange={(e) =>
                        handleFilterChange("email", e.target.value)
                      }
                    />
                  </div>
                  <div className="flex flex-col">
                    <Label className="text-sm mb-1">Team Name</Label>
                    <Input
                      placeholder="Enter team name"
                      value={filters.teamName || ""}
                      onChange={(e) =>
                        handleFilterChange("teamName", e.target.value)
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
                      value={filters.status || ""}
                      onValueChange={(value) =>
                        handleFilterChange("status", value)
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="created">Created</SelectItem>
                        <SelectItem value="paid">Paid</SelectItem>
                        <SelectItem value="failed">Failed</SelectItem>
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
      {/* PayIn Transactions Table */}
      <Card className="m-4 mt-0">
        <CardHeader className="flex flex-row items-center justify-between mb-2">
          <div>
            <CardTitle className="text-brand-600">
              PayIn Transactions List
            </CardTitle>
            <CardDescription className="mt-2">
              Showing {payInTransactions.length} of {totalCount} PayIn
              transactions
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center h-40">
              <div className="text-center">
                <CreditCard className="h-8 w-8 animate-spin mx-auto mb-2" />
                Loading PayIn Transactions...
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
                  {payInTransactions.length > 0 ? (
                    payInTransactions.map((transaction, index) =>
                      renderTableRow(transaction, index)
                    )
                  ) : (
                    <TableRow>
                      <TableCell colSpan={10} className="text-center py-10">
                        <div className="flex flex-col items-center gap-2">
                          <CreditCard className="h-8 w-8 text-gray-400" />
                          <span>No PayIn transactions found</span>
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
                itemsPerPage={20}
                className="mt-4"
              />
            </>
          )}
        </CardContent>
      </Card>
    </>
  );
}
