"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import AvailableToWorkIcon from "@/components/assets/available-to-work.svg";
import DesiredSalaryIcon from "@/components/assets/desired-salary.svg";
import EmploymentPreferenceIcon from "@/components/assets/employement-preference.svg";
import YearsOfExperienceIcon from "@/components/assets/years-of-experience.svg";
import CandidateProfileIcon from "@/public/profile.svg";
import LinkIcon from "@/components/assets/link.svg";
import { talentApi } from "@/lib/services/talentApi";
import { MapPin } from "lucide-react";

interface ViewProfileDialogProps {
  open: boolean;
  onClose: () => void;
  selectedCandidateId: string;
}

interface CandidateProfile {
  fullName: string;
  country: string;
  city: string;
  profileSummary: string;
  profilePicture: string;
  technicalSkills: { skill: string; experience: string }[];
  otherSkills: string[];
  experience: {
    companyName: string;
    workSince: string;
    workTill: string;
    designation: string;
    currentlyWorking: boolean;
    description: string;
    totalYearsOfExperience: number;
  }[];
  projects: {
    projectTitle: string;
    year: string;
    projectLink: string;
    technicalSkillUsed: string[];
    projectDescription: string;
  }[];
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
    website: string;
    uploadCertificate: string;
  }[];
  languages: { language: string; proficiency: string }[];
  preference: {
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
    employmentPreference: string;
    hoursPerWeek: string;
  };
  latestDesignation?: string;
  overAllExperience?: number;
}

export default function ViewProfileDialog({
  open,
  onClose,
  selectedCandidateId,
}: ViewProfileDialogProps) {
  const [candidateData, setCandidateData] = useState<CandidateProfile | null>(
    null
  );
  const [loading, setLoading] = useState<boolean>(true);
  const proficiency = ["Beginner", "Intermediate", "Proficient"];

  useEffect(() => {
    const fetchCandidateProfile = async () => {
      if (!selectedCandidateId) return;
      setLoading(true);
      try {
        const response = await talentApi.getTalent({
          userId: selectedCandidateId,
        });
        setCandidateData(response?.data);
      } catch (error) {
        console.error("Error fetching candidate profile:", error);
      }
      setLoading(false);
    };
    fetchCandidateProfile();
  }, [selectedCandidateId]);

  const otherSkills = candidateData?.otherSkills ?? [];

  const hasExperience =
    candidateData?.experience && candidateData.experience.length > 0;
  const hasEducation =
    candidateData?.education && candidateData.education.length > 0;
  const hasProjects =
    candidateData?.projects && candidateData.projects.length > 0;
  const hasCertifications =
    Array.isArray(candidateData?.certification) &&
    candidateData?.certification.some(
      (cert) =>
        cert.title?.trim() ||
        cert.issuedBy?.trim() ||
        cert.issuedDate ||
        cert.website?.trim() ||
        cert.uploadCertificate
    );

  return (
    <>
      <Dialog open={open} onOpenChange={onClose}>
        <DialogHeader>
          <DialogTitle></DialogTitle>
        </DialogHeader>
        <DialogContent className="w-11/12 max-w-7xl max-h-[90vh] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 hover:scrollbar-thumb-gray-400 scrollbar-track-transparent p-4 lg:w-full">
          <Card className="mt-5 p-4 hover:shadow-lg transition-all duration-300 hover:border-primary/50">
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="flex-shrink-0">
                {!candidateData?.profilePicture ? (
                  <Image
                    src={CandidateProfileIcon}
                    alt="Avatar Icon"
                    width={104}
                    height={104}
                    className="rounded-full object-cover border border-gray-300 aspect-square overflow-hidden"
                  />
                ) : (
                  <img
                    src={candidateData.profilePicture}
                    alt="Avatar Icon"
                    width={104}
                    height={104}
                    className="rounded-full object-cover border border-gray-300 aspect-square overflow-hidden"
                  />
                )}
              </div>
              <div className="w-full">
                {loading ? (
                  <Skeleton className="h-2 w-full" />
                ) : (
                  <div className="flex flex-col sm:flex-row items-center justify-between border-b pb-4 gap-2 md:pb-2">
                    <div className="flex flex-col sm:flex-row items-center space-x-4">
                      <div className="text-center sm:text-left">
                        <h2 className="text-xl font-semibold capitalize text-brand-600">
                          {candidateData?.fullName}
                        </h2>
                        <p className="text-sm text-gray-600">
                          {candidateData?.latestDesignation}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
                {loading ? (
                  <Skeleton className="h-2 w-full mt-8" />
                ) : (
                  <div className="w-fit grid grid-cols-1 gap-x-12 gap-y-3 mt-4 md:grid-cols-2 lg:grid-cols-4 md:mt-2">
                    <div className="w-full flex flex-col gap-2 sm:w-auto">
                      <div className="flex items-center gap-2">
                        <Image src={AvailableToWorkIcon} alt="Available Icon" />
                        <span className="text-sm text-muted-foreground">
                          Available To Work
                        </span>
                      </div>
                      <span className="text-sm font-medium">
                        {candidateData?.preference?.availableHours?.from &&
                        candidateData?.preference?.availableHours?.to
                          ? `${candidateData.preference.availableHours.from} - ${candidateData.preference.availableHours.to}`
                          : "N/A"}
                      </span>
                    </div>
                    <div className="flex flex-col w-full gap-2 sm:w-auto">
                      <div className="flex items-center gap-2">
                        <Image
                          src={EmploymentPreferenceIcon}
                          alt="Employment Icon"
                        />
                        <span className="text-sm text-muted-foreground">
                          Employment Preference
                        </span>
                      </div>
                      <span className="text-sm font-medium">
                        {candidateData?.preference?.employmentPreference || 'N/A'}
                      </span>
                    </div>
                    <div className="flex flex-col w-full gap-2 sm:w-auto">
                      <div className="flex items-center gap-2">
                        <Image
                          src={YearsOfExperienceIcon}
                          alt="Experience Icon"
                        />
                        <span className="text-sm text-muted-foreground">
                          Years of Experience
                        </span>
                      </div>
                      <span className="text-sm font-medium">
                        {candidateData?.overAllExperience}
                      </span>
                    </div>
                    {(candidateData?.preference?.employmentPreference ===
                      "Part-Time (hourly basis)" ||
                      candidateData?.preference?.employmentPreference ===
                        "Both") && (
                      <div className="flex flex-col w-full gap-2 sm:w-auto">
                        <div className="flex items-center gap-2">
                          <Image src={DesiredSalaryIcon} alt="Salary Icon" />
                          <span className="text-sm text-muted-foreground">
                            Desired Salary / Hour
                          </span>
                        </div>
                        <span className="text-sm font-medium">{`${candidateData?.preference?.desiredSalary.price} ${candidateData?.preference?.desiredSalary.currency}`}</span>
                      </div>
                    )}
                    {(candidateData?.preference?.employmentPreference ===
                      "Full-Time" ||
                      candidateData?.preference?.employmentPreference ===
                        "Both") && (
                      <div className="flex flex-col w-full gap-2 sm:w-auto">
                        <div className="flex items-center gap-2">
                          <Image src={DesiredSalaryIcon} alt="Salary Icon" />
                          <span className="text-sm text-muted-foreground">
                            Desired Salary / Month
                          </span>
                        </div>
                        <span className="text-sm font-medium">{`${candidateData?.preference?.desiredSalaryPerMonth.price} ${candidateData?.preference?.desiredSalaryPerMonth.currency}`}</span>
                      </div>
                    )}
                    <div className="w-full flex flex-col gap-2 sm:w-auto">
                      <div className="flex items-center gap-2">
                        <MapPin className="text-brand-600" />
                        <span className="text-sm text-muted-foreground">
                          Location
                        </span>
                      </div>
                      <span className="text-sm font-medium">{`${candidateData?.country}, ${candidateData?.city}`}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </Card>
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="space-y-2 lg:col-span-1">
              <Card className="p-4 lg:col-span-1 h-auto relative">
                <div className="flex justify-between items-center border-b pb-2">
                  <h3 className="font-semibold text-brand-600">Languages</h3>
                </div>
                {loading ? (
                  <Skeleton className="h-2 w-full mt-8" />
                ) : candidateData?.languages?.length ? (
                  <div className="grid grid-cols-1 mt-2 md:grid-cols-1 lg:grid-cols-1">
                    {proficiency.map((proficiency) => {
                      const filteredLanguages =
                        candidateData?.languages?.filter(
                          (lang) => lang.proficiency === proficiency
                        ) ?? [];
                      return filteredLanguages.length > 0 ? (
                        <div key={proficiency} className="mb-5">
                          <h4 className="text-sm text-text-600 font-semibold">
                            {proficiency}
                          </h4>
                          <div className="space-y-1">
                            {filteredLanguages.map((lang, index) => (
                              <span
                                key={index}
                                className="block text-sm font-medium"
                              >
                                {lang.language}
                              </span>
                            ))}
                          </div>
                        </div>
                      ) : null;
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground mt-4">
                    No languages added.
                  </p>
                )}
              </Card>
            </div>
            <div className="lg:col-span-3 space-y-6">
              <Card className="p-4 hover:shadow-lg transition-all duration-300 hover:border-primary/50">
                <div className="border-b pb-2">
                  <h3 className="font-semibold text-brand-600">Summary</h3>
                </div>
                {loading ? (
                  <Skeleton className="h-2 w-full mt-8" />
                ) : (
                  <p className="pt-2 text-sm text-text-600 break-words">
                    {candidateData?.profileSummary}
                  </p>
                )}
              </Card>
              <Card className="p-4 hover:shadow-lg transition-all duration-300 hover:border-primary/50">
                <div className="border-b pb-2">
                  <h3 className="font-semibold text-brand-600">Skills</h3>
                </div>
                {loading ? (
                  <Skeleton className="h-2 w-full mt-8" />
                ) : (
                  <div className="flex flex-col">
                    <span className="text-sm font-medium pt-2">
                      Technical Skills
                    </span>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {candidateData?.technicalSkills.map((skill) => {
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
                    {otherSkills.length > 0 && (
                      <>
                        <span className="text-sm font-medium pt-4">
                          Soft Skills
                        </span>
                        <div className="flex flex-wrap gap-2 mt-2">
                          {otherSkills.map((skill) => (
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
                )}
              </Card>
              {hasExperience && (
                <Card className="p-4">
                  <div className="border-b pb-2">
                    <h3 className="font-semibold text-brand-600">
                      Work Experience
                    </h3>
                  </div>
                  {loading ? (
                    <Skeleton className="h-2 w-full mt-8" />
                  ) : (
                    <div className="mt-2 space-y-4">
                      {candidateData?.experience.length === 0 ? (
                        <p className="text-gray-500">
                          No work experiences available.
                        </p>
                      ) : (
                        candidateData?.experience.map((exp, index) => (
                          <div
                            key={index}
                            className="flex justify-between items-start"
                          >
                            <div className="max-w-[95%]">
                              <h4 className="font-semibold">
                                {exp.designation}
                              </h4>
                              <p className="text-base text-[#252B37] font-medium">
                                {exp.companyName} | {exp.workSince} -{" "}
                                {exp.currentlyWorking
                                  ? "Present"
                                  : exp.workTill}
                              </p>
                              <p className="text-sm text-text-600 mt-2 break-words">
                                {exp.description}
                              </p>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </Card>
              )}
              {hasEducation && (
                <Card className="p-4 hover:shadow-lg transition-all duration-300 hover:border-primary/50">
                  <div className="border-b pb-2">
                    <h3 className="font-semibold text-brand-600">Education</h3>
                  </div>
                  {loading ? (
                    <Skeleton className="h-2 w-full mt-8" />
                  ) : (
                    <div className="mt-2 space-y-4">
                      {candidateData?.education.length === 0 ? (
                        <p className="text-gray-500">
                          No education details available.
                        </p>
                      ) : (
                        candidateData?.education.map((edu, index) => (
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
                        ))
                      )}
                    </div>
                  )}
                </Card>
              )}
              {hasProjects && (
                <Card className="p-4 hover:shadow-lg transition-all duration-300 hover:border-primary/50">
                  <div className="border-b pb-2">
                    <h3 className="font-semibold text-brand-600">Projects</h3>
                  </div>
                  {loading ? (
                    <Skeleton className="h-2 w-full mt-8" />
                  ) : (
                    <div className="mt-2 space-y-4">
                      {candidateData?.projects.length === 0 ? (
                        <p className="text-gray-500">No projects available.</p>
                      ) : (
                        candidateData?.projects.map((proj, index) => (
                          <div
                            key={index}
                            className="flex justify-between items-start"
                          >
                            <div>
                              <p className="text-base text-text-600 font-medium">
                                {proj.year}
                              </p>
                              <h4 className="font-semibold">
                                {proj.projectTitle}
                              </h4>
                              <p className="text-base text-text-600 mt-2 mb-2 break-all">
                                {proj.projectDescription}
                              </p>
                              <div className="flex flex-wrap gap-2 mt-2">
                                {proj?.technicalSkillUsed?.map((skill) => (
                                  <span
                                    key={skill}
                                    className="px-2.5 py-1 text-xs font-semibold text-primary border border-[#CEC0F6] bg-tab-bg rounded-full"
                                  >
                                    {skill}
                                  </span>
                                ))}
                              </div>
                              {proj?.projectLink && (
                                <p className="text-sm mt-2 text-blue-500 flex flex-row gap-2">
                                  <Image
                                    src={LinkIcon}
                                    alt="Link Icon"
                                    height={14}
                                  />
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
                        ))
                      )}
                    </div>
                  )}
                </Card>
              )}
              {hasCertifications && (
                <Card className="p-4">
                  <div className="border-b pb-2">
                    <h3 className="font-semibold text-brand-600">
                      Certifications
                    </h3>
                  </div>
                  {loading ? (
                    <Skeleton className="h-2 w-full mt-8" />
                  ) : (
                    <div className="mt-2 space-y-4">
                      {!candidateData?.certification ||
                      candidateData.certification.length === 0 ? (
                        <p className="text-gray-500">
                          No certifications available.
                        </p>
                      ) : (
                        candidateData.certification.map((cert, index) => {
                          return (
                            <div
                              key={index}
                              className="flex justify-between items-start"
                            >
                              <div>
                                <h4 className="text-lg font-semibold">
                                  {cert.title}
                                </h4>
                                {cert.issuedBy && (
                                  <p className="text-base text-text-600 font-medium">
                                    {cert.issuedBy} |{" "}
                                    {new Date(cert.issuedDate).toLocaleString(
                                      "en-US",
                                      {
                                        month: "short",
                                        year: "numeric",
                                      }
                                    )}
                                  </p>
                                )}
                                {cert.website && (
                                  <p className="text-sm mt-2 text-blue-500 flex flex-row gap-2">
                                    <Image
                                      src={LinkIcon}
                                      alt="Link Icon"
                                      height={14}
                                    />
                                    <a
                                      href={cert.website}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                    >
                                      Certification Website Link
                                    </a>
                                  </p>
                                )}
                                {typeof cert.uploadCertificate === "string" &&
                                  cert.uploadCertificate !== "" && (
                                    <Button
                                      className="text-sm text-primary bg-tab-bg px-3.5 py-1.5 mt-2 border border-[#CEC0F6] rounded-full hover:bg-tab-bg"
                                      variant="outline"
                                      onClick={() => {
                                        window.open(
                                          cert.uploadCertificate,
                                          "_blank"
                                        );
                                      }}
                                    >
                                      Download
                                    </Button>
                                  )}
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  )}
                </Card>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
