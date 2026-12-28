"use client";

import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState, useMemo } from "react";
import { adminApi } from "@/lib/services/adminApi";
import { Loader2 } from "lucide-react";
import { dataManagementApi } from "@/lib/services/dataManagementApi";
import { getCookie } from "@/lib/cookies";
import { toast } from "sonner";
import { talentApi } from "@/lib/services/talentApi";
import { grievanceApi } from "@/lib/services/grievanceApi";

interface CreateAdminDialogProps {
  open: boolean;
  onClose: () => void;
  fetchAdmins: (page: number) => Promise<void>;
  currentPage: number;
}

const formSchema = z
  .object({
    email: z.string().email({ message: "Invalid email address" }),
    userType: z.string().min(1, { message: "User type is required" }),
    firstName: z.string().min(1, { message: "First name is required" }),
    lastName: z.string().min(1, { message: "Last name is required" }),
    phoneNumber: z.string().optional(),
    locationAccess: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.userType.toLowerCase() === "grievance" && !data.locationAccess) {
      ctx.addIssue({
        path: ["locationAccess"],
        code: z.ZodIssueCode.custom,
        message: "Region is required for Grievance Manager",
      });
    }
  });

type FormValues = z.infer<typeof formSchema>;
interface UserTypes {
  _id: string;
  name: string;
}

interface Region {
  _id: string;
  regionName: string;
}

export default function CreateAdminDialog({
  open,
  onClose,
  fetchAdmins,
  currentPage,
}: CreateAdminDialogProps) {
  const token = getCookie("token") || "";
  const [loading, setLoading] = useState(false);
  const [emailCheckLoading, setEmailCheckLoading] = useState(false);
  const [loggedInUserType, setLoggedInUserType] = useState("");
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      userType: "",
      firstName: "",
      lastName: "",
      phoneNumber: "",
      locationAccess: "",
    },
  });
  const [userTypes, setUserTypes] = useState<UserTypes[]>([]);
  const [regions, setRegions] = useState<Region[]>([]);
  const [prevEmail, setPrevEmail] = useState("");
  const selectedUserType = watch("userType");
  const emailValue = watch("email");

  // Filter user types based on logged-in user type
  const filteredUserTypes = useMemo(() => {
    if (loggedInUserType === "admin") {
      return userTypes.filter(
        (type) =>
          type.name.toLowerCase() !== "admin" &&
          type.name.toLowerCase() !== "super admin"
      );
    }
    return userTypes;
  }, [userTypes, loggedInUserType]);

  useEffect(() => {
    fetchUserTypes();
    fetchRegions();
  }, []);

  const fetchUserTypes = async (): Promise<void> => {
    try {
      const response = await dataManagementApi.getAllRoles(token);
      setUserTypes(response);
    } catch (error) {
      console.error("Error fetching Roles", error);
    }
  };

  const fetchRegions = async (): Promise<void> => {
    setLoading(true);
    try {
      const response = await grievanceApi.getAllRegions();
      if (response.success && response.data) {
        setRegions(response.data);
      }
    } catch (error) {
      console.error("Error fetching regions", error);
    } finally {
      setLoading(false);
    }
  };

  const checkEmailAvailability = async (email: string) => {
    // Clear previous email error first
    clearErrors("email");
    // Skip if email is empty, invalid, or same as previous check
    if (!email || email === prevEmail) return;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) return;
    setPrevEmail(email);
    setEmailCheckLoading(true);
    try {
      const response = await adminApi.checkEmail(email);
      if (response.success && response.exists) {
        setError("email", {
          type: "manual",
          message:
            "This email already exists; please try a different one or log in if this is yours.",
        });
      }
    } catch (error) {
      console.error("Error checking email availability:", error);
      toast.error("Failed to check email availability");
    } finally {
      setEmailCheckLoading(false);
    }
  };

  useEffect(() => {
    const fetchAdminData = async () => {
      if (!token) return;
      try {
        const response = await talentApi.getUserData(token);
        if (response?.data?.userType) {
          setLoggedInUserType(response.data.userType);
        }
      } catch (error) {
        console.error("Error fetching user data", error);
      }
    };
    if (open) {
      fetchAdminData();
    }
  }, [open, token]);

  // Reset form when dialog opens
  useEffect(() => {
    if (open) {
      reset({
        email: "",
        userType: "",
        firstName: "",
        lastName: "",
        phoneNumber: "",
        locationAccess: "",
      });
      setPrevEmail(""); // Reset prevEmail when dialog opens
    }
  }, [open, reset]);

  const onSubmit = async (data: FormValues) => {
    setLoading(true);
    try {
      const submitData = { ...data };
      const response = await adminApi.createAdmin(submitData);
      if (response.success) {
        toast.success("Account created successfully.");
        onClose();
        fetchAdmins(currentPage);
      } else {
        // Handle API error response
        toast.error(response.message || "Failed to create account");
      }
    } catch (error: unknown) {
      console.error("Failed to create admin:", error);
      toast.error("Failed to add user");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="w-full sm:w-[80%] md:w-[60%] lg:w-[40%]">
        <DialogHeader>
          <DialogTitle>Add User</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 py-4">
          <div className="flex flex-col gap-2">
            <Label>User Type *</Label>
            <Select
              onValueChange={(val) =>
                setValue("userType", val, {
                  shouldValidate: true,
                  shouldTouch: true,
                })
              }
            >
              <SelectTrigger id="userType" className="w-full">
                <SelectValue placeholder="Select a user type" />
              </SelectTrigger>
              <SelectContent>
                {filteredUserTypes?.map((type) => (
                  <SelectItem key={type._id} value={type.name}>
                    {type.name.charAt(0).toUpperCase() + type.name.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.userType && (
              <p className="text-red-500 text-sm">{errors.userType.message}</p>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="email">Email *</Label>
            <div className="relative">
              <Input
                id="email"
                {...register("email")}
                className="w-full"
                onBlur={() => checkEmailAvailability(emailValue)}
              />
              {emailCheckLoading && (
                <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                  <Loader2 className="h-4 w-4 animate-spin text-gray-500" />
                </div>
              )}
            </div>
            {errors.email && (
              <p className="text-red-500 text-sm">{errors.email.message}</p>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="firstName">First Name *</Label>
            <Input
              id="firstName"
              {...register("firstName")}
              className="w-full"
            />
            {errors.firstName && (
              <p className="text-red-500 text-sm">{errors.firstName.message}</p>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="lastName">Last Name *</Label>
            <Input id="lastName" {...register("lastName")} className="w-full" />
            {errors.lastName && (
              <p className="text-red-500 text-sm">{errors.lastName.message}</p>
            )}
          </div>
          {selectedUserType?.toLowerCase() === "grievance" && (
            <div className="flex flex-col gap-2">
              <Label htmlFor="locationAccess">Region *</Label>
              <Select
                onValueChange={(value) =>
                  setValue("locationAccess", value, {
                    shouldValidate: true,
                    shouldTouch: true,
                  })
                }
                defaultValue=""
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select Region" />
                </SelectTrigger>
                <SelectContent>
                  {regions?.map((region) => (
                    <SelectItem key={region._id} value={region.regionName}>
                      {region.regionName.charAt(0).toUpperCase() +
                        region.regionName.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.locationAccess && (
                <p className="text-red-500 text-sm">
                  {errors.locationAccess.message}
                </p>
              )}
            </div>
          )}
          <div className="flex flex-col gap-2">
            <Label htmlFor="phoneNumber">Phone Number</Label>
            <Input
              id="phoneNumber"
              {...register("phoneNumber")}
              className="w-full"
            />
            {errors.phoneNumber && (
              <p className="text-red-500 text-sm">
                {errors.phoneNumber.message}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={loading}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading || emailCheckLoading}
              className="w-full sm:w-auto gap-2"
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
        </form>
      </DialogContent>
    </Dialog>
  );
}
