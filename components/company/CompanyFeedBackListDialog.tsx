import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { companyApi } from "@/lib/services/companyApi";
import { useEffect, useState } from "react";

interface CompanyFeedBackListDialogProps {
  open: boolean;
  onClose: () => void;
  selectedCompanyId: string;
}

interface Feedback {
  _id: string;
  name: string;
  feedback: string;
  followupDate: string;
  createdAt: string;
  companyOpStatus: string;
  companyId: {
    _id: string;
    companyName: string;
    country: string;
    companyOpStatus: string;
  };
}

export default function CompanyFeedBackListDialog({
  open,
  onClose,
  selectedCompanyId,
}: CompanyFeedBackListDialogProps) {
  const [feedbackList, setFeedbackList] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchFeedbackList = async () => {
    try {
      setLoading(true);
      const response = await companyApi.getCompanyFeedback({
        userId: selectedCompanyId,
      });
      setFeedbackList(response?.data);
    } catch (error) {
      console.error("Failed to fetch feedback list", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      fetchFeedbackList();
    }
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="w-full sm:max-w-[95%] md:max-w-2xl lg:max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Company Feedback</DialogTitle>
          <DialogDescription>
            A list of feedback provided to you by various people.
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
            {feedbackList?.map((item) => (
              <div
                key={item._id}
                className="border rounded-lg p-4 shadow-sm bg-muted/30 break-words"
              >
                <div className="text-sm mb-1">
                  Added by: <span className="font-medium capitalize">{item.name}</span>
                </div>
                <p className="text-base text-gray-500 font-medium mb-3">
                  {item.feedback}
                </p>

                <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
                  {/* Left side - Company Info */}
                  <div className="flex-1 text-sm space-y-1">
                    <div>
                      <strong>Company:</strong> {item.companyId.companyName}
                    </div>
                    <div>
                      <strong>Location:</strong> {item.companyId.country}
                    </div>
                    <div>
                      <strong>Status:</strong>{" "}
                      <span className="capitalize">
                        {item?.companyOpStatus}
                      </span>
                    </div>
                  </div>
                  {/* Right side - Dates */}
                  <div className="text-sm md:text-right space-y-1 md:flex-shrink-0">
                    <div>
                      <strong>Follow-up Date:</strong>{" "}
                      {item.followupDate
                        ? new Date(item.followupDate).toLocaleString()
                        : "N/A"}
                    </div>
                    <div>
                      <strong>Created At:</strong>{" "}
                      {new Date(item.createdAt).toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <DialogFooter>{/* Optional footer actions */}</DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
