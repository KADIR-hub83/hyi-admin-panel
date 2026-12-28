"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { companyApi } from "@/lib/services/companyApi";
import CandidateProfileIcon from "@/public/profile.svg";

interface ViewProfileDialogProps {
  open: boolean;
  onClose: () => void;
  selectedCompanyId: string;
}

interface CompanyProfile {
  _id: string;
  companyName: string;
  individualName: string;
  type: string;
  email: string;
  hyiId: string;
  registedAt: string;
  designation: string;
  companyType: string;
  country: string;
  city: string;
  user: string;
  website: string;
  industryType: string;
  businessType: string;
  projectScale: string;
  address: string;
  tin: string;
  companyPermanentAccountNumber: string;
  aadharCard: string;
  timeZonePreferences: string;
  phoneNumber: string;
  panCard: string;
  companyLogo: string;
  userId: string;
}

export default function ViewCompanyProfileDialog({
  open,
  onClose,
  selectedCompanyId,
}: ViewProfileDialogProps) {
  const [companyData, setCompanyData] = useState<CompanyProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchCompanyProfile = async () => {
      if (!selectedCompanyId) return;
      setLoading(true);
      try {
        const response = await companyApi.getCompany({
          userId: selectedCompanyId,
        });
        setCompanyData(response?.data);
      } catch (error) {
        console.error("Error fetching company profile:", error);
      }
      setLoading(false);
    };
    fetchCompanyProfile();
  }, [selectedCompanyId]);

  // Helper function to check if a field has a value
  const hasValue = (value: string | undefined | null): boolean => {
    return value !== undefined && value !== null && value.trim() !== "";
  };

  // Helper function to render field only if it has value
  const renderField = (
    label: string,
    value: string | undefined,
    isLink: boolean = false
  ) => {
    if (!hasValue(value)) return null;

    return (
      <div className="bg-brand-50 p-4 rounded-xl">
        <p className="text-sm text-muted-foreground">{label}</p>
        {isLink ? (
          <a
            href={value}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-blue-600 hover:underline"
          >
            {value}
          </a>
        ) : (
          <p className="font-medium">{value}</p>
        )}
      </div>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="w-[95%] sm:max-w-xl md:max-w-3xl lg:max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Company Profile</DialogTitle>
        </DialogHeader>
        {loading ? (
          <div className="text-center py-6">Loading...</div>
        ) : companyData ? (
          <div className="mt-4">
            {/* Company Logo */}
            <div className="flex justify-center mb-6">
              {companyData.companyLogo && hasValue(companyData.companyLogo) ? (
                <Image
                  src={companyData.companyLogo}
                  alt="Company Logo"
                  width={100}
                  height={100}
                  className="rounded-full object-cover"
                />
              ) : (
                <Image
                  src={CandidateProfileIcon}
                  alt="Avatar Icon"
                  width={100}
                  height={100}
                  className="rounded-full object-cover border border-gray-300 aspect-square overflow-hidden"
                />
              )}
            </div>

            {/* Company Information Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {renderField("Company Name", companyData.companyName)}
              {renderField("Individual Name", companyData.individualName)}
              {renderField("Type", companyData.type)}
              {renderField("Email", companyData.email)}
              {renderField("HYI ID", companyData.hyiId)}
              {renderField("User ID", companyData.userId)}
              {companyData.registedAt && (
                <div>
                  <p className="text-sm text-muted-foreground">Registered At</p>
                  <p className="font-medium">
                    {new Date(companyData.registedAt).toLocaleDateString()}
                  </p>
                </div>
              )}
              {renderField("Designation", companyData.designation)}
              {renderField("Company Type", companyData.companyType)}
              {renderField("Country", companyData.country)}
              {renderField("City", companyData.city)}
              {renderField("Website", companyData.website, true)}
              {renderField("Industry Type", companyData.industryType)}
              {renderField("Business Type", companyData.businessType)}
              {renderField("Project Scale", companyData.projectScale)}
              {renderField("Address", companyData.address)}
              {renderField("TIN", companyData.tin)}
              {renderField("PAN", companyData.companyPermanentAccountNumber)}
              {renderField("Aadhar Card", companyData.aadharCard)}
              {renderField("Time Zone", companyData.timeZonePreferences)}
              {renderField("Phone Number", companyData.phoneNumber)}
              {renderField("PAN Card", companyData.panCard)}
            </div>
          </div>
        ) : (
          <div className="text-center py-6 text-red-500">
            Company profile not found.
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
