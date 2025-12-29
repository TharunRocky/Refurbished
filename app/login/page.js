"use client";

import { signIn } from "next-auth/react";
import { useSearchParams,useRouter } from "next/navigation";
import { Suspense, useState } from "react";

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-16 text-center">Loading...</div>}>
      <LoginPageInner />
    </Suspense>
  );
}


function LoginPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [isRegister, setIsRegister] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

   const callbackUrl = searchParams.get("callbackUrl") || "/account";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (isRegister) {
      // REGISTER
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message);
        setLoading(false);
        return;
      }
    }

    const mergeGuestCart = async () => {
  const localCart = JSON.parse(
    localStorage.getItem("cart") || "[]"
  );

  if (localCart.length === 0) return;

  try {
    await fetch("/api/cart/merge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: localCart }),
    });

    localStorage.removeItem("cart");
    window.dispatchEvent(new Event("cartUpdated"));
  } catch (err) {
    console.error("Cart merge failed", err);
  }
};


    // LOGIN (after register or direct login)
    const loginRes = await signIn("credentials", {
      email,
      password,
      redirect: false,
      callbackUrl, // 👈 important
    });

    if (loginRes?.error) {
      setError(loginRes.error);
      setLoading(false);
    } else {
      mergeGuestCart();
      router.push(callbackUrl);
    }
  };

  return (
    <div className="flex h-screen items-center justify-center">
      <form
        onSubmit={handleSubmit}
        className="w-96 space-y-4 border p-6 rounded"
      >
        <h1 className="text-xl font-bold">
          {isRegister ? "Create Account" : "Login"}
        </h1>

        {error && <p className="text-red-500">{error}</p>}

        {isRegister && (
          <input
            type="text"
            placeholder="Full Name"
            className="w-full border p-2"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        )}

        <input
          type="email"
          placeholder="Email"
          className="w-full border p-2"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          className="w-full border p-2"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          disabled={loading}
          className="w-full bg-black text-white p-2"
        >
          {loading
            ? "Please wait..."
            : isRegister
            ? "Register & Continue"
            : "Login"}
        </button>

        <p className="text-sm text-center">
          {isRegister ? "Already have an account?" : "New user?"}{" "}
          <button
            type="button"
            className="text-blue-600"
            onClick={() => setIsRegister(!isRegister)}
          >
            {isRegister ? "Login" : "Register"}
          </button>
        </p>
      </form>
    </div>
  );
}
