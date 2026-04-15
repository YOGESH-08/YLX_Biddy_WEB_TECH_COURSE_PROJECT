import { apiFetch } from "@/lib/api";

export interface ProductOwner {
  _id?: string;
  name: string;
  email: string;
  regNo?: string;
  roomNo?: string;
  block?: string;
  phone?: string;
  campus?: string;
  upiId?: string;
  showUpiId?: boolean;
}

export interface InterestedUserDto {
  user: {
    _id?: string;
    name: string;
    email?: string;
    phone?: string;
    regNo?: string;
    roomNo?: string;
    block?: string;
    campus?: string;
  };
  createdAt: string;
}

export interface ApprovedInterestedUserDto {
  _id?: string;
  name: string;
  email?: string;
  phone?: string;
  regNo?: string;
  roomNo?: string;
  block?: string;
  campus?: string;
}

export interface BidHistoryUserDto {
  _id?: string;
  name: string;
  email?: string;
  phone?: string;
  regNo?: string;
  roomNo?: string;
  block?: string;
  campus?: string;
}

export interface BidHistoryDto {
  user: BidHistoryUserDto;
  amount: number;
  createdAt: string;
}

export interface ProductDto {
  _id: string;
  title: string;
  description: string;
  price: number;
  type: "buy" | "rent" | "bid";
  category?: string;
  condition?: "new" | "like-new" | "good" | "fair";
  status: "available" | "sold" | "rented";
  images?: string[];
  tags?: string[];
  pickupModes?: string[];
  quantity?: number;
  conditionRating?: number;
  featured?: boolean;
  isNegotiable?: boolean;
  acceptsReturns?: boolean;
  availableFrom?: string;
  locationNote?: string;
  specifications?: {
    brand?: string;
    model?: string;
    color?: string;
    warrantyMonths?: number;
  };
  bidEndTime?: string;
  currentBid?: number;
  rentDuration?: number;
  interestedUsers?: InterestedUserDto[];
  selectedInterestedUser?: ApprovedInterestedUserDto;
  bidHistory?: BidHistoryDto[];
  createdAt: string;
  owner: ProductOwner;
}

export interface CreateProductInput {
  title: string;
  description: string;
  price: number;
  type: "buy" | "rent" | "bid";
  category: string;
  condition: "new" | "like-new" | "good" | "fair";
  status?: "available" | "sold" | "rented";
  images: string[];
  tags: string[];
  pickupModes: string[];
  quantity: number;
  conditionRating: number;
  featured: boolean;
  isNegotiable: boolean;
  acceptsReturns: boolean;
  availableFrom?: string;
  locationNote?: string;
  specifications?: {
    brand?: string;
    model?: string;
    color?: string;
    warrantyMonths?: number;
  };
  bidEndTime?: string;
  rentDuration?: number;
}

export const productService = {
  getProducts: () => apiFetch<ProductDto[]>("/products"),
  getProductById: (id: string) => apiFetch<ProductDto>(`/products/${id}`),
  createProduct: (payload: CreateProductInput) =>
    apiFetch<ProductDto>("/products", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  replaceProduct: (id: string, payload: CreateProductInput) =>
    apiFetch<ProductDto>(`/products/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  patchProduct: (id: string, payload: Partial<CreateProductInput>) =>
    apiFetch<ProductDto>(`/products/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  deleteProduct: (id: string) =>
    apiFetch<{ message: string }>(`/products/${id}`, {
      method: "DELETE",
    }),
  placeBid: (id: string, amount: number) =>
    apiFetch<{ message: string; currentBid: number }>(`/products/${id}/bid`, {
      method: "POST",
      body: JSON.stringify({ amount }),
    }),
  confirmInterest: (id: string) =>
    apiFetch<{ message: string; position: number }>(`/products/${id}/buy`, {
      method: "POST",
    }),
  selectInterestedUser: (id: string, userId: string) =>
    apiFetch<{ message: string; product: ProductDto }>(`/products/${id}/select-interest`, {
      method: "PATCH",
      body: JSON.stringify({ userId }),
    }),
};
