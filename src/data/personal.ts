import type { Hobby, Place } from "./models";

// These personal facts come from implementation.md; dates and stories remain unset.
export const places: Place[] = [
  {
    id: "rangamati",
    name: "Rangamati",
    kind: "Lived",
    description: "A chapter of my life in Rangamati.",
    images: [],
  },
  {
    id: "mayeni",
    name: "Mayeni, Chattogram",
    kind: "Lived",
    description: "The next chapter, after moving from Rangamati.",
    images: [],
  },
  {
    id: "bandarban",
    name: "Bandarban",
    kind: "Visited",
    description: "A place I have travelled to in Bangladesh.",
    images: [],
  },
  {
    id: "mirinja",
    name: "Mirinja Valley",
    kind: "Visited",
    description: "Another part of Bangladesh I have explored.",
    images: [],
  },
];
export const hobbies: Hobby[] = [
  {
    id: "photography",
    title: "Photography",
    description: "An interest in seeing, framing, and keeping a moment.",
    icon: "camera",
    links: [{ label: "The photography journal", url: "/photography" }],
  },
  {
    id: "music",
    title: "Music",
    description: "Kaavish and Atif Aslam are among my favorites.",
    icon: "music",
  },
  {
    id: "chess",
    title: "Chess",
    description: "Away from the keyboard, I enjoy a game of chess.",
    icon: "chess",
  },
  {
    id: "cricket",
    title: "Cricket",
    description:
      "A sport I love, and a separate inspiration for Eid Cricket Fest.",
    icon: "cricket",
    links: [
      { label: "The engineering connection", url: "/work/eid-cricket-fest" },
    ],
  },
  {
    id: "singing",
    title: "Singing",
    description: "Music is also something I love to make through singing.",
    icon: "mic",
  },
  {
    id: "travel",
    title: "Exploring Bangladesh",
    description: "Travelling and discovering more of the country I call home.",
    icon: "compass",
    links: [{ label: "Follow my journey", url: "/journey" }],
  },
];
export const music: {
  artists: string[];
  songs: string[];
  memories: string[];
  recordings: { title: string; url: string }[];
} = {
  artists: ["Kaavish", "Atif Aslam"],
  songs: [],
  memories: [],
  recordings: [],
};
export const chess: {
  profile?: string;
  rating?: number;
  opening?: string;
  games: string[];
} = { games: [] };
export const academicMilestones: {
  title: string;
  date?: string;
  description?: string;
}[] = [];
export const personalStories: { title: string; body: string }[] = [];
