import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  BadgeCheck,
  Bell,
  BriefcaseBusiness,
  CalendarDays,
  ChevronRight,
  Download,
  Heart,
  KeyRound,
  LogOut,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Settings,
  ShieldCheck,
  Store,
  UserRound,
  UsersRound,
} from "lucide-react";
import { toast } from "sonner";
import type { z } from "zod";
import { useAuthStore, useCurrentUser } from "@/stores/authStore";
import { useDataStore } from "@/stores/dataStore";
import { useFavouriteStore } from "@/stores/favouriteStore";
import { useSettingsStore } from "@/stores/settingsStore";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { changePasswordSchema, profileSchema } from "@/lib/validation";
import { downloadFile, formatDate, formatINR, getInitials, hashPassword } from "@/lib/utils";

type ProfileFormValues = z.infer<typeof profileSchema>;
type PasswordFormValues = z.infer<typeof changePasswordSchema>;

const avatarChoices = [
  "/images/people/women/w1.jpg",
  "/images/people/women/w2.jpg",
  "/images/people/women/w3.jpg",
  "/images/people/women/w4.jpg",
  "/images/people/men/m1.jpg",
  "/images/people/men/m2.jpg",
  "/images/people/men/m3.jpg",
  "/images/people/men/m4.jpg",
];

export default function ProfilePage() {
  const navigate = useNavigate();
  const user = useCurrentUser();
  const updateUser = useDataStore((state) => state.updateUser);
  const bookings = useDataStore((state) => state.bookings);
  const addresses = useDataStore((state) => state.addresses);
  const hiringRequests = useDataStore((state) => state.hiringRequests);
  const reviews = useDataStore((state) => state.reviews);
  const favouriteIds = useFavouriteStore((state) => state.serviceIds);
  const logout = useAuthStore((state) => state.logout);
  const language = useSettingsStore((state) => state.language);
  const setLanguage = useSettingsStore((state) => state.setLanguage);
  const notificationSound = useSettingsStore((state) => state.notificationSound);
  const setPreference = useSettingsStore((state) => state.setPreference);
  const [editOpen, setEditOpen] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [selectedAvatar, setSelectedAvatar] = useState(user?.avatar ?? "");

  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: user?.fullName ?? "",
      email: user?.email ?? "",
      phone: user?.phone ?? "",
    },
  });

  const passwordForm = useForm<PasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  const myBookings = useMemo(
    () =>
      bookings
        .filter((booking) => booking.userId === user?.id)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [bookings, user?.id],
  );
  const myAddresses = addresses.filter((address) => address.userId === user?.id);
  const myHires = hiringRequests
    .filter((request) => request.userId === user?.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const myReviews = reviews.filter((review) => review.userId === user?.id);
  const completedBookings = myBookings.filter((booking) => booking.status === "Completed");
  const paidTotal = myBookings
    .filter((booking) => booking.paymentStatus === "Paid")
    .reduce((sum, booking) => sum + booking.total, 0);

  if (!user) return null;

  const openEdit = () => {
    setSelectedAvatar(user.avatar);
    profileForm.reset({ fullName: user.fullName, email: user.email, phone: user.phone });
    setEditOpen(true);
  };

  const saveProfile = (values: ProfileFormValues) => {
    const duplicateEmail = useDataStore
      .getState()
      .users.some((candidate) => candidate.id !== user.id && candidate.email.toLowerCase() === values.email.trim().toLowerCase());
    if (duplicateEmail) {
      toast.error("Another account already uses this email address.");
      return;
    }
    updateUser(user.id, {
      fullName: values.fullName.trim(),
      email: values.email.trim().toLowerCase(),
      phone: values.phone.trim(),
      avatar: selectedAvatar,
    });
    if (user.businessProfile) {
      updateUser(user.id, { businessProfile: { ...user.businessProfile, ownerName: values.fullName.trim(), phone: values.phone.trim() } });
    }
    toast.success("Profile updated.");
    setEditOpen(false);
  };

  const savePassword = (values: PasswordFormValues) => {
    if (hashPassword(values.currentPassword) !== user.passwordHash) {
      passwordForm.setError("currentPassword", { message: "Current password is incorrect." });
      return;
    }
    updateUser(user.id, { passwordHash: hashPassword(values.newPassword) });
    toast.success("Password changed.", { description: "Use your new password the next time you sign in." });
    passwordForm.reset();
    setPasswordOpen(false);
  };

  const updateNotification = (key: keyof typeof user.notificationPreferences, value: boolean) => {
    updateUser(user.id, {
      notificationPreferences: { ...user.notificationPreferences, [key]: value },
    });
  };

  const exportMyData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      profile: {
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        createdAt: user.createdAt,
      },
      addresses: myAddresses,
      bookings: myBookings,
      reviews: myReviews,
      hiringRequests: myHires,
      favouriteServiceIds: favouriteIds,
    };
    downloadFile("worksaathi-my-data.json", JSON.stringify(payload, null, 2), "application/json");
    toast.success("Your data export has been downloaded.");
  };

  return (
    <>
      <PageHeader
        title="My profile"
        subtitle="Manage your WorkSaathi account, saved addresses, preferences and personal demo data."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Profile" }]}
      />

      <div className="container-page py-8">
        <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
          <aside className="space-y-4">
            <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-card">
              <div className="h-20 bg-gradient-to-r from-brand-700 to-brand-500" />
              <div className="px-5 pb-5">
                <div className="-mt-9 flex items-end justify-between">
                  <Avatar className="h-20 w-20 border-4 border-white shadow-sm">
                    <AvatarImage src={user.avatar} alt={user.fullName} />
                    <AvatarFallback>{getInitials(user.fullName)}</AvatarFallback>
                  </Avatar>
                  <Button variant="outline" size="sm" className="mb-1 h-8 text-[11px]" onClick={openEdit}>
                    <Pencil className="h-3 w-3" /> Edit
                  </Button>
                </div>
                <h2 className="mt-3 flex items-center gap-1.5 text-lg font-extrabold">
                  {user.fullName}
                  <BadgeCheck className="h-4 w-4 text-brand-600" />
                </h2>
                <span className="mt-1 inline-flex rounded-full bg-brand-50 px-2.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-brand-800">
                  {user.role === "shop_owner" ? "Shop owner" : user.role === "admin" ? "Administrator" : "Customer"}
                </span>
                <div className="mt-4 space-y-2 text-[11px] text-muted">
                  <p className="flex items-center gap-2 truncate">
                    <Mail className="h-3.5 w-3.5 shrink-0" /> {user.email}
                  </p>
                  <p className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 shrink-0" /> {user.phone}
                  </p>
                  <p className="flex items-center gap-2">
                    <CalendarDays className="h-3.5 w-3.5 shrink-0" /> Member since {formatDate(user.createdAt, "MMM yyyy")}
                  </p>
                </div>
                <Separator className="my-4" />
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-xl bg-surface p-3 text-center">
                    <p className="text-lg font-extrabold">{myBookings.length}</p>
                    <p className="text-[9px] font-bold uppercase tracking-wide text-muted">Bookings</p>
                  </div>
                  <div className="rounded-xl bg-surface p-3 text-center">
                    <p className="text-lg font-extrabold">{favouriteIds.length}</p>
                    <p className="text-[9px] font-bold uppercase tracking-wide text-muted">Favourites</p>
                  </div>
                  <div className="rounded-xl bg-surface p-3 text-center">
                    <p className="text-lg font-extrabold">{myAddresses.length}</p>
                    <p className="text-[9px] font-bold uppercase tracking-wide text-muted">Addresses</p>
                  </div>
                  <div className="rounded-xl bg-surface p-3 text-center">
                    <p className="text-lg font-extrabold">{completedBookings.length}</p>
                    <p className="text-[9px] font-bold uppercase tracking-wide text-muted">Completed</p>
                  </div>
                </div>
              </div>
            </div>

            <nav className="overflow-hidden rounded-2xl border border-line bg-white">
              {[
                { label: "Saved addresses", to: "/profile/addresses", icon: MapPin, count: myAddresses.length },
                { label: "My bookings", to: "/my-bookings", icon: CalendarDays, count: myBookings.length },
                { label: "Favourites", to: "/favourites", icon: Heart, count: favouriteIds.length },
                ...(user.role === "shop_owner"
                  ? [
                      { label: "Business profile", to: "/business/profile", icon: Store, count: undefined },
                      { label: "Hiring requests", to: "/my-hiring-requests", icon: UsersRound, count: myHires.length },
                    ]
                  : []),
                ...(user.role === "admin" ? [{ label: "Admin dashboard", to: "/admin", icon: ShieldCheck, count: undefined }] : []),
              ].map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="flex items-center gap-3 border-b border-line px-4 py-3 text-xs font-semibold transition-colors last:border-0 hover:bg-surface"
                >
                  <item.icon className="h-4 w-4 text-brand-700" />
                  <span className="flex-1">{item.label}</span>
                  {item.count !== undefined && (
                    <span className="rounded-full bg-surface px-2 py-0.5 text-[9px] font-extrabold text-muted">{item.count}</span>
                  )}
                  <ChevronRight className="h-3.5 w-3.5 text-muted" />
                </Link>
              ))}
            </nav>

            <div className="rounded-2xl border border-line bg-white p-4">
              <p className="text-[10px] font-extrabold uppercase tracking-wide text-muted">Cash paid for services</p>
              <p className="mt-1 text-2xl font-extrabold">{formatINR(paidTotal)}</p>
              <p className="text-[10px] text-muted">Across {myBookings.filter((booking) => booking.paymentStatus === "Paid").length} paid bookings</p>
            </div>
          </aside>

          <main className="min-w-0 space-y-5">
            <section className="rounded-2xl border border-line bg-white p-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="heading-md">Personal information</h2>
                <Button variant="outline" size="sm" onClick={openEdit}>
                  <Pencil className="h-3.5 w-3.5" /> Edit profile
                </Button>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {[
                  { label: "Full name", value: user.fullName, icon: UserRound },
                  { label: "Email address", value: user.email, icon: Mail },
                  { label: "Mobile number", value: user.phone, icon: Phone },
                  { label: "Account type", value: user.role.replace("_", " "), icon: ShieldCheck },
                ].map((item) => (
                  <div key={item.label} className="rounded-xl border border-line p-3.5">
                    <p className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wide text-muted">
                      <item.icon className="h-3 w-3" /> {item.label}
                    </p>
                    <p className="mt-1 text-xs font-bold capitalize">{item.value}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={() => setPasswordOpen(true)}>
                  <KeyRound className="h-3.5 w-3.5" /> Change password
                </Button>
                <Button variant="outline" size="sm" onClick={exportMyData}>
                  <Download className="h-3.5 w-3.5" /> Export my data
                </Button>
              </div>
            </section>

            <section className="rounded-2xl border border-line bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="heading-md">Saved addresses</h2>
                <Link to="/profile/addresses" className="text-[11px] font-bold text-brand-700 hover:underline">
                  Manage all
                </Link>
              </div>
              {myAddresses.length === 0 ? (
                <div className="mt-3 rounded-xl border border-dashed border-line p-4 text-center text-xs text-muted">
                  No saved address yet.{" "}
                  <Link to="/profile/addresses" className="font-bold text-brand-700 hover:underline">
                    Add an address
                  </Link>
                </div>
              ) : (
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {myAddresses.slice(0, 2).map((address) => (
                    <div key={address.id} className="rounded-xl border border-line p-3.5">
                      <div className="flex items-center gap-2">
                        <p className="text-xs font-extrabold">{address.label}</p>
                        {address.isDefault && (
                          <span className="rounded-full bg-green-50 px-1.5 py-0.5 text-[8px] font-bold text-green-700">Default</span>
                        )}
                      </div>
                      <p className="mt-1 text-[10px] leading-4 text-muted">
                        {address.house}, {address.street}, {address.locality}, {address.pincode}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-line bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="heading-md">Recent bookings</h2>
                <Link to="/my-bookings" className="text-[11px] font-bold text-brand-700 hover:underline">
                  View all
                </Link>
              </div>
              {myBookings.length === 0 ? (
                <div className="mt-3 rounded-xl border border-dashed border-line p-4 text-center text-xs text-muted">
                  No bookings yet.{" "}
                  <Link to="/services" className="font-bold text-brand-700 hover:underline">
                    Explore services
                  </Link>
                </div>
              ) : (
                <div className="mt-3 divide-y divide-line rounded-xl border border-line">
                  {myBookings.slice(0, 3).map((booking) => (
                    <Link
                      key={booking.id}
                      to={`/my-bookings/${booking.id}`}
                      className="flex items-center justify-between gap-3 px-3.5 py-3 transition-colors hover:bg-surface"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold">{booking.id}</p>
                        <p className="truncate text-[10px] text-muted">
                          {booking.services.map((item) => item.name).join(" · ")}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <StatusBadge status={booking.status} />
                        <span className="hidden text-[10px] font-bold text-muted sm:inline">{formatINR(booking.total)}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>

            {user.role === "shop_owner" && (
              <section className="rounded-2xl border border-line bg-white p-5">
                <div className="flex items-center justify-between">
                  <h2 className="heading-md">Hiring activity</h2>
                  <Link to="/my-hiring-requests" className="text-[11px] font-bold text-brand-700 hover:underline">
                    View all
                  </Link>
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl bg-surface p-3">
                    <p className="text-lg font-extrabold">{myHires.length}</p>
                    <p className="text-[9px] font-bold uppercase tracking-wide text-muted">Requests</p>
                  </div>
                  <div className="rounded-xl bg-surface p-3">
                    <p className="text-lg font-extrabold">{myHires.filter((request) => request.status === "Active").length}</p>
                    <p className="text-[9px] font-bold uppercase tracking-wide text-muted">Active</p>
                  </div>
                  <div className="rounded-xl bg-surface p-3">
                    <p className="text-lg font-extrabold">{myHires.filter((request) => request.status === "Completed").length}</p>
                    <p className="text-[9px] font-bold uppercase tracking-wide text-muted">Completed</p>
                  </div>
                </div>
                <Button asChild variant="outline" size="sm" className="mt-3">
                  <Link to="/business/profile">
                    <BriefcaseBusiness className="h-3.5 w-3.5" /> Manage business profile
                  </Link>
                </Button>
              </section>
            )}

            <section className="rounded-2xl border border-line bg-white p-5">
              <h2 className="flex items-center gap-2 heading-md">
                <Bell className="h-5 w-5 text-brand-700" /> Notification preferences
              </h2>
              <p className="mt-1 text-xs text-muted">
                Choose which demo updates appear in your notification centre. No real email or SMS is sent.
              </p>
              <div className="mt-4 space-y-1">
                {[
                  { key: "bookingUpdates" as const, title: "Booking updates", text: "Status changes, reminders and completion updates." },
                  { key: "hiringUpdates" as const, title: "Hiring updates", text: "Hiring request reviews, assignments and closures." },
                  { key: "promotions" as const, title: "Promotions and offers", text: "Occasional demo discounts and seasonal service offers." },
                  { key: "email" as const, title: "Email notifications", text: "Simulated email alerts (preference only)." },
                  { key: "sms" as const, title: "SMS notifications", text: "Simulated SMS alerts (preference only)." },
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between gap-4 border-b border-line py-3 last:border-0">
                    <div>
                      <p className="text-xs font-bold">{item.title}</p>
                      <p className="text-[10px] leading-4 text-muted">{item.text}</p>
                    </div>
                    <Switch
                      checked={user.notificationPreferences[item.key]}
                      onCheckedChange={(checked) => updateNotification(item.key, checked)}
                      aria-label={item.title}
                    />
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-line bg-white p-5">
              <h2 className="flex items-center gap-2 heading-md">
                <Settings className="h-5 w-5 text-brand-700" /> Account settings
              </h2>
              <div className="mt-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold">Language</p>
                    <p className="text-[10px] text-muted">Applies to navigation, footer and selected labels.</p>
                  </div>
                  <Select value={language} onValueChange={(value) => setLanguage(value as "en" | "hi")}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en">English</SelectItem>
                      <SelectItem value="hi">हिंदी (Hindi)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-line pt-3">
                  <div>
                    <p className="text-xs font-bold">Notification sound</p>
                    <p className="text-[10px] text-muted">Play a subtle sound for new demo notifications.</p>
                  </div>
                  <Switch
                    checked={notificationSound}
                    onCheckedChange={(checked) => setPreference("notificationSound", checked)}
                  />
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-red-200 bg-red-50/50 p-5">
              <h2 className="text-sm font-extrabold text-red-900">Account session</h2>
              <p className="mt-1 text-[11px] leading-5 text-red-700/80">
                Logging out clears your demo session. Your bookings, addresses and preferences remain stored locally in
                this browser.
              </p>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" size="sm" className="mt-3">
                    <LogOut className="h-3.5 w-3.5" /> Logout
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Logout of WorkSaathi?</AlertDialogTitle>
                    <AlertDialogDescription>
                      You will be returned to the homepage. Sign in again to access your bookings, favourites and profile.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Stay signed in</AlertDialogCancel>
                    <AlertDialogAction
                      className="bg-red-600 hover:bg-red-700"
                      onClick={() => {
                        logout();
                        toast.success("Logged out.");
                        navigate("/");
                      }}
                    >
                      Logout
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </section>
          </main>
        </div>
      </div>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Edit profile</DialogTitle>
            <DialogDescription>Update your name, contact details and demo profile photo.</DialogDescription>
          </DialogHeader>
          <form onSubmit={profileForm.handleSubmit(saveProfile)} className="space-y-4" noValidate>
            <div>
              <Label className="mb-2 block">Profile photo</Label>
              <div className="flex flex-wrap gap-2">
                {avatarChoices.map((avatar) => (
                  <button
                    key={avatar}
                    type="button"
                    onClick={() => setSelectedAvatar(avatar)}
                    className={`overflow-hidden rounded-full border-2 p-0.5 transition-all ${
                      selectedAvatar === avatar ? "border-brand-600 ring-2 ring-brand-100" : "border-transparent hover:border-brand-300"
                    }`}
                    aria-label="Choose profile photo"
                  >
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={avatar} alt="Profile option" />
                      <AvatarFallback>WS</AvatarFallback>
                    </Avatar>
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-[10px] text-muted">
                These are fictional demo portraits bundled with the project. You can keep your current photo.
              </p>
            </div>
            <div>
              <Label htmlFor="profile-name">Full name</Label>
              <Input id="profile-name" {...profileForm.register("fullName")} className="mt-1.5" />
              {profileForm.formState.errors.fullName && (
                <p className="mt-1 text-[11px] font-semibold text-red-600">{profileForm.formState.errors.fullName.message}</p>
              )}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="profile-email">Email</Label>
                <Input id="profile-email" type="email" {...profileForm.register("email")} className="mt-1.5" />
                {profileForm.formState.errors.email && (
                  <p className="mt-1 text-[11px] font-semibold text-red-600">{profileForm.formState.errors.email.message}</p>
                )}
              </div>
              <div>
                <Label htmlFor="profile-phone">Mobile number</Label>
                <Input id="profile-phone" {...profileForm.register("phone")} className="mt-1.5" />
                {profileForm.formState.errors.phone && (
                  <p className="mt-1 text-[11px] font-semibold text-red-600">{profileForm.formState.errors.phone.message}</p>
                )}
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setEditOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Save changes</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={passwordOpen} onOpenChange={setPasswordOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Change password</DialogTitle>
            <DialogDescription>
              Passwords are stored as a local demo hash only. Do not reuse a real password.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={passwordForm.handleSubmit(savePassword)} className="space-y-3" noValidate>
            <div>
              <Label htmlFor="current-password">Current password</Label>
              <Input id="current-password" type="password" {...passwordForm.register("currentPassword")} className="mt-1.5" />
              {passwordForm.formState.errors.currentPassword && (
                <p className="mt-1 text-[11px] font-semibold text-red-600">
                  {passwordForm.formState.errors.currentPassword.message}
                </p>
              )}
            </div>
            <div>
              <Label htmlFor="new-password">New password</Label>
              <Input id="new-password" type="password" {...passwordForm.register("newPassword")} className="mt-1.5" />
              {passwordForm.formState.errors.newPassword && (
                <p className="mt-1 text-[11px] font-semibold text-red-600">{passwordForm.formState.errors.newPassword.message}</p>
              )}
            </div>
            <div>
              <Label htmlFor="confirm-new-password">Confirm new password</Label>
              <Input id="confirm-new-password" type="password" {...passwordForm.register("confirmPassword")} className="mt-1.5" />
              {passwordForm.formState.errors.confirmPassword && (
                <p className="mt-1 text-[11px] font-semibold text-red-600">
                  {passwordForm.formState.errors.confirmPassword.message}
                </p>
              )}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setPasswordOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Update password</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
