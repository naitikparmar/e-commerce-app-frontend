export type UserRole = "admin" | "seller" | "customer";

export interface User {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  role: UserRole;
  imageUrl?: string | null;
  emailVerified?: boolean;
}

export interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  stockQty: number;
  category: string;
  imageUrl: string;
}

export interface ProductDetails extends Product {
  sellerId:
    | string
    | {
        _id: string;
        name: string;
        email: string;
        role?: UserRole;
      };
  createdAt: string;
  updatedAt: string;
}

export interface Order {
  _id: string;
  totalAmount: number;
  createdAt: string;
  items: Array<{
    productName: string;
    quantity: number;
    unitPrice: number;
  }>;
}

export interface CartItem {
  productId: string;
  quantity: number;
  unitPriceSnapshot: number;
}

export type ToastType = "success" | "error" | "info" | "warning";

export interface ToastMessage {
  id: string;
  message: string;
  type: ToastType;
}

export interface ModalState {
  isOpen: boolean;
  type: "danger" | "warning" | "info";
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm?: (() => void) | null;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationMeta;
}
