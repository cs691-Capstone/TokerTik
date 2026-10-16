export const COMMUNITIES = [
  { slug: "general", name: "General", icon: "✦", description: "The main Tokertik conversation—good questions, useful links, and everything in between." },
  { slug: "technology", name: "Technology", icon: "⌘", description: "Software, devices, AI, cybersecurity, and the people building what comes next." },
  { slug: "science", name: "Science", icon: "⚗", description: "Research, discoveries, space, nature, and evidence-based discussion." },
  { slug: "education", name: "Education", icon: "◇", description: "Learning resources, campus life, teaching, and career development." },
  { slug: "world", name: "World", icon: "◎", description: "News and thoughtful conversations about events around the world." },
  { slug: "business", name: "Business", icon: "▥", description: "Companies, markets, entrepreneurship, and how organizations work." },
  { slug: "health", name: "Health", icon: "+", description: "Public health, wellness, medicine, and access to care." },
  { slug: "arts-culture", name: "Arts & Culture", icon: "✧", description: "Books, film, music, design, history, and creative work." },
  { slug: "environment", name: "Environment", icon: "♧", description: "Climate, conservation, sustainability, and the places we share." },
];

export function communityBySlug(slug) {
  return COMMUNITIES.find((community) => community.slug === slug);
}
