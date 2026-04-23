import type { User } from "../types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api";

export async function loginApi(email: string, password: string): Promise<User> {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });

  if (!response.ok) {
    throw new Error("Invalid email or password.");
  }

  const data = (await response.json()) as { user: User };
  return data.user;
}

export async function signupApi(data: Omit<User, "id">): Promise<User> {
  const response = await fetch(`${API_BASE_URL}/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });

  if (!response.ok) {
    if (response.status === 409) {
      throw new Error("Email already registered.");
    }
    throw new Error("Failed to create account.");
  }

  const payload = (await response.json()) as { user: User };
  return payload.user;
}
