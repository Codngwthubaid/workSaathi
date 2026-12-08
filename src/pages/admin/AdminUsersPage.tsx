import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, Mail, Pencil, Phone, Plus, ShieldCheck, Store, Trash2, UserCheck, UserRound, Users } from "lucide-react";
import { toast } from "sonner";
import type { Role, User } from "@/types";
import { useDataStore } from "@/stores/dataStore";
import { useCurrentUser } from "@/stores/authStore";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AdminPageHeader,
  AdminSearch,
  AdminTable,
  AdminTableCard,
  ConfirmAction,
  ExportCsvButton,
  FormField,
  TableEmpty,
  TablePagination,
  Td,
  Th,
  usePagedRows,
} from "@/components/admin/AdminUI";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { formatDate, getInitials } from "@/lib/utils";

const ROLE_LABELS: Record<Role, string> = {
  customer: "Customer",
  shop_owner: "Shop owner",
  admin: "Administrator",
};

const AVATARS = [
  "/images/people/women/w1.jpg",
  "/images/people/women/w4.jpg",
  "/images/people/women/w9.jpg",
  "/images/people/men/m2.jpg",
  "/images/people/men/m7.jpg",
  "/images/people/men/m15.jpg",
];

interface UserFormState {
  fullName: string;
  email: string;
  phone: string;
  role: Role;
  password: string;
  avatar: string;
}

const emptyForm: UserFormState = {
  fullName: "",
  email: "",
  phone: "",
  role: "customer",
  password: "",
  avatar: AVATARS[0],
};

export default function AdminUsersPage() {
  const users = useDataStore((state) => state.users);
  const bookings = useDataStore((state) => state.bookings);
  const hiringRequests = useDataStore((state) => state.hiringRequests);
  const reviews = useDataStore((state) => state.reviews);
  const addUser = useDataStore((state) => state.addUser);
  const updateUser = useDataStore((state) => state.updateUser);
  const deleteUser = useDataStore((state) => state.deleteUser);
  const currentUser = useCurrentUser();

  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [form, setForm] = useState<UserFormState>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const activity = useMemo(() => {
    const bookingCounts = new Map<string, number>();
    const hiringCounts = new Map<string, number>();
    const reviewCounts = new Map<string, number>();
    bookings.forEach((booking) => bookingCounts.set(booking.userId, (bookingCounts.get(booking.userId) ?? 0) + 1));
    hiringRequests.forEach((request) => hiringCounts.set(request.userId, (hiringCounts.get(request.userId) ?? 0) + 1));
    reviews.forEach((review) => reviewCounts.set(review.userId, (reviewCounts.get(review.userId) ?? 0) + 1));
    return { bookingCounts, hiringCounts, reviewCounts };
  }, [bookings, hiringRequests, reviews]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return [...users]
      .filter((user) => (roleFilter === "all" ? true : user.role === roleFilter))
      .filter(
        (user) =>
          !needle ||
          user.fullName.toLowerCase().includes(needle) ||
          user.email.toLowerCase().includes(needle) ||
          user.phone.includes(needle) ||
          user.id.toLowerCase().includes(needle),
      )
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [users, roleFilter, query]);

  const { paged, page, setPage, pageCount, from, to } = usePagedRows(filtered);

  const counts = useMemo(
    () => ({
      customer: users.filter((user) => user.role === "customer").length,
      shop_owner: users.filter((user) => user.role === "shop_owner").length,
      admin: users.filter((user) => user.role === "admin").length,
    }),
    [users],
  );

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setErrors({});
    setDialogOpen(true);
  };

  const openEdit = (user: User) => {
    setEditing(user);
    setForm({
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      role: user.role,
      password: "",
      avatar: user.avatar,
    });
    setErrors({});
    setDialogOpen(true);
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (form.fullName.trim().length < 3) next.fullName = "Enter at least 3 characters.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = "Enter a valid email address.";
    if (!/^(\+91[\s-]?)?[6-9]\d{9}$/.test(form.phone.trim())) next.phone = "Enter a valid Indian mobile number.";
    if (!editing && form.password.length < 8) next.password = "Use at least 8 characters for the demo password.";
    const duplicateEmail = users.some(
      (user) => user.id !== editing?.id && user.email.toLowerCase() === form.email.trim().toLowerCase(),
    );
    const duplicatePhone = users.some(
      (user) =>
        user.id !== editing?.id &&
        user.phone.replace(/\D/g, "").slice(-10) === form.phone.replace(/\D/g, "").slice(-10),
    );
    if (duplicateEmail) next.email = "Another account already uses this email.";
    if (duplicatePhone) next.phone = "Another account already uses this mobile number.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const saveUser = () => {
    if (!validate()) return;
    if (editing) {
      updateUser(editing.id, {
        fullName: form.fullName.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        role: form.role,
        avatar: form.avatar,
      });
      toast.success(`${form.fullName.trim()} updated.`);
      setDialogOpen(false);
      return;
    }
    const result = addUser({
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      password: form.password,
      role: form.role,
      avatar: form.avatar,
    });
    if (!result.success) {
      toast.error(result.message);
      return;
    }
    toast.success(`${form.fullName.trim()} added as ${ROLE_LABELS[form.role].toLowerCase()}.`);
    setDialogOpen(false);
  };

  const handleDelete = (user: User) => {
    if (currentUser?.id === user.id) {
      toast.error("You cannot delete the account you are currently signed in with.");
      return;
    }
    const result = deleteUser(user.id);
    if (result.success) toast.success(result.message);
    else toast.error(result.message);
  };

  const exportRows = filtered.map((user) => ({
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    role: ROLE_LABELS[user.role],
    joined: formatDate(user.createdAt),
    bookings: activity.bookingCounts.get(user.id) ?? 0,
    hiringRequests: activity.hiringCounts.get(user.id) ?? 0,
    reviews: activity.reviewCounts.get(user.id) ?? 0,
  }));

  return (
    <>
      <AdminPageHeader
        eyebrow="People"
        title="User accounts"
        description="View and manage every customer, shop owner and administrator registered on this demo platform. Deleting a user also removes their related demo records."
        meta={
          <>
            <Badge variant="outline" className="border-line bg-white text-[9px]">
              <Users className="h-3 w-3" /> {users.length} total accounts
            </Badge>
            <Badge variant="outline" className="border-brand-200 bg-brand-50 text-[9px] text-brand-800">
              <UserRound className="h-3 w-3" /> {counts.customer} customers
            </Badge>
            <Badge variant="outline" className="border-blue-200 bg-blue-50 text-[9px] text-blue-800">
              <Store className="h-3 w-3" /> {counts.shop_owner} shop owners
            </Badge>
            <Badge variant="outline" className="border-amber-200 bg-amber-50 text-[9px] text-amber-800">
              <ShieldCheck className="h-3 w-3" /> {counts.admin} administrator
            </Badge>
          </>
        }
        actions={
          <>
            <ExportCsvButton filename="worksaathi-users" rows={exportRows} />
            <Button size="sm" onClick={openAdd}>
              <Plus className="h-3.5 w-3.5" /> Add user
            </Button>
          </>
        }
      />

      <AdminTableCard
        footer={
          <TablePagination
            page={page}
            pageCount={pageCount}
            from={from}
            to={to}
            total={filtered.length}
            onPageChange={setPage}
            label="users"
          />
        }
      >
        <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center">
          <AdminSearch
            value={query}
            onChange={(value) => {
              setQuery(value);
              setPage(1);
            }}
            placeholder="Search name, email, phone or user ID…"
            className="sm:max-w-sm sm:flex-1"
          />
          <div className="flex items-center gap-2">
            <Select
              value={roleFilter}
              onValueChange={(value) => {
                setRoleFilter(value);
                setPage(1);
              }}
            >
              <SelectTrigger className="h-10 w-40 text-xs">
                <SelectValue placeholder="Role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All roles</SelectItem>
                <SelectItem value="customer">Customers</SelectItem>
                <SelectItem value="shop_owner">Shop owners</SelectItem>
                <SelectItem value="admin">Administrators</SelectItem>
              </SelectContent>
            </Select>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setQuery("");
                setRoleFilter("all");
                setPage(1);
              }}
            >
              Clear
            </Button>
          </div>
          <p className="text-[10px] text-muted sm:ml-auto">
            {filtered.length} of {users.length} accounts
          </p>
        </div>

        <AdminTable minWidth="min-w-[980px]">
          <thead>
            <tr>
              <Th>User</Th>
              <Th>Role</Th>
              <Th>Contact</Th>
              <Th>Joined</Th>
              <Th>Activity</Th>
              <Th className="text-right">Actions</Th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <TableEmpty
                colSpan={6}
                title="No users match these filters"
                description="Try a different search term or reset the role filter to see all demo accounts."
                action={
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setQuery("");
                      setRoleFilter("all");
                    }}
                  >
                    Clear filters
                  </Button>
                }
              />
            ) : (
              paged.map((user) => (
                <tr key={user.id} className="transition-colors hover:bg-[#FCFCFD]">
                  <Td>
                    <div className="flex items-center gap-2.5">
                      <Avatar className="h-9 w-9">
                        <AvatarImage src={user.avatar} alt={user.fullName} />
                        <AvatarFallback className="text-[10px]">{getInitials(user.fullName)}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="flex items-center gap-1.5 truncate text-[11px] font-extrabold text-ink">
                          {user.fullName}
                          {currentUser?.id === user.id && (
                            <span className="rounded bg-brand-50 px-1 py-0.5 text-[8px] font-bold text-brand-700">You</span>
                          )}
                        </p>
                        <p className="truncate text-[9px] text-muted">{user.email}</p>
                        <p className="font-mono text-[8px] text-muted/70">{user.id}</p>
                      </div>
                    </div>
                  </Td>
                  <Td>
                    <Badge
                      variant={user.role === "admin" ? "warning" : user.role === "shop_owner" ? "default" : "success"}
                      className="text-[8px]"
                    >
                      {ROLE_LABELS[user.role]}
                    </Badge>
                  </Td>
                  <Td>
                    <p className="flex items-center gap-1 text-[10px]">
                      <Phone className="h-2.5 w-2.5 text-muted" /> {user.phone}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 text-[9px] text-muted">
                      <Mail className="h-2.5 w-2.5" /> {user.email}
                    </p>
                  </Td>
                  <Td>
                    <p className="flex items-center gap-1 text-[10px] text-muted">
                      <CalendarDays className="h-2.5 w-2.5" /> {formatDate(user.createdAt)}
                    </p>
                  </Td>
                  <Td>
                    <div className="flex flex-wrap gap-1">
                      <span className="rounded bg-surface px-1.5 py-0.5 text-[8px] font-bold text-muted">
                        {activity.bookingCounts.get(user.id) ?? 0} bookings
                      </span>
                      {user.role === "shop_owner" && (
                        <span className="rounded bg-surface px-1.5 py-0.5 text-[8px] font-bold text-muted">
                          {activity.hiringCounts.get(user.id) ?? 0} hires
                        </span>
                      )}
                      <span className="rounded bg-surface px-1.5 py-0.5 text-[8px] font-bold text-muted">
                        {activity.reviewCounts.get(user.id) ?? 0} reviews
                      </span>
                    </div>
                  </Td>
                  <Td>
                    <div className="flex items-center justify-end gap-1">
                      {user.role === "admin" && user.id === currentUser?.id && (
                        <Button asChild variant="ghost" size="icon-sm" aria-label="Open admin dashboard">
                          <Link to="/admin">
                            <ShieldCheck className="h-3.5 w-3.5" />
                          </Link>
                        </Button>
                      )}
                      <Button variant="ghost" size="icon-sm" onClick={() => openEdit(user)} aria-label={`Edit ${user.fullName}`}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <ConfirmAction
                        title={`Delete ${user.fullName}?`}
                        description={`This permanently removes the account and their related bookings, reviews, addresses and hiring requests from LocalStorage. This action cannot be undone.`}
                        actionLabel="Delete user"
                        onConfirm={() => handleDelete(user)}
                      >
                        <Button variant="ghost" size="icon-sm" aria-label={`Delete ${user.fullName}`} className="text-red-600 hover:bg-red-50 hover:text-red-700">
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </ConfirmAction>
                    </div>
                  </Td>
                </tr>
              ))
            )}
          </tbody>
        </AdminTable>
      </AdminTableCard>

      <p className="mt-3 flex items-start gap-1.5 text-[9px] leading-4 text-muted">
        <ShieldCheck className="mt-0.5 h-3 w-3 shrink-0 text-brand-600" />
        Demo passwords are stored as a non-cryptographic local hash and are never displayed in this table or included in
        CSV exports. LocalStorage authentication is not production-grade security.
      </p>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit user account" : "Add a user account"}</DialogTitle>
            <DialogDescription>
              {editing
                ? "Update the account details. Role changes take effect immediately after saving."
                : "Create a demo account directly from the admin console. Use a clearly fictional password."}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Full name" htmlFor="admin-user-name" error={errors.fullName}>
              <Input
                id="admin-user-name"
                value={form.fullName}
                onChange={(event) => setForm((current) => ({ ...current, fullName: event.target.value }))}
                placeholder="e.g. Ayesha Khan"
              />
            </FormField>
            <FormField label="Account role" htmlFor="admin-user-role">
              <Select
                value={form.role}
                onValueChange={(value) => setForm((current) => ({ ...current, role: value as Role }))}
              >
                <SelectTrigger id="admin-user-role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="customer">Customer</SelectItem>
                  <SelectItem value="shop_owner">Shop owner</SelectItem>
                  <SelectItem value="admin">Administrator</SelectItem>
                </SelectContent>
              </Select>
            </FormField>
            <FormField label="Email address" htmlFor="admin-user-email" error={errors.email}>
              <Input
                id="admin-user-email"
                type="email"
                value={form.email}
                onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                placeholder="name@example.com"
              />
            </FormField>
            <FormField label="Mobile number" htmlFor="admin-user-phone" error={errors.phone}>
              <Input
                id="admin-user-phone"
                type="tel"
                value={form.phone}
                onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))}
                placeholder="+91 98765 43210"
              />
            </FormField>
            {!editing && (
              <FormField
                label="Demo password"
                htmlFor="admin-user-password"
                error={errors.password}
                hint="At least 8 characters. Stored locally as a demo-only hash."
                className="sm:col-span-2"
              >
                <Input
                  id="admin-user-password"
                  type="password"
                  value={form.password}
                  onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                  placeholder="e.g. Demo@123"
                  autoComplete="new-password"
                />
              </FormField>
            )}
            <FormField label="Profile avatar" htmlFor="admin-user-avatar" className="sm:col-span-2">
              <div className="flex flex-wrap gap-2 pt-1">
                {AVATARS.map((avatar) => (
                  <button
                    key={avatar}
                    type="button"
                    onClick={() => setForm((current) => ({ ...current, avatar }))}
                    aria-label={`Choose avatar ${avatar}`}
                    aria-pressed={form.avatar === avatar}
                    className={`rounded-full border-2 p-0.5 transition-colors ${
                      form.avatar === avatar ? "border-brand-600" : "border-transparent hover:border-brand-200"
                    }`}
                  >
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={avatar} alt="" />
                      <AvatarFallback>WS</AvatarFallback>
                    </Avatar>
                  </button>
                ))}
              </div>
            </FormField>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button type="button" onClick={saveUser}>
              {editing ? (
                <>
                  <UserCheck className="h-4 w-4" /> Save changes
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" /> Add account
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
