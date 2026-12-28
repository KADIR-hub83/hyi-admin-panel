"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Card } from "@/components/ui/card";
import AvailableToWorkIcon from "@/components/assets/available-to-work.svg";
import DesiredSalaryIcon from "@/components/assets/desired-salary.svg";
import EmploymentPreferenceIcon from "@/components/assets/employement-preference.svg";
import YearsOfExperienceIcon from "@/components/assets/years-of-experience.svg";
import LinkIcon from "@/components/assets/link.svg";
import CandidateProfileIcon from "@/components/assets/candidate-profile.svg";
import { MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { calculateTotalExperience } from "@/lib/config/helperFunctions";
import CertificationSection from "@/components/public-profile/certificationSection";
import { talentApi } from "@/lib/services/talentApi";
import { useParams } from "next/navigation";

interface TalentFormData {
  resume: string | File | null;
  profilePicture: File | string | null;
  fullName: string;
  firstName: string;
  middleName: string;
  lastName: string;
  gender: string | undefined;
  dateOfBirth: Date | null;
  phoneNumber: string;
  city: string;
  country: string;
  profileSummary: string;
  latestDesignation: string;
  experience: {
    companyName: string;
    designation: string;
    workSince: string;
    workTill: string;
    currentlyWorking: boolean;
    description: string;
  }[];
  technicalSkills: {
    skill: string;
    experience: string;
  }[];
  otherSkills: string[];
  preference: {
    employmentPreference: string;
    preferredWorkOn: string;
    hoursPerWeek: string;
    timeZone: string;
    desiredSalary: {
      currency: string;
      price: string;
    };
    desiredSalaryPerMonth: {
      currency: string;
      price: string;
    };
    availableHours: {
      from: string;
      to: string;
    };
  };
  education: {
    university: string;
    degree: string;
    specialization: string;
    passingOutYear: string;
  }[];
  certification: {
    title: string;
    issuedBy: string;
    issuedDate: string;
    uploadCertificate: string;
    website: string;
  }[];
  languages: {
    language: string;
    proficiency: string;
  }[];
  projects: {
    projectTitle: string;
    year: string;
    projectLink: string;
    technicalSkillUsed: string[];
    projectDescription: string;
  }[];
}

export default function PublicProfile() {
  const params = useParams();
  const profileID = params.profileID as string;
  const [talentFormData, setTalentFormData] = useState<TalentFormData | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTalentData = async () => {
      try {
        setLoading(true);
        setError(null);
        const userId = profileID;
        if (!userId || Array.isArray(userId)) {
          setError("Invalid profile ID");
          return;
        }
        const data = await talentApi.getPublicTalent(userId);
        setTalentFormData(data);
      } catch (err) {
        console.error("Error fetching talent data:", err);
        setError("Failed to load profile data");
      } finally {
        setLoading(false);
      }
    };

    fetchTalentData();
  }, [profileID]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full h-screen flex items-center justify-center">
        <p className="text-lg text-red-500">{error}</p>
      </div>
    );
  }

  if (!talentFormData) {
    return (
      <div className="w-full h-screen flex items-center justify-center">
        <p className="text-lg">Profile not found</p>
      </div>
    );
  }

  const hasExperience =
    talentFormData?.experience && talentFormData.experience.length > 0;
  const hasEducation =
    talentFormData?.education && talentFormData.education.length > 0;
  const hasProjects =
    talentFormData?.projects && talentFormData.projects.length > 0;
  const hasCertifications =
    Array.isArray(talentFormData?.certification) &&
    talentFormData.certification.some(
      (cert) =>
        cert.title?.trim() ||
        cert.issuedBy?.trim() ||
        cert.issuedDate ||
        cert.website?.trim() ||
        cert.uploadCertificate
    );

  const proficiency = ["Beginner", "Intermediate", "Proficient"];

  return (
    <div className="w-full mx-auto px-4 py-4 md:px-0">
      <div className="w-11/12 max-w-[1216px] mx-auto space-y-4">
        <Card className="p-4 rounded-lg">
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="flex-shrink-0">
              <Image
                src={
                  talentFormData?.profilePicture
                    ? talentFormData?.profilePicture
                    : CandidateProfileIcon
                }
                alt="Avatar Icon"
                width={104}
                height={104}
                className="rounded-full object-cover border border-gray-300 aspect-square overflow-hidden"
              />
            </div>
            <div className="w-full">
              <div className="flex flex-col sm:flex-row items-center justify-between border-b pb-2">
                <div className="flex flex-col sm:flex-row items-center space-x-4">
                  <div className="text-center sm:text-left">
                    <h2 className="text-xl font-semibold">
                      {talentFormData?.firstName} {talentFormData?.middleName}{" "}
                      {talentFormData?.lastName}
                    </h2>
                    <p className="text-sm text-gray-600 capitalize">{`${talentFormData?.latestDesignation}`}</p>
                  </div>
                </div>
              </div>
              <div
                className={cn(
                  "w-full grid grid-cols-1 pl-2 gap-x-5 gap-y-4 mt-3 sm:grid-cols-2 sm:pl-0",
                  talentFormData.preference.employmentPreference !== "Both"
                    ? " md:grid-cols-3 lg:grid-cols-4 min-[1160px]:grid-cols-5"
                    : " lg:grid-cols-4"
                )}
              >
                <div className="flex flex-col w-full gap-2 sm:w-auto">
                  <div className="flex items-center gap-2">
                    <Image
                      src={AvailableToWorkIcon}
                      alt="Available Icon"
                      width={28}
                      height={28}
                      className="w-7 h-7"
                    />
                    <div className="flex flex-col gap-0.5">
                      <span className="text-sm text-muted-foreground">
                        Available To Work
                      </span>
                      <span className="text-sm font-medium">
                        {talentFormData?.preference?.availableHours?.from &&
                        talentFormData?.preference?.availableHours?.to
                          ? `${talentFormData.preference.availableHours.from} - ${talentFormData.preference.availableHours.to}`
                          : "N/A"}
                        {"  "}
                        {talentFormData?.preference?.timeZone && (
                          <span className="text-xs">
                            ({talentFormData.preference.timeZone})
                          </span>
                        )}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col w-full gap-2 sm:w-auto">
                  <div className="flex items-center gap-2">
                    <Image
                      src={EmploymentPreferenceIcon}
                      alt="Employment Icon"
                      width={28}
                      height={28}
                      className="w-7 h-7"
                    />
                    <div className="flex flex-col gap-0.5">
                      <span className="text-sm text-muted-foreground">
                        Preference
                      </span>
                      <span className="text-sm font-medium">
                        {talentFormData?.preference?.employmentPreference || ""}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col w-full gap-2 sm:w-auto">
                  <div className="flex items-center gap-2">
                    <Image
                      src={YearsOfExperienceIcon}
                      alt="Experience Icon"
                      width={28}
                      height={28}
                      className="w-7 h-7"
                    />
                    <div className="flex flex-col gap-0.5">
                      <span className="text-sm text-muted-foreground">
                        Years of Experience
                      </span>
                      <span className="text-sm font-medium">
                        {calculateTotalExperience(talentFormData.experience)}
                      </span>
                    </div>
                  </div>
                </div>
                {(talentFormData.preference?.employmentPreference ===
                  "Part-Time (hourly basis)" ||
                  talentFormData.preference?.employmentPreference ===
                    "Both") && (
                  <div className="flex flex-col w-full gap-2 sm:w-auto">
                    <div className="flex items-center gap-2">
                      <Image
                        src={DesiredSalaryIcon}
                        alt="Salary Icon"
                        width={28}
                        height={28}
                        className="w-7 h-7"
                      />
                      <div className="flex flex-col gap-0.5">
                        <span className="text-sm text-muted-foreground whitespace-nowrap">
                          Desired Salary / Hour
                        </span>
                        <span className="text-sm font-medium">{`$ ${
                          talentFormData?.preference?.desiredSalary?.price || ""
                        }`}</span>
                      </div>
                    </div>
                  </div>
                )}
                {(talentFormData.preference?.employmentPreference ===
                  "Full-Time" ||
                  talentFormData.preference?.employmentPreference ===
                    "Both") && (
                  <div className="flex flex-col w-full gap-2 sm:w-auto">
                    <div className="flex items-center gap-2">
                      <Image
                        src={DesiredSalaryIcon}
                        alt="Salary Icon"
                        width={28}
                        height={28}
                        className="w-7 h-7"
                      />
                      <div className="flex flex-col gap-0.5">
                        <span className="text-sm text-muted-foreground whitespace-nowrap">
                          Desired Salary / Month
                        </span>
                        <span className="text-sm font-medium">{`$ ${
                          talentFormData?.preference?.desiredSalaryPerMonth
                            ?.price || ""
                        }`}</span>
                      </div>
                    </div>
                  </div>
                )}
                <div className="w-fit flex flex-col gap-2">
                  <div className="w-fit flex items-center gap-2">
                    <MapPin
                      size={28}
                      className="text-[#7046E6]"
                      width={28}
                      height={28}
                    />
                    <div className="flex flex-col gap-0.5">
                      <span className="text-sm whitespace-nowrap text-muted-foreground">
                        Location
                      </span>
                      <span className="font-medium text-sm">{`${talentFormData?.country}, ${talentFormData?.city}`}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Card>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="space-y-6 lg:col-span-1">
            <Card className="p-4 rounded-lg lg:col-span-1 h-auto relative overflow-auto">
              <div className="flex justify-between items-center border-b pb-2">
                <h3 className="font-semibold text-brand-600">Languages</h3>
              </div>
              <div className="mt-2">
                {proficiency?.map((proficiency) => {
                  const filteredLanguages = talentFormData?.languages?.filter(
                    (lang) => lang.proficiency === proficiency
                  );
                  return filteredLanguages?.length > 0 ? (
                    <div key={proficiency} className="mb-5">
                      <h4 className="text-sm text-text-600 font-semibold">
                        {proficiency}
                      </h4>
                      <div className="space-y-1">
                        {filteredLanguages?.map((lang, index) => (
                          <span key={index} className="block font-medium">
                            {lang.language}
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : null;
                })}
              </div>
            </Card>
          </div>
          <div className="lg:col-span-3 space-y-4">
            <Card className="p-4 rounded-lg">
              <div className="border-b pb-2">
                <h3 className="font-semibold text-brand-600">Summary</h3>
              </div>
              <p className="pt-2 text-sm text-text-600 break-words">
                {talentFormData?.profileSummary}
              </p>
            </Card>
            <Card className="p-4 rounded-lg">
              <div className="border-b pb-2">
                <h3 className="font-semibold text-brand-600">Skills</h3>
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-medium pt-2">
                  Technical Skills
                </span>
                <div className="flex flex-wrap gap-2 mt-2">
                  {talentFormData?.technicalSkills.map((skill) => {
                    const years = parseFloat(skill.experience);
                    const formattedExperience =
                      years === 1 ? "1 year" : `${years} years`;
                    return (
                      <span
                        key={skill.skill}
                        className="px-2.5 py-1 text-xs font-semibold text-primary border border-[#CEC0F6] bg-tab-bg rounded-full flex items-center"
                      >
                        {skill.skill} | {formattedExperience}
                      </span>
                    );
                  })}
                </div>
                {talentFormData?.otherSkills.length > 0 && (
                  <>
                    <span className="text-sm font-medium pt-4">
                      Soft Skills
                    </span>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {talentFormData?.otherSkills?.map((skill) => (
                        <span
                          key={skill}
                          className="px-2.5 py-1 text-xs font-semibold text-primary border border-[#CEC0F6] bg-tab-bg rounded-full flex items-center"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </Card>
            {hasExperience && (
              <Card className="p-4 rounded-lg">
                <div className="border-b pb-2">
                  <h3 className="font-semibold text-brand-600">
                    Work Experience
                  </h3>
                </div>
                <div className="mt-2 space-y-4">
                  {talentFormData?.experience.map((exp, index) => (
                    <div
                      key={index}
                      className="flex justify-between items-start"
                    >
                      <div className="max-w-[95%]">
                        <h4 className="font-semibold">{exp.designation}</h4>
                        <p className="text-sm text-[#252B37] font-medium">
                          {exp.companyName} | {exp.workSince} -{" "}
                          {exp.currentlyWorking ? "Present" : exp.workTill}
                        </p>
                        <p className="text-sm text-text-600 mt-1 break-words">
                          {exp.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}
            {hasEducation && (
              <Card className="p-4 rounded-lg">
                <div className="border-b pb-2">
                  <h3 className="font-semibold text-brand-600">Education</h3>
                </div>
                <div className="mt-2 space-y-4">
                  {talentFormData?.education.map((edu, index) => (
                    <div
                      key={index}
                      className="flex justify-between items-start"
                    >
                      <div>
                        <h4 className="font-semibold">
                          {edu.degree} in {edu.specialization}
                        </h4>
                        <p className="text-base text-text-600 font-medium">
                          {edu.university} |{" "}
                          {new Date(edu.passingOutYear).toLocaleString(
                            "en-US",
                            {
                              month: "short",
                              year: "numeric",
                            }
                          )}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}
            {hasProjects && (
              <Card className="p-4 rounded-lg">
                <div className="border-b pb-2">
                  <h3 className="font-semibold text-brand-600">Projects</h3>
                </div>
                <div className="mt-2 space-y-4">
                  {talentFormData?.projects.map((proj, index) => (
                    <div
                      key={index}
                      className="flex justify-between items-start"
                    >
                      <div>
                        <p className="text-base text-text-600 font-medium">
                          {proj.year}
                        </p>
                        <h4 className="font-semibold">{proj.projectTitle}</h4>
                        <p className="text-sm text-text-600 mt-2 mb-2 break-all">
                          {proj.projectDescription}
                        </p>
                        <div className="flex flex-wrap gap-2 mt-2">
                          {proj.technicalSkillUsed.map((skill, index) => (
                            <span
                              key={index}
                              className="px-2.5 py-1 text-xs font-semibold text-primary border border-[#CEC0F6] bg-tab-bg rounded-full"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                        {proj?.projectLink && (
                          <p className="text-sm mt-4 text-blue-500 flex flex-row gap-2">
                            <Image src={LinkIcon} alt="Link Icon" height={14} />
                            <a
                              href={proj.projectLink}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Project Link
                            </a>
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}
            {hasCertifications && (
              <CertificationSection
                certification={talentFormData.certification}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
