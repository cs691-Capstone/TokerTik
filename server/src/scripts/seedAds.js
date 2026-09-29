import "dotenv/config";
import mongoose from "mongoose";
import Ad from "../models/Ad.js";

const samples = [
  {
    headline: "See somewhere new this fall",
    body: "Coastal weekend trips from $199.",
    ctaText: "Explore trips",
    ctaUrl: "https://example.com/driftway",
    sponsor: "Driftway",
    theme: "sand",
    placement: "sidebar",
  },
  {
    headline: "Spring tune-ups, $45 all month",
    body: "Walk-ins welcome at both locations.",
    ctaText: "See the offer",
    ctaUrl: "https://example.com/harbor-cycle",
    sponsor: "Harbor Cycle Shop",
    theme: "forest",
    placement: "sidebar",
  },
  {
    headline: "Lumen Air 14: all-day battery, under three pounds",
    body: "Back-to-school pricing through October. Free shipping on every order.",
    ctaText: "Shop now",
    ctaUrl: "https://example.com/lumen",
    sponsor: "Lumen Laptops",
    theme: "mint",
    placement: "feed",
  },
];

await mongoose.connect(process.env.MONGODB_URI);
let created = 0;
for (const sample of samples) {
  const result = await Ad.updateOne({ headline: sample.headline }, { $setOnInsert: sample }, { upsert: true });
  if (result.upsertedCount) created += 1;
}
await mongoose.disconnect();
console.log(`Seeded ${created} new ad(s); ${samples.length - created} already existed.`);
