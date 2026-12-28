"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { financeManagementApi } from "@/lib/services/financeManagementApi";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

interface RespondRequestDialogProps {
  open: boolean;
  onClose: () => void;
  selectedRequested: string;
  fetchPaymentRequests: (page: number) => Promise<void>;
  currentPage: number;
  currentStatus?: string;
}

export default function RespondRequestDialog({
  open,
  onClose,
  selectedRequested,
  fetchPaymentRequests,
  currentPage,
  currentStatus = "pending",
}: RespondRequestDialogProps) {
  const [status, setStatus] = useState<string>("");
  const [transactionId, setTransactionId] = useState<string>("");
  const [statusFeedback, setStatusFeedback] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Reset form when dialog opens/closes
  useEffect(() => {
    if (open) {
      setStatus(currentStatus); // Prefill with current status
      setTransactionId("");
      setStatusFeedback("");
    } else {
      setStatus("");
      setTransactionId("");
      setStatusFeedback("");
    }
  }, [open, currentStatus]);

  const isTransactionIdRequired = (selectedStatus: string) => {
    return ["payed", "approved"].includes(selectedStatus);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!status) {
      toast.error("Please select a status");
      return;
    }
    if (isTransactionIdRequired(status) && !transactionId) {
      toast.error("Transaction ID is required for this status");
      return;
    }
    setIsSubmitting(true);
    try {
      const data = {
        status,
        ...(transactionId && { transactionId }),
        ...(statusFeedback && { statusFeedback }),
      };
      await financeManagementApi.respondPaymentRequest(selectedRequested, data);
      toast.success("Payment request response submitted successfully");
      onClose();
      fetchPaymentRequests(currentPage);
    } catch (error) {
      toast.error("Failed to submit response. Please try again.");
      console.error("Error responding to payment request:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Respond to Payment Request</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="status">Status *</Label>
            <Select value={status} onValueChange={setStatus} required>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="payed">Payed</SelectItem>
                <SelectItem value="on-hold">On Hold</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="denied">Denied</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {isTransactionIdRequired(status) && (
            <div className="space-y-2">
              <Label htmlFor="transactionId">Transaction ID *</Label>
              <Input
                id="transactionId"
                type="text"
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
                placeholder="Enter transaction ID"
                required
              />
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="statusFeedback">Status Feedback</Label>
            <Textarea
              id="statusFeedback"
              value={statusFeedback}
              onChange={(e) => setStatusFeedback(e.target.value)}
              placeholder="Enter optional feedback..."
              rows={3}
            />
          </div>
          <div className="flex justify-end space-x-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting} className="gap-2">
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                "Submit Response"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
