export const TEA_VARIETIES = [
  "Camellia sinensis var. assamica",
  "TRI 2025",
  "B.O.P. Hybrid",
  "High Yield Clonal",
  "UPASI-9",
  "TV-1",
];

export const INIT_BLOCK = {
  id: "",
  area: "",
  variety: TEA_VARIETIES[0],
  plantDate: new Date().toISOString().slice(0, 10),
  supervisorId: "",
};

export const INIT_INV = {
  name: "",
  category: "Fertilizers",
  unit: "kg",
  min_threshold: "10",
  supplier_id: "",
};
