export const ROLES = {
  OWNER: { label: "Propriétaire", color: "#F59E0B", description: "Accès complet à tout le SaaS" },
  MANAGER: { label: "Gérant", color: "#3B82F6", description: "Gestion quotidienne de l'établissement" },
  CHEF: { label: "Cuisinier", color: "#EF4444", description: "Suivi des commandes cuisine et stocks" },
  WAITER: { label: "Serviteur", color: "#10B981", description: "Saisie des commandes par table" },
  CASHIER: { label: "Caissier", color: "#8B5CF6", description: "Encaissement et clôture" },
} as const;

export type RoleKey = keyof typeof ROLES;

export const ORDER_STATUSES = {
  PENDING: { label: "En attente", color: "#F59E0B", bg: "rgba(245,158,11,0.12)" },
  PREPARING: { label: "En préparation", color: "#3B82F6", bg: "rgba(59,130,246,0.12)" },
  READY: { label: "Prête", color: "#10B981", bg: "rgba(16,185,129,0.12)" },
  SERVED: { label: "Servie", color: "#8B5CF6", bg: "rgba(139,92,246,0.12)" },
  PAID: { label: "Payée", color: "#6B7280", bg: "rgba(107,114,128,0.12)" },
  CANCELLED: { label: "Annulée", color: "#EF4444", bg: "rgba(239,68,68,0.12)" },
} as const;

export type OrderStatus = keyof typeof ORDER_STATUSES;

export const ORDER_STATUS_FLOW: OrderStatus[] = [
  "PENDING",
  "PREPARING",
  "READY",
  "SERVED",
  "PAID",
];

export const TABLE_STATUSES = {
  FREE: { label: "Libre", color: "#10B981" },
  OCCUPIED: { label: "Occupée", color: "#EF4444" },
  RESERVED: { label: "Réservée", color: "#F59E0B" },
} as const;

export const ORDER_TYPES = {
  DINE_IN: "Sur place",
  TAKEAWAY: "À emporter",
  DELIVERY: "Livraison",
} as const;

/** Modes de paiement acceptés en caisse. */
export const PAYMENT_METHODS = {
  CASH: { label: "Espèces", short: "Espèces", color: "#12A37A" },
  MOBILE_MONEY: { label: "Mobile Money", short: "Mobile Money", color: "#8B5CF6" },
} as const;

export type PaymentMethod = keyof typeof PAYMENT_METHODS;

export const MOBILE_PROVIDERS = [
  "Orange Money",
  "Wave",
  "Momo",
  "Autre",
] as const;

export const SALE_STATUSES = {
  COMPLETED: { label: "Encaissée", color: "#12A37A", bg: "rgba(18,163,122,0.12)" },
  REFUNDED: { label: "Remboursée", color: "#D4453F", bg: "rgba(212,69,63,0.12)" },
} as const;

export type SaleStatus = keyof typeof SALE_STATUSES;

export const NAV_ITEMS = [
  { href: "/dashboard", label: "Vue d'ensemble", icon: "LayoutDashboard", group: "principal" },
  { href: "/dashboard/orders", label: "Commandes", icon: "ReceiptText", group: "principal" },
  { href: "/dashboard/caisse", label: "Caisse", icon: "Banknote", group: "principal" },
  { href: "/dashboard/tables", label: "Tables & QR", icon: "QrCode", group: "principal" },
  { href: "/dashboard/menu", label: "Carte & Menus", icon: "BookOpen", group: "principal" },
  { href: "/dashboard/stock", label: "Stock", icon: "Boxes", group: "gestion" },
  { href: "/dashboard/staff", label: "Personnel", icon: "UsersRound", group: "gestion" },
  { href: "/dashboard/website", label: "Mon site web", icon: "Globe2", group: "gestion" },
  { href: "/dashboard/settings", label: "Paramètres", icon: "Settings2", group: "gestion" },
] as const;

export const ACCENT = "#F59E0B";
