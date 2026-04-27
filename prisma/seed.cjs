const crypto = require("node:crypto");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

function hashPassword(password) {
  return crypto.createHash("sha256").update(password).digest("hex");
}

async function main() {
  const adminEmail = process.env.SENIM_ADMIN_EMAIL || "founder@senimflow.kz";
  const adminPassword = process.env.SENIM_ADMIN_PASSWORD || "SenimFlow2026!";
  const managerEmail = process.env.SENIM_MANAGER_EMAIL || "manager@senimflow.kz";
  const managerPassword = process.env.SENIM_MANAGER_PASSWORD || "ManagerFlow2026!";
  const sellerEmail = process.env.SENIM_SELLER_EMAIL || "seller@senimflow.kz";
  const sellerPassword = process.env.SENIM_SELLER_PASSWORD || "SellerFlow2026!";

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      passwordHash: hashPassword(adminPassword),
      storeName: "Senim Flow Demo Store",
      role: "ADMIN",
      profitMarginPercent: 35,
      monthlyProfitGoal: 450000,
    },
    create: {
      email: adminEmail,
      passwordHash: hashPassword(adminPassword),
      storeName: "Senim Flow Demo Store",
      role: "ADMIN",
      profitMarginPercent: 35,
      monthlyProfitGoal: 450000,
    },
  });

  await prisma.teamMember.upsert({
    where: { email: managerEmail },
    update: {
      ownerId: admin.id,
      name: "Aruzhan Manager",
      role: "MANAGER",
      passwordHash: hashPassword(managerPassword),
    },
    create: {
      ownerId: admin.id,
      email: managerEmail,
      name: "Aruzhan Manager",
      role: "MANAGER",
      passwordHash: hashPassword(managerPassword),
    },
  });

  await prisma.teamMember.upsert({
    where: { email: sellerEmail },
    update: {
      ownerId: admin.id,
      name: "Miras Seller",
      role: "SELLER",
      passwordHash: hashPassword(sellerPassword),
    },
    create: {
      ownerId: admin.id,
      email: sellerEmail,
      name: "Miras Seller",
      role: "SELLER",
      passwordHash: hashPassword(sellerPassword),
    },
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
