"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate, truncateText } from "@/lib/config/helperFunctions";
interface TransactionData {
  taskTitle: string;
  transactionId: string;
  projectName: string;
  paidAmount: number;
  status: string;
  createdAt: string;
  walletBalance: number;
}

interface WalletHistoryDialogProps {
  open: boolean;
  onClose: () => void;
  loadingWalletHistory: boolean;
  walletHistoryData: TransactionData[];
}

export default function WalletHistoryDialog({
  open,
  onClose,
  loadingWalletHistory,
  walletHistoryData,
}: WalletHistoryDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="w-full sm:max-w-[95%] md:max-w-3xl lg:max-w-6xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Wallet Transaction History</DialogTitle>
          <DialogDescription>
            View all wallet transactions for this talent
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4">
          {loadingWalletHistory ? (
            <div className="flex justify-center items-center h-20">
              Loading...
            </div>
          ) : walletHistoryData.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No transactions found
            </div>
          ) : (
            <>
              {/* Table View for Medium and Larger Screens */}
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[60px]">S.No</TableHead>
                      <TableHead>Transaction ID</TableHead>
                      <TableHead>Task Title</TableHead>
                      <TableHead>Project Name</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Balance</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {walletHistoryData.map((transaction, index) => (
                      <TableRow key={transaction.transactionId}>
                        <TableCell className="font-medium">
                          {index + 1}
                        </TableCell>
                        <TableCell>{transaction.transactionId}</TableCell>
                        <TableCell className="capitalize">
                          {truncateText(transaction.taskTitle, 25) || "N/A"}
                        </TableCell>
                        <TableCell className="capitalize">
                          {truncateText(transaction.projectName, 25) || "N/A"}
                        </TableCell>
                        <TableCell
                          className={
                            transaction.status === "credited"
                              ? "text-green-600"
                              : "text-red-600"
                          }
                        >
                          {transaction.status === "credited" ? "+" : "-"}₹
                          {transaction.paidAmount}
                        </TableCell>
                        <TableCell>₹{transaction.walletBalance}</TableCell>
                        <TableCell>
                          <span
                            className={`px-2 py-1 rounded-full text-xs capitalize ${
                              transaction.status === "credited"
                                ? "bg-green-100 text-green-800"
                                : "bg-red-100 text-red-800"
                            }`}
                          >
                            {transaction.status}
                          </span>
                        </TableCell>
                        <TableCell>
                          {formatDate(transaction.createdAt)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Card View for Small Screens */}
              <div className="space-y-4 md:hidden">
                {walletHistoryData.map((transaction, index) => (
                  <div
                    key={transaction.transactionId}
                    className="border rounded-lg p-4 bg-white shadow-sm"
                  >
                    <div className="flex justify-between mb-2">
                      <span className="font-medium">#{index + 1}</span>
                      <span className="text-xs text-gray-500">
                        {formatDate(transaction.createdAt)}
                      </span>
                    </div>
                    <div className="text-sm mb-1">
                      <strong>Transaction ID:</strong>{" "}
                      {transaction.transactionId}
                    </div>
                    <div className="text-sm mb-1 capitalize">
                      <strong>Task:</strong>{" "}
                      {truncateText(transaction.taskTitle, 25) || "N/A"}
                    </div>
                    <div className="text-sm mb-1 capitalize">
                      <strong>Project:</strong>{" "}
                      {truncateText(transaction.projectName, 25) || "N/A"}
                    </div>
                    <div className="text-sm mb-1">
                      <strong>Amount:</strong>{" "}
                      <span
                        className={
                          transaction.status === "credited"
                            ? "text-green-600"
                            : "text-red-600"
                        }
                      >
                        {transaction.status === "credited" ? "+" : "-"}₹
                        {transaction.paidAmount}
                      </span>
                    </div>
                    <div className="text-sm mb-1">
                      <strong>Balance:</strong> ₹{transaction.walletBalance}
                    </div>
                    <div className="text-sm mb-1">
                      <strong>Status:</strong>{" "}
                      <span
                        className={`px-2 py-1 rounded-full text-xs capitalize ${
                          transaction.status === "credited"
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {transaction.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
