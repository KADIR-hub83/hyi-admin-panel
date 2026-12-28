import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { companyApi } from "@/lib/services/companyApi";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { opStatus } from "@/lib/config/helperFunctions";

interface CompanyFeedBackDialogProps {
  open: boolean;
  onClose: () => void;
  selectedCompanyId: string;
  fetchCompanies: (page: number) => Promise<void>;
  currentPage: number;
}

export default function CompanyFeedBackDialog({
  open,
  onClose,
  selectedCompanyId,
  fetchCompanies,
  currentPage,
}: CompanyFeedBackDialogProps) {
  const [feedback, setFeedback] = useState("");
  const [status, setStatus] = useState("");
  const [followUpDate, setFollowUpDate] = useState(""); // use string instead of Date
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!feedback.trim()) {
      toast.error("Feedback is required.");
      return;
    }
    setLoading(true);
    try {
      await companyApi.createCompanyFeedback({
        companyId: selectedCompanyId,
        feedback,
        ...(status && { companyOpStatus: status }),
        ...(followUpDate && {
          followupDate: new Date(followUpDate).toISOString(),
        }),
      });
      onClose();
      fetchCompanies(currentPage);
      setFeedback("");
      setStatus("");
      setFollowUpDate("");
    } catch (error) {
      console.error("Failed to send feedback:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="w-[95%] sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Send Follow Up</DialogTitle>
          <DialogDescription>
            Fill out the details and send your feedback.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-2">
          <div>
            <Label htmlFor="feedback" className="mb-2">
              Feedback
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

          <div className="w-full">
            <Label htmlFor="status" className="mb-2">
              Status
            </Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a status" />
              </SelectTrigger>
              <SelectContent>
                {opStatus.map((status) => (
                  <SelectItem key={status} value={status}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="followUpDate" className="mb-2">
              Follow-up Date
            </Label>
            <Input
              type="datetime-local"
              className="w-full !block"
              value={followUpDate}
              onChange={(e) => setFollowUpDate(e.target.value)}
            />
          </div>
        </div>

        <DialogFooter className="mt-4 flex flex-col sm:flex-row sm:justify-end gap-2">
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
