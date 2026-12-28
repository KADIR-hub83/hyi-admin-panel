"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { adminApi } from "@/lib/services/adminApi";
import { useEffect, useState } from "react";
import { Loader2, User, Mail, Phone, Calendar, Hash } from "lucide-react";
import { formatDateWithTime } from "@/lib/config/helperFunctions";

interface ViewAdminDialogProps {
  open: boolean;
  onClose: () => void;
  selectedAdminId: string;
}

interface AdminData {
  _id: string;
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  email: string;
  hyiId?: string;
  userType: string;
  createdAt: string;
}

export default function ViewAdminDialog({
  open,
  onClose,
  selectedAdminId,
}: ViewAdminDialogProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [adminData, setAdminData] = useState<AdminData | null>(null);

  useEffect(() => {
    const fetchAdminProfile = async () => {
      if (!selectedAdminId || !open) return;
      setLoading(true);
      setError(null);
      try {
        const response = await adminApi.getAdmin({ userId: selectedAdminId });
        if (response?.data) {
          setAdminData(response.data);
        } else {
          setError("No Admin data found");
        }
      } catch (error) {
        console.error("Error fetching Admin profile:", error);
        setError("Failed to load Admin profile");
      } finally {
        setLoading(false);
      }
    };
    fetchAdminProfile();
  }, [selectedAdminId, open]);

  const getFullName = (firstName?: string, lastName?: string): string => {
    if (firstName && lastName) return `${firstName} ${lastName}`;
    if (firstName) return firstName;
    if (lastName) return lastName;
    return "N/A";
  };

  const getUserTypeColor = (userType: string): string => {
    const type = userType.toLowerCase();
    if (type.includes("admin")) return "bg-red-100 text-red-800";
    if (type.includes("manager")) return "bg-blue-100 text-blue-800";
    if (type.includes("sales")) return "bg-green-100 text-green-800";
    if (type.includes("operations")) return "bg-purple-100 text-purple-800";
    return "bg-gray-100 text-gray-800";
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="w-full sm:w-[80%] md:w-[60%] lg:w-[40%] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg sm:text-xl">
            <User className="h-5 w-5" />
            User Profile
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 pb-4">
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="text-center">
                <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
                <p className="text-gray-600 text-sm sm:text-base">
                  Loading Admin profile...
                </p>
              </div>
            </div>
          ) : error ? (
            <div className="flex justify-center items-center py-12">
              <div className="text-center">
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 sm:px-6 py-4 rounded-lg">
                  <p className="font-medium text-base">Error</p>
                  <p className="text-sm mt-1">{error}</p>
                </div>
              </div>
            </div>
          ) : adminData ? (
            <>
              {/* Header */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 sm:p-6 rounded-lg">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 break-words">
                      {getFullName(adminData?.firstName, adminData?.lastName)}
                    </h2>
                    <div className="mt-2">
                      <Badge
                        className={`${getUserTypeColor(
                          adminData?.userType
                        )} capitalize text-xs sm:text-sm px-3 py-1 bg-brand-200 text-brand-700`}
                      >
                        {adminData?.userType}
                      </Badge>
                    </div>
                  </div>
                  {adminData?.hyiId && (
                    <div className="text-left sm:text-right">
                      <p className="text-xs text-gray-600">User ID</p>
                      <p className="font-mono text-sm sm:text-lg font-semibold break-all">
                        {adminData?.hyiId}
                      </p>
                    </div>
                  )}
                </div>
              </div>
              <Separator />
              {/* Contact Information */}
              <div className="space-y-4">
                <h3 className="text-base sm:text-lg font-semibold text-gray-900">
                  Contact Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                    <Mail className="h-5 w-5 text-gray-600" />
                    <div>
                      <p className="text-xs text-gray-600">Email</p>
                      <p className="font-medium break-words">
                        {adminData?.email || "N/A"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                    <Phone className="h-5 w-5 text-gray-600" />
                    <div>
                      <p className="text-xs text-gray-600">Phone Number</p>
                      <p className="font-medium break-all">
                        {adminData?.phoneNumber || "N/A"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <Separator />
              {/* Additional Details */}
              <div className="space-y-4">
                <h3 className="text-base sm:text-lg font-semibold text-gray-900">
                  Additional Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg break-all">
                    <Hash className="h-5 w-5 text-gray-600" />
                    <div>
                      <p className="text-xs text-gray-600">Internal ID</p>
                      <p className="font-mono text-sm">{adminData?._id}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                    <Calendar className="h-5 w-5 text-gray-600" />
                    <div>
                      <p className="text-xs text-gray-600">Created Date</p>
                      <p className="font-medium text-sm sm:text-base">
                        {adminData?.createdAt
                          ? `${
                              formatDateWithTime(adminData.createdAt).date
                            } at ${
                              formatDateWithTime(adminData.createdAt).time
                            }`
                          : "N/A"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              {/* Personal Information */}
              {(adminData?.firstName || adminData?.lastName) && (
                <>
                  <Separator />
                  <div className="space-y-4">
                    <h3 className="text-base sm:text-lg font-semibold text-gray-900">
                      Personal Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 bg-gray-50 rounded-lg">
                        <p className="text-xs text-gray-600">First Name</p>
                        <p className="font-medium text-sm sm:text-base break-words">
                          {adminData?.firstName || "N/A"}
                        </p>
                      </div>
                      <div className="p-4 bg-gray-50 rounded-lg">
                        <p className="text-xs text-gray-600">Last Name</p>
                        <p className="font-medium text-sm sm:text-base break-words">
                          {adminData?.lastName || "N/A"}
                        </p>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </>
          ) : (
            <div className="flex justify-center items-center py-12">
              <div className="text-center">
                <User className="h-10 w-10 sm:h-12 sm:w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 text-sm sm:text-base">
                  No User data available
                </p>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
