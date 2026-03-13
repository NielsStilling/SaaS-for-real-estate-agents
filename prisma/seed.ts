import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash("demo1234", 12);

  const user = await prisma.user.upsert({
    where: { email: "demo@ejendomssaas.dk" },
    update: {},
    create: {
      email: "demo@ejendomssaas.dk",
      name: "Mads Jensen",
      phone: "+45 20 30 40 50",
      agency: "Jensen Ejendomsmægler",
      password,
    },
  });

  console.log("Seeded demo user:", user.email);
  console.log("Password: demo1234");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
