"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import Crumbs from "@/components/crumbs";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { companyApi } from "@/lib/services/companyApi";
import { parseCompanyMetaResponse } from "@/lib/config/helperFunctions";
import { dataManagementApi } from "@/lib/services/dataManagementApi";
import { cn } from "@/lib/utils";
import { Check, ChevronsUpDown } from "lucide-react";
import { toast } from "sonner";

interface CompanyFormData {
  userId: string;
  type: string;
  companyName: string;
  phoneNumber?: string;
  website: string;
  industryType: string;
  businessType: string;
  companyType: string;
  designation: string;
  projectScale: string;
  country: string;
  address: string;
  tin?: string;
  companyPermanentAccountNumber?: string;
  aadharCard?: string;
  panCard?: string;
  timeZonePreferences: string;
  organizationOnboadCompleted: boolean;
}

type MetaItem = {
  _id: string;
  label: string;
};

interface TimeZone {
  _id: string;
  name: string;
}

interface Designation {
  _id: string;
  occupations: string[];
  description?: string;
}

interface Country {
  _id: string;
  name: string;
  iso2: string;
}

export default function EditCompany() {
  const router = useRouter();
  const params = useParams();
  const companyId = params.companyId as string;
  const [isLoading, setIsLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [companyTypes, setCompanyTypes] = useState<MetaItem[]>([]);
  const [businessTypes, setBusinessTypes] = useState<MetaItem[]>([]);
  const [industryTypes, setIndustryTypes] = useState<MetaItem[]>([]);
  const [designations, setDesignations] = useState<Designation[]>([]);
  const [countries, setCountries] = useState<Country[]>([]);
  const [timeZones, setTimeZones] = useState<TimeZone[]>([]);
  const [designationOpen, setDesignationOpen] = useState(false);
  const [countryOpen, setCountryOpen] = useState(false);
  const [timezoneOpen, setTimezoneOpen] = useState(false);
  const [designationSearchQuery, setDesignationSearchQuery] = useState("");
  const [countrySearchQuery, setCountrySearchQuery] = useState("");
  const [timezoneSearchQuery, setTimezoneSearchQuery] = useState("");
  const [loadingOptions, setLoadingOptions] = useState({
    companyType: false,
    businessType: false,
    industryType: false,
  });

  const [companyForm, setCompanyForm] = useState<CompanyFormData>({
    userId: "",
    type: "",
    companyName: "",
    phoneNumber: "",
    website: "",
    industryType: "",
    businessType: "",
    companyType: "",
    designation: "",
    projectScale: "",
    country: "",
    address: "",
    tin: "",
    companyPermanentAccountNumber: "",
    aadharCard: "",
    panCard: "",
    timeZonePreferences: "",
    organizationOnboadCompleted: true,
  });

  const breadcrumbs = {
    parents: [
      { id: 1, name: "Dashboard", isDashboard: true },
      {
        id: 2,
        name: "Onboarding Incomplete",
        link: "/onboardIncompleteCompany",
      },
    ],
    title: "Update Company",
  };

  const fetchOptions = async (
    queryType: "companytype" | "businesstype" | "industrytype",
    setter: React.Dispatch<React.SetStateAction<MetaItem[]>>
  ) => {
    setLoadingOptions((prev) => ({ ...prev, [queryType]: true }));
    try {
      const response = await companyApi.getCompanyOnboardingTypes(
        queryType,
        ""
      );
      if (response.success) {
        const parsedData = parseCompanyMetaResponse(queryType, response.data);
        setter(parsedData);
      }
    } catch (error) {
      console.error(`Error fetching ${queryType} options:`, error);
    } finally {
      setLoadingOptions((prev) => ({ ...prev, [queryType]: false }));
    }
  };

  const fetchDesignations = async (query: string = ""): Promise<void> => {
    try {
      const response = await companyApi.getDesignations(query);
      if (response.success && response.data) {
        setDesignations(response.data);
      }
    } catch (error) {
      console.error("Error fetching designations", error);
    }
  };

  const fetchCountries = async (query: string = ""): Promise<void> => {
    try {
      const response = await dataManagementApi.getAllCountries(query, "");
      if (response.success && response.data) {
        setCountries(response.data);
      }
    } catch (error) {
      console.error("Error fetching countries", error);
    }
  };

  const fetchTimeZones = async (query: string = ""): Promise<void> => {
    try {
      const response = await dataManagementApi.getAllTimeZones(query);
      if (response.success && response.data) {
        setTimeZones(response.data);
      }
    } catch (error) {
      console.error("Error fetching time zones", error);
    }
  };

  const fetchCompanyProfile = async () => {
    if (!companyId) return;
    setLoading(true);
    try {
      const response = await companyApi.getCompany({
        userId: companyId,
      });
      if (response?.data) {
        setCompanyForm(response.data);
      }
    } catch (error) {
      console.error("Error fetching company profile:", error);
      toast.error("Failed to fetch company data");
    }
    setLoading(false);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      if (designationSearchQuery.length >= 2) {
        fetchDesignations(designationSearchQuery);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [designationSearchQuery]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (countrySearchQuery.length >= 2) {
        fetchCountries(countrySearchQuery);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [countrySearchQuery]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (timezoneSearchQuery.length >= 2) {
        fetchTimeZones(timezoneSearchQuery);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [timezoneSearchQuery]);

  useEffect(() => {
    fetchOptions("companytype", setCompanyTypes);
    fetchOptions("businesstype", setBusinessTypes);
    fetchOptions("industrytype", setIndustryTypes);
    fetchDesignations();
    fetchCountries();
    fetchTimeZones();
    fetchCompanyProfile();
  }, [companyId]);

  const handleCompanyInputChange = (
    field: keyof CompanyFormData,
    value: string | boolean
  ) => {
    setCompanyForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const response = await companyApi.addCompanyProfile(companyForm);
      if (response.success) {
        toast.success("Profile updated successfully!");
        router.push("/onboardIncompleteCompany");
      } else {
        toast.error("Failed to update company profile");
      }
    } catch (error) {
      console.error("Error updating company:", error);
      toast.error("Failed to update company. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    router.push("/onboardIncompleteCompany");
  };

  if (loading) {
    return (
      <>
        <Crumbs crumbs={breadcrumbs} />
        <div className="p-6 w-full mx-auto">
          <div className="bg-white p-6">
            <div className="flex items-center justify-center">
              <div className="text-lg">Loading company data...</div>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Crumbs crumbs={breadcrumbs} />
      <div className="p-6 w-full mx-auto">
        <h2 className="text-xl font-semibold mb-2">Edit Company Profile</h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Company Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-brand-600 border-b pb-2">
              Basic Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label className="text-sm font-medium mb-2 block">
                  {companyForm.type === "company" ? "Company Name *" : "Name *"}
                </Label>
                <Input
                  placeholder={
                    companyForm.type === "company"
                      ? "Enter company name"
                      : "Enter name"
                  }
                  value={companyForm.companyName}
                  onChange={(e) =>
                    handleCompanyInputChange("companyName", e.target.value)
                  }
                  required
                  className="w-full"
                />
              </div>
              <div>
                <Label className="text-sm font-medium mb-2 block">
                  Website *
                </Label>
                <Input
                  placeholder="Enter website URL"
                  value={companyForm.website}
                  onChange={(e) =>
                    handleCompanyInputChange("website", e.target.value)
                  }
                  required
                  className="w-full"
                />
              </div>
            </div>
            <div>
              <Label className="text-sm font-medium mb-2 block">
                Phone Number
              </Label>
              <Input
                placeholder="Enter phone number"
                value={companyForm.phoneNumber}
                onChange={(e) =>
                  handleCompanyInputChange("phoneNumber", e.target.value)
                }
                className="w-full"
              />
            </div>
          </div>
          {/* Business Details */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-brand-600 border-b pb-2">
              Business Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label className="text-sm font-medium mb-2 block">
                  Industry Type *
                </Label>
                <Select
                  value={
                    industryTypes.find(
                      (industry) => industry.label === companyForm.industryType
                    )?._id || ""
                  }
                  onValueChange={(value) => {
                    const selectedIndustry = industryTypes.find(
                      (industry) => industry._id === value
                    );
                    handleCompanyInputChange(
                      "industryType",
                      selectedIndustry?.label || ""
                    );
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue
                      placeholder={
                        loadingOptions.industryType
                          ? "Loading..."
                          : "Select industry type"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {industryTypes.map((industry) => (
                      <SelectItem key={industry._id} value={industry._id}>
                        {industry.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-sm font-medium mb-2 block">
                  Project Scale *
                </Label>
                <Select
                  onValueChange={(value) =>
                    handleCompanyInputChange("projectScale", value)
                  }
                  value={companyForm.projectScale}
                >
                  <SelectTrigger className="w-full px-4 py-1.5 rounded-sm border">
                    <SelectValue placeholder="Select a Project Scale" />
                  </SelectTrigger>
                  <SelectContent className="border rounded-sm">
                    <SelectItem className="select-item" value="small">
                      Small (Up to 20 Team members)
                    </SelectItem>
                    <SelectItem className="select-item" value="medium">
                      Medium (5 to 20 Team members)
                    </SelectItem>
                    <SelectItem className="select-item" value="large">
                      Large (More than 20 Team members)
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            {companyForm.type === "company" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label className="text-sm font-medium mb-2 block">
                    Company Type *
                  </Label>
                  <Select
                    value={
                      companyTypes.find(
                        (company) => company.label === companyForm.companyType
                      )?._id || ""
                    }
                    onValueChange={(value) => {
                      const selectedCompany = companyTypes.find(
                        (company) => company._id === value
                      );
                      handleCompanyInputChange(
                        "companyType",
                        selectedCompany?.label || ""
                      );
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue
                        placeholder={
                          loadingOptions.companyType
                            ? "Loading..."
                            : "Select company type"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {companyTypes.map((company) => (
                        <SelectItem key={company._id} value={company._id}>
                          {company.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-sm font-medium mb-2 block">
                    Business Type *
                  </Label>
                  <Select
                    value={
                      businessTypes.find(
                        (business) =>
                          business.label === companyForm.businessType
                      )?._id || ""
                    }
                    onValueChange={(value) => {
                      const selectedBusiness = businessTypes.find(
                        (business) => business._id === value
                      );
                      handleCompanyInputChange(
                        "businessType",
                        selectedBusiness?.label || ""
                      );
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue
                        placeholder={
                          loadingOptions.businessType
                            ? "Loading..."
                            : "Select business type"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {businessTypes.map((business) => (
                        <SelectItem key={business._id} value={business._id}>
                          {business.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
            <div>
              <Label className="text-sm font-medium mb-2 block">
                Designation *
              </Label>
              <Popover open={designationOpen} onOpenChange={setDesignationOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={designationOpen}
                    className="w-full justify-between"
                  >
                    {companyForm.designation || "Select designation..."}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-full p-0 popover-content">
                  <Command>
                    <CommandInput
                      placeholder="Search designation..."
                      value={designationSearchQuery}
                      onValueChange={setDesignationSearchQuery}
                    />
                    <CommandList>
                      <CommandEmpty>No designation found.</CommandEmpty>
                      <CommandGroup>
                        {designations.flatMap((designation) =>
                          designation.occupations.map((occupation) => (
                            <CommandItem
                              key={occupation}
                              value={occupation}
                              onSelect={() => {
                                handleCompanyInputChange(
                                  "designation",
                                  occupation
                                );
                                setDesignationOpen(false);
                              }}
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-4 w-4",
                                  companyForm.designation === occupation
                                    ? "opacity-100"
                                    : "opacity-0"
                                )}
                              />
                              {occupation}
                            </CommandItem>
                          ))
                        )}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>
          </div>

          {/* Location Details */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-brand-600 border-b pb-2">
              Location & Contact
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label className="text-sm font-medium mb-2 block">
                  Country *
                </Label>
                <Popover open={countryOpen} onOpenChange={setCountryOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={countryOpen}
                      className="w-full justify-between"
                    >
                      {companyForm.country || "Select country..."}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-full p-0 popover-content">
                    <Command>
                      <CommandInput
                        placeholder="Search country..."
                        value={countrySearchQuery}
                        onValueChange={setCountrySearchQuery}
                      />
                      <CommandList>
                        <CommandEmpty>No country found.</CommandEmpty>
                        <CommandGroup>
                          {countries.map((country) => (
                            <CommandItem
                              key={country._id}
                              value={country.name}
                              onSelect={() => {
                                handleCompanyInputChange(
                                  "country",
                                  country.name
                                );
                                setCountryOpen(false);
                              }}
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-4 w-4",
                                  companyForm.country === country.name
                                    ? "opacity-100"
                                    : "opacity-0"
                                )}
                              />
                              {country.name}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>
              <div>
                <Label className="text-sm font-medium mb-2 block">
                  Time Zone *
                </Label>
                <Popover open={timezoneOpen} onOpenChange={setTimezoneOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={timezoneOpen}
                      className="w-full justify-between"
                    >
                      {companyForm.timeZonePreferences || "Select time zone..."}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-full p-0 popover-content">
                    <Command>
                      <CommandInput
                        placeholder="Search time zone..."
                        value={timezoneSearchQuery}
                        onValueChange={setTimezoneSearchQuery}
                      />
                      <CommandList>
                        <CommandEmpty>No time zone found.</CommandEmpty>
                        <CommandGroup>
                          {timeZones.map((timezone) => (
                            <CommandItem
                              key={timezone._id}
                              value={timezone.name}
                              onSelect={() => {
                                handleCompanyInputChange(
                                  "timeZonePreferences",
                                  timezone.name
                                );
                                setTimezoneOpen(false);
                              }}
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-4 w-4",
                                  companyForm.timeZonePreferences ===
                                    timezone.name
                                    ? "opacity-100"
                                    : "opacity-0"
                                )}
                              />
                              {timezone.name}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>
            </div>
            <div>
              <Label className="text-sm font-medium mb-2 block">
                Address *
              </Label>
              <Input
                placeholder="Enter company address"
                value={companyForm.address}
                onChange={(e) =>
                  handleCompanyInputChange("address", e.target.value)
                }
                required
                className="w-full"
              />
            </div>
          </div>

          {/* Legal & Tax Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-brand-600 border-b pb-2">
              Legal & Tax Information
            </h3>
            {/* Show TIN and Company PAN for company type */}
            {companyForm.type === "company" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label className="text-sm font-medium mb-2 block">TIN</Label>
                  <Input
                    placeholder="Enter TIN number"
                    value={companyForm.tin}
                    onChange={(e) =>
                      handleCompanyInputChange("tin", e.target.value)
                    }
                    className="w-full"
                  />
                </div>
                <div>
                  <Label className="text-sm font-medium mb-2 block">
                    Company PAN
                  </Label>
                  <Input
                    placeholder="Enter company PAN"
                    value={companyForm.companyPermanentAccountNumber}
                    onChange={(e) =>
                      handleCompanyInputChange(
                        "companyPermanentAccountNumber",
                        e.target.value
                      )
                    }
                    className="w-full"
                  />
                </div>
              </div>
            )}
            {/* Show Aadhar and PAN Card for individual type */}
            {companyForm.type === "individual" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label className="text-sm font-medium mb-2 block">
                    Aadhar Card
                  </Label>
                  <Input
                    placeholder="Enter aadhar card number"
                    value={companyForm.aadharCard}
                    onChange={(e) =>
                      handleCompanyInputChange("aadharCard", e.target.value)
                    }
                    className="w-full"
                  />
                </div>
                <div>
                  <Label className="text-sm font-medium mb-2 block">
                    PAN Card
                  </Label>
                  <Input
                    placeholder="Enter PAN card number"
                    value={companyForm.panCard}
                    onChange={(e) =>
                      handleCompanyInputChange("panCard", e.target.value)
                    }
                    className="w-full"
                  />
                </div>
              </div>
            )}
          </div>
          {/* Action Buttons */}
          <div className="flex justify-end space-x-4 pt-6">
            <Button type="button" variant="outline" onClick={handleCancel}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Updating..." : "Update Company Profile"}
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}
