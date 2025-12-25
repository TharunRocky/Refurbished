import { MongoClient, ObjectId } from "mongodb";
import bcrypt from "bcryptjs";

// 👇 import your mock data
import {
  products,
  categories,
  brands,
  faqs,
  testimonials,
  mockUsers,
  mockOrders
} from "../mockData.js";

const uri = "mongodb://localhost:27017";
const dbName = "your_database_name";

async function seed() {
  const client = new MongoClient(uri);
  await client.connect();

  const db = client.db(dbName);

  console.log("🌱 Seeding database...");

  /* ---------------- USERS ---------------- */
  await db.collection("users").deleteMany();

  const users = await Promise.all(
    mockUsers.map(async user => ({
      _id: new ObjectId(),                // Mongo ObjectId
      email: user.email,
      name: user.name,
      phone: user.phone,
      address: user.address,
      password: await bcrypt.hash(user.password, 10),
      createdAt: new Date()
    }))
  );

  await db.collection("users").insertMany(users);

  // Map mock userId (1) → Mongo ObjectId
  const userIdMap = {
    1: users[0]._id
  };

  console.log("✅ Users seeded");

  /* ---------------- PRODUCTS ---------------- */
  await db.collection("products").deleteMany();

  const productDocs = products.map(p => ({
    _id: new ObjectId(),
    legacyId: p.id, // keep reference to mock ID
    ...p,
    createdAt: new Date()
  }));

  await db.collection("products").insertMany(productDocs);

  const productIdMap = {};
  productDocs.forEach(p => {
    productIdMap[p.legacyId] = p._id;
  });

  console.log("✅ Products seeded");

  /* ---------------- ORDERS ---------------- */
  await db.collection("orders").deleteMany();

  const orderDocs = mockOrders.map(order => ({
    _id: new ObjectId(),
    orderNumber: order.id,
    userId: userIdMap[order.userId],
    status: order.status,
    total: order.total,
    createdAt: new Date(order.date),
    trackingId: order.tracking,
    items: order.items.map(i => ({
      productId: productIdMap[i.productId],
      quantity: i.quantity,
      price: i.price
    })),
    shippingAddress: order.shipping
  }));

  await db.collection("orders").insertMany(orderDocs);

  console.log("✅ Orders seeded");

  /* ---------------- OPTIONAL COLLECTIONS ---------------- */
  await db.collection("categories").deleteMany();
  await db.collection("brands").deleteMany();
  await db.collection("faqs").deleteMany();
  await db.collection("testimonials").deleteMany();

  await db.collection("categories").insertMany(categories);
  await db.collection("brands").insertMany(brands);
  await db.collection("faqs").insertMany(faqs);
  await db.collection("testimonials").insertMany(testimonials);

  console.log("✅ Extra collections seeded");

  await client.close();
  console.log("🎉 Database seeding completed!");
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
