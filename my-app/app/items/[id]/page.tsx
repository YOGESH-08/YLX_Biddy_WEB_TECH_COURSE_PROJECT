"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useStore } from "@/store/useStore";
import { useAuthStore } from "@/store/auth";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Clock, CheckCircle2, MapPin, Share2, Heart, Flag, Lock, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import toast from "react-hot-toast";
import { SafeListingImage } from "@/components/SafeListingImage";

export default function ItemPage() {
  const params = useParams();
  const router = useRouter();
  const listingId = params.id as string;
  const { user, isAuthenticated } = useAuthStore();
  const listings = useStore((state) => state.listings);
  const fetchListings = useStore((state) => state.fetchListings);
  const toggleLike = useStore((state) => state.toggleLike);
  const placeBid = useStore((state) => state.placeBid);
  const confirmInterest = useStore((state) => state.confirmInterest);
  const userProfile = useStore((state) => state.userProfile);
  const isLoading = useStore((state) => state.isLoading);

  const listing = listings.find((item) => item.id === listingId);
  const [bidAmount, setBidAmount] = useState<string>("");
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!listing && listings.length === 0) {
      fetchListings().catch(() => undefined);
    }
  }, [fetchListings, listing, listings.length]);

  useEffect(() => {
    if (listing?.type !== "BID" || !listing.endTime) {
      return;
    }

    const timer = setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => clearInterval(timer);
  }, [listing?.endTime, listing?.type]);

  const userEmail = user?.email || "";
  const isOwner = listing?.seller.email === user?.email;
  const interestedUserIds = listing?.interestedUserIds || [];
  const isInterested = interestedUserIds.includes(userEmail);
  const isSelectedCustomer = listing?.selectedInterestedUser?.email === user?.email;
  const queueLength = interestedUserIds.length;
  const isQueueFull = queueLength >= 5;

  const showContact = useMemo(() => {
    if (listing?.type === "BID") {
      return Boolean(isOwner || listing?.bids?.some((bid) => bid.bidder === user?.name));
    }
    return Boolean(isOwner || isSelectedCustomer);
  }, [isOwner, isSelectedCustomer, listing?.bids, listing?.type, user?.name]);
  const showUpi = Boolean(showContact && listing?.seller.showUpiId && listing?.seller.upiId);

  const minimumBid = (listing?.currentBid || 0) + 50;
  let timeLeft = "";
  if (listing?.endTime && listing.type === "BID") {
    const distance = new Date(listing.endTime).getTime() - now;
    if (distance <= 0) {
      timeLeft = "Auction ended";
    } else {
      const hours = Math.floor(distance / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      timeLeft = `${hours}h ${minutes}m left`;
    }
  }

  if (isLoading && !listing) {
    return <div className="flex min-h-screen items-center justify-center">Loading...</div>;
  }

  if (!listing) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <div className="flex flex-1 items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold">Item not found</h1>
            <Link href="/">
              <Button className="mt-4">Go Back Home</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleBid = async () => {
    if (!isAuthenticated) {
      toast.error("Please sign in to place a bid");
      router.push("/sign-in");
      return;
    }
    if (!userProfile) {
      toast.error("Please complete your profile first");
      router.push("/create-profile");
      return;
    }
    const nextBid = Number(bidAmount || minimumBid);
    if (nextBid <= (listing.currentBid || 0)) {
      toast.error("Bid must be higher than current bid");
      return;
    }

    try {
      await placeBid(listing.id, nextBid, user?.name || "Anonymous");
      toast.success("Bid placed successfully");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to place bid");
    }
  };

  const handleConfirmInterest = async () => {
    if (!isAuthenticated) {
      router.push("/sign-in");
      return;
    }
    if (!userProfile) {
      router.push("/create-profile");
      return;
    }
    if (isQueueFull) {
      toast.error("Queue is full right now");
      return;
    }

    try {
      await confirmInterest(listing.id, userEmail);
      toast.success("Interest confirmed");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to confirm interest");
    }
  };

  const handleShareContact = async () => {
    const contactLines = [
      `Seller: ${listing.seller.name}`,
      `Phone: ${listing.seller.phone || "Not shared yet"}`,
      `Email: ${listing.seller.email || "Not shared yet"}`,
      `Block: ${listing.seller.block || "Not shared yet"}`,
      `Room: ${listing.seller.roomNo || "Not shared yet"}`,
      showUpi ? `UPI: ${listing.seller.upiId}` : null,
    ].filter(Boolean);

    const shareText = contactLines.join("\n");

    try {
      if (navigator.share) {
        await navigator.share({
          title: `${listing.title} contact`,
          text: shareText,
        });
        toast.success("Contact shared");
        return;
      }

      await navigator.clipboard.writeText(shareText);
      toast.success("Contact copied to clipboard");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to share contact");
    }
  };

  return (
    <div className="min-h-screen bg-background font-sans antialiased">
      <Navbar />

      <main className="container px-4 py-8 md:px-6 md:py-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
          <div className="space-y-4">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border bg-muted/20">
              <SafeListingImage
                src={listing.image}
                alt={listing.title}
                className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
              />
              <div className="absolute left-4 top-4 flex gap-2">
                <Badge
                  className="px-3 py-1 text-sm uppercase tracking-wider"
                  variant={listing.type === "BID" ? "default" : listing.type === "RENT" ? "secondary" : "success"}
                >
                  {listing.type === "BID" ? "Auction" : listing.type}
                </Badge>
              </div>
              <Button
                size="icon"
                variant="secondary"
                className="absolute right-4 top-4 rounded-full shadow-sm hover:bg-white"
                onClick={async () => {
                  await toggleLike(listing.id).catch(() => undefined);
                }}
              >
                <Heart className={cn("h-5 w-5", listing.isLiked ? "fill-red-500 text-red-500" : "text-gray-600")} />
              </Button>
            </div>
          </div>

          <div className="flex flex-col space-y-6">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <h1 className="text-3xl font-extrabold tracking-tight text-foreground md:text-4xl">{listing.title}</h1>
                {isSelectedCustomer ? (
                  <Badge variant="outline" className="border-emerald-600 text-emerald-600">
                    Approved Buyer/Renter
                  </Badge>
                ) : isInterested ? (
                  <Badge variant="outline" className="border-emerald-600 text-emerald-600">
                    Interest Confirmed
                  </Badge>
                ) : null}
              </div>
              <div className="flex flex-wrap items-center gap-3 text-muted-foreground">
                <span className="flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  {listing.seller.campus || "VIT Campus"}
                </span>
                <span className="flex items-center gap-1 text-xs">
                  <Users className="h-3 w-3" /> {queueLength} interested
                </span>
              </div>
            </div>

            <div className="space-y-6 rounded-3xl border border-border/60 bg-white/70 p-6">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                <div>
                  <p className="mb-1 text-sm font-medium text-muted-foreground">
                    {listing.type === "BID" ? "Current Highest Bid" : listing.type === "RENT" ? "Rental Rate" : "Asking Price"}
                  </p>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-black text-primary">
                      Rs {listing.type === "BID" ? listing.currentBid : listing.type === "RENT" ? listing.rentPrice : listing.price}
                    </span>
                    {listing.type === "RENT" ? (
                      <span className="text-lg font-medium text-muted-foreground">/{listing.rentUnit}</span>
                    ) : null}
                  </div>
                </div>
                {listing.type === "BID" ? (
                  <div className="text-right">
                    <p className="mb-1 text-sm font-medium text-muted-foreground">Time Remaining</p>
                    <p className="flex items-center justify-end gap-1 text-xl font-bold text-orange-600">
                      <Clock className="h-5 w-5" /> {timeLeft || "Calculating..."}
                    </p>
                  </div>
                ) : null}
              </div>

              {listing.type === "BID" ? (
                <div className="space-y-4">
                  {isOwner ? (
                    <div className="rounded-xl border border-yellow-500/20 bg-yellow-500/10 p-3 text-center text-sm font-medium text-yellow-700">
                      You are the owner of this listing.
                    </div>
                  ) : (
                    <div className="flex gap-3">
                      <div className="relative flex-1">
                        <span className="absolute left-3 top-2.5 text-muted-foreground">Rs</span>
                        <Input type="number" value={bidAmount} min={minimumBid} placeholder={minimumBid.toString()} onChange={(e) => setBidAmount(e.target.value)} className="pl-9 text-lg font-bold" />
                      </div>
                      <Button size="lg" className="flex-1 text-base" onClick={handleBid}>
                        Place Bid
                      </Button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  {isInterested ? (
                    <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-center">
                      <p className="flex items-center justify-center gap-2 text-sm font-medium text-emerald-600">
                        <CheckCircle2 className="h-5 w-5" /> {isSelectedCustomer ? "Approved by owner" : "Interest confirmed. Waiting for owner approval"}
                      </p>
                    </div>
                  ) : isQueueFull ? (
                    <div className="rounded-xl border border-destructive/20 bg-destructive/10 p-4 text-center text-sm text-destructive">
                      Queue is full. Please try again later.
                    </div>
                  ) : (
                    <Button size="lg" className="h-14 w-full rounded-xl text-lg" onClick={handleConfirmInterest}>
                      {!isAuthenticated ? "Sign In to Continue" : !userProfile ? "Complete Profile to Continue" : listing.type === "RENT" ? "Confirm Rent Interest" : "Confirm Purchase Interest"}
                    </Button>
                  )}
                </div>
              )}
            </div>

            <Card className="p-6">
              {!showContact ? (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-12 w-12 border">
                      <AvatarImage src={listing.seller.avatar} />
                      <AvatarFallback>{listing.seller.name[0]}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-lg font-bold leading-none">{listing.seller.name}</p>
                      <p className="mt-1 text-sm text-muted-foreground">Verified Student</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="mb-1 flex items-center justify-end gap-1 text-sm text-muted-foreground">
                      <Lock className="h-3 w-3" /> Details Hidden
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {listing.type === "BID" ? "Place a valid bid to view contact details" : "Wait for owner approval to view contact details"}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b pb-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-12 w-12 border ring-2 ring-primary ring-offset-2">
                        <AvatarImage src={listing.seller.avatar} />
                        <AvatarFallback>{listing.seller.name[0]}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-lg font-bold leading-none">{listing.seller.name}</p>
                        <p className="mt-1 text-sm font-medium text-emerald-600">Contact Revealed</p>
                      </div>
                    </div>
                    <Link href="/profile">
                      <Button variant="outline" size="sm">View Profile</Button>
                    </Link>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="rounded-lg bg-muted/40 p-3">
                      <p className="text-xs font-semibold uppercase text-muted-foreground">Phone Number</p>
                      <p className="mt-1 text-lg font-mono select-all">{listing.seller.phone || "Not shared yet"}</p>
                    </div>
                    <div className="rounded-lg bg-muted/40 p-3">
                      <p className="text-xs font-semibold uppercase text-muted-foreground">Email Address</p>
                      <p className="mt-1 break-all text-lg font-mono select-all">{listing.seller.email || "Not shared yet"}</p>
                    </div>
                    <div className="rounded-lg bg-muted/40 p-3">
                      <p className="text-xs font-semibold uppercase text-muted-foreground">Hostel Block</p>
                      <p className="mt-1 text-lg font-mono select-all">{listing.seller.block || "Not shared yet"}</p>
                    </div>
                    <div className="rounded-lg bg-muted/40 p-3">
                      <p className="text-xs font-semibold uppercase text-muted-foreground">Room No</p>
                      <p className="mt-1 text-lg font-mono select-all">{listing.seller.roomNo || "Not shared yet"}</p>
                    </div>
                    {showUpi ? (
                      <div className="rounded-lg bg-muted/40 p-3 md:col-span-2">
                        <p className="text-xs font-semibold uppercase text-muted-foreground">UPI ID</p>
                        <p className="mt-1 text-lg font-mono select-all">{listing.seller.upiId}</p>
                      </div>
                    ) : null}
                  </div>
                  <Button className="w-full" variant="secondary" onClick={handleShareContact}>
                    <Share2 className="mr-2 h-4 w-4" /> Share Contact
                  </Button>
                </div>
              )}
            </Card>

            <div className="max-w-none">
              <h3 className="text-xl font-bold">Description</h3>
              <p className="mt-3 leading-relaxed text-muted-foreground">{listing.description}</p>
            </div>

            <div className="flex gap-4 border-t pt-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Flag className="h-4 w-4" />
                <span>Report this ad</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
