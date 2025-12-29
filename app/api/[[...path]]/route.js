import { MongoClient } from "mongodb";
import { v4 as uuidv4 } from "uuid";
import bcrypt from "bcryptjs";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { NextResponse } from "next/server";
import { ObjectId } from 'mongodb';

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

    /*Create Cart */
    if (path === "cart") {
      const user = await requireSession();
      if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }

      const { product } = await request.json();

      const cart = await db.collection("carts").findOne({
        userId: user.id,
      });


      if (!cart) {
        await db.collection("carts").insertOne({
          userId: user.id,
          items: [
            {
              ...product,
              quantity: 1,
            },
          ],
          createdAt: new Date().toISOString(),
        });

        return NextResponse.json({ success: true });
      }

      const existingItem = cart.items.find(item =>
        item.id === product.id
      );

      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        cart.items.push({
          ...product,
          quantity: 1,
        });
      }

      await db.collection("carts").updateOne(
        { userId: user.id },
        { $set: { items: cart.items } }
      );

      return NextResponse.json({ success: true });
    }

    /* CART MERGE */
    if (path === "cart/merge") {
  const user = await requireSession();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { items } = await request.json(); // items from localStorage
  if (!Array.isArray(items) || items.length === 0) {
    return NextResponse.json({ success: true });
  }

  const cartCol = db.collection("carts");

  const userCart =
    (await cartCol.findOne({ userId: user.id })) ||
    {
      userId: user.id,
      items: [],
      createdAt: new Date().toISOString(),
    };

  items.forEach(localItem => {
    const existing = userCart.items.find(
      dbItem =>
        dbItem.id.toString() === localItem.id
    );

    if (existing) {
      existing.quantity += localItem.quantity;
    } else {
      userCart.items.push({
        id:localItem.id,
        name: localItem.name,
        price: localItem.price,
        image: localItem.image,
        processor: localItem.processor,
        ram: localItem.ram,
        storage: localItem.storage,
        quantity: localItem.quantity,
      });
    }
  });

  await cartCol.updateOne(
    { userId: user.id },
    { $set: { items: userCart.items } },
    { upsert: true }
  );

  return NextResponse.json({ success: true });
}
    

    /* CREATE ORDER */
    if (path === "orders") {
      const user = await requireSession();
      if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }

      const orderData = await request.json();
      const order = {
        trackingId : new ObjectId().toString().slice(-8).toUpperCase(),
        userId: user.id,
        user: user.name,
        ...orderData,
        status: "confirmed",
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

    /*Get All Orders */
    if (path === "admin/orders") {
      const user = await requireSession();
      if (!user || user.role !== "admin") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }

      const orders = await db
        .collection("orders")
        .find({},{ projection: { _id: 0 } })
        .sort({ createdAt: -1 })
        .toArray();

      return NextResponse.json(orders);
    }

    /*Get CARt */

    if (path === "cart") {
      const user = await requireSession();
      if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }

      const cart = await db.collection("carts").findOne({
        userId: user.id,
      });

      return NextResponse.json({
        items: cart?.items || [],
      });
    }

    /* GET USER ORDERS */
    if (path === "orders") {
      const user = await requireSession();
      if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }

      const orders = await db
        .collection("orders")
        .find({ userId: user.id })
        .sort({ createdAt: -1 })
        .toArray();

      return NextResponse.json(orders);
    }

    /* Track Order */
    if (path.startsWith("orders/track")) {
  const user = await requireSession();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const trackingId = path.split("/")[2];

  if (!trackingId) {
    return NextResponse.json(
      { error: "Order ID required" },
      { status: 400 }
    );
  }


  const order = await db.collection("orders").findOne({
    trackingId: trackingId,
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
    trackingId: order.id,
    items: order.items,
    shipping: order.shipping,
  });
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
    trackingId: order.id,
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

     if (path === "me") {
      const user = await requireSession();
      if (!user || user.role !== "admin") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      const body = await request.json();

    const { firstName, lastName, phone, address } = body;

    const { db } = await connectToDatabase();

    await db.collection("users").updateOne(
      { email: user.email },
      {
        $set: {
          firstName,
          lastName,
          phone,
          address: {
            street: address?.street || "",
            city: address?.city || "",
            state: address?.state || "",
            pincode: address?.pincode || "",
          },
          updatedAt: new Date(),
        },
      }
    );

    const updatedUser = await db.collection("users").findOne(
      { email: user.email },
      { projection: { _id: 0, password: 0 } }
    );
    return NextResponse.json(updatedUser);
    }

    if (path === "admin/orders/update-status") {
      const user = await requireSession();
      if (!user || user.role !== "admin") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }

      const { orderId, status } = await request.json();

      if (!orderId || !status) {
        return NextResponse.json(
          { error: "orderId and status are required" },
          { status: 400 }
        );
      }

      await db.collection("orders").updateOne(
        { trackingId: orderId },
        { $set: { status, updatedAt: new Date() } }
      );

      const updatedOrder = await db.collection("orders").findOne(
        { trackingId: orderId },
        { projection: { _id: 0 } }
      );

      return NextResponse.json({
        success: true,
        order: updatedOrder,
      });
    }


    if (path === "cart") {
      const user = await requireSession();
      if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }

      const { productId, change } = await request.json();

      const cart = await db.collection("carts").findOne({
        userId: user.id,
      });

      if (!cart) {
        return NextResponse.json({ error: "Cart not found" }, { status: 404 });
      }

      cart.items = cart.items.map(item => {
        if (item.id === productId) {
          return {
            ...item,
            quantity: Math.max(1, item.quantity + change),
          };
        }
        return item;
      });

      await db.collection("carts").updateOne(
        { userId: user.id },
        { $set: { items: cart.items } }
      );

      return NextResponse.json({ success: true });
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

    if(path=== "cart/clear"){
      const user = await requireSession();
      if(!user){
        return  NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }

      await db.collection("carts").deleteOne(
        { userId: user.id}
      );
      return NextResponse.json({ success: true });
    }

     if (path === "cart") {
      const user = await requireSession();
      if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }

      const { productId } = await request.json();
      const cart = await db.collection("carts").findOne({
        userId: user.id,
      });

      if (!cart) {
        return NextResponse.json({ error: "Cart not found" }, { status: 404 });
      }

      cart.items = cart.items.filter(
        item => !(item.id === productId)
      );

      await db.collection("carts").updateOne(
        { userId: user.id },
        { $set: { items: cart.items } }
      );

      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Route not found" }, { status: 404 });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
