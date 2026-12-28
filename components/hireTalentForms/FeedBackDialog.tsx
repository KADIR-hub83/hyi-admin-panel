import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { useState } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { leadManagementApi } from "@/lib/services/leadManagementApi";

interface FeedBackDialogProps {
  open: boolean;
  onClose: () => void;
  selectedFormId: string;
  fetchHireTalentFormData: (page: number) => Promise<void>;
  currentPage: number;
}

export default function FeedBackDialog({
  open,
  onClose,
  selectedFormId,
  fetchHireTalentFormData,
  currentPage,
}: FeedBackDialogProps) {
  const [feedback, setFeedback] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!feedback) {
      toast.warning("Please provide feedback.");
      return;
    }
    setLoading(true);
    try {
      await leadManagementApi.addHireTalentFormFeedback(selectedFormId, {
        feedbacks: feedback,
        status,
      });
      toast.success("Feedback submitted successfully.");
      onClose();
      fetchHireTalentFormData(currentPage);
      setFeedback("");
      setStatus("");
    } catch (error) {
      console.error("Failed to add feedback:", error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="w-full sm:max-w-[90%] md:max-w-md lg:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Comments</DialogTitle>
          <DialogDescription>
            Fill out the details and send your feedback.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-6 mt-2">
          <div>
            <Label htmlFor="status" className="mb-1 block text-sm font-medium">
              Status
            </Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="open">Open</SelectItem>
                <SelectItem value="close">Close</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label
              htmlFor="feedback"
              className="mb-1 block text-sm font-medium"
            >
              Feedback *
            </Label>
            <Textarea
              id="feedback"
              className="w-full"
              placeholder="Type your feedback..."
              rows={4}
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
            />
          </div>
        </div>
        <DialogFooter className="flex flex-col sm:flex-row sm:justify-end gap-2 mt-6">
          <Button
            variant="outline"
            onClick={onClose}
            className="w-full sm:w-auto rounded-xl"
          >
            Cancel
          </Button>
          <Button
            className="w-full sm:w-auto rounded-xl gap-2"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Submitting...
              </>
            ) : (
              "Submit"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
