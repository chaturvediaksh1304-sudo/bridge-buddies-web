export type Pace = "chill" | "social";

export type Profile = {
  id: string;
  user_id: string | null;
  name: string;
  home: string;
  is_international: boolean;
  languages: string[];
  interests: string[];
  bubbles: string[];
  pace: Pace;
  bio: string;
  is_demo: boolean;
};

export type Conversation = { id: string; a: string; b: string; created_at: string };

export type Message = {
  id: number;
  conversation_id: string;
  sender: string;
  body: string;
  created_at: string;
};

// Pickable options. Free text is allowed too; these just make onboarding one tap.
export const INTERESTS = ["Cooking", "Music", "Hiking", "Board games", "Gaming", "Photography", "Soccer", "Dance", "Coding", "Anime", "Reading", "Coffee"];
export const LANGUAGES = ["English", "Spanish", "Hindi", "Mandarin", "Japanese", "Korean", "Arabic", "French", "Portuguese", "Marathi"];
export const BUBBLES = ["Introvert", "New to campus", "Homesick", "Want more friends", "Night owl", "First-gen student"];
