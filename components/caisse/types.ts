export type PosProduct = {
  id: string;
  name: string;
  price: number;
  categoryName: string | null;
  imageUrl: string | null;
  available: boolean;
};

export type PosOrderItem = {
  name: string;
  quantity: number;
  unitPrice: number;
};

export type PosOrder = {
  id: string;
  label: string;
  type: string;
  status: string;
  total: number;
  tableNumber: string | null;
  customerName: string | null;
  createdLabel: string;
  items: PosOrderItem[];
};

export type PosSession = {
  id: string;
  cashierName: string;
  openingFloat: number;
  openedLabel: string;
};

export type PosRecentSale = {
  id: string;
  receiptNumber: string;
  total: number;
  paymentMethod: string;
  customerName: string | null;
  itemsCount: number;
  timeLabel: string;
};

export type SaleRow = {
  id: string;
  receiptNumber: string;
  createdLabel: string;
  dateKey: string;
  customerName: string | null;
  type: string;
  paymentMethod: string;
  mobileProvider: string | null;
  status: string;
  subtotal: number;
  discount: number;
  total: number;
  amountPaid: number;
  change: number;
  cashierName: string;
  notes: string | null;
  tableNumber: string | null;
  items: { name: string; quantity: number; unitPrice: number }[];
};
