import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Closetly — AI Wardrobe & Personal Stylist",
    short_name: "Closetly",
    description:
      "Organize your personal wardrobe and discover tailored outfit combinations using the clothes you already own.",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#F7F5F0",
    theme_color: "#20211F",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
