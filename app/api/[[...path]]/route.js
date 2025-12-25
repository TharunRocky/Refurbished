import { MongoClient } from "mongodb";
import { v4 as uuidv4 } from "uuid";
import bcrypt from "bcryptjs";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { NextResponse } from "next/server";

/* ---------------- DB CONNECTION ---------------- */

let cachedClient = null;
let cachedDb = null;


async function connectToDatabase() {
  if (cachedClient && cachedDb) {
    return { client: cachedClient, db: cachedDb };
  }
  const dbName = process.env.DB_NAME;
  const client = await MongoClient.connect(process.env.MONGO_URL);
  const db = client.db(dbName);

  cachedClient = client;
  cachedDb = db;

  return { client, db };
}

async function requireSession() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return null;
  return session.user;
}

/* ---------------- POST ---------------- */

export async function POST(request, { params }) {
  const { db } = await connectToDatabase();
  const path = params?.path?.join("/") || "";

  try {
    /* REGISTER */
    if (path === "register") {
      const { email, password, name } = await request.json();

      const existingUser = await db.collection("users").findOne({ email });
      if (existingUser) {
        return NextResponse.json(
          { error: "User already exists" },
          { status: 400 }
        );
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const user = {
        id: uuidv4(),
        email,
        password: hashedPassword,
        name,
        role: "user",
        createdAt: new Date().toISOString(),
      };

      await db.collection("users").insertOne(user);

      return NextResponse.json({
        message: "User registered successfully",
      });
    }

    /* CREATE PRODUCT (ADMIN) */
    if (path === "products") {
      const user = await requireSession();
      if (!user || user.role !== "admin") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }

      const productData = await request.json();
      const product = {
        id: uuidv4(),
        ...productData,
        createdAt: new Date().toISOString(),
      };

      await db.collection("products").insertOne(product);
      return NextResponse.json(product);
    }

    /* CREATE ORDER */
    if (path === "orders") {
      const user = await requireSession();
      if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }

      const orderData = await request.json();
      const order = {
        id: uuidv4(),
        userId: user.id,
        ...orderData,
        status: "pending",
        createdAt: new Date().toISOString(),
      };

      await db.collection("orders").insertOne(order);
      return NextResponse.json(order);
    }

    return NextResponse.json({ error: "Route not found" }, { status: 404 });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

/* ---------------- GET ---------------- */

export async function GET(request, { params }) {
  const { db } = await connectToDatabase();
  const path = params?.path?.join("/") || "";

  try {
    /* CURRENT USER */
    if (path === "me") {
      const user = await requireSession();
      if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }

      const dbUser = await db.collection("users").findOne(
        { email: user.email },
        { projection: { password: 0, _id: 0 } }
      );

      return NextResponse.json(dbUser);
    }

    /* GET ALL PRODUCTS */
    if (path === "products") {
      const products = await db
        .collection("products")
        .find({}, { projection: { _id: 0 } })
        .sort({ createdAt: -1 })
        .toArray();

      return NextResponse.json(products);
    }

    /* GET SINGLE PRODUCT */
    if (path.startsWith("products/")) {
      const productId = path.split("/")[1];

      const product = await db.collection("products").findOne(
        { id: productId },
        { projection: { _id: 0 } }
      );

      if (!product) {
        return NextResponse.json(
          { error: "Product not found" },
          { status: 404 }
        );
      }

      return NextResponse.json(product);
    }

    /* GET USER ORDERS */
    if (path === "orders") {
      const user = await requireSession();
      if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }

      const orders = await db
        .collection("orders")
        .find({ userId: user.id }, { projection: { _id: 0 } })
        .sort({ createdAt: -1 })
        .toArray();

      return NextResponse.json(orders);
    }

    /* GET SINGLE ORDER */
if (path.startsWith("orders/")) {
  const user = await requireSession();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const orderId = path.split("/")[1];

  if (!orderId) {
    return NextResponse.json(
      { error: "Order ID required" },
      { status: 400 }
    );
  }


  const order = await db.collection("orders").findOne({
    id: orderId,
    userId: user.id, // same user validation as list
  });

  if (!order) {
    return NextResponse.json(
      { error: "Order not found" },
      { status: 404 }
    );
  }

  return NextResponse.json({
    id: order._id,
    status: order.status,
    total: order.total,
    date: order.createdAt,
    trackingId: order.trackingId,
    items: order.items,
    shippingAddress: order.shippingAddress,
  });
}


    return NextResponse.json({ error: "Route not found" }, { status: 404 });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

/* ---------------- PUT ---------------- */

export async function PUT(request, { params }) {
  const { db } = await connectToDatabase();
  const path = params?.path?.join("/") || "";

  try {
    if (path.startsWith("products/")) {
      const user = await requireSession();
      if (!user || user.role !== "admin") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }

      const productId = path.split("/")[1];
      const updateData = await request.json();

      await db.collection("products").updateOne(
        { id: productId },
        { $set: updateData }
      );

      const product = await db.collection("products").findOne(
        { id: productId },
        { projection: { _id: 0 } }
      );

      return NextResponse.json(product);
    }

    return NextResponse.json({ error: "Route not found" }, { status: 404 });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

/* ---------------- DELETE ---------------- */

export async function DELETE(request, { params }) {
  const { db } = await connectToDatabase();
  const path = params?.path?.join("/") || "";

  try {
    if (path.startsWith("products/")) {
      const user = await requireSession();
      if (!user || user.role !== "admin") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }

      const productId = path.split("/")[1];
      await db.collection("products").deleteOne({ id: productId });

      return NextResponse.json({ message: "Product deleted" });
    }

    return NextResponse.json({ error: "Route not found" }, { status: 404 });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
