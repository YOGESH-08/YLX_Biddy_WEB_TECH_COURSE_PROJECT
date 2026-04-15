'use client';

import { useState } from 'react';
import { useAuthStore } from '@/store/auth';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { Navbar } from '@/components/Navbar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export default function SignUpPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    roomNo: '',
    block: '',
    campus: 'Vellore',
  });

  const { register, isLoading } = useAuthStore();
  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const validate = () => {
    if (!formData.name.trim()) {
      toast.error('Name is required');
      return false;
    }
    if (!formData.email.endsWith('@vitstudent.ac.in')) {
      toast.error('Please use your VIT student email');
      return false;
    }
    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return false;
    }
    if (!/^\d{10}$/.test(formData.phone)) {
      toast.error('Phone number must be exactly 10 digits');
      return false;
    }
    if (!formData.roomNo.trim() || !formData.block.trim()) {
      toast.error('Hostel block and room number are required');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      await register(formData);
      toast.success('Account created successfully');
      router.push('/');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container grid min-h-[calc(100vh-4rem)] items-center gap-8 px-4 py-10 md:grid-cols-[0.95fr_1.05fr] md:px-6">
        <div className="space-y-6">
          <p className="text-sm font-medium uppercase tracking-[0.24em] text-primary">Create your account</p>
          <h1 className="font-heading text-4xl font-bold tracking-tight">Join a cleaner campus marketplace built for student trust.</h1>
          <p className="max-w-xl text-muted-foreground">
            Sign up once and you can bid in auctions, save listings, post items, and share contact details only when interest is confirmed.
          </p>
        </div>

        <Card className="border-border/70 bg-white/85 shadow-xl shadow-slate-900/5">
          <CardHeader>
            <CardTitle className="text-2xl">Create your account</CardTitle>
            <CardDescription>Use your VIT email and complete the core hostel details.</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={handleSubmit}>
              <Input name="name" placeholder="Full name" value={formData.name} onChange={handleChange} required />
              <Input name="email" type="email" placeholder="name@vitstudent.ac.in" value={formData.email} onChange={handleChange} required />
              <div className="grid gap-4 md:grid-cols-2">
                <Input name="phone" type="tel" placeholder="10-digit phone" value={formData.phone} onChange={handleChange} required />
                <select
                  name="campus"
                  value={formData.campus}
                  onChange={handleChange}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="Vellore">Vellore</option>
                  <option value="Chennai">Chennai</option>
                  <option value="AP">AP</option>
                  <option value="Bhopal">Bhopal</option>
                </select>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <Input name="block" placeholder="Hostel block" value={formData.block} onChange={handleChange} required />
                <Input name="roomNo" placeholder="Room number" value={formData.roomNo} onChange={handleChange} required />
              </div>
              <Input name="password" type="password" placeholder="Password" value={formData.password} onChange={handleChange} required />
              <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading ? 'Creating account...' : 'Sign up'}
              </Button>
            </form>

            <div className="mt-6 text-center text-sm">
              <p className="text-muted-foreground">
                Already have an account?{' '}
                <Link href="/sign-in" className="font-semibold text-primary hover:underline">
                  Sign in
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
