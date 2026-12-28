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
import Crumbs from "@/components/crumbs";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@radix-ui/react-collapsible";
import {
  ArrowUpRight,
  ArrowDownLeft,
  Building,
  Users,
  Receipt,
  Eye,
  User,
} from "lucide-react";
import { useEffect, useState } from "react";
import { getCookie } from "@/lib/cookies";
import { financeManagementApi } from "@/lib/services/financeManagementApi";
import { formatDateWithTime, truncateText } from "@/lib/config/helperFunctions";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { format } from "date-fns";
import DateRangePicker from "@/components/ui/date-range-picker";
import PaginationComponent from "@/components/ui/pagination-component";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface TalentBreakdown {
  hyiId: string;
  fullName: string;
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
  type: "payin";
  companyName: string;
  companyFirstName: string;
  companyLastName: string;
  companyEmail: string;
  companyPhoneNumber: string;
  teamName: string;
  paymentId: string;
  breakdown: TalentBreakdown[];
  creditUser: CreditUser | null;
  invoiceUrl: string;
  createdAt: string;
  status: string;
  grandTotal: number;
  usdReferenceTotal: number;
  exchangeRate: number;
}

interface PayOutTransaction {
  type: "payout";
  fullName: string;
  hyiId: string;
  paymentRequestId: string;
  paymentId?: string;
  requestedAmount: number;
  status: string;
  transactionId: string;
  statusFeedback?: string;
  createdAt: string;
  phoneNumber: string;
  email: string;
}

type Transaction = PayInTransaction | PayOutTransaction;

interface AllTransactionsResponse {
  success: boolean;
  total: number;
  page: number;
  currentCount: number;
  totalPages: number;
  data: Transaction[];
}

interface AllTransactionFilters {
  type?: string;
  fullName?: string;
  companyName?: string;
  teamName?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  clickable?: string;
  hyiId?: string;
  email?: string;
}
interface DateRange {
  from: Date | undefined;
  to: Date | undefined;
}

export default function AllTransactions() {
  const token = getCookie("token") || "";
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [filters, setFilters] = useState<AllTransactionFilters>({
    type: "",
    fullName: "",
    companyName: "",
    teamName: "",
    status: "",
    startDate: "",
    endDate: "",
    clickable: "",
    hyiId: "",
    email: "",
  });
  const [dateRange, setDateRange] = useState<DateRange>({
    from: undefined,
    to: undefined,
  });
  const [filterCollapsed, setFilterCollapsed] = useState<boolean>(true);

  const breadcrumbs = {
    parents: [{ id: 1, name: "Dashboard", isDashboard: true }],
    title: "All Transactions",
  };

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const clickableParam = urlParams.get("clickable");
    if (clickableParam) {
      setFilters((prevFilters) => ({
        ...prevFilters,
        clickable: clickableParam,
      }));
      setCurrentPage(1);
    } else {
      fetchTransactions();
    }
  }, []);

  useEffect(() => {
    if (
      filters.clickable ||
      !new URLSearchParams(window.location.search).get("clickable")
    ) {
      fetchTransactions();
    }
  }, [currentPage, filters.clickable]);

  const getDynamicTitle = (clickable?: string): string => {
    if (!clickable) return "All Transactions Overview";
    const words = clickable.replace(/([a-z])([A-Z])/g, "$1 $2");
    const capitalized = words
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
    return `${capitalized} Overview`;
  };

  const handleFilterChange = (
    field: keyof AllTransactionFilters,
    value: string
  ) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const applyFilters = () => {
    setCurrentPage(1);
    fetchTransactions(1, filters);
  };

  const resetFilters = () => {
    const urlParams = new URLSearchParams(window.location.search);
    const originalClickable = urlParams.get("clickable") || "";
    const clearedFilters: AllTransactionFilters = {
      type: "",
      fullName: "",
      companyName: "",
      teamName: "",
      status: "",
      startDate: "",
      endDate: "",
      clickable: originalClickable,
      hyiId: "",
      email: "",
    };
    setDateRange({ from: undefined, to: undefined });
    setFilters(clearedFilters);
    setCurrentPage(1);
    fetchTransactions(1, clearedFilters);
  };

  const fetchTransactions = async (
    page: number = currentPage,
    customFilters?: AllTransactionFilters
  ): Promise<void> => {
    const activeFilters = customFilters ?? filters;
    setLoading(true);
    setError(null);
    try {
      const response: AllTransactionsResponse =
        await financeManagementApi.getAllTransactions(
          token,
          page,
          activeFilters
        );
      if (response.success && response.data) {
        setTransactions(response.data);
        setTotalPages(response.totalPages);
        setTotalCount(response.total);
      } else {
        throw new Error("Invalid response format");
      }
    } catch (error) {
      console.error("Error fetching Transactions", error);
      setError("Failed to fetch Transactions");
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
    const normalizedStatus = status.replace(/-/g, "").toLowerCase();
    const statusConfig = {
      pending: {
        variant: "secondary" as const,
        color: "bg-yellow-100 text-yellow-800",
      },
      paid: {
        variant: "default" as const,
        color: "bg-green-100 text-green-800",
      },
      payed: {
        variant: "default" as const,
        color: "bg-green-100 text-green-800",
      },
      approved: {
        variant: "default" as const,
        color: "bg-green-100 text-green-800",
      },
      denied: {
        variant: "destructive" as const,
        color: "bg-red-100 text-red-800",
      },
      onhold: {
        variant: "secondary" as const,
        color: "bg-purple-100 text-purple-800",
      },
      failed: {
        variant: "destructive" as const,
        color: "bg-red-100 text-red-800",
      },
    };
    const config =
      statusConfig[normalizedStatus as keyof typeof statusConfig] ||
      statusConfig.pending;
    return (
      <Badge
        variant={config.variant}
        className={`capitalize w-24 ${config.color}`}
      >
        {status === "payed" ? "paid" : status}
      </Badge>
    );
  };

  const getTypeIcon = (type: string) => {
    return type === "payin" ? (
      <ArrowDownLeft className="h-4 w-4 text-green-600" />
    ) : (
      <ArrowUpRight className="h-4 w-4 text-red-800" />
    );
  };

  const getTypeBadge = (type: string) => {
    const isPayIn = type === "payin";
    return (
      <Badge
        variant={isPayIn ? "default" : "secondary"}
        className={`capitalize ${
          isPayIn ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
        }`}
      >
        <span className="flex items-center gap-1">
          {getTypeIcon(type)}
          {isPayIn ? "Credited" : "Debited"}
        </span>
      </Badge>
    );
  };

  const handleViewInvoice = (invoiceUrl: string) => {
    window.open(invoiceUrl, "_blank");
  };

  const isCreditPayment = (transaction: PayInTransaction): boolean => {
    return transaction.creditUser !== null;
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
                  {talent?.fullName || "N/A"}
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
        <TableHead className="w-[20%] text-gray-500">
          Company / Talent
        </TableHead>
        <TableHead className="w-[20%] text-gray-500">Contact Details</TableHead>
        <TableHead className="w-[20%] text-gray-500">Team Name</TableHead>
        <TableHead className="w-[15%] text-gray-500">Amount</TableHead>
        <TableHead className="w-[15%] text-gray-500">Created Date</TableHead>
        <TableHead className="w-[15%] text-gray-500">Payment ID</TableHead>
        <TableHead className="w-[10%] text-gray-500">Status</TableHead>
        <TableHead className="w-[10%] text-gray-500">Additional Info</TableHead>
        <TableHead className="w-[10%] text-gray-500">Action</TableHead>
        <TableHead className="w-[10%] text-gray-500">Type</TableHead>
      </TableRow>
    );
  };

  const renderTableRow = (transaction: Transaction, index: number) => {
    const globalIndex = (currentPage - 1) * 20 + index + 1;

    return (
      <TableRow
        className="items-center"
        key={
          transaction.type === "payin"
            ? `payin-${transaction.paymentId || `noid-${index}`}`
            : `payout-${transaction.paymentRequestId || `noid-${index}`}`
        }
      >
        <TableCell className="font-medium">{globalIndex}</TableCell>
        <TableCell>
          {transaction.type === "payin" ? (
            <div className="space-y-1">
              {isCreditPayment(transaction) ? (
                // Show credit user details
                <>
                  <div className="font-medium text-sm flex items-center gap-1">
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
                </>
              ) : (
                <>
                  <div className="font-medium text-sm flex items-center gap-1">
                    <Building className="h-3 w-3" />
                    {truncateText(transaction.companyName || "N/A", 30)}
                  </div>
                  <div className="font-medium text-xs text-gray-600">
                    {`${transaction.companyFirstName || ""} ${
                      transaction.companyLastName || ""
                    }`.trim() || "N/A"}
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="space-y-1">
              <div className="font-medium text-sm capitalize">
                {transaction.fullName}
              </div>
              <div className="text-xs text-gray-500">
                HYI ID: {transaction.hyiId}
              </div>
              <div className="text-xs text-blue-600">
                Req: {transaction.paymentRequestId}
              </div>
            </div>
          )}
        </TableCell>
        <TableCell>
          {transaction.type === "payin" ? (
            <div className="space-y-1">
              {isCreditPayment(transaction) ? (
                <>
                  <div className="font-medium">
                    {transaction.creditUser?.email || "N/A"}
                  </div>
                  <div className="text-xs text-gray-500">
                    {transaction.creditUser?.phoneNumber || "N/A"}
                  </div>
                </>
              ) : (
                <>
                  <div className="font-medium">
                    {transaction?.companyEmail || "N/A"}
                  </div>
                  <div className="text-xs text-gray-500">
                    {transaction?.companyPhoneNumber || "N/A"}
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="space-y-1">
              <div className="font-medium">{transaction?.email || "N/A"}</div>
              <div className="text-xs text-gray-500">
                {transaction?.phoneNumber}
              </div>
            </div>
          )}
        </TableCell>
        <TableCell className="font-medium">
          {transaction.type === "payin"
            ? truncateText(transaction.teamName, 30)
            : "N/A"}
        </TableCell>
        <TableCell>
          {transaction.type === "payin" ? (
            <div className="space-y-1">
              <div className="font-semibold text-green-600">
                {formatINRAmount(transaction.grandTotal)}
              </div>
              <div className="text-xs text-gray-500">
                {formatAmount(transaction.usdReferenceTotal)}
              </div>
              {!isCreditPayment(transaction) && (
                <div className="text-xs text-gray-400">
                  Rate: ₹{transaction.exchangeRate.toFixed(2)}
                </div>
              )}
            </div>
          ) : (
            <div className="font-semibold text-blue-600">
              {formatAmount(transaction.requestedAmount)}
            </div>
          )}
        </TableCell>
        <TableCell>
          <div>{formatDateWithTime(transaction.createdAt).date}</div>
          <div className="text-xs text-gray-500">
            {formatDateWithTime(transaction.createdAt).time}
          </div>
        </TableCell>
        <TableCell>
          <div className="font-medium text-sm">
            {transaction?.paymentId || "N/A"}
          </div>
        </TableCell>
        <TableCell>
          <div className="space-y-1">
            {getStatusBadge(transaction.status)}
            {transaction.type === "payout" &&
              (transaction.status === "payed" ||
                transaction.status === "approved") && (
                <div className="text-xs text-gray-600">
                  Txn: {transaction.transactionId}
                </div>
              )}
          </div>
        </TableCell>
        <TableCell>
          {transaction.type === "payin" ? (
            <div className="flex items-center justify-center gap-2">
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
          ) : (
            <div className="space-y-1">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="text-sm text-gray-800 truncate max-w-[150px] cursor-default">
                      {transaction.statusFeedback &&
                      transaction.statusFeedback.trim() !== ""
                        ? truncateText(transaction.statusFeedback, 25)
                        : "N/A"}
                    </div>
                  </TooltipTrigger>
                  {transaction.statusFeedback &&
                    transaction.statusFeedback.trim() !== "" && (
                      <TooltipContent className="max-w-[250px] break-words whitespace-pre-wrap">
                        {transaction.statusFeedback}
                      </TooltipContent>
                    )}
                </Tooltip>
              </TooltipProvider>
            </div>
          )}
        </TableCell>
        <TableCell>
          {transaction.type === "payin" ? (
            transaction.invoiceUrl ? (
              <Button
                size="sm"
                onClick={() => handleViewInvoice(transaction.invoiceUrl)}
                className="gap-1"
              >
                <Eye className="h-4 w-4" />
                Invoice
              </Button>
            ) : (
              <span className="text-sm">N/A</span>
            )
          ) : null}
        </TableCell>
        <TableCell>{getTypeBadge(transaction.type)}</TableCell>
      </TableRow>
    );
  };

  const renderDynamicFilters = () => {
    const selectedType = filters.type;

    return (
      <div className="flex flex-col gap-6 sm:gap-4 pt-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="flex flex-col">
            <Label className="text-sm mb-1">Transaction Type</Label>
            <Select
              value={filters.type || ""}
              onValueChange={(value) => handleFilterChange("type", value)}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="payin">Credited</SelectItem>
                <SelectItem value="payout">Debited</SelectItem>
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
            <Label className="text-sm mb-1">Full Name</Label>
            <Input
              placeholder="Enter full name"
              value={filters.fullName || ""}
              onChange={(e) => handleFilterChange("fullName", e.target.value)}
            />
          </div>
          <div className="flex flex-col">
            <Label className="text-sm mb-1">Email</Label>
            <Input
              placeholder="Enter Email"
              value={filters.email || ""}
              onChange={(e) => handleFilterChange("email", e.target.value)}
            />
          </div>
          {selectedType === "payin" && (
            <>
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
                <Label className="text-sm mb-1">Status</Label>
                <Select
                  value={filters.status || ""}
                  onValueChange={(value) => handleFilterChange("status", value)}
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
            </>
          )}
          {selectedType === "payout" && (
            <div className="flex flex-col">
              <Label className="text-sm mb-1">HYI ID</Label>
              <Input
                placeholder="Enter HYI ID"
                value={filters.hyiId || ""}
                onChange={(e) => handleFilterChange("hyiId", e.target.value)}
              />
            </div>
          )}
        </div>
        {/* Action buttons */}
        <div className="flex justify-end gap-2 self-end">
          <Button variant="outline" size="sm" onClick={resetFilters}>
            Reset
          </Button>
          <Button onClick={applyFilters} size="sm">
            Apply
          </Button>
        </div>
      </div>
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
            Monitor and track all financial transactions including Pay In and
            Pay Out operations across the platform.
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
                Filter transactions by type and specific criteria. Select
                transaction type to see relevant filters.
              </CardDescription>
            </CollapsibleTrigger>

            <CollapsibleContent>{renderDynamicFilters()}</CollapsibleContent>
          </Collapsible>
        </CardContent>
      </Card>
      {/* Transactions Table */}
      <Card className="m-4 mt-0">
        <CardHeader className="flex flex-row items-center justify-between mb-2">
          <div>
            <CardTitle className="text-brand-600">
              All Transactions List
            </CardTitle>
            <CardDescription className="mt-2">
              Showing {transactions.length} of {totalCount} transactions
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center h-40">
              <div className="text-center">
                <Receipt className="h-8 w-8 animate-spin mx-auto mb-2" />
                Loading Transactions...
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
                  {transactions.length > 0 ? (
                    transactions.map((transaction, index) =>
                      renderTableRow(transaction, index)
                    )
                  ) : (
                    <TableRow>
                      <TableCell colSpan={11} className="text-center py-10">
                        <div className="flex flex-col items-center gap-2">
                          <Receipt className="h-8 w-8 text-gray-400" />
                          <span>No transactions found</span>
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
