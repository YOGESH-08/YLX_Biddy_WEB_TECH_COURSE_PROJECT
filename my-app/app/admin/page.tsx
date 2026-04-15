"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Navbar } from "@/components/Navbar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/auth";
import { adminService, type AdminUserDto } from "@/lib/admin-service";

export default function AdminPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading, login, logout } = useAuthStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [users, setUsers] = useState<AdminUserDto[]>([]);
  const [isFetchingUsers, setIsFetchingUsers] = useState(false);
  const [actionUserId, setActionUserId] = useState<string | null>(null);

  const isAdmin = user?.role === "admin";

  const loadUsers = async () => {
    if (!isAdmin) return;
    setIsFetchingUsers(true);
    try {
      const data = await adminService.getUsers();
      setUsers(data);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to load users");
    } finally {
      setIsFetchingUsers(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && isAdmin) {
      loadUsers().catch(() => undefined);
    }
  }, [isAuthenticated, isAdmin]);

  const handleAdminLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      await login({ email, password });
      toast.success("Admin login successful");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Admin login failed");
    }
  };

  const runUserAction = async (type: "warn" | "ban" | "unban", userId: string) => {
    setActionUserId(userId);
    try {
      if (type === "warn") {
        await adminService.warnUser(userId);
      } else if (type === "ban") {
        await adminService.banUser(userId);
      } else {
        await adminService.unbanUser(userId);
      }

      toast.success(`User ${type} action completed`);
      await loadUsers();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : `Failed to ${type} user`);
    } finally {
      setActionUserId(null);
    }
  };

  if (isLoading) {
    return <div className="flex min-h-screen items-center justify-center">Loading...</div>;
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="container mx-auto max-w-md px-4 py-16 md:px-6">
          <Card className="border-border/70 bg-white/90 shadow-sm">
            <CardHeader>
              <CardTitle className="text-2xl">Admin Login</CardTitle>
              <CardDescription>Use admin email and password only. No Google login here.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAdminLogin} className="space-y-5">
                <div className="space-y-2">
                  <label htmlFor="admin-email" className="text-sm font-medium">
                    Admin email
                  </label>
                  <Input
                    id="admin-email"
                    type="email"
                    required
                    value={email}
                    placeholder="admin@vitstudent.ac.in"
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="admin-password" className="text-sm font-medium">
                    Password
                  </label>
                  <Input
                    id="admin-password"
                    type="password"
                    required
                    value={password}
                    placeholder="Enter admin password"
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                <Button type="submit" className="w-full">
                  Sign in as admin
                </Button>
              </form>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="container mx-auto max-w-xl px-4 py-16 md:px-6">
          <Card className="border-border/70 bg-white/90 shadow-sm">
            <CardHeader>
              <CardTitle className="text-2xl">Admin Access Only</CardTitle>
              <CardDescription>This account is logged in, but it is not an admin account.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Sign out and log in with an account whose MongoDB `role` is set to `admin`.
              </p>
              <div className="flex gap-3">
                <Button
                  variant="destructive"
                  onClick={async () => {
                    await logout();
                    router.refresh();
                  }}
                >
                  Sign out
                </Button>
                <Button variant="outline" onClick={() => router.push("/")}>
                  Back home
                </Button>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto max-w-6xl px-4 py-10 md:px-6">
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
            <p className="text-muted-foreground">View users, warning count, contact details, and moderation status.</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => loadUsers()}>
              {isFetchingUsers ? "Refreshing..." : "Refresh users"}
            </Button>
            <Button
              variant="destructive"
              onClick={async () => {
                await logout();
                router.push("/");
              }}
            >
              Sign out
            </Button>
          </div>
        </div>

        <Card className="border-border/70 bg-white/90 shadow-sm">
          <CardHeader>
            <CardTitle>All Users</CardTitle>
            <CardDescription>Simple admin view of registered users and their current state.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4">
              {users.map((account) => (
                <div key={account._id} className="rounded-2xl border border-border/70 bg-muted/20 p-4">
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div className="space-y-1">
                      <p className="text-lg font-semibold">{account.name}</p>
                      <p className="text-sm text-muted-foreground">{account.email}</p>
                      <p className="text-sm text-muted-foreground">
                        Role: {account.role} | Warnings: {account.warnings} | Status: {account.isBanned ? "Banned" : "Active"}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Phone: {account.phone || "N/A"} | Campus: {account.campus || "N/A"}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Hostel: {account.block || "N/A"} {account.roomNo || ""}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Reg No: {account.regNo || "N/A"} | UPI visible: {account.showUpiId ? "Yes" : "No"}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={actionUserId === account._id}
                        onClick={() => runUserAction("warn", account._id)}
                      >
                        Warn
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        disabled={actionUserId === account._id || account.isBanned}
                        onClick={() => runUserAction("ban", account._id)}
                      >
                        Ban
                      </Button>
                      <Button
                        size="sm"
                        disabled={actionUserId === account._id || !account.isBanned}
                        onClick={() => runUserAction("unban", account._id)}
                      >
                        Unban
                      </Button>
                    </div>
                  </div>
                </div>
              ))}

              {!users.length ? (
                <div className="rounded-2xl border border-dashed border-border/70 bg-muted/10 p-10 text-center text-muted-foreground">
                  {isFetchingUsers ? "Loading users..." : "No users found."}
                </div>
              ) : null}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
