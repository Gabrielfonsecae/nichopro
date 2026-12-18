export type UserRole = "user" | "admin";
export type AccessStatus = "pending" | "approved" | "rejected";
export type PaymentStatus = "pending" | "paid";

export type Profile = {
  id: string;
  full_name: string;
  role: UserRole;
  access_status: AccessStatus;
  payment_status: PaymentStatus;
  access_until?: string | null;
  avatar_url?: string;
  created_at: string;
};

export type DashboardUser = Profile & {
  email: string;
};

export type Niche = {
  id: string;
  name: string;
  slug: string;
  description: string;
  cover_image_url: string;
  accent: string;
  sort_order: number;
};

export type Subniche = {
  id: string;
  niche_id: string;
  name: string;
  slug: string;
  cover_image_url: string;
  sort_order: number;
};

export type Prompt = {
  id: string;
  subniche_id: string;
  title: string;
  description: string;
  image_url: string;
  video_url?: string | null;
  prompt_text: string;
  category: string;
  is_published: boolean;
  created_at: string;
};

export type PromptInput = Omit<Prompt, "id" | "created_at">;

export type NicheInput = Pick<Niche, "name" | "description" | "cover_image_url">;

export type SubnicheInput = Pick<Subniche, "name" | "cover_image_url">;

export type FeedCollection = {
  id: string;
  name: string;
  description: string;
  cover_image_url: string;
  sort_order: number;
  is_published: boolean;
  created_by?: string | null;
  created_at: string;
};

export type FeedCollectionPrompt = {
  collection_id: string;
  prompt_id: string;
  sort_order: number;
};

export type FeedCollectionInput = Pick<
  FeedCollection,
  "name" | "description" | "cover_image_url" | "is_published"
>;




export type DashboardSection =
  | "home"
  | "niches"
  | "feed"
  | "videos"
  | "library"
  | "favorites"
  | "account"
  | "users";
