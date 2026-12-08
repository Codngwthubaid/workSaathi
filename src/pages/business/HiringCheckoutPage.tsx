import { useEffect, useMemo } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  Clock,
  Info,
  MapPin,
  ShieldCheck,
  Store,
  UsersRound,
} from "lucide-react";
import { toast } from "sonner";
import {
  HIRING_TYPES,
  WORKER_CATEGORIES,
  WORKING_DAYS,
  WORKING_HOURS_OPTIONS,
} from "@/constants";
import { useCurrentUser } from "@/stores/authStore";
import { useDataStore } from "@/stores/dataStore";
import { PageHeader } from "@/components/common/PageHeader";
import { SafeImage } from "@/components/common/SafeImage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { hiringSchema, type HiringFormValues } from "@/lib/validation";
import { todayIso } from "@/lib/booking";
import { formatINR } from "@/lib/utils";

export default function HiringCheckoutPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const user = useCurrentUser();
  const workers = useDataStore((state) => state.workers);
  const addHiringRequest = useDataStore((state) => state.addHiringRequest);
  const workerId = searchParams.get("worker") ?? "";
  const categoryParam = searchParams.get("category") ?? "";
  const selectedWorker = workers.find((worker) => worker.id === workerId);

  const business = user?.businessProfile;
  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<HiringFormValues>({
    resolver: zodResolver(hiringSchema),
    defaultValues: {
      shopName: business?.shopName ?? "",
      businessType: business?.businessType ?? "",
      shopAddress: business ? `${business.address}, ${business.locality}, Rampur` : "",
      ownerName: business?.ownerName ?? user?.fullName ?? "",
      contactNumber: business?.phone ?? user?.phone ?? "",
      workerCategory: (selectedWorker?.category ??
        (WORKER_CATEGORIES.includes(categoryParam as (typeof WORKER_CATEGORIES)[number]) ? categoryParam : "Shop Helper")) as HiringFormValues["workerCategory"],
      workersNeeded: 1,
      hiringType: "Full-time",
      startDate: todayIso(),
      endDate: "",
      workingHours: "09:00 AM – 06:00 PM",
      workingDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      wages: selectedWorker?.expectedWage ?? 450,
      responsibilities: "",
      instructions: "",
      agreeToTerms: false as unknown as true,
    },
  });

  const workerCategory = watch("workerCategory");
  const hiringType = watch("hiringType");
  const startDate = watch("startDate");
  const wages = watch("wages");
  const workersNeeded = watch("workersNeeded");
  const workingDays = watch("workingDays");
  const agreeToTerms = watch("agreeToTerms");

  const matchingWorkers = useMemo(
    () => workers.filter((worker) => worker.category === workerCategory).slice(0, 4),
    [workers, workerCategory],
  );

  useEffect(() => {
    if (selectedWorker) {
      setValue("workerCategory", selectedWorker.category as HiringFormValues["workerCategory"]);
      setValue("wages", selectedWorker.expectedWage);
    }
  }, [selectedWorker, setValue]);

  const toggleDay = (day: string) => {
    const current = nodeValue(workingDays);
    if (current.includes(day)) {
      setValue("workingDays", current.filter((entry) => entry !== day), { shouldValidate: true });
    } else {
      setValue("workingDays", [...current, day], { shouldValidate: true });
    }
  };

  const onSubmit = (values: HiringFormValues) => {
    if (!user) return;
    if (values.startDate < todayIso()) {
      setError("startDate", { message: "Start date cannot be in the past." });
      return;
    }
    if (values.endDate && values.endDate < values.startDate) {
      setError("endDate", { message: "End date cannot be before the start date." });
      return;
    }
    if (!values.agreeToTerms) {
      setError("agreeToTerms", { message: "Please confirm the hiring terms." });
      return;
    }
    const request = addHiringRequest({
      userId: user.id,
      shopName: values.shopName,
      businessType: values.businessType,
      shopAddress: values.shopAddress,
      ownerName: values.ownerName,
      contactNumber: values.contactNumber,
      workerCategory: values.workerCategory,
      workersNeeded: Number(values.workersNeeded),
      hiringType: values.hiringType,
      startDate: values.startDate,
      endDate: values.endDate || undefined,
      workingHours: values.workingHours,
      workingDays: values.workingDays,
      wages: Number(values.wages),
      responsibilities: values.responsibilities,
      instructions: values.instructions,
      ...(selectedWorker ? {} : {}),
    });
    toast.success("Hiring request submitted", {
      description: `${request.id} is now under review. Track it from My Hiring Requests.`,
    });
    navigate("/my-hiring-requests", { replace: true });
  };

  const dailyCash = Number(wages) || 0;

  if (!user) return null;

  return (
    <>
      <PageHeader
        title="Post a hiring request"
        subtitle="Tell us who your shop needs. WorkSaathi reviews every request before any worker is assigned — this is not instant employment."
        eyebrow="WorkSaathi for Business"
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Hire staff", href: "/hire-staff" },
          { label: "Hiring request" },
        ]}
        action={
          <Button asChild variant="outline" size="sm">
            <Link to="/my-hiring-requests">My hiring requests</Link>
          </Button>
        }
      />

      <div className="container-page py-8">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_350px]">
          <form onSubmit={handleSubmit(onSubmit)} className="min-w-0 space-y-5" noValidate>
            {selectedWorker && (
              <section className="rounded-2xl border border-brand-200 bg-brand-50/60 p-4">
                <p className="text-[10px] font-extrabold uppercase tracking-wide text-brand-800">Preferred worker</p>
                <div className="mt-2 flex items-center gap-3">
                  <div className="h-14 w-14 overflow-hidden rounded-xl bg-white">
                    <SafeImage src={selectedWorker.avatar} alt={selectedWorker.fullName} className="h-full w-full" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1 text-sm font-extrabold">
                      {selectedWorker.fullName}
                      {selectedWorker.verified && <BadgeCheck className="h-3.5 w-3.5 text-brand-600" />}
                    </p>
                    <p className="text-[10px] text-muted">
                      {selectedWorker.category} · {selectedWorker.locality} · {selectedWorker.experienceYears} yrs
                    </p>
                    <p className="text-[10px] text-muted">
                      Expected {formatINR(selectedWorker.expectedWage)}/{selectedWorker.wageUnit}
                    </p>
                  </div>
                  <Link to={`/workers/${selectedWorker.id}`} className="text-[10px] font-bold text-brand-700 hover:underline">
                    View profile
                  </Link>
                </div>
                <p className="mt-2 text-[10px] leading-4 text-brand-800/80">
                  This worker will be noted as your preference. Final availability and terms are confirmed after review.
                </p>
              </section>
            )}

            {!business && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-[11px] leading-5 text-amber-800">
                <span className="font-extrabold">Your business profile is incomplete.</span> Add your shop details first
                for faster review.{" "}
                <Link to="/business/profile" className="font-bold underline">
                  Complete business profile
                </Link>
              </div>
            )}

            <section className="rounded-2xl border border-line bg-white p-5">
              <h2 className="flex items-center gap-2 text-sm font-extrabold">
                <Store className="h-4 w-4 text-brand-700" /> Shop details
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="shopName">Shop name</Label>
                  <Input id="shopName" {...register("shopName")} placeholder="e.g. Qureshi General Store" className="mt-1.5" />
                  {errors.shopName && <p className="mt-1 text-[11px] font-semibold text-red-600">{errors.shopName.message}</p>}
                </div>
                <div>
                  <Label htmlFor="businessType">Business type</Label>
                  <Input id="businessType" {...register("businessType")} placeholder="e.g. Grocery, boutique, restaurant" className="mt-1.5" />
                  {errors.businessType && <p className="mt-1 text-[11px] font-semibold text-red-600">{errors.businessType.message}</p>}
                </div>
              </div>
              <div className="mt-4">
                <Label htmlFor="shopAddress">Shop address</Label>
                <Textarea id="shopAddress" rows={2} {...register("shopAddress")} placeholder="Building, street, locality, Rampur" className="mt-1.5" />
                {errors.shopAddress && <p className="mt-1 text-[11px] font-semibold text-red-600">{errors.shopAddress.message}</p>}
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="ownerName">Owner / manager name</Label>
                  <Input id="ownerName" {...register("ownerName")} className="mt-1.5" />
                  {errors.ownerName && <p className="mt-1 text-[11px] font-semibold text-red-600">{errors.ownerName.message}</p>}
                </div>
                <div>
                  <Label htmlFor="contactNumber">Contact number</Label>
                  <Input id="contactNumber" inputMode="tel" {...register("contactNumber")} className="mt-1.5" />
                  {errors.contactNumber && <p className="mt-1 text-[11px] font-semibold text-red-600">{errors.contactNumber.message}</p>}
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-line bg-white p-5">
              <h2 className="flex items-center gap-2 text-sm font-extrabold">
                <UsersRound className="h-4 w-4 text-brand-700" /> Staff requirement
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <Label>Worker category</Label>
                  <Controller
                    control={control}
                    name="workerCategory"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger className="mt-1.5">
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          {WORKER_CATEGORIES.map((category) => (
                            <SelectItem key={category} value={category}>
                              {category}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.workerCategory && <p className="mt-1 text-[11px] font-semibold text-red-600">{errors.workerCategory.message}</p>}
                </div>
                <div>
                  <Label htmlFor="workersNeeded">Number of workers</Label>
                  <Input id="workersNeeded" type="number" min={1} max={25} {...register("workersNeeded")} className="mt-1.5" />
                  {errors.workersNeeded && <p className="mt-1 text-[11px] font-semibold text-red-600">{errors.workersNeeded.message}</p>}
                </div>
                <div>
                  <Label>Hiring type</Label>
                  <Controller
                    control={control}
                    name="hiringType"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger className="mt-1.5">
                          <SelectValue placeholder="Select hiring type" />
                        </SelectTrigger>
                        <SelectContent>
                          {HIRING_TYPES.map((type) => (
                            <SelectItem key={type} value={type}>
                              {type}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.hiringType && <p className="mt-1 text-[11px] font-semibold text-red-600">{errors.hiringType.message}</p>}
                </div>
                <div>
                  <Label htmlFor="wages">Proposed wages (₹)</Label>
                  <Input id="wages" type="number" min={100} {...register("wages")} className="mt-1.5" />
                  {errors.wages && <p className="mt-1 text-[11px] font-semibold text-red-600">{errors.wages.message}</p>}
                  <p className="mt-1 text-[10px] text-muted">
                    Indicative {hiringType.toLowerCase()} wage. Final cash terms are agreed directly with the worker.
                  </p>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-line bg-white p-5">
              <h2 className="flex items-center gap-2 text-sm font-extrabold">
                <CalendarDays className="h-4 w-4 text-brand-700" /> Schedule
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="startDate">Start date</Label>
                  <Input id="startDate" type="date" min={todayIso()} {...register("startDate")} className="mt-1.5" />
                  {errors.startDate && <p className="mt-1 text-[11px] font-semibold text-red-600">{errors.startDate.message}</p>}
                </div>
                <div>
                  <Label htmlFor="endDate">End date (optional)</Label>
                  <Input id="endDate" type="date" min={startDate || todayIso()} {...register("endDate")} className="mt-1.5" />
                  {errors.endDate && <p className="mt-1 text-[11px] font-semibold text-red-600">{errors.endDate.message}</p>}
                </div>
                <div className="sm:col-span-2">
                  <Label>Working hours</Label>
                  <Controller
                    control={control}
                    name="workingHours"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger className="mt-1.5">
                          <SelectValue placeholder="Select working hours" />
                        </SelectTrigger>
                        <SelectContent>
                          {WORKING_HOURS_OPTIONS.map((option) => (
                            <SelectItem key={option} value={option}>
                              {option}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.workingHours && <p className="mt-1 text-[11px] font-semibold text-red-600">{errors.workingHours.message}</p>}
                </div>
                <div className="sm:col-span-2">
                  <Label className="mb-2 block">Working days</Label>
                  <div className="flex flex-wrap gap-2">
                    {WORKING_DAYS.map((day) => {
                      const selected = nodeValue(workingDays).includes(day);
                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() => toggleDay(day)}
                          className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition-colors ${
                            selected
                              ? "border-brand-600 bg-brand-50 text-brand-800"
                              : "border-line bg-white text-muted hover:border-brand-300"
                          }`}
                        >
                          {day.slice(0, 3)}
                        </button>
                      );
                    })}
                  </div>
                  {errors.workingDays && <p className="mt-1 text-[11px] font-semibold text-red-600">{errors.workingDays.message}</p>}
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-line bg-white p-5">
              <h2 className="flex items-center gap-2 text-sm font-extrabold">
                <BriefcaseBusiness className="h-4 w-4 text-brand-700" /> Role details
              </h2>
              <div className="mt-4 space-y-4">
                <div>
                  <Label htmlFor="responsibilities">Job responsibilities</Label>
                  <Textarea
                    id="responsibilities"
                    rows={3}
                    {...register("responsibilities")}
                    placeholder="Describe daily duties, customer interaction, stock work or other expectations."
                    className="mt-1.5"
                  />
                  {errors.responsibilities && (
                    <p className="mt-1 text-[11px] font-semibold text-red-600">{errors.responsibilities.message}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="instructions">Additional instructions (optional)</Label>
                  <Textarea
                    id="instructions"
                    rows={2}
                    {...register("instructions")}
                    placeholder="Preferred experience, local candidate, language skills, uniform or timing notes."
                    className="mt-1.5"
                  />
                  {errors.instructions && <p className="mt-1 text-[11px] font-semibold text-red-600">{errors.instructions.message}</p>}
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-line bg-white p-5">
              <label className="flex cursor-pointer items-start gap-2.5">
                <Controller
                  control={control}
                  name="agreeToTerms"
                  render={({ field }) => (
                    <Checkbox
                      checked={field.value === true}
                      onCheckedChange={(checked) => field.onChange(checked === true)}
                      className="mt-0.5"
                    />
                  )}
                />
                <span className="text-[11px] leading-5 text-muted">
                  I understand that this is a hiring <span className="font-bold text-ink">request</span>, not a confirmed
                  employment agreement. WorkSaathi will review the requirement and coordinate a suitable worker. Wages are
                  paid directly in cash between my business and the worker.
                </span>
              </label>
              {errors.agreeToTerms && <p className="mt-1.5 text-[11px] font-semibold text-red-600">{errors.agreeToTerms.message}</p>}
              <Button type="submit" size="lg" className="mt-4 w-full sm:w-auto" disabled={isSubmitting || !agreeToTerms}>
                {isSubmitting ? "Submitting…" : "Submit hiring request"} <ArrowRight className="h-4 w-4" />
              </Button>
              <p className="mt-2 text-center text-[10px] text-muted sm:text-left">
                No payment is required to post a request. Cash wages apply only after a worker is assigned and work begins.
              </p>
            </section>
          </form>

          <aside>
            <div className="sticky top-28 space-y-4">
              <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
                <h2 className="text-sm font-extrabold">Request summary</h2>
                <div className="mt-3 space-y-2.5 text-[11px]">
                  <div className="flex justify-between gap-2">
                    <span className="text-muted">Role</span>
                    <span className="text-right font-bold">{workerCategory}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-muted">Hiring type</span>
                    <span className="font-bold">{hiringType}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-muted">Workers needed</span>
                    <span className="font-bold">{Number(workersNeeded) || 1}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-muted">Proposed wage</span>
                    <span className="font-bold">{formatINR(dailyCash)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between gap-2">
                    <span className="text-muted">Working days</span>
                    <span className="text-right font-bold">{nodeValue(workingDays).length} days/week</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-muted">Start date</span>
                    <span className="font-bold">{startDate || "Not set"}</span>
                  </div>
                </div>
                <div className="mt-4 rounded-xl bg-surface p-3">
                  <p className="flex items-start gap-2 text-[10px] leading-4 text-muted">
                    <Banknote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-green-700" />
                    All worker wages are settled directly in cash according to the agreed schedule. WorkSaathi does not
                    process payments in this demo.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-line bg-surface p-4">
                <p className="flex items-center gap-2 text-xs font-extrabold">
                  <Clock className="h-4 w-4 text-brand-700" /> What happens next?
                </p>
                <ol className="mt-2 space-y-2">
                  {[
                    "Your request is marked Requested and reviewed by the team.",
                    "A suitable worker is shortlisted and contacted.",
                    "You confirm duties, schedule and cash wages.",
                    "Work begins only after the agreement is accepted.",
                  ].map((item, index) => (
                    <li key={item} className="flex gap-2 text-[10px] leading-4 text-muted">
                      <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-white text-[8px] font-extrabold text-brand-700">
                        {index + 1}
                      </span>
                      {item}
                    </li>
                  ))}
                </ol>
              </div>

              {matchingWorkers.length > 0 && (
                <div className="rounded-2xl border border-line bg-white p-4">
                  <p className="text-[10px] font-extrabold uppercase tracking-wide text-muted">
                    Available {workerCategory} profiles
                  </p>
                  <div className="mt-2 space-y-2">
                    {matchingWorkers.map((worker) => (
                      <Link
                        key={worker.id}
                        to={`/workers/${worker.id}`}
                        className="flex items-center gap-2 rounded-lg p-1.5 transition-colors hover:bg-surface"
                      >
                        <div className="h-8 w-8 overflow-hidden rounded-full bg-surface">
                          <SafeImage src={worker.avatar} alt={worker.fullName} className="h-full w-full" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[11px] font-bold">{worker.fullName}</p>
                          <p className="text-[9px] text-muted">
                            {worker.locality} · {formatINR(worker.expectedWage)}/{worker.wageUnit}
                          </p>
                        </div>
                        <span
                          className={`h-2 w-2 rounded-full ${
                            worker.availability === "Available" ? "bg-green-500" : "bg-amber-500"
                          }`}
                        />
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
                <p className="flex items-center gap-2 text-[11px] font-extrabold text-amber-900">
                  <ShieldCheck className="h-3.5 w-3.5" /> Fair hiring reminder
                </p>
                <p className="mt-1 text-[10px] leading-4 text-amber-800">
                  Do not ask for caste, religion, marital status or other unrelated personal details. Describe only the
                  genuine skills and duties required for the role.
                </p>
              </div>

              <p className="flex items-start gap-1.5 px-1 text-[10px] leading-4 text-muted">
                <Info className="mt-0.5 h-3 w-3 shrink-0" />
                This is an academic demo. No real worker will be contacted or employed.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}

const nodeValue = (value: unknown): string[] => (Array.isArray(value) ? (value as string[]) : []);
