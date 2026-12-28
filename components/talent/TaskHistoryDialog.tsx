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
import { formatDate } from "@/lib/config/helperFunctions";

interface TaskHistoryData {
  id: string;
  title: string;
  companyName: string;
  estimatedHours: number;
  taskStatus: string;
  createdAt: string;
  earnings: number;
  projectName: string;
  talentHourlyRate: {
    currency: string;
    price: string;
  };
}

interface TaskHistoryDialogProps {
  open: boolean;
  onClose: () => void;
  loadingTaskHistory: boolean;
  taskHistoryData: TaskHistoryData[];
}

export default function TaskHistoryDialog({
  open,
  onClose,
  loadingTaskHistory,
  taskHistoryData,
}: TaskHistoryDialogProps) {
  const formatCurrency = (earnings: number, currency: string) => {
    const currencySymbol = currency.includes("₹") ? "₹" : "$";
    return `${currencySymbol}${earnings}`;
  };
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="w-full sm:max-w-[95%] md:max-w-3xl lg:max-w-6xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Task History</DialogTitle>
          <DialogDescription>
            Complete history of tasks assigned to this talent
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-100 overflow-y-auto mt-4">
          {loadingTaskHistory ? (
            <div className="flex justify-center items-center h-20">
              Loading Task History...
            </div>
          ) : taskHistoryData.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No task history found for this talent
            </div>
          ) : (
            <>
              {/* Table for medium and larger screens */}
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[60px]">S.No</TableHead>
                      <TableHead>Task Title</TableHead>
                      <TableHead>Project</TableHead>
                      <TableHead>Company</TableHead>
                      <TableHead>Hours</TableHead>
                      <TableHead>Hourly Rate</TableHead>
                      <TableHead>Earnings</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Created Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {taskHistoryData.map((task, index) => (
                      <TableRow key={task.id}>
                        <TableCell className="font-medium">
                          {index + 1}
                        </TableCell>
                        <TableCell className="font-medium">
                          {task.title}
                        </TableCell>
                        <TableCell>{task.projectName}</TableCell>
                        <TableCell>{task.companyName}</TableCell>
                        <TableCell>{task.estimatedHours}h</TableCell>
                        <TableCell>
                          {formatCurrency(
                            parseInt(task.talentHourlyRate.price),
                            task.talentHourlyRate.currency
                          )}
                          /h
                        </TableCell>
                        <TableCell className="font-semibold">
                          {formatCurrency(
                            task.earnings,
                            task.talentHourlyRate.currency
                          )}
                        </TableCell>
                        <TableCell>
                          <span className="capitalize text-green-800 bg-green-100 font-semibold px-3 py-1 rounded-full text-xs">
                            {task.taskStatus}
                          </span>
                        </TableCell>
                        <TableCell>{formatDate(task.createdAt)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Cards for small screens */}
              <div className="space-y-4 md:hidden">
                {taskHistoryData.map((task, index) => (
                  <div
                    key={task.id}
                    className="border rounded-lg p-4 bg-white shadow-sm"
                  >
                    <div className="flex justify-between mb-2">
                      <span className="font-medium">#{index + 1}</span>
                      <span className="text-xs text-gray-600">
                        {formatDate(task.createdAt)}
                      </span>
                    </div>
                    <div className="text-sm mb-1">
                      <strong>Task Title:</strong> {task.title}
                    </div>
                    <div className="text-sm mb-1">
                      <strong>Project:</strong> {task.projectName}
                    </div>
                    <div className="text-sm mb-1">
                      <strong>Company:</strong> {task.companyName}
                    </div>
                    <div className="text-sm mb-1">
                      <strong>Hours:</strong> {task.estimatedHours}h
                    </div>
                    <div className="text-sm mb-1">
                      <strong>Hourly Rate:</strong>{" "}
                      {formatCurrency(
                        parseInt(task.talentHourlyRate.price),
                        task.talentHourlyRate.currency
                      )}
                      /h
                    </div>
                    <div className="text-sm mb-1">
                      <strong>Earnings:</strong>{" "}
                      <span className="font-semibold">
                        {formatCurrency(
                          task.earnings,
                          task.talentHourlyRate.currency
                        )}
                      </span>
                    </div>
                    <div className="text-sm mb-1">
                      <strong>Status:</strong>{" "}
                      <span className="capitalize text-green-800 bg-green-100 font-semibold px-2 py-1 rounded-full text-xs">
                        {task.taskStatus}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Totals Section - Visible on all screen sizes */}
          {taskHistoryData.length > 0 && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
                <span className="font-medium">
                  Total Tasks: {taskHistoryData.length}
                </span>
                <span className="font-medium">
                  Total Earnings:{" "}
                  {formatCurrency(
                    taskHistoryData.reduce(
                      (sum, task) => sum + task.earnings,
                      0
                    ),
                    taskHistoryData[0]?.talentHourlyRate.currency || "₹"
                  )}
                </span>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
