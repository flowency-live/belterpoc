export interface ArticleMeta {
  slug: string;
  title: string;
  url?: string;
}

export type ShareChannel = "linkedin" | "x" | "facebook" | "whatsapp" | "email";

export type ActionKey = "share" | "print" | "download";
