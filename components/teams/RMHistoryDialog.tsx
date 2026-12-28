import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import {
  History,
  Clock,
  MessageSquare,
  Mail,
  User,
  Calendar,
} from "lucide-react";
import { formatDateWithTime } from "@/lib/config/helperFunctions";

interface RMHistoryItem {
  _id: string;
  team: {
    _id: string;
    name: string;
  };
  rm: {
    _id: string;
    firstName: string;
    lastName: string;
    hyiId: string;
    email: string;
  };
  reason: string;
  status: "assigned" | "unassigned";
  createdAt: string;
}

interface RMHistoryDialogProps {
  open: boolean;
  onClose: () => void;
  selectedTeamName: string;
  historyData: RMHistoryItem[];
  historyLoading: boolean;
}

const RMHistoryDialog: React.FC<RMHistoryDialogProps> = ({
  open,
  onClose,
  selectedTeamName,
  historyData,
  historyLoading,
}) => {
  const getStatusBadgeColor = (status: string) => {
    return status === "assigned"
      ? "bg-green-100 text-green-700 border-green-200"
      : "bg-red-100 text-red-700 border-red-200";
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="w-full sm:max-w-[95%] md:max-w-2xl lg:max-w-5xl max-h-[80vh] overflow-y-auto">
        <DialogHeader className="border-b pb-4">
          <DialogTitle className="flex items-center gap-2 text-lg sm:text-xl font-semibold text-gray-900">
            RM Assignment History - {selectedTeamName}
          </DialogTitle>
          <DialogDescription className="text-sm text-gray-600">
            View the complete history of relationship manager assignments for
            this team.
          </DialogDescription>
        </DialogHeader>
        <div className="flex-1 overflow-y-auto px-4">
          {historyLoading ? (
            <div className="flex justify-center items-center h-32">
              <div className="text-center">
                <Clock className="h-6 w-6 animate-spin mx-auto mb-2" />
                Loading history...
              </div>
            </div>
          ) : historyData.length > 0 ? (
            <div>
              <div className="text-sm text-gray-600 mb-4">
                Total Records: {historyData.length}
              </div>
              <div className="space-y-3">
                {historyData.map((item, index) => (
                  <div
                    key={item._id}
                    className="border border-gray-200 rounded-lg bg-white hover:shadow-md transition-all duration-200 overflow-hidden"
                  >
                    <div className="px-4 sm:px-6 py-3 bg-gray-50 border-b border-gray-100">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <Badge
                            className={`${getStatusBadgeColor(
                              item.status
                            )} border font-medium text-xs px-2 py-1`}
                          >
                            {item.status.charAt(0).toUpperCase() +
                              item.status.slice(1)}
                          </Badge>
                          <div className="text-xs text-gray-500 flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {formatDateWithTime(item.createdAt).date} at{" "}
                            {formatDateWithTime(item.createdAt).time}
                          </div>
                        </div>
                        <div className="text-xs text-gray-400 font-mono">
                          #{index + 1}
                        </div>
                      </div>
                    </div>
                    <div className="px-4 sm:px-6 py-4">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 mb-2">
                            <User className="h-4 w-4 text-gray-500" />
                            <span className="font-semibold text-gray-900 text-sm">
                              Relationship Manager
                            </span>
                          </div>
                          <div className="pl-6 space-y-1">
                            <div className="font-medium text-gray-900 text-base">
                              {item.rm.firstName || 'N/A'} {item.rm.lastName}
                            </div>
                            <div className="space-y-1">
                              <div className="text-xs text-gray-600 flex items-center gap-2">
                                <span className="font-medium">ID:</span>
                                <span className="font-mono bg-gray-100 px-2 py-0.5 rounded">
                                  {item.rm.hyiId || "N/A"}
                                </span>
                              </div>
                              <div className="text-xs text-gray-600 flex items-center gap-2">
                                <Mail className="h-3 w-3" />
                                <span className="text-blue-600 hover:text-blue-800">
                                  {item.rm.email || "N/A"}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                        {item.reason && (
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 mb-2">
                              <MessageSquare className="h-4 w-4 text-gray-500" />
                              <span className="font-semibold text-gray-900 text-sm">
                                Reason
                              </span>
                            </div>
                            <div className="pl-6">
                              <div className="text-sm text-gray-700 bg-gray-50 px-3 py-2 rounded-lg border capitalize">
                                {item.reason}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex justify-center items-center h-32">
              <div className="text-center text-gray-500">
                <History className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>No assignment history found for this team.</p>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default RMHistoryDialog;
