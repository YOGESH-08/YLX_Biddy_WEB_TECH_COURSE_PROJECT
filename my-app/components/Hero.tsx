"use client";

import { motion } from "framer-motion";
import { Button } from "./ui/button";
import { ArrowRight, Gavel, PackageCheck, ShieldCheck } from "lucide-react";
import Link from "next/link";

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-border/60 py-20 md:py-28">
      <div className="container relative z-10 px-4 md:px-6">
        <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr]">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-8"
          >
            <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary ring-1 ring-inset ring-primary/20">
              Trusted commerce for VIT students
            </span>
            <h1 className="text-4xl font-extrabold tracking-tight lg:text-6xl font-heading">
              Trade smarter on campus with
              <span className="mt-3 block text-primary">clean listings, live bids, and verified profiles.</span>
            </h1>
            <p className="max-w-2xl text-base leading-7 text-muted-foreground md:text-lg">
              Discover electronics, books, cycles, hostel essentials, and short-term rentals in one place.
              Every flow is designed for fast student-to-student handoff without the marketplace mess.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button
                size="lg"
                className="h-12 px-8 text-base shadow-lg shadow-primary/20"
                onClick={() =>
                  document
                    .getElementById("listings")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
              >
                Explore Listings
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Link href="/post-product">
                <Button
                  variant="outline"
                  size="lg"
                  className="h-12 px-8 border-border/80 bg-white/80 text-base backdrop-blur-sm"
                >
                  Post an Item
                </Button>
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-border/70 bg-white/70 p-4 shadow-sm">
                <Gavel className="h-5 w-5 text-primary" />
                <p className="mt-3 text-sm font-semibold">Live auctions</p>
                <p className="mt-1 text-sm text-muted-foreground">Real-time bidding for high-demand items.</p>
              </div>
              <div className="rounded-2xl border border-border/70 bg-white/70 p-4 shadow-sm">
                <PackageCheck className="h-5 w-5 text-primary" />
                <p className="mt-3 text-sm font-semibold">Buy or rent</p>
                <p className="mt-1 text-sm text-muted-foreground">Flexible flows for one-off sales and short-term use.</p>
              </div>
              <div className="rounded-2xl border border-border/70 bg-white/70 p-4 shadow-sm">
                <ShieldCheck className="h-5 w-5 text-primary" />
                <p className="mt-3 text-sm font-semibold">Verified identity</p>
                <p className="mt-1 text-sm text-muted-foreground">VIT mail gated sign-up and profile details.</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="relative"
          >
            <div className="rounded-[2rem] border border-border/70 bg-white/80 p-5 shadow-[0_30px_80px_-32px_rgba(15,23,42,0.3)] backdrop-blur">
              <div className="rounded-[1.5rem] bg-[linear-gradient(135deg,rgba(15,118,110,0.98),rgba(20,83,45,0.92))] p-6 text-white">
                <div className="flex items-center justify-between text-sm text-white/80">
                  <span>Trending on YLX-Biddy</span>
                  <span>Updated live</span>
                </div>
                <div className="mt-6 space-y-4">
                  <div className="rounded-2xl bg-white/10 p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-white/70">Auction</p>
                    <p className="mt-2 text-2xl font-bold">MacBook Air M2</p>
                    <p className="mt-1 text-sm text-white/80">Current bid Rs 41,500 with 7 students watching</p>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl bg-white/10 p-4">
                      <p className="text-xs uppercase tracking-[0.2em] text-white/70">Rental</p>
                      <p className="mt-2 text-lg font-semibold">DSA Textbook Set</p>
                      <p className="mt-1 text-sm text-white/80">Rs 120/day</p>
                    </div>
                    <div className="rounded-2xl bg-amber-300/20 p-4">
                      <p className="text-xs uppercase tracking-[0.2em] text-white/70">Direct Buy</p>
                      <p className="mt-2 text-lg font-semibold">Gaming Chair</p>
                      <p className="mt-1 text-sm text-white/80">Pickup from MH block</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="pointer-events-none absolute left-0 top-0 -z-10 h-full w-full overflow-hidden">
        <div className="absolute right-[5%] top-[-30%] h-[22rem] w-[22rem] rounded-full bg-emerald-500/12 blur-[110px]" />
        <div className="absolute bottom-[-15%] left-[5%] h-[18rem] w-[18rem] rounded-full bg-amber-400/18 blur-[90px]" />
      </div>
    </section>
  );
}
