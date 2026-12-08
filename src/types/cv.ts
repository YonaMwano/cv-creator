export interface LanguageItem {
  name: string;
  level: string;
}

export interface WorkExperienceItem {
  company: string;
  role: string;
  year: string;
  bullets: string[];
}

export interface EducationItem {
  degree: string;
  institution: string;
  years: string;
}

export interface ReferenceItem {
  name: string;
  title: string;
  phone: string;
  email: string;
}

export interface CVData {
  id?: string;
  full_name: string;
  title: string;
  profile_text: string;
  phone: string;
  email: string;
  address: string;
  photo_url?: string | null;
  skills: string[];
  languages: LanguageItem[];
  work_experience: WorkExperienceItem[];
  education: EducationItem[];
  references_list: ReferenceItem[];
  declaration: string;
  status?: string;
  created_at?: string;
  updated_at?: string;
}

export const emptyCV = (): CVData => ({
  full_name: "",
  title: "SOFTWARE ENGINEER",
  profile_text: "",
  phone: "",
  email: "",
  address: "",
  photo_url: null,
  skills: [],
  languages: [],
  work_experience: [],
  education: [],
  references_list: [],
  declaration: "",
  status: "draft",
});
