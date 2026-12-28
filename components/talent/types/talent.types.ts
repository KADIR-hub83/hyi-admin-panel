export interface Experience {
  companyName: string;
  designation: string;
  workSince: string;
  workTill: string;
  currentlyWorking: boolean;
   totalYearsOfExperience?: number;
}

export interface SalaryInfo {
  currency: string;
  price: string;
}

export interface Preference {
  desiredSalary?: SalaryInfo;
  desiredSalaryPerMonth?: SalaryInfo;
  availableHours?: {
    from: string;
    to: string;
  };
  employmentPreference?: string;
  preferredWorkOn?: string;
  preferredLanguage?: string;
  hoursPerWeek?: string;
  workPreference?: string[];
  timeZone?: string;
}

export interface TechnicalSkill {
  _id?: string;
  skill: string;
  experience: string;
}

export interface Education {
  _id?: string;
  university: string;
  degree: string;
  specialization: string;
  passingOutYear: string;
}

export interface Project {
  projectTitle: string;
  year: string;
  projectLink: string;
  technicalSkillUsed: string[];
  projectDescription: string;
}

export interface Certification {
  _id?: string;
  title: string;
  issuedBy: string;
  issuedDate: string | null;
  website: string;
  uploadCertificate: string | null;
}

export interface Language {
  _id?: string;
  language: string;
  proficiency: string;
}

export interface TalentFormData {
  _id?: string;
  fullName: string;
  phoneNumber: string;
  email: string;
  hyiId?: string;
  profilePicture?: string | null;
  profileSummary?: string;
  dateOfBirth: string;
  gender: string;
  country: string;
  city: string;
  talentOpStatus: string;
  talentRating?: number;
  walletBalance?: number;
  github?: string;
  linkedin?: string;
  portfolio?: string;
  preference: Preference;
  experience: Experience[];
  technicalSkills: TechnicalSkill[];
  otherSkills: string[];
  projects: Project[];
  education: Education[];
  certification: Certification[];
  languages: Language[];
}

export interface LanguageOption {
  _id: string;
  name: string;
}

export interface UniversityOption {
  _id: string;
  name: string;
}
export interface Degree {
  _id: string;
  degree_title: string;
}
export interface Specialization {
  _id: string;
  name: string;
}
export interface Designation {
  _id: string;
  occupations: string[];
  description?: string;
}
export interface Country {
  _id: string;
  name: string;
  iso2: string;
}

export interface Skill {
  _id: string;
  name: string;
}

export interface TimeZone {
  _id: string;
  name: string;
}

export interface CountryWithCities {
  _id: string;
  name: string;
  iso2: string;
  cities?: string[];
}

export interface CityData {
  countryId: string;
  countryName: string;
  countryCode: string;
  cityName: string;
  index: number;
}

export interface EditProfileDialogProps {
  open: boolean;
  onClose: () => void;
  selectedCandidateId: string;
}
