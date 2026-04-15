'use client';

import { Navbar } from '@/components/Navbar';
import { Hero } from '@/components/Hero';
import { ListingsGrid } from '@/components/ListingsGrid';

export default function Home() {
  return (
    <main className="min-h-screen bg-background font-sans antialiased selection:bg-primary/10 selection:text-primary">
      <Navbar />
      <Hero />
      <ListingsGrid />

      <footer className="border-t border-border/70 bg-white/70 py-6 md:px-8 md:py-0">
        <div className="container flex flex-col items-center justify-between gap-4 md:h-24 md:flex-row">
          <p className="text-balance text-center text-sm leading-loose text-muted-foreground md:text-left">
            Built for <strong>VIT Students</strong>. YLX-Biddy connects verified campus buyers, renters, and sellers.
          </p>
        </div>
      </footer>
    </main>
  );
}
