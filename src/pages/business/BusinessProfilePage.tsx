import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  BadgeCheck,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  ClipboardList,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Save,
  ShieldCheck,
  Store,
  UsersRound,
  X,
} from "lucide-react";
import { toast } from "sonner";
import type { z } from "zod";
import { RAM_PUR_LOCALITIES } from "@/constants";
import { useCurrentUser } from "@/stores/authStore";
import { useDataStore } from "@/stores/dataStore";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { SafeImage } from "@/components/common/SafeImage";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { businessProfileSchema } from "@/lib/validation";
import { formatDate, getInitials } from "@/lib/utils";

type BusinessFormValues = z.infer<typeof businessProfileSchema>;

export default function BusinessProfilePage() {
  const navigate = useNavigate();
  const user = useCurrentUser();
  const updateUser = useDataStore((state) => state.updateUser);
  const hiringRequests = useDataStore((state) => state.hiringRequests);
  const workers = useDataStore((state) => state.workers);
  const [editing, setEditing] = useState(false);

  const business = user?.businessProfile;
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<BusinessFormValues>({
    resolver: zodResolver(businessProfileSchema),
    defaultValues: {
      shopName: business?.shopName ?? "",
      businessType: business?.businessType ?? "",
      ownerName: business?.ownerName ?? user?.fullName ?? "",
      address: business?.address ?? "",
      locality: (business?.locality as BusinessFormValues["locality"]) ?? "Civil Lines",
      phone: business?.phone ?? user?.phone ?? "",
      gstin: business?.gstin ?? "",
      description: business?.description ?? "",
    },
  });

  if (!user) return null;

  const myRequests = hiringRequests.filter((request) => request.userId === user.id);
  const completenessChecks = [
    { label: "Shop name", complete: Boolean(business?.shopName) },
    { label: "Business type", complete: Boolean(business?.businessType) },
    { label: "Shop address", complete: Boolean(business?.address) },
    { label: "Owner contact", complete: Boolean(business?.ownerName && business?.phone) },
    { label: "Business description", complete: Boolean(business?.description) },
  ];
  const completedChecks = completenessChecks.filter((check) => check.complete).length;
  const completeness = Math.round((completedChecks / completenessChecks.length) * 100);

  const startEditing = () => {
    reset({
      shopName: business?.shopName ?? "",
      businessType: business?.businessType ?? "",
      ownerName: business?.ownerName ?? user.fullName,
      address: business?.address ?? "",
      locality: (business?.locality as BusinessFormValues["locality"]) ?? "Civil Lines",
      phone: business?.phone ?? user.phone,
      gstin: business?.gstin ?? "",
      description: business?.description ?? "",
    });
    setEditing(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const onSubmit = (values: BusinessFormValues) => {
    updateUser(user.id, { businessProfile: values });
    toast.success("Business profile updated.", {
      description: "Your latest shop details will be used for future hiring requests.",
    });
    setEditing(false);
  };

  return (
    <>
      <PageHeader
        title="Business profile"
        subtitle="Your shop identity, contact details and hiring context for WorkSaathi for Business."
        eyebrow="WorkSaathi for Business"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Profile", href: "/profile" }, { label: "Business profile" }]}
        action={
          editing ? (
            <Button variant="outline" size="sm" onClick={() => setEditing(false)}>
              <X className="h-3.5 w-3.5" /> Cancel editing
            </Button>
          ) : (
            <Button size="sm" onClick={startEditing}>
              <Pencil className="h-3.5 w-3.5" /> Edit profile
            </Button>
          )
        }
      />

      <div className="container-page py-8">
        {!business && !editing && (
          <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-[11px] leading-5 text-amber-800">
            <span className="font-extrabold">Your business profile is incomplete.</span> Add your shop details so hiring
            requests can be reviewed faster.{" "}
            <button type="button" className="font-bold underline" onClick={startEditing}>
              Complete it now
            </button>
            .
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_330px]">
          <div className="min-w-0 space-y-5">
            {editing ? (
              <form onSubmit={handleSubmit(onSubmit)} className="rounded-2xl border border-line bg-white p-5" noValidate>
                <h2 className="heading-md">Edit business details</h2>
                <p className="mt-1 text-xs text-muted">These details appear in hiring requests and business records.</p>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="shopName">Shop name</Label>
                    <Input id="shopName" {...register("shopName")} className="mt-1.5" />
                    {errors.shopName && <p className="mt-1 text-[11px] font-semibold text-red-600">{errors.shopName.message}</p>}
                  </div>
                  <div>
                    <Label htmlFor="businessType">Business type</Label>
                    <Input id="businessType" placeholder="e.g. Grocery, boutique, restaurant" {...register("businessType")} className="mt-1.5" />
                    {errors.businessType && <p className="mt-1 text-[11px] font-semibold text-red-600">{errors.businessType.message}</p>}
                  </div>
                  <div>
                    <Label htmlFor="ownerName">Owner / manager name</Label>
                    <Input id="ownerName" {...register("ownerName")} className="mt-1.5" />
                    {errors.ownerName && <p className="mt-1 text-[11px] font-semibold text-red-600">{errors.ownerName.message}</p>}
                  </div>
                  <div>
                    <Label htmlFor="businessPhone">Business phone</Label>
                    <Input id="businessPhone" inputMode="tel" {...register("phone")} className="mt-1.5" />
                    {errors.phone && <p className="mt-1 text-[11px] font-semibold text-red-600">{errors.phone.message}</p>}
                  </div>
                  <div className="sm:col-span-2">
                    <Label htmlFor="address">Shop address</Label>
                    <Input id="address" {...register("address")} className="mt-1.5" />
                    {errors.address && <p className="mt-1 text-[11px] font-semibold text-red-600">{errors.address.message}</p>}
                  </div>
                  <div>
                    <Label>Locality</Label>
                    <Controller
                      control={control}
                      name="locality"
                      render={({ field }) => (
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger className="mt-1.5">
                            <SelectValue placeholder="Select locality" />
                          </SelectTrigger>
                          <SelectContent>
                            {RAM_PUR_LOCALITIES.map((locality) => (
                              <SelectItem key={locality} value={locality}>
                                {locality}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                    {errors.locality && <p className="mt-1 text-[11px] font-semibold text-red-600">{errors.locality.message}</p>}
                  </div>
                  <div>
                    <Label htmlFor="gstin">GSTIN (optional)</Label>
                    <Input id="gstin" {...register("gstin")} placeholder="Demo GSTIN or leave blank" className="mt-1.5" />
                    {errors.gstin && <p className="mt-1 text-[11px] font-semibold text-red-600">{errors.gstin.message}</p>}
                  </div>
                  <div className="sm:col-span-2">
                    <Label htmlFor="description">About your business</Label>
                    <Textarea
                      id="description"
                      rows={4}
                      {...register("description")}
                      placeholder="Describe your shop, customers and the kind of staff you usually need."
                      className="mt-1.5"
                    />
                    {errors.description && (
                      <p className="mt-1 text-[11px] font-semibold text-red-600">{errors.description.message}</p>
                    )}
                  </div>
                </div>
                <div className="mt-4 flex gap-2">
                  <Button type="submit">
                    <Save className="h-4 w-4" /> Save business profile
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setEditing(false)}>
                    Cancel
                  </Button>
                </div>
              </form>
            ) : (
              <>
                <section className="overflow-hidden rounded-2xl border border-line bg-white">
                  <div className="h-24 bg-gradient-to-r from-brand-800 via-brand-700 to-brand-500" />
                  <div className="p-5">
                    <div className="-mt-12 flex flex-wrap items-end justify-between gap-3">
                      <Avatar className="h-20 w-20 rounded-2xl border-4 border-white shadow-sm">
                        <AvatarImage src={user.avatar} alt={business?.shopName ?? user.fullName} />
                        <AvatarFallback>{getInitials(business?.shopName ?? user.fullName)}</AvatarFallback>
                      </Avatar>
                      <Button variant="outline" size="sm" onClick={startEditing} className="mb-1">
                        <Pencil className="h-3.5 w-3.5" /> Edit
                      </Button>
                    </div>
                    <div className="mt-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-xl font-extrabold">{business?.shopName ?? "Your shop name"}</h2>
                        <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-brand-800">
                          <Store className="h-3 w-3" /> Shop owner
                        </span>
                        {completeness === 100 && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-green-700">
                            <BadgeCheck className="h-3 w-3" /> Complete
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs font-semibold text-muted">{business?.businessType ?? "Business type not added"}</p>
                      <p className="mt-2 max-w-2xl text-xs leading-6 text-muted">
                        {business?.description || "Add a short description of your shop and the staff you usually need."}
                      </p>
                    </div>

                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      {[
                        { icon: Building2, label: "Shop address", value: business?.address ?? "Not added" },
                        { icon: MapPin, label: "Locality", value: business?.locality ?? "Not added" },
                        { icon: UsersRound, label: "Owner / manager", value: business?.ownerName ?? user.fullName },
                        { icon: Phone, label: "Business phone", value: business?.phone ?? user.phone },
                        { icon: Mail, label: "Account email", value: user.email },
                        { icon: BriefcaseBusiness, label: "GSTIN", value: business?.gstin || "Not provided (optional)" },
                      ].map((item) => (
                        <div key={item.label} className="flex items-start gap-2.5 rounded-xl border border-line p-3">
                          <item.icon className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" />
                          <div className="min-w-0">
                            <p className="text-[9px] font-extrabold uppercase tracking-wide text-muted">{item.label}</p>
                            <p className="truncate text-[11px] font-semibold">{item.value}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>

                <section className="rounded-2xl border border-line bg-white p-5">
                  <div className="flex items-center justify-between">
                    <h2 className="heading-md">Hiring activity</h2>
                    <Link to="/my-hiring-requests" className="text-[11px] font-bold text-brand-700 hover:underline">
                      View all
                    </Link>
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-4">
                    {[
                      { label: "Total requests", value: myRequests.length },
                      { label: "Open", value: myRequests.filter((request) => ["Requested", "Under Review", "Accepted", "Worker Assigned"].includes(request.status)).length },
                      { label: "Active", value: myRequests.filter((request) => request.status === "Active").length },
                      { label: "Completed", value: myRequests.filter((request) => request.status === "Completed").length },
                    ].map((stat) => (
                      <div key={stat.label} className="rounded-xl bg-surface p-3">
                        <p className="text-xl font-extrabold">{stat.value}</p>
                        <p className="text-[9px] font-bold uppercase tracking-wide text-muted">{stat.label}</p>
                      </div>
                    ))}
                  </div>
                  {myRequests.length === 0 ? (
                    <div className="mt-4 rounded-xl border border-dashed border-line p-4 text-center">
                      <p className="text-xs font-extrabold">No hiring requests yet</p>
                      <p className="mt-1 text-[11px] text-muted">Post a request and find local staff for your shop.</p>
                      <Button asChild size="sm" className="mt-3">
                        <Link to="/hire-staff/checkout">
                          <Plus className="h-3.5 w-3.5" /> Post a request
                        </Link>
                      </Button>
                    </div>
                  ) : (
                    <div className="mt-4 divide-y divide-line rounded-xl border border-line">
                      {myRequests.slice(0, 4).map((request) => (
                        <Link
                          key={request.id}
                          to="/my-hiring-requests"
                          className="flex items-center justify-between gap-3 px-3.5 py-3 transition-colors hover:bg-surface"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-extrabold">{request.id}</p>
                            <p className="truncate text-[10px] text-muted">
                              {request.workerCategory} · {request.workersNeeded} worker(s) · {request.hiringType}
                            </p>
                          </div>
                          <StatusBadge status={request.status} />
                        </Link>
                      ))}
                    </div>
                  )}
                </section>

                <section className="rounded-2xl border border-line bg-white p-5">
                  <h2 className="heading-md">Shop staff you may need</h2>
                  <p className="mt-1 text-xs text-muted">Popular worker categories among Rampur shops in the demo data.</p>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {["Shop Helper", "Cashier", "Sales Assistant", "Delivery Assistant"].map((category) => {
                      const matches = workers.filter((worker) => worker.category === category);
                      return (
                        <Link
                          key={category}
                          to={`/hire-staff/${category.toLowerCase().replace(/\s+/g, "-")}`}
                          className="flex items-center justify-between gap-3 rounded-xl border border-line p-3 transition-colors hover:border-brand-300 hover:bg-brand-50/50"
                        >
                          <div>
                            <p className="text-xs font-extrabold">{category}</p>
                            <p className="text-[10px] text-muted">
                              {matches.length} profiles · {matches.filter((worker) => worker.availability === "Available").length} available
                            </p>
                          </div>
                          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                            <BriefcaseBusiness className="h-3.5 w-3.5" />
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </section>
              </>
            )}
          </div>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-line bg-white p-5">
              <p className="text-xs font-extrabold">Profile completeness</p>
              <div className="mt-2 flex items-end justify-between">
                <span className="text-2xl font-extrabold">{completeness}%</span>
                <span className="text-[10px] text-muted">
                  {completedChecks}/{completenessChecks.length} sections
                </span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface">
                <div
                  className={`h-full rounded-full ${completeness === 100 ? "bg-green-500" : "bg-brand-600"}`}
                  style={{ width: `${completeness}%` }}
                />
              </div>
              <ul className="mt-3 space-y-1.5">
                {completenessChecks.map((check) => (
                  <li key={check.label} className="flex items-center gap-2 text-[10px]">
                    <CheckCircle2 className={`h-3 w-3 ${check.complete ? "text-green-600" : "text-neutral-300"}`} />
                    <span className={check.complete ? "font-semibold text-ink" : "text-muted"}>{check.label}</span>
                  </li>
                ))}
              </ul>
              {completeness < 100 && (
                <Button variant="outline" size="sm" className="mt-3 w-full text-xs" onClick={startEditing}>
                  Complete profile
                </Button>
              )}
            </div>

            <div className="rounded-2xl border border-line bg-surface p-4">
              <p className="flex items-center gap-2 text-xs font-extrabold">
                <ClipboardList className="h-4 w-4 text-brand-700" /> Hiring checklist
              </p>
              <ul className="mt-2 space-y-1.5 text-[10px] leading-4 text-muted">
                <li>• Decide whether you need hourly, daily or monthly help.</li>
                <li>• List genuine tasks and required language skills.</li>
                <li>• Propose fair cash wages before posting.</li>
                <li>• Confirm schedule and duties before work starts.</li>
              </ul>
              <Button asChild size="sm" className="mt-3 w-full">
                <Link to="/hire-staff/checkout">Post hiring request</Link>
              </Button>
            </div>

            <div className="rounded-2xl border border-line bg-white p-4">
              <p className="flex items-center gap-2 text-xs font-extrabold">
                <Mail className="h-4 w-4 text-brand-700" /> Account details
              </p>
              <div className="mt-2 space-y-1.5 text-[10px] text-muted">
                <p>Owner account: {user.fullName}</p>
                <p>Email: {user.email}</p>
                <p>Member since: {formatDate(user.createdAt)}</p>
              </div>
              <Button asChild variant="outline" size="sm" className="mt-3 w-full text-xs">
                <Link to="/profile">Manage personal profile</Link>
              </Button>
            </div>

            <div className="rounded-2xl border border-brand-100 bg-brand-50 p-4">
              <p className="flex items-center gap-2 text-[11px] font-extrabold text-brand-900">
                <ShieldCheck className="h-3.5 w-3.5" /> Fair hiring
              </p>
              <p className="mt-1 text-[10px] leading-4 text-brand-800/80">
                Describe only genuine job requirements. Do not discriminate based on caste, religion, gender, marital
                status or disability. All data in this demo is fictional.
              </p>
            </div>

            <Button variant="ghost" className="w-full text-xs" onClick={() => navigate("/profile")}>
              Back to personal profile
            </Button>
          </aside>
        </div>
      </div>
    </>
  );
}
