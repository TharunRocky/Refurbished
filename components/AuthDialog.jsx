"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { toast } from "@/hooks/use-toast";

export default function AuthDialog({ open, onClose, onSuccess }) {
  const [mode, setMode] = useState("login"); // login | register
  const [loading, setLoading] = useState(false);

  const handleAuth = async (e) => {
  e.preventDefault();
  const formData = new FormData(e.target);

  const email = formData.get("email");
  const password = formData.get("password");
  const name = formData.get("name");

  try {
    if (authMode === "register") {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Registration failed");
      }
    }

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false, 
    });

    if (!result?.ok) {
      throw new Error("Invalid credentials");
    }

    toast({
      title: authMode === "login" ? "Welcome back!" : "Account created!",
      description:
        authMode === "login"
          ? "You are now logged in."
          : "Your account has been created and logged in.",
    });

    setIsAuthOpen(false); // close dialog
  } catch (err) {
    toast({
      title: "Authentication failed",
      description: err.message,
      variant: "destructive",
    });
  }
};

  return (

        <><form onSubmit={handleAuth} className="space-y-4">
      {mode === "register" && (
        <div>
          <Label>Name</Label>
          <Input name="name" required />
        </div>
      )}

      <div>
        <Label>Email</Label>
        <Input name="email" type="email" required />
      </div>

      <div>
        <Label>Password</Label>
        <Input name="password" type="password" required />
      </div>

      <Button type="submit" className="w-full" disabled={loading}>
        {loading
          ? "Please wait..."
          : mode === "login"
            ? "Login"
            : "Register"}
      </Button>
    </form><p className="text-sm text-center text-gray-600 mt-3">
        {mode === "login" ? (
          <>
            Don&apos;t have an account?{" "}
            <button
              className="text-blue-600 font-medium"
              onClick={() => setMode("register")}
            >
              Register
            </button>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <button
              className="text-blue-600 font-medium"
              onClick={() => setMode("login")}
            >
              Login
            </button>
          </>
        )}
      </p></>

  );
}
