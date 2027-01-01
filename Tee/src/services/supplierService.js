const API_BASE_URL = import.meta.env?.VITE_API_BASE_URL || "http://localhost:8000/api";
const SUPPLIERS_URL = `${API_BASE_URL}/suppliers`;

function buildHeaders(hasBody = false) {
  const headers = {};
  if (hasBody) {
    headers["Content-Type"] = "application/json";
  }
  const token = typeof localStorage !== "undefined" ? localStorage.getItem("token") : null;
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
}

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

export async function getSuppliers({ skip = 0, limit = 100 } = {}) {
  const params = new URLSearchParams({
    skip: String(skip),
    limit: String(limit),
  });
  const response = await fetch(`${SUPPLIERS_URL}?${params.toString()}`, {
    method: "GET",
    headers: buildHeaders(false),
  });
  return handleResponse(response);
}

export async function getSupplierById(supplierId) {
  const response = await fetch(`${SUPPLIERS_URL}/${supplierId}`, {
    method: "GET",
    headers: buildHeaders(false),
  });
  return handleResponse(response);
}

export async function createSupplier(supplierData) {
  const response = await fetch(SUPPLIERS_URL, {
    method: "POST",
    headers: buildHeaders(true),
    body: JSON.stringify(supplierData),
  });
  return handleResponse(response);
}

export async function updateSupplier(supplierId, supplierData) {
  const response = await fetch(`${SUPPLIERS_URL}/${supplierId}`, {
    method: "PUT",
    headers: buildHeaders(true),
    body: JSON.stringify(supplierData),
  });
  return handleResponse(response);
}

export async function deleteSupplier(supplierId) {
  const response = await fetch(`${SUPPLIERS_URL}/${supplierId}`, {
    method: "DELETE",
    headers: buildHeaders(false),
  });
  return handleResponse(response);
}
