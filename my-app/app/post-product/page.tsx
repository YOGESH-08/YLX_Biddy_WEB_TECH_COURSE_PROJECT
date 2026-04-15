"use client";

import { useEffect, useId, useState } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuthStore } from "@/store/auth";
import { useStore, type ListingType } from "@/store/useStore";
import toast from "react-hot-toast";

type Condition = "new" | "like-new" | "good" | "fair";
type ProductStatus = "available" | "sold" | "rented";
type PickupMode = "meetup" | "delivery" | "hostel-pickup";

type FormState = {
  title: string;
  description: string;
  price: string;
  type: ListingType;
  category: string;
  condition: Condition;
  status: ProductStatus;
  imageUrls: string;
  tags: string;
  quantity: string;
  conditionRating: string;
  bidEndTime: string;
  rentDuration: string;
  availableFrom: string;
  locationNote: string;
  brand: string;
  model: string;
  color: string;
  warrantyMonths: string;
  isNegotiable: boolean;
  acceptsReturns: boolean;
  featured: boolean;
  pickupModes: PickupMode[];
};

const INITIAL_FORM: FormState = {
  title: "",
  description: "",
  price: "",
  type: "BUY",
  category: "",
  condition: "good",
  status: "available",
  imageUrls: "",
  tags: "",
  quantity: "1",
  conditionRating: "4",
  bidEndTime: "",
  rentDuration: "",
  availableFrom: "",
  locationNote: "",
  brand: "",
  model: "",
  color: "",
  warrantyMonths: "",
  isNegotiable: false,
  acceptsReturns: false,
  featured: false,
  pickupModes: ["meetup"],
};

const typeOptions: { label: string; value: ListingType; description: string }[] = [
  { label: "Sell", value: "BUY", description: "Direct sale with a fixed price." },
  { label: "Rent", value: "RENT", description: "Timed rental with duration tracking." },
  { label: "Auction", value: "BID", description: "Live bidding with an end time." },
];

const conditionOptions: Condition[] = ["new", "like-new", "good", "fair"];
const pickupOptions: { label: string; value: PickupMode }[] = [
  { label: "Campus meetup", value: "meetup" },
  { label: "Delivery", value: "delivery" },
  { label: "Hostel pickup", value: "hostel-pickup" },
];

const parseList = (value: string) =>
  value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

const digitsOnly = (value: string) => value.replace(/[^\d]/g, "");

const clampIntegerInput = (value: string, options?: { min?: number; max?: number }) => {
  const cleaned = digitsOnly(value);
  if (!cleaned) {
    return "";
  }

  const parsed = Number(cleaned);
  if (!Number.isFinite(parsed)) {
    return "";
  }

  const min = options?.min ?? parsed;
  const max = options?.max ?? parsed;
  return String(Math.min(Math.max(parsed, min), max));
};

const looksLikeDirectImage = (value: string) => {
  const firstUrl = parseList(value)[0];
  if (!firstUrl) return false;
  return /^https?:\/\/.+\.(png|jpg|jpeg|webp|gif|avif)(\?.*)?$/i.test(firstUrl);
};

function FieldLabel({
  htmlFor,
  children,
  required = false,
}: {
  htmlFor: string;
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <label htmlFor={htmlFor} className="mb-2 block text-sm font-semibold text-foreground">
      {children}
      {required ? <span className="ml-1 text-destructive">*</span> : null}
    </label>
  );
}

export default function PostProductPage() {
  const router = useRouter();
  const createListing = useStore((state) => state.createListing);
  const userProfile = useStore((state) => state.userProfile);
  const isSaving = useStore((state) => state.isSaving);
  const { isAuthenticated, isLoading } = useAuthStore();
  const [formData, setFormData] = useState<FormState>(INITIAL_FORM);
  const formId = useId();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/sign-in");
    }
  }, [isAuthenticated, isLoading, router]);

  if (!isAuthenticated) {
    return null;
  }

  const togglePickupMode = (mode: PickupMode) => {
    setFormData((prev) => ({
      ...prev,
      pickupModes: prev.pickupModes.includes(mode)
        ? prev.pickupModes.filter((item) => item !== mode)
        : [...prev.pickupModes, mode],
    }));
  };

  const validateForm = () => {
    if (formData.title.trim().length < 5) {
      toast.error("Title must be at least 5 characters.");
      return false;
    }
    if (formData.description.trim().length < 20) {
      toast.error("Description must be at least 20 characters.");
      return false;
    }
    if (!formData.category.trim()) {
      toast.error("Category is required.");
      return false;
    }
    if (!formData.price || Number(formData.price) <= 0) {
      toast.error("Price must be greater than 0.");
      return false;
    }
    if (!formData.quantity || Number(formData.quantity) <= 0) {
      toast.error("Quantity must be at least 1.");
      return false;
    }
    if (Number(formData.conditionRating) < 1 || Number(formData.conditionRating) > 5) {
      toast.error("Condition rating must be between 1 and 5.");
      return false;
    }
    if (parseList(formData.imageUrls).length === 0) {
      toast.error("Add at least one image URL.");
      return false;
    }
    if (!looksLikeDirectImage(formData.imageUrls)) {
      toast.error("Use a direct image link ending in .jpg, .png, .webp and not a product page URL.");
      return false;
    }
    if (formData.pickupModes.length === 0) {
      toast.error("Select at least one pickup mode.");
      return false;
    }
    if (formData.type === "BID" && !formData.bidEndTime) {
      toast.error("Auction listings need an end time.");
      return false;
    }
    if (formData.type === "RENT" && (!formData.rentDuration || Number(formData.rentDuration) <= 0)) {
      toast.error("Rental listings need a valid duration.");
      return false;
    }
    return true;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!validateForm()) return;

    if (!userProfile) {
      toast.error("Please complete your profile first.");
      router.push("/create-profile");
      return;
    }

    try {
      await createListing({
        title: formData.title.trim(),
        description: formData.description.trim(),
        price: Number(formData.price),
        type: formData.type,
        category: formData.category.trim(),
        condition: formData.condition,
        status: formData.status,
        images: parseList(formData.imageUrls),
        tags: parseList(formData.tags),
        pickupModes: formData.pickupModes,
        quantity: Number(formData.quantity),
        conditionRating: Number(formData.conditionRating),
        featured: formData.featured,
        isNegotiable: formData.isNegotiable,
        acceptsReturns: formData.acceptsReturns,
        availableFrom: formData.availableFrom || undefined,
        locationNote: formData.locationNote.trim() || undefined,
        specifications: {
          brand: formData.brand.trim() || undefined,
          model: formData.model.trim() || undefined,
          color: formData.color.trim() || undefined,
          warrantyMonths: formData.warrantyMonths ? Number(formData.warrantyMonths) : undefined,
        },
        bidEndTime: formData.type === "BID" ? formData.bidEndTime || undefined : undefined,
        rentDuration: formData.type === "RENT" ? Number(formData.rentDuration) : undefined,
      });

      toast.success("Listing published successfully.");
      setFormData(INITIAL_FORM);
      router.push("/");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to publish listing.");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto max-w-4xl px-4 py-10 md:px-6">
        <div className="mb-8 space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Post a New Listing</h1>
          <p className="max-w-3xl text-muted-foreground">
            Fill the required details first. Required fields are marked with an asterisk.
          </p>
        </div>

        <Card className="border-border/70 bg-white/90 shadow-sm">
          <CardHeader>
            <CardTitle className="text-2xl">Listing details</CardTitle>
            <CardDescription>
              Use a direct image URL, clear title, honest description, and the right type for your item.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <FieldLabel htmlFor={`${formId}-title`} required>
                    Title
                  </FieldLabel>
                  <Input
                    id={`${formId}-title`}
                    value={formData.title}
                    required
                    placeholder="Cycle, laptop, calculator..."
                    onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
                  />
                </div>
                <div>
                  <FieldLabel htmlFor={`${formId}-category`} required>
                    Category
                  </FieldLabel>
                  <Input
                    id={`${formId}-category`}
                    value={formData.category}
                    required
                    placeholder="Transport, electronics, books..."
                    onChange={(e) => setFormData((prev) => ({ ...prev, category: e.target.value }))}
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-border/80 bg-muted/20 p-4">
                <p className="mb-3 text-sm font-semibold text-foreground">
                  Listing type <span className="text-destructive">*</span>
                </p>
                <div className="grid gap-3 md:grid-cols-3">
                  {typeOptions.map((option) => (
                    <label
                      key={option.value}
                      className={`cursor-pointer rounded-2xl border p-4 transition ${
                        formData.type === option.value ? "border-primary bg-primary/10 ring-2 ring-primary/20" : "border-border bg-white"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="radio"
                          name={`${formId}-listingType`}
                          checked={formData.type === option.value}
                          onChange={() => setFormData((prev) => ({ ...prev, type: option.value }))}
                          className="mt-1"
                        />
                        <div>
                          <p className="font-semibold">{option.label}</p>
                          <p className="text-sm text-muted-foreground">{option.description}</p>
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div className="grid gap-5 md:grid-cols-3">
                <div>
                  <FieldLabel htmlFor={`${formId}-price`} required>
                    Price
                  </FieldLabel>
                  <Input
                    id={`${formId}-price`}
                    type="number"
                    min="1"
                    required
                    value={formData.price}
                    placeholder="6000"
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        price: clampIntegerInput(e.target.value, { min: 1 }),
                      }))
                    }
                  />
                </div>
                <div>
                  <FieldLabel htmlFor={`${formId}-quantity`} required>
                    Quantity
                  </FieldLabel>
                  <Input
                    id={`${formId}-quantity`}
                    type="number"
                    min="1"
                    required
                    value={formData.quantity}
                    placeholder="1"
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        quantity: clampIntegerInput(e.target.value, { min: 1 }),
                      }))
                    }
                  />
                </div>
                <div>
                  <FieldLabel htmlFor={`${formId}-condition-rating`} required>
                    Condition rating
                  </FieldLabel>
                  <Input
                    id={`${formId}-condition-rating`}
                    type="number"
                    min="1"
                    max="5"
                    required
                    value={formData.conditionRating}
                    placeholder="4"
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        conditionRating: clampIntegerInput(e.target.value, { min: 1, max: 5 }),
                      }))
                    }
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-border/80 bg-muted/20 p-4">
                <p className="mb-3 text-sm font-semibold text-foreground">
                  Condition <span className="text-destructive">*</span>
                </p>
                <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
                  {conditionOptions.map((option) => (
                    <label key={option} className="flex cursor-pointer items-center gap-2 rounded-xl border bg-white px-3 py-2">
                      <input
                        type="radio"
                        name={`${formId}-condition`}
                        checked={formData.condition === option}
                        onChange={() => setFormData((prev) => ({ ...prev, condition: option }))}
                      />
                      <span className="capitalize">{option}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <FieldLabel htmlFor={`${formId}-description`} required>
                  Description
                </FieldLabel>
                <textarea
                  id={`${formId}-description`}
                  rows={5}
                  required
                  placeholder="Describe condition, accessories, handoff details, and any useful notes."
                  value={formData.description}
                  onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                  className="flex min-h-[140px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                />
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <FieldLabel htmlFor={`${formId}-images`} required>
                    Image URLs
                  </FieldLabel>
                  <Input
                    id={`${formId}-images`}
                    value={formData.imageUrls}
                    required
                    placeholder="https://example.com/product.jpg"
                    onChange={(e) => setFormData((prev) => ({ ...prev, imageUrls: e.target.value }))}
                  />
                  <p className="mt-2 text-xs text-muted-foreground">
                    Use direct image links only. Product page links will not work.
                  </p>
                </div>
                <div>
                  <FieldLabel htmlFor={`${formId}-tags`}>Tags</FieldLabel>
                  <Input
                    id={`${formId}-tags`}
                    value={formData.tags}
                    placeholder="cycle, hero, black"
                    onChange={(e) => setFormData((prev) => ({ ...prev, tags: e.target.value }))}
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-border/80 bg-muted/20 p-4">
                <p className="mb-3 text-sm font-semibold text-foreground">
                  Pickup modes <span className="text-destructive">*</span>
                </p>
                <div className="grid gap-3 md:grid-cols-3">
                  {pickupOptions.map((option) => (
                    <label key={option.value} className="flex cursor-pointer items-center gap-2 rounded-xl border bg-white px-3 py-2">
                      <input
                        type="checkbox"
                        checked={formData.pickupModes.includes(option.value)}
                        onChange={() => togglePickupMode(option.value)}
                      />
                      <span>{option.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-3">
                <label className="flex items-center gap-2 rounded-xl border bg-muted/20 px-3 py-3">
                  <input
                    type="checkbox"
                    checked={formData.isNegotiable}
                    onChange={(e) => setFormData((prev) => ({ ...prev, isNegotiable: e.target.checked }))}
                  />
                  <span>Negotiable price</span>
                </label>
                <label className="flex items-center gap-2 rounded-xl border bg-muted/20 px-3 py-3">
                  <input
                    type="checkbox"
                    checked={formData.acceptsReturns}
                    onChange={(e) => setFormData((prev) => ({ ...prev, acceptsReturns: e.target.checked }))}
                  />
                  <span>Accept returns</span>
                </label>
                <label className="flex items-center gap-2 rounded-xl border bg-muted/20 px-3 py-3">
                  <input
                    type="checkbox"
                    checked={formData.featured}
                    onChange={(e) => setFormData((prev) => ({ ...prev, featured: e.target.checked }))}
                  />
                  <span>Featured listing</span>
                </label>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <FieldLabel htmlFor={`${formId}-available-from`}>Available from</FieldLabel>
                  <Input
                    id={`${formId}-available-from`}
                    type="datetime-local"
                    value={formData.availableFrom}
                    onChange={(e) => setFormData((prev) => ({ ...prev, availableFrom: e.target.value }))}
                  />
                </div>
                <div>
                  <FieldLabel htmlFor={`${formId}-location-note`}>Pickup note</FieldLabel>
                  <Input
                    id={`${formId}-location-note`}
                    value={formData.locationNote}
                    placeholder="Men's hostel gate"
                    onChange={(e) => setFormData((prev) => ({ ...prev, locationNote: e.target.value }))}
                  />
                </div>
              </div>

              {formData.type === "BID" ? (
                <div>
                  <FieldLabel htmlFor={`${formId}-bid-end`} required>
                    Auction end time
                  </FieldLabel>
                  <Input
                    id={`${formId}-bid-end`}
                    type="datetime-local"
                    required
                    value={formData.bidEndTime}
                    onChange={(e) => setFormData((prev) => ({ ...prev, bidEndTime: e.target.value }))}
                  />
                </div>
              ) : null}

              {formData.type === "RENT" ? (
                <div>
                  <FieldLabel htmlFor={`${formId}-rent-duration`} required>
                    Rent duration in days
                  </FieldLabel>
                  <Input
                    id={`${formId}-rent-duration`}
                    type="number"
                    min="1"
                    required
                    value={formData.rentDuration}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        rentDuration: clampIntegerInput(e.target.value, { min: 1 }),
                      }))
                    }
                  />
                </div>
              ) : null}

              <div className="grid gap-5 md:grid-cols-4">
                <div>
                  <FieldLabel htmlFor={`${formId}-brand`}>Brand</FieldLabel>
                  <Input
                    id={`${formId}-brand`}
                    value={formData.brand}
                    placeholder="Hero"
                    onChange={(e) => setFormData((prev) => ({ ...prev, brand: e.target.value }))}
                  />
                </div>
                <div>
                  <FieldLabel htmlFor={`${formId}-model`}>Model</FieldLabel>
                  <Input
                    id={`${formId}-model`}
                    value={formData.model}
                    placeholder="Scout 26T"
                    onChange={(e) => setFormData((prev) => ({ ...prev, model: e.target.value }))}
                  />
                </div>
                <div>
                  <FieldLabel htmlFor={`${formId}-color`}>Color</FieldLabel>
                  <Input
                    id={`${formId}-color`}
                    value={formData.color}
                    placeholder="Black"
                    onChange={(e) => setFormData((prev) => ({ ...prev, color: e.target.value }))}
                  />
                </div>
                <div>
                  <FieldLabel htmlFor={`${formId}-warranty`}>Warranty months</FieldLabel>
                  <Input
                    id={`${formId}-warranty`}
                    type="number"
                    min="0"
                    value={formData.warrantyMonths}
                    placeholder="0"
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        warrantyMonths: clampIntegerInput(e.target.value, { min: 0 }),
                      }))
                    }
                  />
                </div>
              </div>

              <div>
                <FieldLabel htmlFor={`${formId}-status`}>Status</FieldLabel>
                <select
                  id={`${formId}-status`}
                  value={formData.status}
                  onChange={(e) => setFormData((prev) => ({ ...prev, status: e.target.value as ProductStatus }))}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="available">Available</option>
                  <option value="sold">Sold</option>
                  <option value="rented">Rented</option>
                </select>
              </div>

              <Button
                type="submit"
                className="w-full bg-primary text-primary-foreground shadow-md hover:bg-primary/90"
                disabled={isSaving}
              >
                {isSaving ? "Publishing..." : "Publish listing"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
