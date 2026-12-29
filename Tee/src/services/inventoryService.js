import { API_BASE_URL, authFetch } from "./authFetch.js";

const ITEMS_URL = `${API_BASE_URL}/api/inventory/items`;
const MOVEMENTS_URL = `${API_BASE_URL}/api/inventory/movements`;

async function handleResponse(response) {
  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    if (data?.detail) {
      if (Array.isArray(data.detail)) {
        message = data.detail.map((err) => err.msg || JSON.stringify(err)).join(", ");
      } else {
        message = String(data.detail);
      }
    }
    throw new Error(message);
  }

  return data;
}

export async function getInventoryItems({ skip = 0, limit = 100, category = "", search = "" } = {}) {
  const params = new URLSearchParams({
    skip: String(skip),
    limit: String(limit),
  });
  if (category && category !== "All") {
    params.set("category", category);
  }
  if (search && search.trim()) {
    params.set("search", search.trim());
  }

  const response = await authFetch(`${ITEMS_URL}?${params.toString()}`, {
    method: "GET",
  });
  return handleResponse(response);
}

export async function getInventoryItemById(itemId) {
  const response = await authFetch(`${ITEMS_URL}/${itemId}`, {
    method: "GET",
  });
  return handleResponse(response);
}

export async function createInventoryItem(itemData) {
  const response = await authFetch(ITEMS_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(itemData),
  });
  return handleResponse(response);
}

export async function updateInventoryItem(itemId, itemData) {
  const response = await authFetch(`${ITEMS_URL}/${itemId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(itemData),
  });
  return handleResponse(response);
}

export async function deleteInventoryItem(itemId) {
  const response = await authFetch(`${ITEMS_URL}/${itemId}`, {
    method: "DELETE",
  });
  return handleResponse(response);
}

export async function getLowStockAlerts() {
  const response = await authFetch(`${ITEMS_URL}/alerts/low-stock`, {
    method: "GET",
  });
  return handleResponse(response);
}

export async function recordInventoryMovement(movementData, recordedBy = null) {
  const params = new URLSearchParams();
  if (recordedBy !== null && recordedBy !== undefined && recordedBy !== "") {
    params.set("recorded_by", String(recordedBy));
  }
  const query = params.toString();
  const url = query ? `${MOVEMENTS_URL}?${query}` : MOVEMENTS_URL;

  const response = await authFetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(movementData),
  });
  return handleResponse(response);
}

export async function getItemMovements(itemId, { skip = 0, limit = 100 } = {}) {
  const params = new URLSearchParams({
    skip: String(skip),
    limit: String(limit),
  });
  const response = await authFetch(`${MOVEMENTS_URL}/item/${itemId}?${params.toString()}`, {
    method: "GET",
  });
  return handleResponse(response);
}
