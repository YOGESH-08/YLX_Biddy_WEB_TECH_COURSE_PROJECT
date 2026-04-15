"use client";

import Link from "next/link";
import { ShoppingBag, User, Search, Menu, X, PlusCircle, Heart, LogOut } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { useState } from "react";
import { useAuthStore } from "@/store/auth";
import { useStore } from "@/store/useStore";

export function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { isAuthenticated, user, logout } = useAuthStore();
  const searchQuery = useStore((state) => state.searchQuery);
  const setSearchQuery = useStore((state) => state.setSearchQuery);

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border/70 bg-background/90 backdrop-blur-xl supports-backdrop-filter:bg-background/70">
      <div className="container flex h-16 items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-2">
          <Link href="/" className="flex items-center gap-2">
            <div className="rounded-full bg-primary p-1.5 shadow-lg shadow-primary/20">
              <ShoppingBag className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold tracking-tight font-heading text-foreground">
              YLX-Biddy
            </span>
          </Link>
        </div>

        <div className="mx-6 hidden max-w-md flex-1 items-center justify-center md:flex">
          <div className="relative w-full">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search laptops, cycles, books..."
              className="w-full rounded-full border-border/70 bg-white/80 pl-9 shadow-sm transition-colors focus:bg-background"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Link href="/post-product" className="hidden md:flex">
            <Button variant="outline" size="sm" className="gap-2">
              <PlusCircle className="h-4 w-4" /> Post Product
            </Button>
          </Link>
          <Link href="/wishlist" className="hidden md:flex">
            <Button variant="ghost" size="icon">
              <Heart className="h-5 w-5" />
            </Button>
          </Link>

          <Button variant="ghost" size="icon" className="md:hidden" onClick={toggleMenu}>
            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>

          <div className="hidden items-center gap-4 md:flex">
            {isAuthenticated ? (
              <>
                <Link href="/profile">
                  <Button variant="ghost" size="icon">
                    <User className="h-5 w-5" />
                    <span className="sr-only">Account</span>
                  </Button>
                </Link>
                <Link href="/profile">
                  <Avatar className="h-8 w-8 cursor-pointer transition-all hover:ring-2 hover:ring-primary">
                    <AvatarImage
                      src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || "User")}&background=0f766e&color=ffffff`}
                      alt={user?.name || "User"}
                    />
                    <AvatarFallback>{user?.name?.[0] || "U"}</AvatarFallback>
                  </Avatar>
                </Link>
                <Button variant="ghost" size="icon" onClick={() => logout()}>
                  <LogOut className="h-5 w-5" />
                  <span className="sr-only">Sign out</span>
                </Button>
              </>
            ) : (
              <div className="flex gap-2">
                <Link href="/sign-in">
                  <Button variant="ghost">Sign In</Button>
                </Link>
                <Link href="/sign-up">
                  <Button>Sign Up</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {isMenuOpen && (
        <div className="absolute left-0 top-16 flex w-full flex-col gap-4 border-b bg-background p-4 shadow-lg animate-in slide-in-from-top-5 md:hidden">
          <div className="relative w-full">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search..."
              className="w-full pl-9"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </div>
          <Link href="/post-product" onClick={() => setIsMenuOpen(false)}>
            <Button className="w-full justify-start gap-2" variant="secondary">
              <PlusCircle className="h-4 w-4" /> Post an Ad
            </Button>
          </Link>
          <Link href="/wishlist" onClick={() => setIsMenuOpen(false)}>
            <Button className="w-full justify-start gap-2" variant="ghost">
              <Heart className="h-4 w-4" /> My Wishlist
            </Button>
          </Link>
          <Link href="/profile" onClick={() => setIsMenuOpen(false)}>
            <Button className="w-full justify-start gap-2" variant="ghost">
              <User className="h-4 w-4" /> My Profile
            </Button>
          </Link>
          {!isAuthenticated ? (
            <div className="mt-2 flex flex-col gap-2">
              <Link href="/sign-in" onClick={() => setIsMenuOpen(false)}>
                <Button className="w-full" variant="outline">Sign In</Button>
              </Link>
              <Link href="/sign-up" onClick={() => setIsMenuOpen(false)}>
                <Button className="w-full">Sign Up</Button>
              </Link>
            </div>
          ) : (
            <Button
              className="w-full justify-start gap-2"
              variant="outline"
              onClick={() => {
                logout().finally(() => setIsMenuOpen(false));
              }}
            >
              <LogOut className="h-4 w-4" /> Sign Out
            </Button>
          )}
        </div>
      )}
    </nav>
  );
}
