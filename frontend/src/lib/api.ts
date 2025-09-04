const API_BASE = "http://localhost:3001/api";

export class ApiError extends Error {
  constructor(message: string, public status?: number) {
    super(message);
    this.name = "ApiError";
  }
}

let authToken: string | null = localStorage.getItem("authToken");

export function setAuthToken(token: string | null) {
  authToken = token;
  if (token) {
    localStorage.setItem("authToken", token);
  } else {
    localStorage.removeItem("authToken");
  }
}

export function getAuthToken(): string | null {
  return authToken;
}

async function apiRequest<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...options?.headers,
    };

    if (authToken) {
      headers["Authorization"] = `Bearer ${authToken}`;
    }

    const response = await fetch(`${API_BASE}${endpoint}`, {
      headers,
      ...options,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new ApiError(
        errorData.error || `HTTP ${response.status}`,
        response.status
      );
    }

    return await response.json();
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError("Network error or server unavailable");
  }
}

export const api = {
  auth: {
    login: (data: { username: string; password: string }) =>
      apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    register: (data: { username: string; password: string; role?: string }) =>
      apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    getUsers: () => apiRequest("/auth/users"),
  },

  products: {
    list: () => apiRequest("/products"),
    create: (data: { name: string; price: number }) =>
      apiRequest("/products", {
        method: "POST",
        body: JSON.stringify(data),
      }),
  },

  sales: {
    checkout: (data: {
      items: Array<{ product_id: number; quantity: number; price: number }>;
    }) =>
      apiRequest("/checkout", {
        method: "POST",
        body: JSON.stringify(data),
      }),
  },

  reports: {
    today: () => apiRequest("/reports/today"),
  },
};
