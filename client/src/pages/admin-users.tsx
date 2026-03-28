import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { format } from "date-fns";
import { Loader2, CheckCircle, XCircle, Clock, ShieldCheck, UserX, Edit2, Save, X, Trash2, KeyRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { Redirect } from "wouter";
import type { User } from "@shared/schema";

const STATUS_STYLES: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline"; icon: any }> = {
  active:    { label: "Active",    variant: "default",     icon: CheckCircle },
  pending:   { label: "Pending",   variant: "secondary",   icon: Clock },
  suspended: { label: "Suspended", variant: "destructive", icon: XCircle },
};

function StatusBadge({ status }: { status: string }) {
  const cfg = STATUS_STYLES[status] ?? { label: status, variant: "outline", icon: Clock };
  const Icon = cfg.icon;
  return (
    <Badge variant={cfg.variant} className="flex items-center gap-1 w-fit">
      <Icon className="w-3 h-3" />
      {cfg.label}
    </Badge>
  );
}

function UserRow({ user, currentUserId }: { user: User; currentUserId: number }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [editing, setEditing] = useState(false);
  const [expiryInput, setExpiryInput] = useState(
    user.accountExpiresAt ? format(new Date(user.accountExpiresAt), "yyyy-MM-dd") : ""
  );
  const [roleInput, setRoleInput] = useState(user.role);

  const updateMutation = useMutation({
    mutationFn: async (data: { status?: string; accountExpiresAt?: string | null; role?: string }) => {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Update failed");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({ title: "User updated successfully" });
      setEditing(false);
    },
    onError: () => {
      toast({ title: "Failed to update user", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`/api/admin/users/${user.id}`, { method: "DELETE" });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.message || "Delete failed");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({ title: `${user.name || user.username} has been deleted.` });
    },
    onError: (err: any) => {
      toast({ title: err.message || "Failed to delete user", variant: "destructive" });
    },
  });

  const handleApprove = () => updateMutation.mutate({ status: "active" });
  const handleSuspend = () => updateMutation.mutate({ status: "suspended" });
  const handlePending = () => updateMutation.mutate({ status: "pending" });
  const handleSaveEdit = () => {
    updateMutation.mutate({
      role: roleInput,
      accountExpiresAt: expiryInput || null,
    });
  };

  const isSelf = user.id === currentUserId;

  return (
    <tr className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
      <td className="py-4 px-4">
        <div>
          <p className="font-semibold text-foreground" data-testid={`text-username-${user.id}`}>{user.name || user.username}</p>
          <p className="text-xs text-muted-foreground">{user.username}</p>
        </div>
      </td>
      <td className="py-4 px-4">
        {editing ? (
          <Select value={roleInput} onValueChange={setRoleInput}>
            <SelectTrigger className="h-8 w-28" data-testid={`select-role-${user.id}`}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="admin">Admin</SelectItem>
              <SelectItem value="manager">Manager</SelectItem>
              <SelectItem value="viewer">Viewer</SelectItem>
            </SelectContent>
          </Select>
        ) : (
          <Badge variant="outline" className="capitalize">{user.role}</Badge>
        )}
      </td>
      <td className="py-4 px-4">
        <StatusBadge status={user.status} />
      </td>
      <td className="py-4 px-4">
        {editing ? (
          <Input
            data-testid={`input-expiry-${user.id}`}
            type="date"
            value={expiryInput}
            onChange={(e) => setExpiryInput(e.target.value)}
            className="h-8 w-40"
          />
        ) : (
          <span className="text-sm text-muted-foreground" data-testid={`text-expiry-${user.id}`}>
            {user.accountExpiresAt
              ? format(new Date(user.accountExpiresAt), "MMM d, yyyy")
              : "—"}
          </span>
        )}
      </td>
      <td className="py-4 px-4">
        {isSelf ? (
          <span className="text-xs text-muted-foreground italic">Current admin</span>
        ) : (
          <div className="flex items-center gap-2 flex-wrap">
            {editing ? (
              <>
                <Button
                  data-testid={`button-save-${user.id}`}
                  size="sm"
                  onClick={handleSaveEdit}
                  disabled={updateMutation.isPending}
                  className="h-7 text-xs"
                >
                  {updateMutation.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <><Save className="w-3 h-3 mr-1" />Save</>}
                </Button>
                <Button
                  data-testid={`button-cancel-${user.id}`}
                  size="sm"
                  variant="outline"
                  onClick={() => setEditing(false)}
                  className="h-7 text-xs"
                >
                  <X className="w-3 h-3 mr-1" />Cancel
                </Button>
              </>
            ) : (
              <>
                {user.status !== 'active' && (
                  <Button
                    data-testid={`button-approve-${user.id}`}
                    size="sm"
                    variant="default"
                    onClick={handleApprove}
                    disabled={updateMutation.isPending}
                    className="h-7 text-xs bg-green-600 hover:bg-green-700"
                  >
                    <ShieldCheck className="w-3 h-3 mr-1" />Approve
                  </Button>
                )}
                {user.status === 'active' && (
                  <Button
                    data-testid={`button-suspend-${user.id}`}
                    size="sm"
                    variant="outline"
                    onClick={handleSuspend}
                    disabled={updateMutation.isPending}
                    className="h-7 text-xs text-destructive border-destructive/30 hover:bg-destructive/10"
                  >
                    <UserX className="w-3 h-3 mr-1" />Suspend
                  </Button>
                )}
                {user.status === 'suspended' && (
                  <Button
                    data-testid={`button-pending-${user.id}`}
                    size="sm"
                    variant="outline"
                    onClick={handlePending}
                    disabled={updateMutation.isPending}
                    className="h-7 text-xs"
                  >
                    <Clock className="w-3 h-3 mr-1" />Set Pending
                  </Button>
                )}
                <Button
                  data-testid={`button-edit-${user.id}`}
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setExpiryInput(user.accountExpiresAt ? format(new Date(user.accountExpiresAt), "yyyy-MM-dd") : "");
                    setRoleInput(user.role);
                    setEditing(true);
                  }}
                  className="h-7 text-xs"
                >
                  <Edit2 className="w-3 h-3 mr-1" />Edit
                </Button>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      data-testid={`button-delete-${user.id}`}
                      size="sm"
                      variant="ghost"
                      disabled={deleteMutation.isPending}
                      className="h-7 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
                    >
                      {deleteMutation.isPending
                        ? <Loader2 className="w-3 h-3 animate-spin" />
                        : <><Trash2 className="w-3 h-3 mr-1" />Delete</>
                      }
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete user account?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently delete <strong>{user.name || user.username}</strong> and all their data (farms, flocks, sales, expenses, feed records). This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        data-testid={`button-confirm-delete-${user.id}`}
                        className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
                        onClick={() => deleteMutation.mutate()}
                      >
                        Yes, delete permanently
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </>
            )}
          </div>
        )}
      </td>
    </tr>
  );
}

function ChangePasswordDialog({ adminId }: { adminId: number }) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const mutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`/api/admin/users/${adminId}/password`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to change password");
      return data;
    },
    onSuccess: () => {
      toast({ title: "Password changed successfully" });
      setOpen(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    },
    onError: (err: any) => {
      toast({ title: err.message || "Failed to change password", variant: "destructive" });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      toast({ title: "New password must be at least 6 characters", variant: "destructive" });
      return;
    }
    if (newPassword !== confirmPassword) {
      toast({ title: "New passwords do not match", variant: "destructive" });
      return;
    }
    mutation.mutate();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button data-testid="button-change-password" variant="outline" size="sm" className="gap-2">
          <KeyRound className="w-4 h-4" />
          Change My Password
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Change Admin Password</DialogTitle>
          <DialogDescription>
            Enter your current password and choose a new one. Password must be at least 6 characters.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label htmlFor="current-password">Current Password</Label>
            <Input
              id="current-password"
              data-testid="input-current-password"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="new-password">New Password</Label>
            <Input
              id="new-password"
              data-testid="input-new-password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter new password"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="confirm-password">Confirm New Password</Label>
            <Input
              id="confirm-password"
              data-testid="input-confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repeat new password"
              required
            />
          </div>
          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              data-testid="button-cancel-password"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              data-testid="button-submit-password"
              disabled={mutation.isPending}
            >
              {mutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Password"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminUsersPage() {
  const { user } = useAuth();

  if (user?.role !== 'admin') return <Redirect to="/" />;

  const { data: usersList, isLoading } = useQuery<User[]>({
    queryKey: ["/api/admin/users"],
    queryFn: async () => {
      const res = await fetch("/api/admin/users");
      if (!res.ok) throw new Error("Failed to load users");
      return res.json();
    },
  });

  const pendingCount = usersList?.filter(u => u.status === 'pending').length || 0;
  const activeCount = usersList?.filter(u => u.status === 'active').length || 0;
  const suspendedCount = usersList?.filter(u => u.status === 'suspended').length || 0;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">User Management</h1>
          <p className="text-muted-foreground mt-1">Approve registrations, set account expiry, and manage roles.</p>
        </div>
        <ChangePasswordDialog adminId={user!.id} />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-4 pb-4">
            <p className="text-xs text-muted-foreground uppercase tracking-wider">Pending Approval</p>
            <p className="text-3xl font-bold text-amber-500 mt-1" data-testid="stat-pending">{pendingCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4">
            <p className="text-xs text-muted-foreground uppercase tracking-wider">Active Users</p>
            <p className="text-3xl font-bold text-green-600 mt-1" data-testid="stat-active">{activeCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4">
            <p className="text-xs text-muted-foreground uppercase tracking-wider">Suspended</p>
            <p className="text-3xl font-bold text-destructive mt-1" data-testid="stat-suspended">{suspendedCount}</p>
          </CardContent>
        </Card>
      </div>

      {/* User Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Users</CardTitle>
          <CardDescription>Click "Approve" to activate a pending account, or "Edit" to set a role and account expiry date.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="text-left py-3 px-4 font-semibold text-muted-foreground">User</th>
                    <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Role</th>
                    <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Status</th>
                    <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Account Expires</th>
                    <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {usersList?.map((u) => (
                    <UserRow key={u.id} user={u} currentUserId={user!.id} />
                  ))}
                  {usersList?.length === 0 && (
                    <tr>
                      <td colSpan={5} className="text-center py-12 text-muted-foreground">No users found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
