import type {
  Experience,
  Preference,
  TechnicalSkill,
  Education,
  Project,
  Certification,
  Language,
  SalaryInfo,
} from "@/components/talent/types/talent.types";

export const defaultExperience: Experience = {
  companyName: "",
  designation: "",
  workSince: "",
  workTill: "",
  currentlyWorking: false,
};

export const defaultSalaryInfo: SalaryInfo = {
  currency: "USD ($)",
  price: "",
};

export const defaultPreference: Preference = {
  desiredSalary: { ...defaultSalaryInfo },
  desiredSalaryPerMonth: { ...defaultSalaryInfo },
  availableHours: { from: "09:00", to: "17:00" },
  employmentPreference: "",
  preferredWorkOn: "",
  preferredLanguage: "",
  hoursPerWeek: "",
  workPreference: [],
  timeZone: "",
};

export const defaultTechnicalSkill: TechnicalSkill = {
  skill: "",
  experience: "",
};

export const defaultEducation: Education = {
  university: "",
  degree: "",
  specialization: "",
  passingOutYear: "",
};

export const defaultProject: Project = {
  projectTitle: "",
  year: "",
  projectLink: "",
  technicalSkillUsed: [],
  projectDescription: ""
};

export const defaultCertification: Certification = {
  title: "",
  issuedBy: "",
  issuedDate: null,
  website: "",
  uploadCertificate: null,
};

export const defaultLanguage: Language = {
  language: "",
  proficiency: "",
};

export const workPreferenceOptions: string[] = [
  "developer",
  "designer",
  "tester",
  "analyst",
  "manager",
  "lead",
  "mentor",
  "architect",
];

export const proficiencyLevels: string[] = [
  "Beginner",
  "Intermediate",
  "Proficient",
];
