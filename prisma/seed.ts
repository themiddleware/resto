import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { DEFAULT_SITE_SETTINGS } from "../lib/site-settings";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seed de la base de données...");

  await prisma.restaurant.deleteMany({ where: { slug: "le-cedre" } });

  const passwordHash = await bcrypt.hash("password123", 10);

  const restaurant = await prisma.restaurant.create({
    data: {
      name: "Le Cèdre",
      slug: "le-cedre",
      email: "contact@lecedre.rest",
      phone: "+221 77 123 45 67",
      address: "12 Avenue de la République, Dakar",
      description: "Restaurant de cuisine africaine moderne et raffinée.",
      published: true,
      siteSettings: JSON.stringify({
        ...DEFAULT_SITE_SETTINGS,
        heroTitle: "Une cuisine qui raconte notre terroir.",
        heroSubtitle:
          "Des produits frais, des recettes transmises et une élégance qui fait la différence.",
        aboutTitle: "L'esprit du Cèdre",
        aboutText:
          "Niché au cœur de la ville, Le Cèdre vous invite à découvrir une cuisine généreuse où les saveurs d'Afrique rencontrent la finesse de la gastronomie moderne. Chaque plat est préparé à la commande avec des produits choisis avec soin.",
        openingHours: "Lun – Dim · 11h30 – 23h00",
        gallery: [],
      }),
    },
  });

  // --- Personnel ---
  const owner = await prisma.user.create({
    data: {
      restaurantId: restaurant.id,
      name: "Amadou Diallo",
      email: "owner@cedre.rest",
      passwordHash,
      role: "OWNER",
      avatarColor: "#B93C0B",
    },
  });

  await prisma.user.createMany({
    data: [
      { restaurantId: restaurant.id, name: "Fatou Sow", email: "manager@cedre.rest", passwordHash, role: "MANAGER", avatarColor: "#3B82F6" },
      { restaurantId: restaurant.id, name: "Chef Moussa", email: "chef@cedre.rest", passwordHash, role: "CHEF", avatarColor: "#EF4444" },
      { restaurantId: restaurant.id, name: "Aissa Ndiaye", email: "waiter@cedre.rest", passwordHash, role: "WAITER", avatarColor: "#10B981" },
      { restaurantId: restaurant.id, name: "Ibra Faye", email: "cashier@cedre.rest", passwordHash, role: "CASHIER", avatarColor: "#8B5CF6" },
    ],
  });

  // --- Tables ---
  const locations = ["Salle principale", "Salle principale", "Salle principale", "Salle principale", "Salle principale", "Salle principale", "Terrasse", "Terrasse", "Terrasse", "VIP", "VIP", "Salle principale"];
  const tableStatuses = ["FREE", "OCCUPIED", "FREE", "FREE", "RESERVED", "FREE", "OCCUPIED", "FREE", "FREE", "FREE", "RESERVED", "FREE"];
  const tables = [];
  for (let i = 1; i <= 12; i++) {
    tables.push(
      await prisma.diningTable.create({
        data: {
          restaurantId: restaurant.id,
          number: `T${String(i).padStart(2, "0")}`,
          seats: i >= 10 ? 6 : i >= 7 ? 4 : 2,
          code: `CEDRE${String(i).padStart(2, "0")}`,
          status: tableStatuses[i - 1],
          location: locations[i - 1],
        },
      })
    );
  }

  // --- Stock ---
  const stockData = [
    { name: "Riz", quantity: 48, unit: "kg", minQuantity: 10, cost: 650 },
    { name: "Poulet", quantity: 24, unit: "kg", minQuantity: 5, cost: 1800 },
    { name: "Bœuf", quantity: 12, unit: "kg", minQuantity: 4, cost: 3200 },
    { name: "Poisson frais", quantity: 8, unit: "kg", minQuantity: 3, cost: 2400 },
    { name: "Tomates", quantity: 35, unit: "kg", minQuantity: 8, cost: 450 },
    { name: "Oignons", quantity: 28, unit: "kg", minQuantity: 8, cost: 350 },
    { name: "Huile d'arachide", quantity: 20, unit: "L", minQuantity: 5, cost: 900 },
    { name: "Bananes plantains", quantity: 40, unit: "pcs", minQuantity: 10, cost: 150 },
    { name: "Boissons gazeuses", quantity: 96, unit: "pcs", minQuantity: 24, cost: 300 },
  ];
  const stockItems = [];
  for (const s of stockData) {
    stockItems.push(await prisma.stockItem.create({ data: { restaurantId: restaurant.id, ...s } }));
  }

  // --- Catégories & Menu ---
  const categoriesData = [
    { name: "Entrées", description: "Pour bien commencer", sortOrder: 1 },
    { name: "Plats", description: "Nos spécialités", sortOrder: 2 },
    { name: "Desserts", description: "La touche finale", sortOrder: 3 },
    { name: "Boissons", description: "Pour accompagner", sortOrder: 4 },
  ];
  const categories = [];
  for (const c of categoriesData) {
    categories.push(await prisma.category.create({ data: { restaurantId: restaurant.id, ...c } }));
  }

  const menuData: Array<{
    name: string; description: string; price: number; category: number;
    featured?: boolean; stock?: number; stockQty?: number; tags?: string[];
  }> = [
    { name: "Salade Cèdre", description: "Salade fraîche, avocat, tomates et vinaigrette maison", price: 2500, category: 0, featured: true, tags: ["Végétarien"] },
    { name: "Samoussa au bœuf", description: "4 pièces croustillantes, sauce piquante", price: 1800, category: 0, stock: 4, stockQty: 0.2 },
    { name: "Soupe de poisson", description: "Bouillon parfumé aux épices et légumes frais", price: 2200, category: 0, stock: 3, stockQty: 0.3 },
    { name: "Thieboudienne", description: "Riz au poisson, légumes et sauce tomate — notre signature", price: 5500, category: 1, featured: true, stock: 0, stockQty: 0.4 },
    { name: "Yassa Poulet", description: "Poulet mariné aux oignons et citron, riz blanc", price: 4800, category: 1, featured: true, stock: 1, stockQty: 0.5 },
    { name: "Bœuf braisé", description: "Bœuf tendre braisé, bananes plantains et riz", price: 5800, category: 1, stock: 2, stockQty: 0.6 },
    { name: "Attiéké poisson grillé", description: "Attiéké frais, poisson grillé et sauce piquante", price: 5200, category: 1, stock: 3, stockQty: 0.4 },
    { name: "Poulet grillé", description: "Poulet entier mariné, frites et salade", price: 5000, category: 1, stock: 1, stockQty: 1 },
    { name: "Riz au gras", description: "Riz parfumé aux épices, viande et légumes", price: 4200, category: 1, stock: 0, stockQty: 0.3 },
    { name: "Tiramisu maison", description: "Classique italien revisité, préparé chaque jour", price: 2500, category: 2, featured: true },
    { name: "Salade de fruits", description: "Fruits de saison coupés frais", price: 1800, category: 2 },
    { name: "Gateau au chocolat", description: "Moelleux au chocolat, sauce chaude", price: 2200, category: 2 },
    { name: "Jus de bissap", description: "Jus de fleur d'hibiscus, servi frais", price: 1000, category: 3 },
    { name: "Jus de gingembre", description: "Gingembre frais et miel", price: 1200, category: 3 },
    { name: "Eau minérale", description: "Bouteille 50cl", price: 500, category: 3, stock: 8, stockQty: 1 },
    { name: "Café expresso", description: "Café torréfié local", price: 800, category: 3 },
  ];

  let sort = 1;
  for (const item of menuData) {
    await prisma.menuItem.create({
      data: {
        restaurantId: restaurant.id,
        categoryId: categories[item.category].id,
        name: item.name,
        description: item.description,
        price: item.price,
        featured: item.featured ?? false,
        tags: item.tags ? JSON.stringify(item.tags) : null,
        stockItemId: item.stock !== undefined ? stockItems[item.stock].id : null,
        stockQuantity: item.stockQty ?? 1,
        sortOrder: sort++,
      },
    });
  }

  const allMenu = await prisma.menuItem.findMany({ where: { restaurantId: restaurant.id } });

  // --- Commandes de démonstration ---
  const ordersData = [
    { table: 1, status: "PENDING", type: "DINE_IN", server: 3, minutesAgo: 8 },
    { table: 2, status: "PREPARING", type: "DINE_IN", server: 3, minutesAgo: 22 },
    { table: 7, status: "READY", type: "DINE_IN", server: 3, minutesAgo: 35 },
    { table: 4, status: "SERVED", type: "DINE_IN", server: 3, minutesAgo: 58 },
    { table: null, status: "PREPARING", type: "TAKEAWAY", customerName: "Client à emporter", server: 4, minutesAgo: 12 },
    { table: 3, status: "PAID", type: "DINE_IN", server: 3, minutesAgo: 95 },
    { table: null, status: "PAID", type: "DELIVERY", customerName: "Livraison – Almadies", server: 4, minutesAgo: 130 },
    { table: 9, status: "PENDING", type: "DINE_IN", server: 3, minutesAgo: 4 },
  ];

  const createdOrders = [];
  for (const o of ordersData) {
    const chosen = [allMenu[4], allMenu[0], allMenu[12], allMenu[9]].sort(() => Math.random() - 0.5).slice(0, 3);
    const items = chosen.map((m) => ({ menuItem: m, quantity: 1 + Math.floor(Math.random() * 2) }));
    const total = items.reduce((sum, i) => sum + i.menuItem.price * i.quantity, 0);
    createdOrders.push(await prisma.order.create({
      data: {
        restaurantId: restaurant.id,
        tableId: o.table !== null ? tables[o.table - 1].id : null,
        serverId: [owner.id, ...(await prisma.user.findMany({ where: { restaurantId: restaurant.id } })).map((u) => u.id)][o.server % 5],
        type: o.type,
        status: o.status,
        customerName: o.customerName,
        total,
        createdAt: new Date(Date.now() - o.minutesAgo * 60 * 1000),
        items: {
          create: items.map((i) => ({
            menuItemId: i.menuItem.id,
            name: i.menuItem.name,
            quantity: i.quantity,
            unitPrice: i.menuItem.price,
            status: o.status === "PENDING" ? "PENDING" : "PREPARING",
          })),
        },
      },
    }));
  }

  // --- Caisse & ventes de démonstration ---
  const cashierUser = await prisma.user.findUnique({ where: { email: "cashier@cedre.rest" } });
  if (cashierUser) {
    let saleNumber = 1;
    const makeReceipt = () => {
      const now = new Date();
      const key = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
      return `V-${key}-${String(saleNumber++).padStart(4, "0")}`;
    };

    // Session ouverte : les ventes du jour y sont rattachées.
    const openSession = await prisma.cashSession.create({
      data: {
        restaurantId: restaurant.id,
        cashierId: cashierUser.id,
        cashierName: cashierUser.name,
        openingFloat: 20000,
        openedAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
      },
    });

    const paidOrders = createdOrders.filter((o) => o.status === "PAID");
    for (let i = 0; i < 6; i++) {
      const chosen = [allMenu[3], allMenu[4], allMenu[12], allMenu[9], allMenu[14]]
        .sort(() => Math.random() - 0.5)
        .slice(0, 2 + (i % 2));
      const items = chosen.map((m) => ({
        menuItem: m,
        quantity: 1 + Math.floor(Math.random() * 2),
      }));
      const subtotal = items.reduce(
        (sum, line) => sum + line.menuItem.price * line.quantity,
        0
      );
      const method = i % 3 === 0 ? "MOBILE_MONEY" : "CASH";
      const paid = method === "CASH" ? Math.ceil(subtotal / 1000) * 1000 : subtotal;

      await prisma.sale.create({
        data: {
          restaurantId: restaurant.id,
          sessionId: openSession.id,
          orderId: i < paidOrders.length ? paidOrders[i].id : null,
          cashierId: cashierUser.id,
          cashierName: cashierUser.name,
          receiptNumber: makeReceipt(),
          customerName: i % 2 === 0 ? "Client comptoir" : null,
          type: i % 2 === 0 ? "TAKEAWAY" : "DINE_IN",
          paymentMethod: method,
          mobileProvider:
            method === "MOBILE_MONEY" ? (i % 2 === 0 ? "Orange Money" : "Wave") : null,
          subtotal,
          total: subtotal,
          amountPaid: paid,
          change: paid - subtotal,
          createdAt: new Date(Date.now() - (175 - i * 25) * 60 * 1000),
          items: {
            create: items.map((line) => ({
              menuItemId: line.menuItem.id,
              name: line.menuItem.name,
              quantity: line.quantity,
              unitPrice: line.menuItem.price,
            })),
          },
        },
      });
    }

    // Une session clôturée la veille pour alimenter les rapports.
    const closedSession = await prisma.cashSession.create({
      data: {
        restaurantId: restaurant.id,
        cashierId: cashierUser.id,
        cashierName: cashierUser.name,
        openingFloat: 15000,
        openedAt: new Date(Date.now() - 27 * 60 * 60 * 1000),
        closedAt: new Date(Date.now() - 20 * 60 * 60 * 1000),
        closingAmount: 86300,
        notes: "Clôture de la veille",
      },
    });
    await prisma.sale.create({
      data: {
        restaurantId: restaurant.id,
        sessionId: closedSession.id,
        cashierId: cashierUser.id,
        cashierName: cashierUser.name,
        receiptNumber: makeReceipt(),
        type: "TAKEAWAY",
        paymentMethod: "CASH",
        subtotal: 71300,
        total: 71300,
        amountPaid: 86300,
        change: 15000,
        createdAt: new Date(Date.now() - 25 * 60 * 60 * 1000),
        items: {
          create: [
            {
              menuItemId: allMenu[3].id,
              name: allMenu[3].name,
              quantity: 8,
              unitPrice: allMenu[3].price,
            },
            {
              menuItemId: allMenu[4].id,
              name: allMenu[4].name,
              quantity: 6,
              unitPrice: allMenu[4].price,
            },
          ],
        },
      },
    });
  }

  console.log("✅ Seed terminé.");
  console.log("   Compte propriétaire : owner@cedre.rest / password123");
  console.log("   Site public         : /m/le-cedre");
  console.log("   Menu QR (table 1)   : /menu/CEDRE01");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
