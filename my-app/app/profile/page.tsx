'use client';

import { useEffect, useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { useStore } from '@/store/useStore';
import { useAuthStore } from '@/store/auth';
import { ListingCard } from '@/components/ListingCard';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Phone, MapPin, Edit, LogOut, Package, Heart } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { productService } from '@/lib/product-service';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user: currentUser, isAuthenticated, logout, isLoading } = useAuthStore();
  const router = useRouter();
  const listings = useStore((state) => state.listings);
  const userProfile = useStore((state) => state.userProfile);
  const fetchListings = useStore((state) => state.fetchListings);
  const [updatingListingId, setUpdatingListingId] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/sign-in');
    }
  }, [isAuthenticated, isLoading, router]);

  if (!isAuthenticated) {
    return null;
  }

  const profile = {
    name: userProfile?.name || currentUser?.name || 'Guest User',
    email: userProfile?.email || currentUser?.email || 'No Email',
    avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(userProfile?.name || currentUser?.name || 'User')}&background=0f766e&color=ffffff`,
    phone: userProfile?.phone || currentUser?.phone || 'Not set',
    campus: userProfile?.campus || currentUser?.campus || 'Not set',
    regNo: userProfile?.regNo || currentUser?.regNo || 'Not set',
    block: userProfile?.block || currentUser?.block || 'Not set',
    roomNo: userProfile?.roomNo || currentUser?.roomNo || 'Not set',
    upiId: userProfile?.upiId || currentUser?.upiId || 'Not set',
    showUpiId: userProfile?.showUpiId || currentUser?.showUpiId || false,
  };

  const myListings = listings.filter((listing) => listing.seller.email === currentUser?.email);
  const likedItems = listings.filter((listing) => listing.isLiked);
  const myBids = listings.filter((listing) => listing.bids?.some((bid) => bid.bidder === profile.name));

  const updateListingStatus = async (listingId: string, status: 'sold' | 'rented' | 'available') => {
    setUpdatingListingId(listingId);
    try {
      await productService.patchProduct(listingId, { status });
      await fetchListings();
      toast.success(`Listing marked as ${status}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : `Failed to mark listing as ${status}`);
    } finally {
      setUpdatingListingId(null);
    }
  };

  const deleteListing = async (listingId: string) => {
    const confirmed = window.confirm('Delete this listing permanently? This cannot be undone.');
    if (!confirmed) {
      return;
    }

    setUpdatingListingId(listingId);
    try {
      await productService.deleteProduct(listingId);
      await fetchListings();
      toast.success('Listing deleted successfully');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to delete listing');
    } finally {
      setUpdatingListingId(null);
    }
  };

  const lockInterestedUser = async (listingId: string, userId: string) => {
    setUpdatingListingId(listingId);
    try {
      await productService.selectInterestedUser(listingId, userId);
      await fetchListings();
      toast.success('Customer locked successfully');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to lock customer');
    } finally {
      setUpdatingListingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="container px-4 py-10 md:px-6">
        <div className="flex flex-col gap-8 md:flex-row">
          <aside className="w-full md:w-80">
            <div className="rounded-3xl border bg-white/80 p-6 shadow-sm">
              <div className="flex flex-col items-center text-center">
                <Avatar className="mb-4 h-24 w-24 border-4 border-background shadow-lg">
                  <AvatarImage src={profile.avatar} />
                  <AvatarFallback>{profile.name[0]}</AvatarFallback>
                </Avatar>
                <h2 className="text-2xl font-bold">{profile.name}</h2>
                <p className="text-sm text-muted-foreground">{profile.email}</p>
                <p className="mt-2 rounded-full bg-muted px-3 py-1 text-xs font-mono">{profile.regNo}</p>

                <div className="mt-5 flex w-full gap-2">
                  <Button className="flex-1" variant="outline" onClick={() => router.push('/create-profile')}>
                    <Edit className="mr-2 h-4 w-4" /> Edit
                  </Button>
                  <Button
                    className="flex-1"
                    variant="destructive"
                    onClick={async () => {
                      await logout();
                      router.push('/');
                    }}
                  >
                    <LogOut className="mr-2 h-4 w-4" /> Sign Out
                  </Button>
                </div>
              </div>

              <div className="mt-6 space-y-4 border-t pt-6">
                <div className="flex items-center gap-3 text-sm">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span>{profile.phone}</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span>{profile.campus} Campus, {profile.block} {profile.roomNo}</span>
                </div>
                <div className="text-sm text-muted-foreground">
                  UPI visibility: {profile.showUpiId ? `On (${profile.upiId})` : 'Off'}
                </div>
              </div>
            </div>
          </aside>

          <div className="flex-1">
            <Tabs defaultValue="listings" className="w-full">
              <TabsList className="mb-6 grid w-full grid-cols-3 rounded-2xl bg-muted/70 p-1">
                <TabsTrigger value="listings">My Listings</TabsTrigger>
                <TabsTrigger value="activity">My Activity</TabsTrigger>
                <TabsTrigger value="liked">Liked Items</TabsTrigger>
              </TabsList>

              <TabsContent value="listings" className="mt-0">
                <h3 className="mb-4 flex items-center gap-2 text-xl font-semibold">
                  <Package className="h-5 w-5 text-primary" /> Your active listings
                </h3>
                {myListings.length > 0 ? (
                  <div className="grid grid-cols-1 gap-6">
                    {myListings.map((item) => (
                      <div key={item.id} className="rounded-3xl border bg-white/80 p-4 shadow-sm">
                        <ListingCard listing={item} />
                        <div className="mt-4 flex flex-wrap gap-3 rounded-2xl border border-border/70 bg-white p-4">
                          <Button
                            size="sm"
                            disabled={updatingListingId === item.id || item.status === 'sold'}
                            onClick={() => updateListingStatus(item.id, 'sold')}
                          >
                            Mark sold
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            disabled={updatingListingId === item.id || item.status === 'rented'}
                            onClick={() => updateListingStatus(item.id, 'rented')}
                          >
                            Mark rented
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={updatingListingId === item.id || item.status === 'available'}
                            onClick={() => updateListingStatus(item.id, 'available')}
                          >
                            Mark available
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            disabled={updatingListingId === item.id}
                            onClick={() => deleteListing(item.id)}
                          >
                            Delete listing
                          </Button>
                          <p className="self-center text-sm text-muted-foreground">
                            Current status: <span className="font-medium capitalize text-foreground">{item.status || 'available'}</span>
                          </p>
                        </div>
                        <div className="mt-4 rounded-2xl border border-border/70 bg-muted/20 p-4">
                          <h4 className="font-semibold">{item.type === 'BID' ? 'Bidders' : 'Interested users'}</h4>
                          {item.type === 'BID' ? (
                            item.bidHistory && item.bidHistory.length > 0 ? (
                              <div className="mt-3 grid gap-3 md:grid-cols-2">
                                {item.bidHistory.map((bidder, index) => (
                                  <div key={`${item.id}-bid-${bidder.email || bidder.name}-${index}`} className="rounded-xl border bg-white p-3 text-sm">
                                    <p className="font-semibold">{bidder.name}</p>
                                    <p className="break-all text-muted-foreground">{bidder.email || 'No email'}</p>
                                    <p className="text-muted-foreground">{bidder.phone || 'No phone'}</p>
                                    <p className="mt-1 font-semibold text-foreground">Bid amount: Rs {bidder.amount}</p>
                                    <p className="text-xs text-muted-foreground">
                                      Bid placed on {new Date(bidder.createdAt).toLocaleString()}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="mt-2 text-sm text-muted-foreground">No bids yet.</p>
                            )
                          ) : (
                            <>
                              {item.selectedInterestedUser ? (
                                <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm">
                                  <p className="font-semibold text-emerald-700">Approved customer</p>
                                  <p className="mt-1">{item.selectedInterestedUser.name}</p>
                                  <p className="break-all text-muted-foreground">{item.selectedInterestedUser.email || 'No email'}</p>
                                </div>
                              ) : null}
                              {item.interestedUsers && item.interestedUsers.length > 0 ? (
                                <div className="mt-3 grid gap-3 md:grid-cols-2">
                                  {item.interestedUsers.map((person) => (
                                    <div key={`${item.id}-${person.email || person.name}`} className="rounded-xl border bg-white p-3 text-sm">
                                      <p className="font-semibold">{person.name}</p>
                                      <p className="break-all text-muted-foreground">{person.email || 'No email'}</p>
                                      <p className="text-muted-foreground">{person.phone || 'No phone'}</p>
                                      <p className="text-xs text-muted-foreground">
                                        Interested on {new Date(person.createdAt).toLocaleString()}
                                      </p>
                                      <Button
                                        size="sm"
                                        className="mt-3"
                                        disabled={
                                          updatingListingId === item.id ||
                                          !person.id ||
                                          item.selectedInterestedUser?.id === person.id
                                        }
                                        onClick={() => person.id && lockInterestedUser(item.id, person.id)}
                                      >
                                        {item.selectedInterestedUser?.id === person.id ? 'Locked' : 'Lock customer'}
                                      </Button>
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <p className="mt-2 text-sm text-muted-foreground">No confirmed interest yet.</p>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-3xl border border-dashed bg-white/70 py-12 text-center text-muted-foreground">
                    You haven&apos;t posted any listings yet.
                  </div>
                )}
              </TabsContent>

              <TabsContent value="activity" className="mt-0">
                <h3 className="mb-4 text-xl font-semibold">Bids and confirmed interest</h3>
                {myBids.length > 0 ? (
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                    {myBids.map((item) => (
                      <ListingCard key={item.id} listing={item} />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-3xl border border-dashed bg-white/70 py-12 text-center text-muted-foreground">
                    You haven&apos;t interacted with any listings yet.
                  </div>
                )}
              </TabsContent>

              <TabsContent value="liked" className="mt-0">
                <h3 className="mb-4 flex items-center gap-2 text-xl font-semibold">
                  <Heart className="h-5 w-5 text-primary" /> Saved items
                </h3>
                {likedItems.length > 0 ? (
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                    {likedItems.map((item) => (
                      <ListingCard key={item.id} listing={item} />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-3xl border border-dashed bg-white/70 py-12 text-center text-muted-foreground">
                    No liked items yet.
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </main>
    </div>
  );
}
