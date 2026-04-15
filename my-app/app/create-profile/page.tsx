'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/store/useStore';
import { useAuthStore } from '@/store/auth';
import { Navbar } from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import toast from 'react-hot-toast';

export default function CreateProfile() {
  const { user, isAuthenticated, isLoading } = useAuthStore();
  const router = useRouter();
  const saveUserProfile = useStore((state) => state.setUserProfile);
  const userProfile = useStore((state) => state.userProfile);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    regNo: '',
    block: '',
    roomNo: '',
    phone: '',
    campus: 'Vellore',
    upiId: '',
    showUpiId: false,
  });

  useEffect(() => {
    setFormData({
      name: userProfile?.name || user?.name || '',
      email: userProfile?.email || user?.email || '',
      regNo: userProfile?.regNo || user?.regNo || '',
      block: userProfile?.block || user?.block || '',
      roomNo: userProfile?.roomNo || user?.roomNo || '',
      phone: userProfile?.phone || user?.phone || '',
      campus: userProfile?.campus || user?.campus || 'Vellore',
      upiId: userProfile?.upiId || user?.upiId || '',
      showUpiId: userProfile?.showUpiId || user?.showUpiId || false,
    });
  }, [user, userProfile]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/sign-in');
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return <div className="flex min-h-screen items-center justify-center">Loading...</div>;
  }

  if (!isAuthenticated) {
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.phone || !formData.block || !formData.roomNo) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);
    try {
      await saveUserProfile(formData);
      toast.success('Profile updated successfully');
      router.push('/profile');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to save profile');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto max-w-3xl px-4 py-10 md:px-6">
        <div className="mb-6 space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Complete Your Profile</h1>
          <p className="text-muted-foreground">Keep your contact and hostel details current so handoffs stay simple and reliable.</p>
        </div>

        <Card className="border-border/70 bg-white/85">
          <CardHeader>
            <CardTitle className="text-2xl">Profile details</CardTitle>
            <CardDescription>Your identity stays tied to your student account, while these details help with real handoffs.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <Input value={formData.name} disabled />
                <Input value={formData.email} disabled />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <Input
                  placeholder="Registration number"
                  value={formData.regNo}
                  onChange={(e) => setFormData({ ...formData, regNo: e.target.value })}
                />
                <select
                  value={formData.campus}
                  onChange={(e) => setFormData({ ...formData, campus: e.target.value })}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="Vellore">Vellore</option>
                  <option value="Chennai">Chennai</option>
                  <option value="AP">AP</option>
                  <option value="Bhopal">Bhopal</option>
                </select>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                <Input
                  placeholder="Phone number"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
                <Input
                  placeholder="Hostel block"
                  value={formData.block}
                  onChange={(e) => setFormData({ ...formData, block: e.target.value })}
                />
                <Input
                  placeholder="Room number"
                  value={formData.roomNo}
                  onChange={(e) => setFormData({ ...formData, roomNo: e.target.value })}
                />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <Input
                  placeholder="UPI ID"
                  value={formData.upiId}
                  onChange={(e) => setFormData({ ...formData, upiId: e.target.value })}
                />
                <label className="flex items-center gap-3 rounded-md border border-input bg-background px-3 py-2 text-sm">
                  <input
                    type="checkbox"
                    checked={formData.showUpiId}
                    onChange={(e) => setFormData({ ...formData, showUpiId: e.target.checked })}
                  />
                  <span>Show UPI ID to interested users</span>
                </label>
              </div>
              <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? 'Saving profile...' : userProfile ? 'Update Profile' : 'Create Profile'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
