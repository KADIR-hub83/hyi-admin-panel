"use client";

import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { adminApi } from "@/lib/services/adminApi";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { dataManagementApi } from "@/lib/services/dataManagementApi";
import { getCookie } from "@/lib/cookies";
import { toast } from "sonner";

interface UserTypes {
  _id: string;
  name: string;
}
interface EditAdminDialogProps {
  open: boolean;
  onClose: () => void;
  selectedAdminId: string;
  fetchAdmins: (page: number) => Promise<void>;
  currentPage: number;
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

export default function EditAdminDialog({
  open,
  onClose,
  selectedAdminId,
  fetchAdmins,
  currentPage,
}: EditAdminDialogProps) {
  const token = getCookie("token") || "";
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    phoneNumber: "",
    userType: "",
  });
  const [userTypes, setUserTypes] = useState<UserTypes[]>([]);

  useEffect(() => {
    fetchUserTypes();
  }, []);

  const fetchUserTypes = async (): Promise<void> => {
    try {
      const response = await dataManagementApi.getAllRoles(token);
      setUserTypes(response);
    } catch (error) {
      console.error("Error fetching Roles", error);
    }
  };

  useEffect(() => {
    const fetchAdminData = async () => {
      if (!selectedAdminId || !open) return;
      setLoading(true);
      setError(null);
      try {
        const response = await adminApi.getAdmin({ userId: selectedAdminId });
        if (response?.data) {
          const AdminData: AdminData = response.data;
          setFormData({
            firstName: AdminData.firstName || "",
            lastName: AdminData.lastName || "",
            phoneNumber: AdminData.phoneNumber || "",
            userType: AdminData.userType || "",
          });
        }
      } catch (error) {
        console.error("Error fetching Admin data:", error);
        setError("Failed to load Admin data");
      } finally {
        setLoading(false);
      }
    };
    fetchAdminData();
  }, [selectedAdminId, open]);

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async () => {
    if (!selectedAdminId) return;
    if (!formData.userType.trim()) {
      setError("User type is required");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const submitData = { ...formData };
      const response = await adminApi.editAdmin(submitData, selectedAdminId);
      if (response.success) {
        toast.success("Account updated successfully.");
      }
      onClose();
      await fetchAdmins(currentPage);
    } catch (error) {
      toast.error("Failed to update user");
      console.error("Failed to update user:", error);
      setError("Failed to update user. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleClose = () => {
    if (!saving) {
      setFormData({
        firstName: "",
        lastName: "",
        phoneNumber: "",
        userType: "",
      });
      setError(null);
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="w-full sm:max-w-lg md:max-w-xl">
        <DialogHeader>
          <DialogTitle className="text-lg sm:text-xl">Edit User</DialogTitle>
        </DialogHeader>
        {loading ? (
          <div className="flex justify-center items-center py-8">
            <Loader2 className="h-6 w-6 animate-spin mr-2" />
            <span className="text-sm sm:text-base">Loading User data...</span>
          </div>
        ) : (
          <div className="space-y-4">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded text-sm sm:text-base">
                {error}
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="userType">User Type *</Label>
              <Select
                value={formData.userType}
                onValueChange={(value) => handleInputChange("userType", value)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select user type" />
                </SelectTrigger>
                <SelectContent>
                  {userTypes.map((type) => (
                    <SelectItem key={type._id} value={type.name}>
                      {type.name.charAt(0).toUpperCase() + type.name.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="firstName">First Name</Label>
              <Input
                id="firstName"
                value={formData.firstName}
                onChange={(e) => handleInputChange("firstName", e.target.value)}
                placeholder="Enter first name"
                className="w-full"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName">Last Name</Label>
              <Input
                id="lastName"
                value={formData.lastName}
                onChange={(e) => handleInputChange("lastName", e.target.value)}
                placeholder="Enter last name"
                className="w-full"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phoneNumber">Phone Number</Label>
              <Input
                id="phoneNumber"
                value={formData.phoneNumber}
                onChange={(e) =>
                  handleInputChange("phoneNumber", e.target.value)
                }
                placeholder="Enter phone number"
                className="w-full"
              />
            </div>
          </div>
        )}
        <DialogFooter className="w-full mt-6 flex flex-col sm:flex-row gap-3">
          <Button
            className="w-full sm:w-1/2"
            variant="outline"
            onClick={handleClose}
            disabled={saving}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={loading || saving}
            className="w-full sm:w-1/2"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Saving...
              </>
            ) : (
              "Save Changes"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
