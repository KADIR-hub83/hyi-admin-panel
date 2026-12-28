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
  taskId: string;
  description: string;
  priority: string;
  estimatedHours: number;
  deadline: string;
  taskStatus: string;
  createdAt: string;
  columnId: number;
  projectName: string;
  companyName: string;
  earnings: number;
  talentHourlyRate: {
    currency: string;
    price: string;
  };
  talentName: string;
  talentEmail: string;
}

interface TaskHistoryDialogProps {
  open: boolean;
  onClose: () => void;
  loadingTaskHistory: boolean;
  taskHistoryData: TaskHistoryData[];
}

export default function ProjectTaskHistoryDialog({
  open,
  onClose,
  loadingTaskHistory,
  taskHistoryData,
}: TaskHistoryDialogProps) {
  const formatCurrency = (earnings: number, currency: string) => {
    const currencySymbol = currency.includes("₹") ? "₹" : "$";
    return `${currencySymbol}${earnings}`;
  };

  const getPriorityColor = (priority: string) => {
    switch (priority.toLowerCase()) {
      case "high":
        return "text-red-800 bg-red-100";
      case "medium":
        return "text-yellow-800 bg-yellow-100";
      case "low":
        return "text-green-800 bg-green-100";
      default:
        return "text-gray-800 bg-gray-100";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "done":
        return "text-green-800 bg-green-100";
      case "todo":
        return "text-blue-800 bg-blue-100";
      case "in-progress":
        return "text-purple-800 bg-purple-100";
      case "review":
        return "text-yellow-800 bg-yellow-100";
      default:
        return "text-gray-800 bg-gray-100";
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="w-full sm:max-w-[95%] md:max-w-3xl lg:max-w-6xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Project Task History</DialogTitle>
          <DialogDescription>
            Complete history of tasks assigned to this project
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-100 overflow-y-auto mt-4">
          {loadingTaskHistory ? (
            <div className="flex justify-center items-center h-20">
              Loading Task History...
            </div>
          ) : taskHistoryData.length === 0 ? (
            <div className="text-center py-8 text-gray-500 text-sm">
              No task history found for this project
            </div>
          ) : (
            <>
              {/* Table for medium and larger screens */}
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-100">
                      <TableHead className="w-[60px]">S.No</TableHead>
                      <TableHead>Task ID</TableHead>
                      <TableHead>Task Title</TableHead>
                      <TableHead>Talent</TableHead>
                      <TableHead>Priority</TableHead>
                      <TableHead>Hours</TableHead>
                      <TableHead>Hourly Rate</TableHead>
                      <TableHead>Earnings</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Deadline</TableHead>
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
                          {task.taskId}
                        </TableCell>
                        <TableCell className="font-medium">
                          {task.title}
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-medium">
                              {task.talentName}
                            </span>
                            <span className="text-xs text-gray-500">
                              {task.talentEmail}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span
                            className={`capitalize font-semibold px-3 py-1 rounded-full text-xs ${getPriorityColor(
                              task.priority
                            )}`}
                          >
                            {task.priority}
                          </span>
                        </TableCell>
                        <TableCell>{task.estimatedHours}h</TableCell>
                        <TableCell>
                          {task?.talentHourlyRate?.price !== null &&
                          task?.talentHourlyRate?.price !== undefined
                            ? `${formatCurrency(
                                parseInt(task.talentHourlyRate.price),
                                task.talentHourlyRate.currency
                              )}/h`
                            : "N/A"}
                        </TableCell>
                        <TableCell className="font-semibold">
                          {formatCurrency(
                            task.earnings,
                            task.talentHourlyRate.currency
                          )}
                        </TableCell>
                        <TableCell>
                          <span
                            className={`capitalize font-semibold px-3 py-1 rounded-full text-xs flex justify-center items-centerz w-24 ${getStatusColor(
                              task.taskStatus
                            )}`}
                          >
                            {task.taskStatus}
                          </span>
                        </TableCell>
                        <TableCell>{formatDate(task.deadline)}</TableCell>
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
                      <strong>Task ID:</strong> {task.taskId}
                    </div>
                    <div className="text-sm mb-1">
                      <strong>Task Title:</strong> {task.title}
                    </div>
                    <div className="text-sm mb-1">
                      <strong>Talent:</strong> {task.talentName}
                    </div>
                    <div className="text-sm mb-1">
                      <strong>Email:</strong> {task.talentEmail}
                    </div>
                    <div className="text-sm mb-1">
                      <strong>Priority:</strong>{" "}
                      <span
                        className={`capitalize font-semibold px-2 py-1 rounded-full text-xs ${getPriorityColor(
                          task.priority
                        )}`}
                      >
                        {task.priority}
                      </span>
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
                      <span
                        className={`capitalize font-semibold px-2 py-1 rounded-full text-xs ${getStatusColor(
                          task.taskStatus
                        )}`}
                      >
                        {task.taskStatus}
                      </span>
                    </div>
                    <div className="text-sm mb-1">
                      <strong>Deadline:</strong> {formatDate(task.deadline)}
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
