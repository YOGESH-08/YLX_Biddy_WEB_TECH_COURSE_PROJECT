"use client";

import { useMemo } from "react";
import { useStore } from "@/store/useStore";
import { ListingCard } from "./ListingCard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "./ui/button";
import { Loader2, RefreshCw } from "lucide-react";

export function ListingsGrid() {
  const listings = useStore((state) => state.listings);
  const searchQuery = useStore((state) => state.searchQuery);
  const fetchListings = useStore((state) => state.fetchListings);
  const isLoading = useStore((state) => state.isLoading);
  const error = useStore((state) => state.error);

  const categories = [
    { value: "all", label: "All Items" },
    { value: "BID", label: "Auctions" },
    { value: "RENT", label: "Rentals" },
    { value: "BUY", label: "For Sale" },
    { value: "liked", label: "Liked Items" },
  ];

  const filteredListings = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return listings.filter((item) => {
      if (!query) {
        return true;
      }
      return [item.title, item.description, item.seller.name].some((field) =>
        field.toLowerCase().includes(query)
      );
    });
  }, [listings, searchQuery]);

  return (
    <section id="listings" className="bg-background py-12">
      <div className="container px-4 md:px-6">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-primary">Marketplace feed</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight">Fresh campus listings, ready to move.</h2>
            <p className="mt-2 max-w-2xl text-muted-foreground">
              Browse the latest student-posted items across auctions, rentals, and direct sale listings.
            </p>
          </div>
          <Button variant="outline" className="gap-2 self-start" onClick={() => fetchListings()}>
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            Refresh
          </Button>
        </div>
        {error ? (
          <div className="mb-6 rounded-2xl border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">
            {error}
          </div>
        ) : null}
        <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
          <Tabs defaultValue="all" className="w-full md:w-auto">
            <TabsList className="grid w-full grid-cols-2 gap-2 rounded-2xl bg-muted/70 p-1 md:w-[32rem] md:grid-cols-5">
              {categories.map((cat) => (
                <TabsTrigger key={cat.value} value={cat.value}>
                  {cat.label}
                </TabsTrigger>
              ))}
            </TabsList>

            <div className="mt-8">
              {categories.map((cat) => (
                <TabsContent key={cat.value} value={cat.value} className="mt-0">
                  <motion.div
                    layout
                    className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                  >
                    <AnimatePresence>
                      {filteredListings
                        .filter((item) => {
                          if (cat.value === "all") return true;
                          if (cat.value === "liked") return item.isLiked;
                          return item.type === cat.value;
                        })
                        .map((item) => (
                          <ListingCard key={item.id} listing={item} />
                        ))}
                    </AnimatePresence>
                  </motion.div>
                  {filteredListings.filter((item) => {
                    if (cat.value === "all") return true;
                    if (cat.value === "liked") return item.isLiked;
                    return item.type === cat.value;
                  }).length === 0 && (
                    <div className="rounded-3xl border border-dashed border-border/80 bg-white/70 py-20 text-center text-muted-foreground">
                      No listings found for this view.
                    </div>
                  )}
                </TabsContent>
              ))}
            </div>
          </Tabs>
        </div>
      </div>
    </section>
  );
}
