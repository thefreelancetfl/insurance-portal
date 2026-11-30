import { getDb } from "./index";
import { seedDatabase } from "./seed";

async function main() {
  console.log("Initializing database and running seed...");
  try {
    const db = getDb();
    await seedDatabase(db);
    console.log("Database successfully initialized!");
    process.exit(0);
  } catch (error) {
    console.error("Database initialization failed:", error);
    process.exit(1);
  }
}

main();
