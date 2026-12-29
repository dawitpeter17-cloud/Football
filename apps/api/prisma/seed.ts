import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.SEED_ADMIN_EMAIL || "admin@tactiscope.local";
  const password = process.env.SEED_ADMIN_PASSWORD || "ChangeMeNow!";
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return;
  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.organisation.create({
    data: {
      name: "TactiScope FC",
      plan: "elite",
      members: {
        create: {
          role: "admin",
          user: { create: { email, passwordHash, name: "Analyst" } },
        },
      },
    },
  });
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
