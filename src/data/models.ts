export type EventType =
  | "education"
  | "location"
  | "travel"
  | "project"
  | "certification"
  | "career"
  | "personal"
  | "achievement"
  | "learning";
export type TimelineEvent = {
  id: string;
  title: string;
  description?: string;
  type: EventType;
  date?: string;
  year?: number;
  endDate?: string;
  expected?: boolean;
  location?: { name: string; latitude?: number; longitude?: number };
  images?: string[];
  links?: { label: string; url: string }[];
};
export type Place = {
  id: string;
  name: string;
  kind: "Lived" | "Visited";
  description: string;
  date?: string;
  latitude?: number;
  longitude?: number;
  images: string[];
  story?: string;
};
export const photoCategories = [
  "Travel",
  "Landscape",
  "Nature",
  "Street",
  "People",
  "Architecture",
  "Personal moments",
] as const;
export type Photograph = {
  id: string;
  title: string;
  alt: string;
  width: number;
  height: number;
  imageUrl?: string;
  cloudinaryPublicId?: string;
  cloudName?: string;
  description?: string;
  date?: string;
  location?: string;
  category: (typeof photoCategories)[number];
  tags: string[];
  camera?: string;
  story?: string;
  featured?: boolean;
  exif?: Record<string, string>;
  blurDataURL?: string;
};
export type ProjectCaseStudy = {
  contribution?: string;
  decisions?: string[];
  lessons?: string[];
  futureImprovements?: string[];
  results?: string[];
  images?: Photograph[];
  codeSnippets?: { title: string; language: string; code: string }[];
};
export type Hobby = {
  id: string;
  title: string;
  description: string;
  icon: "camera" | "music" | "chess" | "cricket" | "compass" | "mic";
  story?: string;
  links?: { label: string; url: string }[];
};
