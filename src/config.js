export const GAS_URL = import.meta.env.VITE_GAS_URL || ""
export const API_KEY = import.meta.env.VITE_API_KEY || ""
export const ADMIN_EMAILS = (import.meta.env.VITE_ADMIN_EMAILS || "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean)
