import { useMemo, useState } from "react";
import { BadgeCheck, CalendarClock, MapPin, Pencil, Plus, Star, Trash2, UserCheck, UserX, UsersRound } from "lucide-react";
import { toast } from "sonner";
import type { Worker, WorkerAvailability } from "@/types";
import { useDataStore } from "@/stores/dataStore";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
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
import { HIRING_TYPES, RAM_PUR_LOCALITIES, WORKER_CATEGORIES } from "@/constants";
import { formatINR, generateId, getInitials } from "@/lib/utils";

const AVATAR_OPTIONS = [
  "/images/people/women/w1.jpg",
  "/images/people/women/w5.jpg",
  "/images/people/women/w8.jpg",
  "/images/people/women/w12.jpg",
  "/images/people/women/w18.jpg",
  "/images/people/women/w23.jpg",
  "/images/people/men/m1.jpg",
  "/images/people/men/m5.jpg",
  "/images/people/men/m11.jpg",
  "/images/people/men/m17.jpg",
  "/images/people/men/m25.jpg",
  "/images/people/men/m31.jpg",
];

interface WorkerFormState {
  fullName: string;
  avatar: string;
  category: string;
  skills: string;
  locality: string;
  languages: string;
  experienceYears: string;
  availability: WorkerAvailability;
  preferredWorkTypes: string;
  expectedWage: string;
  wageUnit: "hour" | "day" | "month";
  rating: string;
  reviewCount: string;
  phone: string;
  bio: string;
  verified: boolean;
}

const defaultForm: WorkerFormState = {
  fullName: "",
  avatar: AVATAR_OPTIONS[0],
  category: WORKER_CATEGORIES[0],
  skills: "",
  locality: "Civil Lines",
  languages: "Hindi",
  experienceYears: "2",
  availability: "Available",
  preferredWorkTypes: "Full-time",
  expectedWage: "700",
  wageUnit: "day",
  rating: "4.5",
  reviewCount: "0",
  phone: "",
  bio: "",
  verified: true,
};

const splitList = (value: string) =>
  value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

const nextAvailability: Record<WorkerAvailability, WorkerAvailability> = {
  Available: "Busy",
  Busy: "On Leave",
  "On Leave": "Available",
};

export default function AdminWorkersPage() {
  const workers = useDataStore((state) => state.workers);
  const hiringRequests = useDataStore((state) => state.hiringRequests);
  const addWorker = useDataStore((state) => state.addWorker);
  const updateWorker = useDataStore((state) => state.updateWorker);
  const deleteWorker = useDataStore((state) => state.deleteWorker);

  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [availabilityFilter, setAvailabilityFilter] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Worker | null>(null);
  const [form, setForm] = useState<WorkerFormState>(defaultForm);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const assignedCounts = useMemo(() => {
    const counts = new Map<string, number>();
    hiringRequests.forEach((request) => {
      if (request.workerId) counts.set(request.workerId, (counts.get(request.workerId) ?? 0) + 1);
    });
    return counts;
  }, [hiringRequests]);

  const workerCategories = useMemo(() => {
    const categories = new Set<string>([...WORKER_CATEGORIES, ...workers.map((worker) => worker.category)]);
    return Array.from(categories);
  }, [workers]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return [...workers]
      .filter((worker) => (categoryFilter === "all" ? true : worker.category === categoryFilter))
      .filter((worker) => (availabilityFilter === "all" ? true : worker.availability === availabilityFilter))
      .filter(
        (worker) =>
          !needle ||
          worker.fullName.toLowerCase().includes(needle) ||
          worker.category.toLowerCase().includes(needle) ||
          worker.locality.toLowerCase().includes(needle) ||
          worker.skills.some((skill) => skill.toLowerCase().includes(needle)) ||
          worker.phone.includes(needle) ||
          worker.id.toLowerCase().includes(needle),
      )
      .sort((a, b) => b.rating - a.rating);
  }, [workers, categoryFilter, availabilityFilter, query]);

  const { paged, page, setPage, pageCount, from, to } = usePagedRows(filtered);

  const openAdd = () => {
    setEditing(null);
    setForm(defaultForm);
    setErrors({});
    setDialogOpen(true);
  };

  const openEdit = (worker: Worker) => {
    setEditing(worker);
    setForm({
      fullName: worker.fullName,
      avatar: worker.avatar,
      category: worker.category,
      skills: worker.skills.join(", "),
      locality: worker.locality,
      languages: worker.languages.join(", "),
      experienceYears: String(worker.experienceYears),
      availability: worker.availability,
      preferredWorkTypes: worker.preferredWorkTypes.join(", "),
      expectedWage: String(worker.expectedWage),
      wageUnit: worker.wageUnit,
      rating: String(worker.rating),
      reviewCount: String(worker.reviewCount),
      phone: worker.phone,
      bio: worker.bio,
      verified: worker.verified,
    });
    setErrors({});
    setDialogOpen(true);
  };

  const saveWorker = () => {
    const next: Record<string, string> = {};
    const experienceYears = Number(form.experienceYears);
    const expectedWage = Number(form.expectedWage);
    const rating = Number(form.rating);
    const reviewCount = Number(form.reviewCount);
    if (form.fullName.trim().length < 3) next.fullName = "Enter the worker's full name.";
    if (!form.category) next.category = "Select a worker category.";
    if (splitList(form.skills).length === 0) next.skills = "Add at least one skill.";
    if (splitList(form.languages).length === 0) next.languages = "Add at least one language.";
    if (splitList(form.preferredWorkTypes).length === 0) next.preferredWorkTypes = "Add at least one preferred work type.";
    if (!/^(\+91[\s-]?)?[6-9]\d{9}$/.test(form.phone.trim())) next.phone = "Enter a valid Indian mobile number.";
    if (!Number.isFinite(experienceYears) || experienceYears < 0) next.experienceYears = "Enter valid experience.";
    if (!Number.isFinite(expectedWage) || expectedWage < 50) next.expectedWage = "Expected wage must be at least ₹50.";
    if (!Number.isFinite(rating) || rating < 1 || rating > 5) next.rating = "Rating must be between 1 and 5.";
    if (!Number.isFinite(reviewCount) || reviewCount < 0) next.reviewCount = "Enter a valid review count.";
    if (form.bio.trim().length < 20) next.bio = "Write a short bio of at least 20 characters.";
    if (workers.some((worker) => worker.id !== editing?.id && worker.phone.replace(/\D/g, "").slice(-10) === form.phone.replace(/\D/g, "").slice(-10))) {
      next.phone = "Another worker already uses this phone number.";
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const values = {
      fullName: form.fullName.trim(),
      avatar: form.avatar,
      category: form.category,
      skills: splitList(form.skills),
      locality: form.locality,
      languages: splitList(form.languages),
      experienceYears,
      availability: form.availability,
      preferredWorkTypes: splitList(form.preferredWorkTypes),
      expectedWage,
      wageUnit: form.wageUnit,
      rating,
      reviewCount,
      bio: form.bio.trim(),
      verified: form.verified,
      phone: form.phone.trim(),
    };

    if (editing) {
      updateWorker(editing.id, values);
      toast.success(`${values.fullName} updated.`);
    } else {
      addWorker({ ...values, id: generateId("wrk") });
      toast.success(`${values.fullName} added as a hireable worker.`);
    }
    setDialogOpen(false);
  };

  const cycleAvailability = (worker: Worker) => {
    const next = nextAvailability[worker.availability];
    updateWorker(worker.id, { availability: next });
    toast.success(`${worker.fullName} marked ${next.toLowerCase()}.`);
  };

  const toggleVerification = (worker: Worker) => {
    updateWorker(worker.id, { verified: !worker.verified });
    toast.success(`${worker.fullName} verification ${worker.verified ? "removed" : "marked verified"}.`);
  };

  const handleDelete = (worker: Worker) => {
    const result = deleteWorker(worker.id);
    if (result.success) toast.success(result.message);
    else toast.error(result.message);
  };

  const exportRows = filtered.map((worker) => ({
    id: worker.id,
    fullName: worker.fullName,
    category: worker.category,
    skills: worker.skills.join(" | "),
    locality: worker.locality,
    languages: worker.languages.join(" | "),
    experienceYears: worker.experienceYears,
    availability: worker.availability,
    preferredWorkTypes: worker.preferredWorkTypes.join(" | "),
    expectedWage: worker.expectedWage,
    wageUnit: worker.wageUnit,
    rating: worker.rating,
    reviewCount: worker.reviewCount,
    verified: worker.verified ? "Yes" : "No",
    activeHiringRequests: assignedCounts.get(worker.id) ?? 0,
  }));

  return (
    <>
      <AdminPageHeader
        eyebrow="People"
        title="Shop workers"
        description="Manage the local workers available for shop staffing. Availability is a demo indicator and does not guarantee real employment."
        meta={
          <>
            <Badge variant="outline" className="border-line bg-white text-[9px]">
              <UsersRound className="h-3 w-3" /> {workers.length} workers
            </Badge>
            <Badge variant="outline" className="border-green-200 bg-green-50 text-[9px] text-green-700">
              <UserCheck className="h-3 w-3" /> {workers.filter((worker) => worker.availability === "Available").length} available
            </Badge>
            <Badge variant="outline" className="border-amber-200 bg-amber-50 text-[9px] text-amber-800">
              <CalendarClock className="h-3 w-3" /> {workers.filter((worker) => worker.availability === "Busy").length} busy
            </Badge>
            <Badge variant="outline" className="border-brand-200 bg-brand-50 text-[9px] text-brand-800">
              <BadgeCheck className="h-3 w-3" /> {workers.filter((worker) => worker.verified).length} verified
            </Badge>
          </>
        }
        actions={
          <>
            <ExportCsvButton filename="worksaathi-workers" rows={exportRows} />
            <Button size="sm" onClick={openAdd}>
              <Plus className="h-3.5 w-3.5" /> Add worker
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
            label="workers"
          />
        }
      >
        <div className="flex flex-col gap-3 border-b border-line p-4 lg:flex-row lg:items-center">
          <AdminSearch
            value={query}
            onChange={(value) => {
              setQuery(value);
              setPage(1);
            }}
            placeholder="Search name, role, skill, locality…"
            className="lg:max-w-sm lg:flex-1"
          />
          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={categoryFilter}
              onValueChange={(value) => {
                setCategoryFilter(value);
                setPage(1);
              }}
            >
              <SelectTrigger className="h-10 w-44 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All worker roles</SelectItem>
                {workerCategories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={availabilityFilter}
              onValueChange={(value) => {
                setAvailabilityFilter(value);
                setPage(1);
              }}
            >
              <SelectTrigger className="h-10 w-32 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="Available">Available</SelectItem>
                <SelectItem value="Busy">Busy</SelectItem>
                <SelectItem value="On Leave">On Leave</SelectItem>
              </SelectContent>
            </Select>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setQuery("");
                setCategoryFilter("all");
                setAvailabilityFilter("all");
                setPage(1);
              }}
            >
              Clear
            </Button>
          </div>
          <p className="text-[10px] text-muted lg:ml-auto">
            {filtered.length} of {workers.length}
          </p>
        </div>

        <AdminTable minWidth="min-w-[1000px]">
          <thead>
            <tr>
              <Th>Worker</Th>
              <Th>Role</Th>
              <Th>Locality</Th>
              <Th>Experience</Th>
              <Th>Expected wage</Th>
              <Th>Rating</Th>
              <Th>Availability</Th>
              <Th className="text-right">Actions</Th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <TableEmpty
                colSpan={8}
                title="No workers match these filters"
                description="Try another role, availability status or search term."
                action={
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setQuery("");
                      setCategoryFilter("all");
                      setAvailabilityFilter("all");
                    }}
                  >
                    Clear filters
                  </Button>
                }
              />
            ) : (
              paged.map((worker) => (
                <tr key={worker.id} className="transition-colors hover:bg-[#FCFCFD]">
                  <Td>
                    <div className="flex items-center gap-2.5">
                      <Avatar className="h-9 w-9">
                        <AvatarImage src={worker.avatar} alt={worker.fullName} />
                        <AvatarFallback className="text-[9px]">{getInitials(worker.fullName)}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="flex items-center gap-1 truncate text-[11px] font-extrabold">
                          {worker.fullName}
                          {worker.verified && <BadgeCheck className="h-3 w-3 shrink-0 text-brand-600" />}
                        </p>
                        <p className="max-w-[190px] truncate text-[9px] text-muted">{worker.skills.join(" · ")}</p>
                        <p className="font-mono text-[8px] text-muted/60">{worker.id}</p>
                      </div>
                    </div>
                  </Td>
                  <Td>
                    <span className="rounded-md bg-surface px-1.5 py-0.5 text-[9px] font-semibold text-muted">{worker.category}</span>
                  </Td>
                  <Td>
                    <p className="flex items-center gap-1 text-[10px] text-muted">
                      <MapPin className="h-2.5 w-2.5" /> {worker.locality}
                    </p>
                    <p className="text-[9px] text-muted">{worker.languages.join(", ")}</p>
                  </Td>
                  <Td>
                    <p className="text-[10px] font-semibold">{worker.experienceYears} years</p>
                    <p className="text-[9px] text-muted">{worker.preferredWorkTypes.join(", ")}</p>
                    <p className="text-[8px] text-muted/70">{assignedCounts.get(worker.id) ?? 0} hiring requests</p>
                  </Td>
                  <Td>
                    <p className="text-[11px] font-extrabold">{formatINR(worker.expectedWage)}</p>
                    <p className="text-[9px] text-muted">per {worker.wageUnit}</p>
                  </Td>
                  <Td>
                    <div className="flex items-center gap-1 text-[10px]">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      <span className="font-bold">{worker.rating.toFixed(1)}</span>
                      <span className="text-[9px] text-muted">({worker.reviewCount})</span>
                    </div>
                  </Td>
                  <Td>
                    <button
                      type="button"
                      onClick={() => cycleAvailability(worker)}
                      title="Click to cycle availability"
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[8px] font-extrabold ${
                        worker.availability === "Available"
                          ? "bg-green-100 text-green-800 hover:bg-green-200"
                          : worker.availability === "Busy"
                            ? "bg-amber-100 text-amber-800 hover:bg-amber-200"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {worker.availability === "On Leave" ? <UserX className="h-2.5 w-2.5" /> : <UserCheck className="h-2.5 w-2.5" />}
                      {worker.availability}
                    </button>
                  </Td>
                  <Td>
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => toggleVerification(worker)}
                        title="Toggle demo verification"
                        aria-label={`Toggle verification for ${worker.fullName}`}
                        className={`rounded-lg p-1.5 transition-colors ${
                          worker.verified ? "text-brand-700 hover:bg-brand-50" : "text-muted hover:bg-surface"
                        }`}
                      >
                        <BadgeCheck className="h-3.5 w-3.5" />
                      </button>
                      <Button variant="ghost" size="icon-sm" onClick={() => openEdit(worker)} aria-label={`Edit ${worker.fullName}`}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <ConfirmAction
                        title={`Remove ${worker.fullName}?`}
                        description="This deletes the worker profile and unassigns them from any hiring requests. This action cannot be undone."
                        actionLabel="Remove worker"
                        onConfirm={() => handleDelete(worker)}
                      >
                        <Button variant="ghost" size="icon-sm" aria-label={`Delete ${worker.fullName}`} className="text-red-600 hover:bg-red-50 hover:text-red-700">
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

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit worker profile" : "Add a shop worker"}</DialogTitle>
            <DialogDescription>
              Workers can be requested by shop owners. Wages are always settled directly in cash between both parties.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Full name" htmlFor="wrk-name" error={errors.fullName}>
              <Input
                id="wrk-name"
                value={form.fullName}
                onChange={(event) => setForm((current) => ({ ...current, fullName: event.target.value }))}
                placeholder="e.g. Rukhsar Bano"
              />
            </FormField>
            <FormField label="Worker role" htmlFor="wrk-category" error={errors.category}>
              <Select value={form.category} onValueChange={(value) => setForm((current) => ({ ...current, category: value }))}>
                <SelectTrigger id="wrk-category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {workerCategories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
            <FormField label="Skills" htmlFor="wrk-skills" error={errors.skills} hint="Comma separated.">
              <Input
                id="wrk-skills"
                value={form.skills}
                onChange={(event) => setForm((current) => ({ ...current, skills: event.target.value }))}
                placeholder="Billing, Stock arrangement"
              />
            </FormField>
            <FormField label="Preferred work types" htmlFor="wrk-types" error={errors.preferredWorkTypes} hint={`Comma separated, e.g. ${HIRING_TYPES.slice(0, 3).join(", ")}`}>
              <Input
                id="wrk-types"
                value={form.preferredWorkTypes}
                onChange={(event) => setForm((current) => ({ ...current, preferredWorkTypes: event.target.value }))}
              />
            </FormField>
            <FormField label="Locality" htmlFor="wrk-locality">
              <Select value={form.locality} onValueChange={(value) => setForm((current) => ({ ...current, locality: value }))}>
                <SelectTrigger id="wrk-locality">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {RAM_PUR_LOCALITIES.map((locality) => (
                    <SelectItem key={locality} value={locality}>
                      {locality}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
            <FormField label="Languages" htmlFor="wrk-languages" error={errors.languages} hint="Comma separated.">
              <Input
                id="wrk-languages"
                value={form.languages}
                onChange={(event) => setForm((current) => ({ ...current, languages: event.target.value }))}
                placeholder="Hindi, Urdu"
              />
            </FormField>
            <FormField label="Contact number" htmlFor="wrk-phone" error={errors.phone}>
              <Input
                id="wrk-phone"
                type="tel"
                value={form.phone}
                onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))}
                placeholder="+91 98765 43210"
              />
            </FormField>
            <FormField label="Availability" htmlFor="wrk-availability">
              <Select
                value={form.availability}
                onValueChange={(value) => setForm((current) => ({ ...current, availability: value as WorkerAvailability }))}
              >
                <SelectTrigger id="wrk-availability">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Available">Available</SelectItem>
                  <SelectItem value="Busy">Busy</SelectItem>
                  <SelectItem value="On Leave">On Leave</SelectItem>
                </SelectContent>
              </Select>
            </FormField>
            <FormField label="Expected wage (₹)" htmlFor="wrk-wage" error={errors.expectedWage}>
              <Input
                id="wrk-wage"
                type="number"
                min={50}
                value={form.expectedWage}
                onChange={(event) => setForm((current) => ({ ...current, expectedWage: event.target.value }))}
              />
            </FormField>
            <FormField label="Wage unit" htmlFor="wrk-unit">
              <Select
                value={form.wageUnit}
                onValueChange={(value) => setForm((current) => ({ ...current, wageUnit: value as WorkerFormState["wageUnit"] }))}
              >
                <SelectTrigger id="wrk-unit">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="hour">Per hour</SelectItem>
                  <SelectItem value="day">Per day</SelectItem>
                  <SelectItem value="month">Per month</SelectItem>
                </SelectContent>
              </Select>
            </FormField>
            <FormField label="Experience (years)" htmlFor="wrk-exp" error={errors.experienceYears}>
              <Input
                id="wrk-exp"
                type="number"
                min={0}
                value={form.experienceYears}
                onChange={(event) => setForm((current) => ({ ...current, experienceYears: event.target.value }))}
              />
            </FormField>
            <FormField label="Rating (1–5)" htmlFor="wrk-rating" error={errors.rating}>
              <Input
                id="wrk-rating"
                type="number"
                min={1}
                max={5}
                step={0.1}
                value={form.rating}
                onChange={(event) => setForm((current) => ({ ...current, rating: event.target.value }))}
              />
            </FormField>
            <FormField label="Review count" htmlFor="wrk-reviews" error={errors.reviewCount}>
              <Input
                id="wrk-reviews"
                type="number"
                min={0}
                value={form.reviewCount}
                onChange={(event) => setForm((current) => ({ ...current, reviewCount: event.target.value }))}
              />
            </FormField>
            <FormField label="Short biography" htmlFor="wrk-bio" error={errors.bio} className="sm:col-span-2">
              <Textarea
                id="wrk-bio"
                rows={3}
                value={form.bio}
                onChange={(event) => setForm((current) => ({ ...current, bio: event.target.value }))}
                placeholder="Describe shop experience, strengths and availability."
              />
            </FormField>
            <FormField label="Profile photo" className="sm:col-span-2">
              <div className="flex flex-wrap gap-2 pt-1">
                {AVATAR_OPTIONS.map((avatar) => (
                  <button
                    key={avatar}
                    type="button"
                    onClick={() => setForm((current) => ({ ...current, avatar }))}
                    className={`rounded-full border-2 p-0.5 transition-colors ${
                      form.avatar === avatar ? "border-brand-600" : "border-transparent hover:border-brand-200"
                    }`}
                    aria-pressed={form.avatar === avatar}
                    aria-label={`Choose ${avatar}`}
                  >
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={avatar} alt="" />
                      <AvatarFallback>WS</AvatarFallback>
                    </Avatar>
                  </button>
                ))}
              </div>
            </FormField>
            <div className="sm:col-span-2">
              <label className="flex items-center gap-2 text-[11px] font-bold">
                <Switch checked={form.verified} onCheckedChange={(checked) => setForm((current) => ({ ...current, verified: checked }))} />
                Demo verification status
              </label>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button type="button" onClick={saveWorker}>
              {editing ? "Save changes" : "Add worker"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
