"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { financeManagementApi } from "@/lib/services/financeManagementApi";
import {
  Loader2,
  Building2,
  User,
  MapPin,
  CreditCard,
  Hash,
  Calendar,
  Landmark,
} from "lucide-react";
import { formatDateWithTime } from "@/lib/config/helperFunctions";

interface BankDetails {
  _id: string;
  userId: string;
  bankName: string;
  name: string;
  ifsc: string;
  branch: string;
  billingAddress: string;
  accountNumber: string;
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

interface ViewBankDetailsDialogProps {
  open: boolean;
  onClose: () => void;
  selectedTalentId: string;
}

export default function ViewBankDetailsDialog({
  open,
  onClose,
  selectedTalentId,
}: ViewBankDetailsDialogProps) {
  const [bankDetails, setBankDetails] = useState<BankDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [noBankDetails, setNoBankDetails] = useState(false);

  useEffect(() => {
    const fetchBankDetails = async () => {
      if (!selectedTalentId) return;
      setLoading(true);
      setError(null);
      setNoBankDetails(false);
      setBankDetails(null);
      try {
        const response = await financeManagementApi.getTalentBankDetails({
          userId: selectedTalentId,
        });
        // Check if the response contains an error message (API returns 200 with error)
        if (response?.data?.error) {
          setNoBankDetails(true);
        } else {
          setBankDetails(response?.data);
        }
      } catch (error: unknown) {
        console.error("Error fetching bank details:", error);
        // Type guard for error handling
        if (error && typeof error === "object" && "response" in error) {
          const axiosError = error as {
            response?: {
              data?: { error?: string };
              status?: number;
            };
            message?: string;
          };
          const errorMessage =
            axiosError.response?.data?.error || axiosError.message || "";
          if (
            errorMessage.includes("Balance record not found") ||
            errorMessage.includes("not found") ||
            axiosError.response?.status === 404
          ) {
            setNoBankDetails(true);
          } else {
            setError("Failed to fetch bank details. Please try again.");
          }
        } else if (error instanceof Error) {
          setError("Failed to fetch bank details. Please try again.");
        } else {
          setError("An unexpected error occurred. Please try again.");
        }
      }
      setLoading(false);
    };
    if (open && selectedTalentId) {
      fetchBankDetails();
    }
  }, [selectedTalentId, open]);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="w-full sm:max-w-[95%] md:max-w-2xl lg:max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Landmark className="h-5 w-5" />
            Bank Details
          </DialogTitle>
        </DialogHeader>

        <div className="py-4">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin" />
              <span className="ml-2 text-sm text-muted-foreground">
                Loading bank details...
              </span>
            </div>
          ) : error ? (
            <div className="text-center py-8">
              <p className="text-sm text-destructive">{error}</p>
            </div>
          ) : noBankDetails ? (
            <div className="text-center py-8">
              <p className="text-sm text-muted-foreground">
                No bank details found for this talent.
              </p>
            </div>
          ) : bankDetails ? (
            <div className="space-y-6">
              {/* Account Holder Name */}
              <div className="bg-muted/70 rounded-lg p-4">
                <h3 className="font-semibold text-sm text-brand-600 uppercase tracking-wide mb-3">
                  Account Holder Name
                </h3>
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">
                    {bankDetails.name || "N/A"}
                  </span>
                </div>
              </div>

              {/* Bank Information */}
              <div className="bg-muted/70 rounded-lg p-4">
                <h3 className="font-semibold text-sm text-brand-600 uppercase tracking-wide mb-3">
                  Bank Information
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex items-start gap-2">
                    <Building2 className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-sm text-muted-foreground">Bank Name</p>
                      <p className="font-medium">
                        {bankDetails.bankName || "N/A"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-sm text-muted-foreground">Branch</p>
                      <p className="font-medium">
                        {bankDetails.branch || "N/A"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Account Details */}
              <div className="bg-muted/70 rounded-lg p-4">
                <h3 className="font-semibold text-sm text-brand-600 uppercase tracking-wide mb-3">
                  Account Details
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex items-start gap-2">
                    <CreditCard className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Account Number
                      </p>
                      <p className="font-mono font-medium">
                        {bankDetails.accountNumber || "N/A"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Hash className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-sm text-muted-foreground">IFSC Code</p>
                      <p className="font-mono font-medium">
                        {bankDetails.ifsc || "N/A"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Billing Address */}
              <div className="bg-muted/70 rounded-lg p-4">
                <h3 className="font-semibold text-sm text-brand-600 uppercase tracking-wide mb-3">
                  Billing Address
                </h3>
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <p className="font-medium leading-relaxed">
                    {bankDetails.billingAddress || "N/A"}
                  </p>
                </div>
              </div>

              {/* Record Information */}
              <div className="bg-muted/70 rounded-lg p-4">
                <h3 className="font-semibold text-sm text-brand-600 uppercase tracking-wide mb-3">
                  Record Information
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex items-start gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-sm text-muted-foreground">Created</p>
                      <p className="text-sm font-medium">
                        {bankDetails.createdAt
                          ? `${
                              formatDateWithTime(bankDetails.createdAt).date
                            } at ${
                              formatDateWithTime(bankDetails.createdAt).time
                            }`
                          : "N/A"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Last Updated
                      </p>
                      <p className="text-sm font-medium">
                        {bankDetails.updatedAt
                          ? `${
                              formatDateWithTime(bankDetails.updatedAt).date
                            } at ${
                              formatDateWithTime(bankDetails.updatedAt).time
                            }`
                          : "N/A"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-sm text-muted-foreground">
                No bank details found for this talent.
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
