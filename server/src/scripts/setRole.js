import "dotenv/config";
import mongoose from "mongoose";
import User from "../models/User.js";

const [username, role] = process.argv.slice(2);
const roles = User.schema.path("role").enumValues;

if (!username || !roles.includes(role)) {
  console.error(`Usage: npm run set-role -- <username> <${roles.join("|")}>`);
  process.exit(1);
}

await mongoose.connect(process.env.MONGODB_URI);
const user = await User.findOneAndUpdate({ username }, { role }, { new: true });
await mongoose.disconnect();

if (!user) {
  console.error(`No user named "${username}"`);
  process.exit(1);
}
console.log(`${user.username} is now "${user.role}". They must log in again for it to take effect.`);
