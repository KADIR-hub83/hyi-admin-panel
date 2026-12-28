import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { talentApi } from "@/lib/services/talentApi";
import { useEffect, useState } from "react";

interface FeedBackListDialogProps {
  open: boolean;
  onClose: () => void;
  selectedCandidateId: string;
}

interface Feedback {
  _id: string;
  name: string;
  feedback: string;
  followupDate: string;
  createdAt: string;
  talentOpStatus: string;
  talentId: {
    _id: string;
    fullName: string;
    phoneNumber: string;
    country: string;
    city: string;
    talentOpStatus: string;
  };
}

export default function FeedBackListDialog({
  open,
  onClose,
  selectedCandidateId,
}: FeedBackListDialogProps) {
  const [feedbackList, setFeedbackList] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchFeedbackList = async () => {
    try {
      setLoading(true);
      const response = await talentApi.getTalentFeedback({
        userId: selectedCandidateId,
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
          <DialogTitle>Talent Feedback</DialogTitle>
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
            {feedbackList.map((item) => (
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
                  {/* Left side - Talent Info */}
                  <div className="flex-1 text-sm space-y-1">
                    <div>
                      <strong>Talent:</strong> {item.talentId.fullName} (
                      {item.talentId.phoneNumber})
                    </div>
                    <div>
                      <strong>Location:</strong> {item.talentId.city},{" "}
                      {item.talentId.country}
                    </div>
                    <div>
                      <strong>Status:</strong>{" "}
                      <span className="capitalize">
                        {item?.talentOpStatus}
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
