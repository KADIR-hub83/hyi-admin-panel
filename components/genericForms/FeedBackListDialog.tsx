import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { leadManagementApi } from "@/lib/services/leadManagementApi";
import { useEffect, useState } from "react";

interface FeedBackListDialogProps {
  open: boolean;
  onClose: () => void;
  selectedFormId: string; // this is webFormId
}

interface Feedback {
  _id: string;
  webFormId: string;
  status: string;
  feedbacks: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export default function FeedBackListDialog({
  open,
  onClose,
  selectedFormId,
}: FeedBackListDialogProps) {
  const [feedbackList, setFeedbackList] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchFeedbackList = async () => {
    try {
      setLoading(true);
      const response = await leadManagementApi.getGenericFormFeedbacks(
        selectedFormId
      );
      setFeedbackList(response?.data || []);
    } catch (error) {
      console.error("Failed to fetch feedback list", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open && selectedFormId) {
      fetchFeedbackList();
    }
  }, [open, selectedFormId]);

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
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="w-full sm:max-w-[95%] md:max-w-2xl lg:max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Comments</DialogTitle>
          <DialogDescription>
            A list of feedback provided for this form.
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="flex justify-center items-center py-8">
            <p>Loading...</p>
          </div>
        ) : feedbackList?.length === 0 ? (
          <div className="flex justify-center items-center py-8">
            <p>No feedback found.</p>
          </div>
        ) : (
          <div className="space-y-4 mt-4">
            {feedbackList.map((item) => (
              <div
                key={item._id}
                className="border rounded-lg p-4 shadow-sm bg-muted/30 break-words"
              >
                <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
                  <div className="flex-1 space-y-2">
                    <div className="text-sm">
                      <strong>Added by:</strong>{" "}
                      <span className="font-medium capitalize">
                        {item?.name || 'N/A'}
                      </span>
                    </div>
                    <p className="text-base text-gray-500 font-medium">
                      {item?.feedbacks}
                    </p>
                  </div>
                  <div className="flex flex-col md:items-end text-sm space-y-2 md:text-right">
                    <div className="flex items-center gap-2">
                      <strong>Status:</strong>
                      <span
                        className={`flex justify-center w-20 px-2 py-1 rounded-full font-semibold text-xs capitalize ${getStatusColor(
                          item?.status
                        )}`}
                      >
                        {item?.status || "N/A"}
                      </span>
                    </div>
                    <div>
                      <strong>Created At:</strong>{" "}
                      {new Date(item?.createdAt).toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        <DialogFooter />
      </DialogContent>
    </Dialog>
  );
}
