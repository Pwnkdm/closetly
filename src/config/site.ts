export const siteConfig = {
  name: "Closetly",
  tagline: "Your Wardrobe. Your Style. Your AI.",
  description:
    "Organize your personal wardrobe, discover effortless combinations, and get tailored outfit recommendations powered by AI using the clothes you already own.",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  ogImage: "/images/hero-wardrobe.jpg",
  creator: "Closetly",
  email: "hello@closetly.app",
  links: {
    home: "/",
    features: "/features",
    howItWorks: "/how-it-works",
    about: "/about",
    privacy: "/privacy",
    terms: "/terms",
    login: "/login",
    signup: "/signup",
    forgotPassword: "/forgot-password",
    dashboard: "/dashboard",
    wardrobe: "/wardrobe",
    stylist: "/stylist",
    planner: "/planner",
    outfits: "/outfits",
    insights: "/insights",
    profile: "/profile",
    settings: "/settings",
  },
} as const;

export const marketingNavLinks = [
  { label: "Features", href: "/features" },
  { label: "How it works", href: "/how-it-works" },
  { label: "About", href: "/about" },
] as const;

export const appNavLinks = [
  { label: "Today", href: "/dashboard", icon: "Sun" },
  { label: "Wardrobe", href: "/wardrobe", icon: "Shirt" },
  { label: "Stylist", href: "/stylist", icon: "Sparkles" },
  { label: "Planner", href: "/planner", icon: "Calendar" },
  { label: "Outfits", href: "/outfits", icon: "Layers" },
] as const;

export const desktopSecondaryNavLinks = [
  { label: "Insights", href: "/insights", icon: "BarChart3" },
  { label: "Profile", href: "/profile", icon: "User" },
  { label: "Settings", href: "/settings", icon: "Settings" },
] as const;
