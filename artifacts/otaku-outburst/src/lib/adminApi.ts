const BASE = "/api/admin";

function getToken(): string | null {
  return localStorage.getItem("admin_token");
}

function authHeaders(): HeadersInit {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}`, "Content-Type": "application/json" } : { "Content-Type": "application/json" };
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: "Unknown error" }));
    throw new Error((body as { error?: string }).error ?? `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export type AdminUser = {
  id: number; username: string; email: string; role: "admin" | "manager";
  is_active: boolean; created_at: string; updated_at: string; last_login?: string;
};

export type Product = {
  id: number; slug: string; name: string; price: number; badge?: string;
  badge_color?: string; power_level: number; power_gradient?: string; img?: string;
  category: string; sizes: string[]; description?: string; details?: string[];
  is_active: boolean; created_at: string; updated_at: string;
  inventory: InventoryItem[];
};

export type InventoryItem = {
  id: number; product_id: number; size: string; stock_count: number;
  low_stock_threshold: number; restock_qty: number; last_restocked_at?: string;
  updated_at: string; product_name?: string; product_slug?: string;
  product_category?: string; product_img?: string;
};

export type Order = {
  id: number;
  order_number: string;
  status: "pending" | "approved" | "processing" | "shipped" | "delivered" | "cancelled";
  customer_first_name: string;
  customer_last_name: string;
  customer_email: string;
  customer_phone?: string;
  shipping_address?: string;
  shipping_city?: string;
  shipping_state?: string;
  shipping_zip?: string;
  shipping_country?: string;
  subtotal: number;
  shipping_cost: number;
  total: number;
  items: Array<{ productId: number; name: string; size: string; qty: number; price: number; img?: string }>;
  notes?: string;
  approved_at?: string;
  approved_by?: number;
  approved_by_username?: string;
  created_at: string;
  updated_at: string;
};

export type OrderStats = {
  pending: string; approved: string; processing: string;
  shipped: string; delivered: string; cancelled: string;
  total: string; revenue: string;
};

export const adminApi = {
  async login(username: string, password: string) {
    const res = await fetch(`${BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const data = await handleResponse<{ token: string; user: AdminUser }>(res);
    localStorage.setItem("admin_token", data.token);
    return data;
  },

  logout() {
    localStorage.removeItem("admin_token");
  },

  async me(): Promise<AdminUser> {
    const res = await fetch(`${BASE}/auth/me`, { headers: authHeaders() });
    const data = await handleResponse<{ user: AdminUser }>(res);
    return data.user;
  },

  async getUsers(): Promise<AdminUser[]> {
    const res = await fetch(`${BASE}/users`, { headers: authHeaders() });
    const data = await handleResponse<{ users: AdminUser[] }>(res);
    return data.users;
  },

  async createUser(payload: { username: string; email: string; password: string; role: string }) {
    const res = await fetch(`${BASE}/users`, {
      method: "POST", headers: authHeaders(), body: JSON.stringify(payload),
    });
    return handleResponse<{ user: AdminUser }>(res);
  },

  async updateUser(id: number, payload: Partial<{ username: string; email: string; role: string; is_active: boolean; password: string }>) {
    const res = await fetch(`${BASE}/users/${id}`, {
      method: "PUT", headers: authHeaders(), body: JSON.stringify(payload),
    });
    return handleResponse<{ user: AdminUser }>(res);
  },

  async deleteUser(id: number) {
    const res = await fetch(`${BASE}/users/${id}`, {
      method: "DELETE", headers: authHeaders(),
    });
    return handleResponse<{ success: boolean }>(res);
  },

  async getProducts(): Promise<Product[]> {
    const res = await fetch(`${BASE}/products`, { headers: authHeaders() });
    const data = await handleResponse<{ products: Product[] }>(res);
    return data.products;
  },

  async createProduct(payload: Partial<Product>) {
    const res = await fetch(`${BASE}/products`, {
      method: "POST", headers: authHeaders(), body: JSON.stringify(payload),
    });
    return handleResponse<{ product: Product }>(res);
  },

  async updateProduct(id: number, payload: Partial<Product>) {
    const res = await fetch(`${BASE}/products/${id}`, {
      method: "PUT", headers: authHeaders(), body: JSON.stringify(payload),
    });
    return handleResponse<{ product: Product }>(res);
  },

  async deleteProduct(id: number) {
    const res = await fetch(`${BASE}/products/${id}`, {
      method: "DELETE", headers: authHeaders(),
    });
    return handleResponse<{ success: boolean }>(res);
  },

  async getInventory(): Promise<InventoryItem[]> {
    const res = await fetch(`${BASE}/inventory`, { headers: authHeaders() });
    const data = await handleResponse<{ inventory: InventoryItem[] }>(res);
    return data.inventory;
  },

  async updateStock(productId: number, size: string, payload: { stock_count?: number; low_stock_threshold?: number; restock_qty?: number }) {
    const res = await fetch(`${BASE}/inventory/${productId}/${size}`, {
      method: "PUT", headers: authHeaders(), body: JSON.stringify(payload),
    });
    return handleResponse<{ inventory: InventoryItem }>(res);
  },

  async restock(productId: number, sizes?: string[], qty?: number) {
    const res = await fetch(`${BASE}/inventory/restock/${productId}`, {
      method: "POST", headers: authHeaders(), body: JSON.stringify({ sizes, qty }),
    });
    return handleResponse<{ inventory: InventoryItem[]; message: string }>(res);
  },

  async getOrders(params?: { status?: string; search?: string; page?: number }): Promise<{ orders: Order[]; pagination: { total: number; page: number; pages: number; limit: number } }> {
    const q = new URLSearchParams();
    if (params?.status) q.set("status", params.status);
    if (params?.search) q.set("search", params.search);
    if (params?.page) q.set("page", String(params.page));
    const res = await fetch(`${BASE}/orders?${q}`, { headers: authHeaders() });
    return handleResponse(res);
  },

  async getOrderStats(): Promise<OrderStats> {
    const res = await fetch(`${BASE}/orders/stats`, { headers: authHeaders() });
    const data = await handleResponse<{ stats: OrderStats }>(res);
    return data.stats;
  },

  async getOrder(id: number): Promise<Order> {
    const res = await fetch(`${BASE}/orders/${id}`, { headers: authHeaders() });
    const data = await handleResponse<{ order: Order }>(res);
    return data.order;
  },

  async updateOrderStatus(id: number, status: string, notes?: string): Promise<Order> {
    const res = await fetch(`${BASE}/orders/${id}/status`, {
      method: "PUT", headers: authHeaders(), body: JSON.stringify({ status, notes }),
    });
    const data = await handleResponse<{ order: Order }>(res);
    return data.order;
  },
};
