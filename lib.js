import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const hasSupabaseConfig = Boolean(url && key && !url.includes("YOUR-PROJECT"));
export const supabase = hasSupabaseConfig ? createClient(url, key) : null;
export const adminWhatsApp = (import.meta.env.VITE_ADMIN_WHATSAPP || "").replace(/\D/g, "");

export function formatRupiah(value = 0) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency", currency: "IDR", maximumFractionDigits: 0
  }).format(Number(value) || 0);
}

export function makeBookingCode() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const bytes = new Uint8Array(3);
  crypto.getRandomValues(bytes);
  const suffix = [...bytes].map(x => x.toString(16).padStart(2, "0")).join("").toUpperCase();
  return `ALT-${y}${m}-${suffix}`;
}