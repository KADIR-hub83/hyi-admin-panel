"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Crumbs from "@/components/crumbs";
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
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Plus,
  X,
  Loader2,
  ChevronsUpDown,
  Check,
  ChevronDownIcon,
} from "lucide-react";
import { talentApi } from "@/lib/services/talentApi";
import { toast } from "sonner";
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
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { formatDateForInput, opStatus } from "@/lib/config/helperFunctions";
import type {
  TalentFormData,
  Experience,
  Preference,
  TechnicalSkill,
  Education,
  Project,
  Certification,
  Language,
  SalaryInfo,
} from "@/components/talent/types/talent.types";
import {
  defaultPreference,
  defaultExperience,
  defaultTechnicalSkill,
  defaultEducation,
  defaultProject,
  defaultCertification,
  defaultLanguage,
  workPreferenceOptions,
  proficiencyLevels,
} from "@/lib/constants/talent.constants";
import { useLanguages } from "@/components/talent/hooks/useLanguages";
import { useUniversities } from "@/components/talent/hooks/useUniversities";
import { useDegrees } from "@/components/talent/hooks/useDegree";
import { useSpecializations } from "@/components/talent/hooks/useSpecializations";
import { useDesignations } from "@/components/talent/hooks/useDesignations";
import { useCountries } from "@/components/talent/hooks/useCountry";
import { useTimeZones } from "@/components/talent/hooks/useTimeZones";

export default function EditTalentPage() {
  const router = useRouter();
  const params = useParams();
  const talentId = params.talentId as string;

  const breadcrumbs = {
    parents: [
      { id: 1, name: "Dashboard", link: "/dashboard" },
      {
        id: 2,
        name: "Onboarding Incomplete",
        link: "/onboardIncompleteTalents",
      },
    ],
    title: "Update Talent",
  };

  const {
    languages,
    languageSearchQuery,
    setLanguageSearchQuery,
    languageOpen,
    setLanguageOpen,
  } = useLanguages();
  const {
    universities,
    universitySearchQuery,
    setUniversitySearchQuery,
    universityOpen,
    setUniversityOpen,
  } = useUniversities();
  const {
    degrees,
    degreeSearchQuery,
    setDegreeSearchQuery,
    degreeOpen,
    setDegreeOpen,
  } = useDegrees();
  const {
    specializations,
    specializationSearchQuery,
    setSpecializationSearchQuery,
    specializationOpen,
    setSpecializationOpen,
  } = useSpecializations();
  const {
    designations,
    designationSearchQuery,
    setDesignationSearchQuery,
    designationOpen,
    setDesignationOpen,
  } = useDesignations();
  const {
    countries,
    countrySearchQuery,
    setCountrySearchQuery,
    countryOpen,
    setCountryOpen,
  } = useCountries();
  const {
    timeZones,
    timeZoneSearchQuery,
    setTimeZoneSearchQuery,
    timeZoneOpen,
    setTimeZoneOpen,
  } = useTimeZones();
  const [loading, setLoading] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [formData, setFormData] = useState<TalentFormData>({
    fullName: "",
    phoneNumber: "",
    email: "",
    profileSummary: "",
    dateOfBirth: "",
    gender: "",
    country: "",
    city: "",
    talentOpStatus: "",
    github: "",
    linkedin: "",
    portfolio: "",
    preference: defaultPreference,
    experience: [],
    technicalSkills: [],
    otherSkills: [],
    projects: [],
    education: [],
    certification: [],
    languages: [],
  });

  const [dateOfBirth, setDateOfBirth] = useState<Date | undefined>();
  const [dateOpen, setDateOpen] = useState(false);
  const [newOtherSkill, setNewOtherSkill] = useState<string>("");

  useEffect(() => {
    if (talentId) {
      fetchTalentData();
    }
  }, [talentId]);

  const fetchTalentData = async (): Promise<void> => {
    setLoading(true);
    try {
      const response = await talentApi.getTalent({
        userId: talentId,
      });
      if (response?.success && response?.data) {
        const talent = response.data;
        setFormData({
          _id: talent._id,
          fullName: talent.fullName || "",
          phoneNumber: talent.phoneNumber || "",
          email: talent.email || "",
          hyiId: talent.hyiId || "",
          profilePicture: talent.profilePicture,
          profileSummary: talent.profileSummary || "",
          dateOfBirth: talent.dateOfBirth
            ? new Date(talent.dateOfBirth).toISOString().split("T")[0]
            : "",
          gender: talent.gender || "",
          country: talent.country || "",
          city: talent.city || "",
          talentOpStatus: talent.talentOpStatus || "",
          talentRating: talent.talentRating || 0,
          walletBalance: talent.walletBalance || 0,
          github: talent.github || "",
          linkedin: talent.linkedin || "",
          portfolio: talent.portfolio || "",
          preference: talent.preference || defaultPreference,
          experience: talent.experience?.length
            ? talent.experience.map((exp: Experience) => ({
                ...exp,
                workSince: formatDateForInput(exp.workSince),
                workTill:
                  exp.workTill === "present"
                    ? "present"
                    : formatDateForInput(exp.workTill),
              }))
            : [],
          technicalSkills: talent.technicalSkills?.length
            ? talent.technicalSkills
            : [],
          otherSkills: talent.otherSkills || [],
          projects: talent.projects?.length ? talent.projects : [],
          education: talent.education?.length ? talent.education : [],
          certification: talent.certification?.length
            ? talent.certification
            : [],
          languages: talent.languages?.length ? talent.languages : [],
        });
        if (talent.dateOfBirth) {
          setDateOfBirth(new Date(talent.dateOfBirth));
        }
      }
    } catch (error) {
      console.error("Error fetching talent data:", error);
      toast.error("Failed to load talent data");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (
    field: keyof TalentFormData,
    value:
      | string
      | number
      | boolean
      | Preference
      | Experience[]
      | TechnicalSkill[]
      | string[]
      | Project[]
      | Education[]
      | Certification[]
      | Language[]
  ): void => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handlePreferenceChange = (
    field: keyof Preference,
    value: string | SalaryInfo | { from: string; to: string } | string[]
  ): void => {
    setFormData((prev) => ({
      ...prev,
      preference: {
        ...prev.preference,
        [field]: value,
      },
    }));
  };

  const handleSalaryChange = (
    type: "desiredSalary" | "desiredSalaryPerMonth",
    field: "currency" | "price",
    value: string
  ): void => {
    setFormData((prev) => ({
      ...prev,
      preference: {
        ...prev.preference,
        [type]: {
          ...prev.preference[type],
          [field]: value,
        },
      },
    }));
  };

  const handleAvailableHoursChange = (
    field: "from" | "to",
    value: string
  ): void => {
    setFormData((prev) => ({
      ...prev,
      preference: {
        ...prev.preference,
        availableHours: {
          from: prev.preference.availableHours?.from || "09:00",
          to: prev.preference.availableHours?.to || "17:00",
          [field]: value,
        },
      },
    }));
  };

  const handleWorkPreferenceChange = (
    value: string,
    checked: boolean
  ): void => {
    setFormData((prev) => {
      const currentPrefs = prev.preference.workPreference || [];
      const newPrefs = checked
        ? [...currentPrefs, value]
        : currentPrefs.filter((pref) => pref !== value);

      return {
        ...prev,
        preference: {
          ...prev.preference,
          workPreference: newPrefs,
        },
      };
    });
  };

  const handleExperienceChange = (
    index: number,
    field: keyof Experience,
    value: string | boolean
  ): void => {
    setFormData((prev) => ({
      ...prev,
      experience: prev.experience.map((exp, i) => {
        if (i === index) {
          if (field === "currentlyWorking") {
            return {
              ...exp,
              [field]: value as boolean,
              workTill: (value as boolean) ? "present" : "",
            };
          }
          return { ...exp, [field]: value };
        }
        return exp;
      }),
    }));
  };

  const handleTechnicalSkillChange = (
    index: number,
    field: keyof TechnicalSkill,
    value: string
  ): void => {
    setFormData((prev) => ({
      ...prev,
      technicalSkills: prev.technicalSkills.map((skill, i) =>
        i === index ? { ...skill, [field]: value } : skill
      ),
    }));
  };

  const handleEducationChange = (
    index: number,
    field: keyof Education,
    value: string
  ): void => {
    setFormData((prev) => ({
      ...prev,
      education: prev.education.map((edu, i) =>
        i === index ? { ...edu, [field]: value } : edu
      ),
    }));
  };

  const handleProjectChange = (
    index: number,
    field: keyof Project,
    value: string | string[]
  ): void => {
    setFormData((prev) => ({
      ...prev,
      projects: prev.projects.map((project, i) =>
        i === index ? { ...project, [field]: value } : project
      ),
    }));
  };

  const handleCertificationChange = (
    index: number,
    field: keyof Certification,
    value: string
  ): void => {
    setFormData((prev) => ({
      ...prev,
      certification: prev.certification.map((cert, i) =>
        i === index ? { ...cert, [field]: value } : cert
      ),
    }));
  };

  const handleLanguageChange = (
    index: number,
    field: keyof Language,
    value: string
  ): void => {
    setFormData((prev) => ({
      ...prev,
      languages: prev.languages.map((lang, i) =>
        i === index ? { ...lang, [field]: value } : lang
      ),
    }));
  };

  const addExperience = (): void => {
    setFormData((prev) => ({
      ...prev,
      experience: [...prev.experience, { ...defaultExperience }],
    }));
  };

  const removeExperience = (index: number): void => {
    setFormData((prev) => ({
      ...prev,
      experience: prev.experience.filter((_, i) => i !== index),
    }));
  };

  const addTechnicalSkill = (): void => {
    setFormData((prev) => ({
      ...prev,
      technicalSkills: [...prev.technicalSkills, { ...defaultTechnicalSkill }],
    }));
  };

  const removeTechnicalSkill = (index: number): void => {
    setFormData((prev) => ({
      ...prev,
      technicalSkills: prev.technicalSkills.filter((_, i) => i !== index),
    }));
  };

  const addOtherSkill = (): void => {
    if (newOtherSkill.trim()) {
      setFormData((prev) => ({
        ...prev,
        otherSkills: [...prev.otherSkills, newOtherSkill.trim()],
      }));
      setNewOtherSkill("");
    }
  };

  const removeOtherSkill = (index: number): void => {
    setFormData((prev) => ({
      ...prev,
      otherSkills: prev.otherSkills.filter((_, i) => i !== index),
    }));
  };

  const addEducation = (): void => {
    setFormData((prev) => ({
      ...prev,
      education: [...prev.education, { ...defaultEducation }],
    }));
  };

  const removeEducation = (index: number): void => {
    setFormData((prev) => ({
      ...prev,
      education: prev.education.filter((_, i) => i !== index),
    }));
  };

  const addProject = (): void => {
    setFormData((prev) => ({
      ...prev,
      projects: [...prev.projects, { ...defaultProject }],
    }));
  };

  const removeProject = (index: number): void => {
    setFormData((prev) => ({
      ...prev,
      projects: prev.projects.filter((_, i) => i !== index),
    }));
  };

  const addCertification = (): void => {
    setFormData((prev) => ({
      ...prev,
      certification: [...prev.certification, { ...defaultCertification }],
    }));
  };

  const removeCertification = (index: number): void => {
    if (formData.certification.length > 1) {
      setFormData((prev) => ({
        ...prev,
        certification: prev.certification.filter((_, i) => i !== index),
      }));
    }
  };

  const addLanguage = (): void => {
    setFormData((prev) => ({
      ...prev,
      languages: [...prev.languages, { ...defaultLanguage }],
    }));
  };

  const removeLanguage = (index: number): void => {
    setFormData((prev) => ({
      ...prev,
      languages: prev.languages.filter((_, i) => i !== index),
    }));
  };

  const handleDateChange = (date: Date | undefined): void => {
    setDateOfBirth(date);
    setDateOpen(false);
    if (date) {
      const formattedDate = date.toISOString().split("T")[0];
      setFormData((prev) => ({
        ...prev,
        dateOfBirth: formattedDate,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        dateOfBirth: "",
      }));
    }
  };

  const handleTimeZoneSelect = (value: string) => {
    handlePreferenceChange("timeZone", value);
    setTimeZoneOpen(false);
  };

  const handleCancel = () => {
    router.push("/onboardIncompleteTalents");
  };

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setSaving(true);
    try {
      const formattedData = {
        ...formData,
        experience: formData.experience.map((exp) => ({
          ...exp,
          workTill:
            exp.currentlyWorking && !exp.workTill ? "present" : exp.workTill,
        })),
      };
      const response = await talentApi.updateTalent({
        userId: talentId,
        data: formattedData,
      });
      if (response?.success) {
        toast.success("Talent profile updated successfully");
        router.push("/talent");
      } else {
        toast.error("Failed to update talent profile");
      }
    } catch (error) {
      console.error("Error updating talent:", error);
      toast.error("Failed to update talent profile");
    } finally {
      setSaving(false);
    }
  };

  const currencyOptions: string[] = ["USD ($)"];

  return (
    <>
      <Crumbs crumbs={breadcrumbs} />
      <div className="p-6 w-full mx-auto">
        <h2 className="text-lg font-semibold mb-2">Edit Talent Profile</h2>
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-brand-600" />
            <span className="ml-2">Loading talent data...</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Personal Information */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg text-brand-600">
                  Personal Information
                </CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input
                    id="fullName"
                    value={formData.fullName}
                    onChange={(e) =>
                      handleInputChange("fullName", e.target.value)
                    }
                    placeholder="Enter full name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    disabled
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    placeholder="Enter email"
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
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="hyiId">HYI ID</Label>
                  <Input
                    id="hyiId"
                    value={formData.hyiId || ""}
                    onChange={(e) => handleInputChange("hyiId", e.target.value)}
                    placeholder="HYI ID"
                    readOnly
                  />
                </div>
                <div className="space-y-2">
                  <Label>Date of Birth</Label>
                  <Popover open={dateOpen} onOpenChange={setDateOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        id="date"
                        className="w-full justify-between font-normal"
                      >
                        {dateOfBirth
                          ? format(dateOfBirth, "PPP")
                          : "Pick a date"}
                        <ChevronDownIcon />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={dateOfBirth}
                        captionLayout="dropdown"
                        onSelect={handleDateChange}
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gender">Gender</Label>
                  <Select
                    value={formData.gender}
                    onValueChange={(value) =>
                      handleInputChange("gender", value)
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Male">Male</SelectItem>
                      <SelectItem value="Female">Female</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="country">Country</Label>
                  <Popover open={countryOpen} onOpenChange={setCountryOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={countryOpen}
                        className="w-full justify-between rounded-md"
                        type="button"
                      >
                        {formData.country || "Select country..."}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[400px] p-0" align="start">
                      <Command>
                        <CommandInput
                          placeholder="Search Countries..."
                          value={countrySearchQuery}
                          onValueChange={setCountrySearchQuery}
                        />
                        <CommandList>
                          <CommandEmpty>No country found.</CommandEmpty>
                          <CommandGroup>
                            {countries.map((c) => (
                              <CommandItem
                                key={c._id}
                                value={c.name}
                                onSelect={() => {
                                  handleInputChange("country", c.name); // update country value
                                  setCountryOpen(false);
                                  setCountrySearchQuery("");
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    formData.country === c.name
                                      ? "opacity-100"
                                      : "opacity-0"
                                  )}
                                />
                                {c.name}
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    value={formData.city}
                    onChange={(e) => handleInputChange("city", e.target.value)}
                    placeholder="Enter city"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="talentOpStatus">Status</Label>
                  <Select
                    value={formData.talentOpStatus}
                    onValueChange={(value) =>
                      handleInputChange("talentOpStatus", value)
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select status" />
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
                <div className="md:col-span-2 lg:col-span-3 space-y-2">
                  <Label htmlFor="profileSummary">Profile Summary</Label>
                  <Textarea
                    id="profileSummary"
                    value={formData.profileSummary || ""}
                    onChange={(e) =>
                      handleInputChange("profileSummary", e.target.value)
                    }
                    placeholder="Enter profile summary"
                    rows={3}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="github">GitHub</Label>
                  <Input
                    id="github"
                    value={formData.github || ""}
                    onChange={(e) =>
                      handleInputChange("github", e.target.value)
                    }
                    placeholder="GitHub profile URL"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="linkedin">LinkedIn</Label>
                  <Input
                    id="linkedin"
                    value={formData.linkedin || ""}
                    onChange={(e) =>
                      handleInputChange("linkedin", e.target.value)
                    }
                    placeholder="LinkedIn profile URL"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="portfolio">Portfolio</Label>
                  <Input
                    id="portfolio"
                    value={formData.portfolio || ""}
                    onChange={(e) =>
                      handleInputChange("portfolio", e.target.value)
                    }
                    placeholder="Portfolio URL"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Preferences */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg text-brand-600">
                  Preferences
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="employmentPreference">
                      Employment Preference
                    </Label>
                    <Select
                      value={formData.preference.employmentPreference || ""}
                      onValueChange={(value) =>
                        handlePreferenceChange("employmentPreference", value)
                      }
                    >
                      <SelectTrigger
                        id="employmentPreference"
                        className="w-full"
                      >
                        <SelectValue placeholder="Select employment preference" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Part-Time (hourly basis)">
                          Part-Time (hourly basis)
                        </SelectItem>
                        <SelectItem value="Full-Time">Full-Time</SelectItem>
                        <SelectItem value="Both">Both</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="preferredWorkOn">
                      Preferred to work on
                    </Label>
                    <Select
                      value={formData.preference.preferredWorkOn || ""}
                      onValueChange={(value) =>
                        handlePreferenceChange("preferredWorkOn", value)
                      }
                    >
                      <SelectTrigger id="preferredWorkOn" className="w-full">
                        <SelectValue placeholder="Select preferred to work" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Weekends">Weekends</SelectItem>
                        <SelectItem value="Day Shift">Day Shift</SelectItem>
                        <SelectItem value="Night Shift">Night Shift</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {(formData.preference.employmentPreference ===
                    "Part-Time (hourly basis)" ||
                    formData.preference.employmentPreference === "Both") && (
                    <div className="space-y-2">
                      <Label>Desired Hourly Salary</Label>
                      <div className="flex gap-2">
                        <Select
                          value={
                            formData.preference.desiredSalary?.currency ||
                            "United States Dollars ($)"
                          }
                          onValueChange={(value) =>
                            handleSalaryChange(
                              "desiredSalary",
                              "currency",
                              value
                            )
                          }
                        >
                          <SelectTrigger className="w-48">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {currencyOptions.map((currency) => (
                              <SelectItem key={currency} value={currency}>
                                {currency}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Input
                          placeholder="Amount"
                          value={formData.preference.desiredSalary?.price || ""}
                          onChange={(e) =>
                            handleSalaryChange(
                              "desiredSalary",
                              "price",
                              e.target.value
                            )
                          }
                        />
                      </div>
                    </div>
                  )}
                  {(formData.preference.employmentPreference === "Full-Time" ||
                    formData.preference.employmentPreference === "Both") && (
                    <div className="space-y-2">
                      <Label>Desired Monthly Salary</Label>
                      <div className="flex gap-2">
                        <Select
                          value={
                            formData.preference.desiredSalaryPerMonth
                              ?.currency || "United States Dollars ($)"
                          }
                          onValueChange={(value) =>
                            handleSalaryChange(
                              "desiredSalaryPerMonth",
                              "currency",
                              value
                            )
                          }
                        >
                          <SelectTrigger className="w-48">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {currencyOptions.map((currency) => (
                              <SelectItem key={currency} value={currency}>
                                {currency}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Input
                          placeholder="Amount"
                          value={
                            formData.preference.desiredSalaryPerMonth?.price ||
                            ""
                          }
                          onChange={(e) =>
                            handleSalaryChange(
                              "desiredSalaryPerMonth",
                              "price",
                              e.target.value
                            )
                          }
                        />
                      </div>
                    </div>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Available Hours From</Label>
                    <Input
                      type="time"
                      value={formData.preference.availableHours?.from || ""}
                      onChange={(e) =>
                        handleAvailableHoursChange("from", e.target.value)
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Available Hours To</Label>
                    <Input
                      type="time"
                      value={formData.preference.availableHours?.to || ""}
                      onChange={(e) =>
                        handleAvailableHoursChange("to", e.target.value)
                      }
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="hoursPerWeek">
                      Number of hours available per week
                    </Label>
                    <Input
                      id="hoursPerWeek"
                      value={formData.preference.hoursPerWeek || ""}
                      onChange={(e) =>
                        handlePreferenceChange("hoursPerWeek", e.target.value)
                      }
                      placeholder="e.g., 40"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="preferredLanguage">
                      Preferred Language
                    </Label>
                    <Input
                      id="preferredLanguage"
                      value={formData.preference.preferredLanguage || ""}
                      onChange={(e) =>
                        handlePreferenceChange(
                          "preferredLanguage",
                          e.target.value
                        )
                      }
                      placeholder="e.g., English, Spanish"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-4 mt-4">
                  <div className="space-y-2">
                    <Label htmlFor="timeZone">Time Zone</Label>
                    <Popover open={timeZoneOpen} onOpenChange={setTimeZoneOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={timeZoneOpen}
                          className="w-full justify-between rounded-md"
                        >
                          {formData.preference.timeZone ||
                            "Select time zone..."}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent
                        className="w-full p-0 popover-content"
                        align="start"
                      >
                        <Command>
                          <CommandInput
                            placeholder="Search time zones..."
                            value={timeZoneSearchQuery}
                            onValueChange={setTimeZoneSearchQuery}
                          />
                          <CommandList>
                            <CommandEmpty>No time zones found.</CommandEmpty>
                            <CommandGroup>
                              {timeZones.map((tz) => (
                                <CommandItem
                                  key={tz.name}
                                  value={tz.name}
                                  onSelect={() =>
                                    handleTimeZoneSelect(
                                      tz.name.split("-").pop() || tz.name
                                    )
                                  }
                                >
                                  <Check
                                    className={cn(
                                      "mr-2 h-4 w-4",
                                      formData.preference.timeZone ===
                                        tz.name.split("-").pop()
                                        ? "opacity-100"
                                        : "opacity-0"
                                    )}
                                  />
                                  {tz.name}
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Work Preferences</Label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {workPreferenceOptions.map((option) => (
                      <div key={option} className="flex items-center space-x-2">
                        <Checkbox
                          id={`work-pref-${option}`}
                          checked={
                            formData.preference.workPreference?.includes(
                              option
                            ) || false
                          }
                          onCheckedChange={(checked) =>
                            handleWorkPreferenceChange(
                              option,
                              checked as boolean
                            )
                          }
                        />
                        <Label
                          htmlFor={`work-pref-${option}`}
                          className="text-sm"
                        >
                          {option}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Experience */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between mb-2">
                <CardTitle className="text-lg text-brand-600">
                  Experience
                </CardTitle>
                <Button
                  type="button"
                  onClick={addExperience}
                  size="sm"
                  variant="outline"
                >
                  <Plus className="h-4 w-4" />
                  Add Experience
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {formData.experience.length === 0 ? (
                  <p className="text-gray-500 text-sm text-center py-4">
                    No experience added yet. Click &quot;Add Experience&quot; to
                    update profile.
                  </p>
                ) : (
                  formData.experience.map((exp, index) => (
                    <div
                      key={index}
                      className="border rounded-lg p-4 space-y-4"
                    >
                      <div className="flex justify-between items-center">
                        <h4 className="font-medium text-brand-600">
                          Experience {index + 1}
                        </h4>
                        {formData.experience.length > 1 && (
                          <Button
                            type="button"
                            onClick={() => removeExperience(index)}
                            size="sm"
                            variant="ghost"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Company Name</Label>
                          <Input
                            value={exp.companyName}
                            onChange={(e) =>
                              handleExperienceChange(
                                index,
                                "companyName",
                                e.target.value
                              )
                            }
                            placeholder="Enter company name"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Designation</Label>
                          <Popover
                            open={designationOpen[index] || false}
                            onOpenChange={(open) =>
                              setDesignationOpen((prev) => ({
                                ...prev,
                                [index]: open,
                              }))
                            }
                          >
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                role="combobox"
                                aria-expanded={designationOpen[index] || false}
                                className="w-full justify-between rounded-md"
                                type="button"
                              >
                                <span className="truncate max-w-[95%]">
                                  {exp?.designation || "Select designation..."}
                                </span>
                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent
                              className="popover-content p-0"
                              align="start"
                            >
                              <Command>
                                <CommandInput
                                  placeholder="Search Designations..."
                                  value={designationSearchQuery}
                                  onValueChange={setDesignationSearchQuery}
                                />
                                <CommandList>
                                  <CommandEmpty>
                                    No designation found.
                                  </CommandEmpty>
                                  <CommandGroup>
                                    {designations.flatMap((d) =>
                                      d.occupations.map((title) => (
                                        <CommandItem
                                          key={`${d._id}-${title}`}
                                          value={title}
                                          onSelect={() => {
                                            handleExperienceChange(
                                              index,
                                              "designation",
                                              title
                                            );
                                            setDesignationOpen((prev) => ({
                                              ...prev,
                                              [index]: false,
                                            }));
                                            setDesignationSearchQuery("");
                                          }}
                                        >
                                          <Check
                                            className={cn(
                                              "mr-2 h-4 w-4",
                                              exp?.designation === title
                                                ? "opacity-100"
                                                : "opacity-0"
                                            )}
                                          />
                                          {title}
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
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Work Since</Label>
                          <Input
                            type="date"
                            className="w-full !block"
                            value={exp.workSince}
                            onChange={(e) =>
                              handleExperienceChange(
                                index,
                                "workSince",
                                e.target.value
                              )
                            }
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Work Till</Label>
                          <Input
                            type="date"
                            className="w-full !block"
                            value={
                              exp.currentlyWorking
                                ? ""
                                : exp.workTill === "present"
                                ? ""
                                : exp.workTill
                            }
                            onChange={(e) =>
                              handleExperienceChange(
                                index,
                                "workTill",
                                e.target.value
                              )
                            }
                            disabled={exp.currentlyWorking}
                            placeholder={
                              exp.currentlyWorking ? "Currently Working" : ""
                            }
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id={`currently-working-${index}`}
                            checked={exp.currentlyWorking}
                            onCheckedChange={(checked) =>
                              handleExperienceChange(
                                index,
                                "currentlyWorking",
                                checked
                              )
                            }
                          />
                          <Label htmlFor={`currently-working-${index}`}>
                            Currently Working
                          </Label>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
            {/* Technical Skills */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between mb-2">
                <CardTitle className="text-lg text-brand-600">
                  Technical Skills
                </CardTitle>
                <Button
                  type="button"
                  onClick={addTechnicalSkill}
                  size="sm"
                  variant="outline"
                >
                  <Plus className="h-4 w-4" />
                  Add Skill
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {formData.technicalSkills.length === 0 ? (
                  <p className="text-gray-500 text-sm text-center py-4">
                    No technical skills added yet. Click &quot;Add Skill&quot;
                    to update profile.
                  </p>
                ) : (
                  formData.technicalSkills.map((skill, index) => (
                    <div
                      key={index}
                      className="border rounded-lg p-4 space-y-4"
                    >
                      <div className="flex justify-between items-center">
                        <h4 className="font-medium text-brand-600">
                          Skill {index + 1}
                        </h4>
                        {formData.technicalSkills.length > 1 && (
                          <Button
                            type="button"
                            onClick={() => removeTechnicalSkill(index)}
                            size="sm"
                            variant="ghost"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Skill</Label>
                          <Input
                            value={skill.skill}
                            onChange={(e) =>
                              handleTechnicalSkillChange(
                                index,
                                "skill",
                                e.target.value
                              )
                            }
                            placeholder="Enter skill name"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Experience</Label>
                          <Input
                            value={skill.experience}
                            onChange={(e) =>
                              handleTechnicalSkillChange(
                                index,
                                "experience",
                                e.target.value
                              )
                            }
                            placeholder="e.g., 2 years"
                          />
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            {/* Other Skills */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg text-brand-600">
                  Other Skills
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    value={newOtherSkill}
                    onChange={(e) => setNewOtherSkill(e.target.value)}
                    placeholder="Enter skill"
                    onKeyPress={(e) =>
                      e.key === "Enter" && (e.preventDefault(), addOtherSkill())
                    }
                  />
                  <Button type="button" onClick={addOtherSkill} size="sm">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>

                {formData.otherSkills.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">
                    No other skills added yet. Click &quot;+&quot; to update
                    profile.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {formData.otherSkills.map((skill, index) => (
                      <div
                        key={index}
                        className="flex items-center bg-gray-100 rounded-md px-3 py-1"
                      >
                        <span className="text-sm">{skill}</span>
                        <Button
                          type="button"
                          onClick={() => removeOtherSkill(index)}
                          size="sm"
                          variant="ghost"
                          className="ml-2 h-4 w-4 p-0"
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
            {/* Education */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between mb-2">
                <CardTitle className="text-lg text-brand-600">
                  Education
                </CardTitle>
                <Button
                  type="button"
                  onClick={addEducation}
                  size="sm"
                  variant="outline"
                >
                  <Plus className="h-4 w-4" />
                  Add Education
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {formData.education.length === 0 ? (
                  <p className="text-gray-500 text-sm text-center py-4">
                    No education added yet. Click &quot;Add Education&quot; to
                    get update profile.
                  </p>
                ) : (
                  formData.education.map((edu, index) => (
                    <div
                      key={index}
                      className="border rounded-lg p-4 space-y-4"
                    >
                      <div className="flex justify-between items-center">
                        <h4 className="font-medium text-brand-600">
                          Education {index + 1}
                        </h4>
                        {formData.education.length > 1 && (
                          <Button
                            type="button"
                            onClick={() => removeEducation(index)}
                            size="sm"
                            variant="ghost"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>University</Label>
                          <Popover
                            modal
                            open={universityOpen[index] || false}
                            onOpenChange={(open) =>
                              setUniversityOpen((prev) => ({
                                ...prev,
                                [index]: open,
                              }))
                            }
                          >
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                role="combobox"
                                aria-expanded={universityOpen[index] || false}
                                className="w-full justify-between rounded-md"
                                type="button"
                              >
                                <span className="truncate max-w-[95%]">
                                  {edu.university || "Select university..."}
                                </span>
                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent
                              className="popover-content p-0"
                              align="start"
                            >
                              <Command>
                                <CommandInput
                                  placeholder="Search Universities..."
                                  value={universitySearchQuery}
                                  onValueChange={setUniversitySearchQuery}
                                />
                                <CommandList>
                                  <CommandEmpty>
                                    No university found.
                                  </CommandEmpty>
                                  <CommandGroup>
                                    {universities.map((u) => (
                                      <CommandItem
                                        key={u._id}
                                        value={u.name}
                                        onSelect={() => {
                                          handleEducationChange(
                                            index,
                                            "university",
                                            u.name
                                          );
                                          setUniversityOpen((prev) => ({
                                            ...prev,
                                            [index]: false,
                                          }));
                                          setUniversitySearchQuery("");
                                        }}
                                      >
                                        <Check
                                          className={cn(
                                            "mr-2 h-4 w-4",
                                            edu.university === u.name
                                              ? "opacity-100"
                                              : "opacity-0"
                                          )}
                                        />
                                        {u.name}
                                      </CommandItem>
                                    ))}
                                  </CommandGroup>
                                </CommandList>
                              </Command>
                            </PopoverContent>
                          </Popover>
                        </div>
                        <div className="space-y-2">
                          <Label>Degree</Label>
                          <Popover
                            open={degreeOpen[index] || false}
                            onOpenChange={(open) =>
                              setDegreeOpen((prev) => ({
                                ...prev,
                                [index]: open,
                              }))
                            }
                          >
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                role="combobox"
                                aria-expanded={degreeOpen[index] || false}
                                className="w-full justify-between rounded-md"
                                type="button"
                              >
                                <span className="truncate max-w-[95%]">
                                  {edu.degree || "Select degree..."}
                                </span>
                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent
                              className="w-[400px] p-0"
                              align="start"
                            >
                              <Command>
                                <CommandInput
                                  placeholder="Search Degrees..."
                                  value={degreeSearchQuery}
                                  onValueChange={setDegreeSearchQuery}
                                />
                                <CommandList>
                                  <CommandEmpty>No degree found.</CommandEmpty>
                                  <CommandGroup>
                                    {degrees.map((d) => (
                                      <CommandItem
                                        key={d._id}
                                        value={d.degree_title}
                                        onSelect={() => {
                                          handleEducationChange(
                                            index,
                                            "degree",
                                            d.degree_title
                                          );
                                          setDegreeOpen((prev) => ({
                                            ...prev,
                                            [index]: false,
                                          }));
                                          setDegreeSearchQuery("");
                                        }}
                                      >
                                        <Check
                                          className={cn(
                                            "mr-2 h-4 w-4",
                                            edu.degree === d.degree_title
                                              ? "opacity-100"
                                              : "opacity-0"
                                          )}
                                        />
                                        {d.degree_title}
                                      </CommandItem>
                                    ))}
                                  </CommandGroup>
                                </CommandList>
                              </Command>
                            </PopoverContent>
                          </Popover>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Specialization</Label>
                          <Popover
                            open={specializationOpen[index] || false}
                            onOpenChange={(open) =>
                              setSpecializationOpen((prev) => ({
                                ...prev,
                                [index]: open,
                              }))
                            }
                          >
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                role="combobox"
                                aria-expanded={
                                  specializationOpen[index] || false
                                }
                                className="w-full justify-between rounded-md"
                                type="button"
                              >
                                <span className="truncate max-w-[95%]">
                                  {edu.specialization ||
                                    "Select specialization..."}
                                </span>
                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent
                              className="w-[400px] p-0"
                              align="start"
                            >
                              <Command>
                                <CommandInput
                                  placeholder="Search Specializations..."
                                  value={specializationSearchQuery}
                                  onValueChange={setSpecializationSearchQuery}
                                />
                                <CommandList>
                                  <CommandEmpty>
                                    No specialization found.
                                  </CommandEmpty>
                                  <CommandGroup>
                                    {specializations.map((s) => (
                                      <CommandItem
                                        key={s._id}
                                        value={s.name}
                                        onSelect={() => {
                                          handleEducationChange(
                                            index,
                                            "specialization",
                                            s.name
                                          );
                                          setSpecializationOpen((prev) => ({
                                            ...prev,
                                            [index]: false,
                                          }));
                                          setSpecializationSearchQuery("");
                                        }}
                                      >
                                        <Check
                                          className={cn(
                                            "mr-2 h-4 w-4",
                                            edu.specialization === s.name
                                              ? "opacity-100"
                                              : "opacity-0"
                                          )}
                                        />
                                        {s.name}
                                      </CommandItem>
                                    ))}
                                  </CommandGroup>
                                </CommandList>
                              </Command>
                            </PopoverContent>
                          </Popover>
                        </div>
                        <div className="space-y-2">
                          <Label>Passing Out Year</Label>
                          <Input
                            type="date"
                            className="w-full !block"
                            value={
                              edu.passingOutYear
                                ? edu.passingOutYear.slice(0, 10)
                                : ""
                            }
                            onChange={(e) =>
                              handleEducationChange(
                                index,
                                "passingOutYear",
                                e.target.value
                              )
                            }
                            placeholder="Select passing out date"
                          />
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
            {/*Projects */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between mb-2">
                <CardTitle className="text-lg text-brand-600">
                  Projects
                </CardTitle>
                <Button
                  type="button"
                  onClick={addProject}
                  size="sm"
                  variant="outline"
                >
                  <Plus className="h-4 w-4" />
                  Add Project
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {formData.projects.length === 0 ? (
                  <p className="text-gray-500 text-sm text-center py-4">
                    No projects added yet. Click &quot;Add Project&quot; to
                    update profile.
                  </p>
                ) : (
                  formData.projects.map((project, index) => (
                    <div
                      key={index}
                      className="border rounded-lg p-4 space-y-4"
                    >
                      <div className="flex justify-between items-center">
                        <h4 className="font-medium text-brand-600">
                          Project {index + 1}
                        </h4>
                        {formData.education.length > 1 && (
                          <Button
                            type="button"
                            onClick={() => removeProject(index)}
                            size="sm"
                            variant="ghost"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Project Title</Label>
                          <Input
                            value={project.projectTitle}
                            onChange={(e) =>
                              handleProjectChange(
                                index,
                                "projectTitle",
                                e.target.value
                              )
                            }
                            placeholder="Enter project title"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Year</Label>
                          <Input
                            value={project.year}
                            onChange={(e) =>
                              handleProjectChange(index, "year", e.target.value)
                            }
                            placeholder="Enter project year"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>Project Link</Label>
                        <Input
                          value={project.projectLink}
                          onChange={(e) =>
                            handleProjectChange(
                              index,
                              "projectLink",
                              e.target.value
                            )
                          }
                          placeholder="Enter project URL"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Project Description</Label>
                        <Textarea
                          value={project.projectDescription}
                          onChange={(e) =>
                            handleProjectChange(
                              index,
                              "projectDescription",
                              e.target.value
                            )
                          }
                          placeholder="Enter project description"
                          rows={3}
                        />
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
            {/* Certifications */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between mb-2">
                <CardTitle className="text-lg text-brand-600">
                  Certifications
                </CardTitle>
                <Button
                  type="button"
                  onClick={addCertification}
                  size="sm"
                  variant="outline"
                >
                  <Plus className="h-4 w-4" />
                  Add Certification
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {formData.certification.length === 0 ? (
                  <p className="text-gray-500 text-sm text-center py-4">
                    No certifications added yet. Click &quot;Add
                    Certification&quot; to update profile.
                  </p>
                ) : (
                  formData.certification.map((cert, index) => (
                    <div
                      key={index}
                      className="border rounded-lg p-4 space-y-4"
                    >
                      <div className="flex justify-between items-center">
                        <h4 className="font-medium text-brand-600">
                          Certification {index + 1}
                        </h4>
                        {formData.certification.length > 1 && (
                          <Button
                            type="button"
                            onClick={() => removeCertification(index)}
                            size="sm"
                            variant="ghost"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Title</Label>
                          <Input
                            value={cert.title}
                            onChange={(e) =>
                              handleCertificationChange(
                                index,
                                "title",
                                e.target.value
                              )
                            }
                            placeholder="Enter certification title"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Issued By</Label>
                          <Input
                            value={cert.issuedBy}
                            onChange={(e) =>
                              handleCertificationChange(
                                index,
                                "issuedBy",
                                e.target.value
                              )
                            }
                            placeholder="Enter issuing organization"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Issued Date</Label>
                          <Input
                            type="date"
                            value={cert.issuedDate || ""}
                            onChange={(e) =>
                              handleCertificationChange(
                                index,
                                "issuedDate",
                                e.target.value
                              )
                            }
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Website</Label>
                          <Input
                            value={cert.website}
                            onChange={(e) =>
                              handleCertificationChange(
                                index,
                                "website",
                                e.target.value
                              )
                            }
                            placeholder="Enter website URL"
                          />
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            {/* Languages */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between mb-2">
                <CardTitle className="text-lg text-brand-600">
                  Languages
                </CardTitle>
                <Button
                  type="button"
                  onClick={addLanguage}
                  size="sm"
                  variant="outline"
                >
                  <Plus className="h-4 w-4" />
                  Add Language
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {formData.languages.length === 0 ? (
                  <p className="text-gray-500 text-sm text-center py-4">
                    No languages added yet. Click &quot;Add Language&quot; to
                    update profile.
                  </p>
                ) : (
                  formData.languages.map((lang, index) => (
                    <div
                      key={index}
                      className="border rounded-lg p-4 space-y-4"
                    >
                      <div className="flex justify-between items-center">
                        <h4 className="font-medium text-brand-600">
                          Language {index + 1}
                        </h4>
                        {formData.languages.length > 1 && (
                          <Button
                            type="button"
                            onClick={() => removeLanguage(index)}
                            size="sm"
                            variant="ghost"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Language</Label>
                          <Popover
                            modal
                            open={languageOpen[index] || false}
                            onOpenChange={(open) =>
                              setLanguageOpen((prev) => ({
                                ...prev,
                                [index]: open,
                              }))
                            }
                          >
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                role="combobox"
                                aria-expanded={languageOpen[index] || false}
                                className="w-full justify-between rounded-md"
                                type="button"
                              >
                                {lang.language || "Select language..."}
                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent
                              className="popover-content p-0"
                              align="start"
                            >
                              <Command>
                                <CommandInput
                                  placeholder="Search Languages..."
                                  value={languageSearchQuery}
                                  onValueChange={setLanguageSearchQuery}
                                />
                                <CommandList>
                                  <CommandEmpty>
                                    No language found.
                                  </CommandEmpty>
                                  <CommandGroup>
                                    {languages.map((l) => (
                                      <CommandItem
                                        key={l._id}
                                        value={l.name}
                                        onSelect={() => {
                                          handleLanguageChange(
                                            index,
                                            "language",
                                            l.name
                                          );
                                          setLanguageOpen((prev) => ({
                                            ...prev,
                                            [index]: false,
                                          }));
                                          setLanguageSearchQuery("");
                                        }}
                                      >
                                        <Check
                                          className={cn(
                                            "mr-2 h-4 w-4",
                                            lang.language === l.name
                                              ? "opacity-100"
                                              : "opacity-0"
                                          )}
                                        />
                                        {l.name}
                                      </CommandItem>
                                    ))}
                                  </CommandGroup>
                                </CommandList>
                              </Command>
                            </PopoverContent>
                          </Popover>
                        </div>
                        <div className="space-y-2">
                          <Label>Proficiency</Label>
                          <Select
                            value={lang.proficiency}
                            onValueChange={(value) =>
                              handleLanguageChange(index, "proficiency", value)
                            }
                          >
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="Select proficiency" />
                            </SelectTrigger>
                            <SelectContent>
                              {proficiencyLevels.map((level) => (
                                <SelectItem key={level} value={level}>
                                  {level}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            {/* Form Actions */}
            <div className="flex justify-end gap-4 pt-6">
              <Button type="button" variant="outline" onClick={handleCancel}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Saving...
                  </>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </div>
          </form>
        )}
      </div>
    </>
  );
}
