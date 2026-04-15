"use client";

import Link from "next/link";
import { useStore } from "@/store/useStore";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Heart } from "lucide-react";
import { ListingCard } from "@/components/ListingCard";

export default function WishlistPage() {
  const listings = useStore((state) => state.listings);
  const wishlistItems = listings.filter((item) => item.isLiked);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container px-4 py-8 md:px-6">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">My Wishlist</h1>
            <p className="mt-2 text-muted-foreground">Quick access to the listings you&apos;re keeping an eye on.</p>
          </div>
          <p className="text-sm text-muted-foreground">{wishlistItems.length} saved</p>
        </div>

        {wishlistItems.length === 0 ? (
          <div className="rounded-3xl border border-dashed bg-white/70 py-20 text-center">
            <div className="mb-4 inline-flex rounded-full bg-background p-4 shadow-sm">
              <Heart className="h-8 w-8 text-muted-foreground" />
            </div>
            <h2 className="text-xl font-semibold">Your wishlist is empty</h2>
            <p className="mx-auto mt-2 max-w-md text-muted-foreground">
              Save the listings you like so you can return to them quickly when you&apos;re ready.
            </p>
            <Link href="/">
              <Button className="mt-6">Explore Marketplace</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {wishlistItems.map((item) => (
              <ListingCard key={item.id} listing={item} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
