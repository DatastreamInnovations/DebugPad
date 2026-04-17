export interface ToolMeta {
  slug: string;
  name: string;
  description: string;
  category: string;
}

export const tools: ToolMeta[] = [
  {
    slug: "base64",
    name: "Base64 Encode/Decode",
    description:
      "Encode and decode Base64 strings, with optional gzip compression. Supports UTF-8.",
    category: "Encoding",
  },
  {
    slug: "jwt",
    name: "JWT Inspector",
    description:
      "Decode and inspect JSON Web Tokens. View header, payload, and claims with human-readable timestamps.",
    category: "Auth",
  },
];
