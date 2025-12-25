import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import { MongoClient } from "mongodb";

/* ======================
   DB CONNECTION
====================== */

const uri = process.env.MONGO_URL;
const dbName = process.env.DB_NAME;

let cachedClient = null;

async function connectToDatabase() {
  if (cachedClient) return cachedClient;
  const client = new MongoClient(uri);
  await client.connect();
  cachedClient = client;
  return client;
}

/* ======================
   NEXTAUTH CONFIG
====================== */

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },

     async authorize(credentials) {
  if (!credentials?.email || !credentials?.password) {
    return null;
  }

  const client = await connectToDatabase();
  const db = client.db(dbName);

  const user = await db.collection("users").findOne({
    email: credentials.email,
  });
 

  if (!user) return null;

  const isValid = await compare(
    credentials.password,
    user.password
  );
  

  if (!isValid) return null;

  await db.collection("users").updateOne(
    { email: user.email },
    { $set: { lastLoggedIn: new Date() } }
  );

  // ✅ FIXED OBJECT
  return {
    id: user._id.toString(), // 🔥 THIS FIXES 401
    email: user.email,
    name: user.name,
    role: user.role,
    status: user.status ?? "active",
  };
},
    }),
  ],

  session: {
    strategy: "jwt",
    maxAge: 7 * 24 * 60 * 60, // 7 days
  },

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.status = user.status;
      }
      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.status = token.status;
      }
      return session;
    },
  },

  // ✅ Login page exists
  pages: {
    signIn: "/login",
  },

  secret: process.env.NEXTAUTH_SECRET,
};

/* ======================
   HANDLER EXPORT
====================== */

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
