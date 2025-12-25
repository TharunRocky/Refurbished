export async function requireAuth() {
  const token = localStorage.getItem("token");
  if (!token) return null;

  try {
    const res = await fetch("/api/auth/me", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      localStorage.removeItem("token");
      return null;
    }

    return await res.json(); // user object
  } catch {
    localStorage.removeItem("token");
    return null;
  }
}
