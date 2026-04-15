import { create } from "zustand";
import { productService, type ProductDto } from "@/lib/product-service";
import { userService } from "@/lib/user-service";

export type ListingType = "BID" | "RENT" | "BUY";

export interface UserProfile {
  name: string;
  email: string;
  regNo?: string;
  block?: string;
  roomNo?: string;
  phone?: string;
  campus?: string;
  upiId?: string;
  showUpiId?: boolean;
}

export interface Listing {
  id: string;
  title: string;
  image: string;
  images: string[];
  price: number;
  type: ListingType;
  category?: string;
  condition?: "new" | "like-new" | "good" | "fair";
  status?: "available" | "sold" | "rented";
  description: string;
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
  seller: {
    name: string;
    email?: string;
    avatar: string;
    regNo?: string;
    roomNo?: string;
    block?: string;
    phone?: string;
    campus?: string;
    upiId?: string;
    showUpiId?: boolean;
  };
  currentBid?: number;
  endTime?: string;
  rentPrice?: number;
  rentUnit?: "hr" | "day";
  buyPrice?: number;
  isLive?: boolean;
  isLiked?: boolean;
  bids?: { bidder: string; amount: number; time: string }[];
  bidHistory?: {
    id?: string;
    name: string;
    email?: string;
    phone?: string;
    regNo?: string;
    roomNo?: string;
    block?: string;
    campus?: string;
    amount: number;
    createdAt: string;
  }[];
  interestedUserIds?: string[];
  interestedUsers?: {
    id?: string;
    name: string;
    email?: string;
    phone?: string;
    regNo?: string;
    roomNo?: string;
    block?: string;
    campus?: string;
    createdAt: string;
  }[];
  selectedInterestedUser?: {
    id?: string;
    name: string;
    email?: string;
    phone?: string;
    regNo?: string;
    roomNo?: string;
    block?: string;
    campus?: string;
  };
  createdAt?: string;
}

interface CreateListingInput {
  title: string;
  description: string;
  price: number;
  type: ListingType;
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

interface StoreState {
  listings: Listing[];
  userProfile: UserProfile | null;
  isLoading: boolean;
  isSaving: boolean;
  isProfileLoading: boolean;
  searchQuery: string;
  error: string | null;
  setSearchQuery: (value: string) => void;
  fetchListings: () => Promise<void>;
  fetchProfile: () => Promise<void>;
  createListing: (listing: CreateListingInput) => Promise<Listing>;
  placeBid: (id: string, amount: number, bidder: string) => Promise<void>;
  toggleLike: (id: string) => Promise<void>;
  setUserProfile: (profile: UserProfile) => Promise<void>;
  confirmInterest: (id: string, userId: string) => Promise<void>;
  syncLikedProducts: (likedIds: string[]) => void;
}

const defaultImage =
  "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=1200&auto=format&fit=crop";

const sellerAvatar = (name: string) =>
  `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=0f766e&color=ffffff`;

const mapProductToListing = (product: ProductDto, likedIds: string[] = []): Listing => ({
  id: product._id,
  title: product.title,
  image: product.images?.[0] || defaultImage,
  images: product.images || [],
  price: product.price,
  type: product.type.toUpperCase() as ListingType,
  category: product.category,
  condition: product.condition,
  status: product.status,
  description: product.description,
  tags: product.tags || [],
  pickupModes: product.pickupModes || [],
  quantity: product.quantity,
  conditionRating: product.conditionRating,
  featured: product.featured,
  isNegotiable: product.isNegotiable,
  acceptsReturns: product.acceptsReturns,
  availableFrom: product.availableFrom,
  locationNote: product.locationNote,
  specifications: product.specifications,
  seller: {
    name: product.owner?.name || "Anonymous Seller",
    email: product.owner?.email,
    avatar: sellerAvatar(product.owner?.name || "Seller"),
    regNo: product.owner?.regNo,
    roomNo: product.owner?.roomNo,
    block: product.owner?.block,
    phone: product.owner?.phone,
    campus: product.owner?.campus,
    upiId: product.owner?.upiId,
    showUpiId: product.owner?.showUpiId,
  },
  currentBid: product.type === "bid" ? product.currentBid || product.price : undefined,
  endTime: product.bidEndTime,
  rentPrice: product.type === "rent" ? product.price : undefined,
  rentUnit: product.type === "rent" ? "day" : undefined,
  buyPrice: product.type === "buy" ? product.price : undefined,
  isLive: product.type === "bid" ? !product.bidEndTime || new Date(product.bidEndTime).getTime() > Date.now() : false,
  isLiked: likedIds.includes(product._id),
  bids: (product.bidHistory || []).map((entry) => ({
    bidder: entry.user?.name || "Bidder",
    amount: entry.amount,
    time: entry.createdAt,
  })),
  bidHistory: (product.bidHistory || []).map((entry) => ({
    id: entry.user?._id,
    name: entry.user?.name || "Bidder",
    email: entry.user?.email,
    phone: entry.user?.phone,
    regNo: entry.user?.regNo,
    roomNo: entry.user?.roomNo,
    block: entry.user?.block,
    campus: entry.user?.campus,
    amount: entry.amount,
    createdAt: entry.createdAt,
  })),
  interestedUserIds: (product.interestedUsers || [])
    .map((entry) => entry.user?.email)
    .filter((value): value is string => Boolean(value)),
  interestedUsers: (product.interestedUsers || []).map((entry) => ({
    id: entry.user?._id,
    name: entry.user?.name || "Interested user",
    email: entry.user?.email,
    phone: entry.user?.phone,
    regNo: entry.user?.regNo,
    roomNo: entry.user?.roomNo,
    block: entry.user?.block,
    campus: entry.user?.campus,
    createdAt: entry.createdAt,
  })),
  selectedInterestedUser: product.selectedInterestedUser
    ? {
        id: product.selectedInterestedUser._id,
        name: product.selectedInterestedUser.name,
        email: product.selectedInterestedUser.email,
        phone: product.selectedInterestedUser.phone,
        regNo: product.selectedInterestedUser.regNo,
        roomNo: product.selectedInterestedUser.roomNo,
        block: product.selectedInterestedUser.block,
        campus: product.selectedInterestedUser.campus,
      }
    : undefined,
  createdAt: product.createdAt,
});

const mergeListing = (listings: Listing[], incoming: Listing) => {
  const existing = listings.find((item) => item.id === incoming.id);
  if (!existing) {
    return [incoming, ...listings];
  }
  return listings.map((item) => (item.id === incoming.id ? { ...existing, ...incoming } : item));
};

export const useStore = create<StoreState>((set, get) => ({
  listings: [],
  userProfile: null,
  isLoading: false,
  isSaving: false,
  isProfileLoading: false,
  searchQuery: "",
  error: null,

  setSearchQuery: (value) => set({ searchQuery: value }),

  fetchListings: async () => {
    set({ isLoading: true, error: null });
    try {
      const profile = get().userProfile;
      const likedIds = profile ? [] : [];
      const products = await productService.getProducts();
      set({
        listings: products.map((product) => mapProductToListing(product, likedIds)),
        isLoading: false,
      });
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : "Failed to load listings",
      });
      throw error;
    }
  },

  fetchProfile: async () => {
    set({ isProfileLoading: true, error: null });
    try {
      const profile = await userService.getProfile();
      const normalizedProfile: UserProfile = {
        name: profile.name,
        email: profile.email,
        regNo: profile.regNo,
        roomNo: profile.roomNo,
        block: profile.block,
        phone: profile.phone,
        campus: profile.campus,
        upiId: profile.upiId,
        showUpiId: profile.showUpiId,
      };
      const likedIds = (profile.likedProducts || []).map((item) =>
        typeof item === "string" ? item : item._id
      );
      set((state) => ({
        userProfile: normalizedProfile,
        isProfileLoading: false,
        listings: state.listings.map((listing) => ({
          ...listing,
          isLiked: likedIds.includes(listing.id),
        })),
      }));
    } catch (error) {
      set({ isProfileLoading: false });
      throw error;
    }
  },

  createListing: async (listing) => {
    set({ isSaving: true, error: null });
    try {
      const created = await productService.createProduct({
        title: listing.title,
        description: listing.description,
        price: listing.price,
        type: listing.type.toLowerCase() as "buy" | "rent" | "bid",
        category: listing.category,
        condition: listing.condition,
        status: listing.status,
        images: listing.images,
        tags: listing.tags,
        pickupModes: listing.pickupModes,
        quantity: listing.quantity,
        conditionRating: listing.conditionRating,
        featured: listing.featured,
        isNegotiable: listing.isNegotiable,
        acceptsReturns: listing.acceptsReturns,
        availableFrom: listing.availableFrom,
        locationNote: listing.locationNote,
        specifications: listing.specifications,
        bidEndTime: listing.bidEndTime,
        rentDuration: listing.rentDuration,
      });
      const mapped = mapProductToListing(created);
      set((state) => ({
        listings: mergeListing(state.listings, mapped),
        isSaving: false,
      }));
      return mapped;
    } catch (error) {
      set({
        isSaving: false,
        error: error instanceof Error ? error.message : "Failed to create listing",
      });
      throw error;
    }
  },

  placeBid: async (id, amount, bidder) => {
    const result = await productService.placeBid(id, amount);
    set((state) => ({
      listings: state.listings.map((item) =>
        item.id === id
          ? {
              ...item,
              currentBid: result.currentBid,
              bids: [{ bidder, amount: result.currentBid, time: new Date().toISOString() }, ...(item.bids || [])],
            }
          : item
      ),
    }));
  },

  toggleLike: async (id) => {
    const result = await userService.toggleLike(id);
    const likedIds = result.likedProducts.map((item) => item.toString());
    set((state) => ({
      listings: state.listings.map((item) => ({
        ...item,
        isLiked: likedIds.includes(item.id),
      })),
    }));
  },

  setUserProfile: async (profile) => {
    const updated = await userService.updateProfile(profile);
    set({
      userProfile: {
        name: updated.name,
        email: updated.email,
        regNo: updated.regNo,
        roomNo: updated.roomNo,
        block: updated.block,
        phone: updated.phone,
        campus: updated.campus,
        upiId: updated.upiId,
        showUpiId: updated.showUpiId,
      },
    });
  },

  confirmInterest: async (id, userId) => {
    const response = await productService.confirmInterest(id);
    set((state) => ({
      listings: state.listings.map((item) => {
        if (item.id !== id) {
          return item;
        }
        const queue = item.interestedUserIds || [];
        if (queue.includes(userId)) {
          return item;
        }
        return {
          ...item,
          interestedUserIds: [...queue, userId].slice(0, Math.max(response.position, queue.length + 1)),
        };
      }),
    }));
  },

  syncLikedProducts: (likedIds) =>
    set((state) => ({
      listings: state.listings.map((item) => ({
        ...item,
        isLiked: likedIds.includes(item.id),
      })),
    })),
}));
