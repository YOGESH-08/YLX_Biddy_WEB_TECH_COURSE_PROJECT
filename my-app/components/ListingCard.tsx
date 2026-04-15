import { useState, useEffect } from "react";
import Link from "next/link";
import { Listing, useStore } from "@/store/useStore";
import { Card, CardContent, CardFooter } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Clock, Hammer, Heart, ShoppingCart } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { SafeListingImage } from "./SafeListingImage";

interface ListingCardProps {
  listing: Listing;
}

export function ListingCard({ listing }: ListingCardProps) {
  const [timeLeft, setTimeLeft] = useState<string>("");
  const toggleLike = useStore((state) => state.toggleLike);

  useEffect(() => {
    if (listing.type !== "BID" || !listing.endTime) {
      return;
    }

    const endTime = listing.endTime;
    const timer = setInterval(() => {
      const now = new Date().getTime();
      const end = new Date(endTime).getTime();
      const distance = end - now;

      if (distance < 0) {
        setTimeLeft("Ended");
        clearInterval(timer);
      } else {
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);
        setTimeLeft(`${hours}h ${minutes}m ${seconds}s`);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [listing.endTime, listing.type]);

  return (
    <motion.div whileHover={{ y: -5 }} transition={{ type: "spring", stiffness: 300 }}>
      <Link href={`/items/${listing.id}`} className="block h-full">
        <Card className="group flex h-full cursor-pointer flex-col overflow-hidden border-border/50 bg-card transition-all duration-300 hover:shadow-lg">
          <div className="relative aspect-[4/3] overflow-hidden">
            <SafeListingImage
              src={listing.image}
              alt={listing.title}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
            <div className="absolute right-3 top-3 flex gap-2">
              <Badge
                variant={listing.type === "BID" ? "default" : listing.type === "RENT" ? "secondary" : "success"}
                className="font-bold uppercase tracking-wide shadow-sm"
              >
                {listing.type === "BID" ? "Auction" : listing.type}
              </Badge>
              {listing.type === "BID" && listing.isLive ? (
                <Badge variant="destructive" className="animate-pulse shadow-sm">
                  LIVE
                </Badge>
              ) : null}
            </div>
            <Button
              size="icon"
              variant="ghost"
              onClick={async (e) => {
                e.preventDefault();
                e.stopPropagation();
                await toggleLike(listing.id).catch(() => undefined);
              }}
              className={cn(
                "absolute left-3 top-3 z-10 rounded-full transition-all backdrop-blur-sm",
                listing.isLiked
                  ? "bg-red-500/80 text-white opacity-100 hover:bg-red-600 hover:text-white"
                  : "bg-black/20 text-white opacity-0 group-hover:opacity-100 hover:bg-black/40 hover:text-white",
              )}
            >
              <Heart className={cn("h-5 w-5", listing.isLiked && "fill-current")} />
            </Button>
          </div>

          <CardContent className="flex-grow space-y-3 p-4">
            <h3 className="line-clamp-1 text-lg font-semibold transition-colors group-hover:text-primary">
              {listing.title}
            </h3>

            <p className="line-clamp-2 h-10 text-sm text-muted-foreground">
              {listing.description}
            </p>

            <div className="flex items-center gap-2 pt-2">
              <Avatar className="h-6 w-6">
                <AvatarImage src={listing.seller.avatar} />
                <AvatarFallback>{listing.seller.name[0]}</AvatarFallback>
              </Avatar>
              <span className="text-xs text-muted-foreground">
                Posted by <span className="font-medium text-foreground">{listing.seller.name}</span>
              </span>
            </div>
          </CardContent>

          <CardFooter className="mt-auto flex items-center justify-between border-t bg-muted/20 p-4 pt-0">
            <div className="flex flex-col">
              {listing.type === "BID" ? (
                <>
                  <span className="text-xs text-muted-foreground">Current Bid</span>
                  <span className="flex items-center gap-1 text-lg font-bold text-primary">
                    Rs {listing.currentBid}
                  </span>
                  <div className="mt-1 flex w-fit items-center gap-1 rounded-full bg-orange-100 px-2 py-0.5 text-xs font-medium text-orange-600 dark:bg-orange-900/30">
                    <Clock className="h-3 w-3" />
                    {timeLeft || "Loading..."}
                  </div>
                </>
              ) : null}
              {listing.type === "RENT" ? (
                <>
                  <span className="text-xs text-muted-foreground">Rate</span>
                  <span className="text-lg font-bold text-primary">
                    Rs {listing.rentPrice}
                    <span className="text-sm font-normal text-muted-foreground">/{listing.rentUnit}</span>
                  </span>
                </>
              ) : null}
              {listing.type === "BUY" ? (
                <>
                  <span className="text-xs text-muted-foreground">Price</span>
                  <span className="text-lg font-bold text-primary">Rs {listing.price}</span>
                </>
              ) : null}
            </div>

            <Button
              size="sm"
              variant={listing.type === "RENT" ? "secondary" : "default"}
              className="min-w-28"
            >
              {listing.type === "BID" ? <Hammer className="mr-2 h-4 w-4" /> : null}
              {listing.type === "RENT" ? <Clock className="mr-2 h-4 w-4" /> : null}
              {listing.type === "BUY" ? <ShoppingCart className="mr-2 h-4 w-4" /> : null}
              {listing.type === "BID" ? "Bid Now" : listing.type === "RENT" ? "Rent" : "Buy"}
            </Button>
          </CardFooter>
        </Card>
      </Link>
    </motion.div>
  );
}
