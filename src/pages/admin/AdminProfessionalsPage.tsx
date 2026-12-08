import { useMemo, useState } from "react";
import { BadgeCheck, MapPin, Pencil, Plus, Star, Trash2, UserCheck, UserX, Wrench } from "lucide-react";
import { toast } from "sonner";
import type { Professional } from "@/types";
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
import { RAM_PUR_LOCALITIES } from "@/constants";
import { generateId, getInitials } from "@/lib/utils";

const AVATAR_OPTIONS = [
  "/images/people/men/m3.jpg",
  "/images/people/men/m6.jpg",
  "/images/people/men/m9.jpg",
  "/images/people/men/m12.jpg",
  "/images/people/men/m18.jpg",
  "/images/people/men/m22.jpg",
  "/images/people/men/m28.jpg",
  "/images/people/men/m34.jpg",
  "/images/people/women/w2.jpg",
  "/images/people/women/w6.jpg",
  "/images/people/women/w11.jpg",
  "/images/people/women/w16.jpg",
];

interface ProfessionalFormState {
  name: string;
  avatar: string;
  categoryId: string;
  skills: string;
  locality: string;
  languages: string;
  experienceYears: string;
  completedJobs: string;
  rating: string;
  reviewCount: string;
  phone: string;
  bio: string;
  available: boolean;
  verified: boolean;
}

const emptyForm = (categoryId: string): ProfessionalFormState => ({
  name: "",
  avatar: AVATAR_OPTIONS[0],
  categoryId,
  skills: "",
  locality: "Civil Lines",
  languages: "Hindi, English",
  experienceYears: "3",
  completedJobs: "0",
  rating: "4.5",
  reviewCount: "0",
  phone: "",
  bio: "",
  available: true,
  verified: true,
});

const splitList = (value: string) =>
  value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

export default function AdminProfessionalsPage() {
  const professionals = useDataStore((state) => state.professionals);
  const categories = useDataStore((state) => state.categories);
  const bookings = useDataStore((state) => state.bookings);
  const addProfessional = useDataStore((state) => state.addProfessional);
  const updateProfessional = useDataStore((state) => state.updateProfessional);
  const deleteProfessional = useDataStore((state) => state.deleteProfessional);

  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [availabilityFilter, setAvailabilityFilter] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Professional | null>(null);
  const [form, setForm] = useState<ProfessionalFormState>(emptyForm(categories[0]?.id ?? ""));
  const [errors, setErrors] = useState<Record<string, string>>({});

  const categoryById = useMemo(() => new Map(categories.map((category) => [category.id, category])), [categories]);
  const assignedCounts = useMemo(() => {
    const counts = new Map<string, number>();
    bookings.forEach((booking) => {
      if (booking.professionalId) counts.set(booking.professionalId, (counts.get(booking.professionalId) ?? 0) + 1);
    });
    return counts;
  }, [bookings]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return [...professionals]
      .filter((professional) => (categoryFilter === "all" ? true : professional.categoryId === categoryFilter))
      .filter((professional) =>
        availabilityFilter === "all"
          ? true
          : availabilityFilter === "available"
            ? professional.available
            : !professional.available,
      )
      .filter(
        (professional) =>
          !needle ||
          professional.name.toLowerCase().includes(needle) ||
          professional.locality.toLowerCase().includes(needle) ||
          professional.skills.some((skill) => skill.toLowerCase().includes(needle)) ||
          professional.phone.includes(needle) ||
          professional.id.toLowerCase().includes(needle),
      )
      .sort((a, b) => b.rating - a.rating);
  }, [professionals, categoryFilter, availabilityFilter, query]);

  const { paged, page, setPage, pageCount, from, to } = usePagedRows(filtered);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm(categories[0]?.id ?? ""));
    setErrors({});
    setDialogOpen(true);
  };

  const openEdit = (professional: Professional) => {
    setEditing(professional);
    setForm({
      name: professional.name,
      avatar: professional.avatar,
      categoryId: professional.categoryId,
      skills: professional.skills.join(", "),
      locality: professional.locality,
      languages: professional.languages.join(", "),
      experienceYears: String(professional.experienceYears),
      completedJobs: String(professional.completedJobs),
      rating: String(professional.rating),
      reviewCount: String(professional.reviewCount),
      phone: professional.phone,
      bio: professional.bio,
      available: professional.available,
      verified: professional.verified,
    });
    setErrors({});
    setDialogOpen(true);
  };

  const saveProfessional = () => {
    const next: Record<string, string> = {};
    const experienceYears = Number(form.experienceYears);
    const completedJobs = Number(form.completedJobs);
    const rating = Number(form.rating);
    const reviewCount = Number(form.reviewCount);
    if (form.name.trim().length < 3) next.name = "Enter the professional's full name.";
    if (!form.categoryId) next.categoryId = "Select a service category.";
    if (splitList(form.skills).length === 0) next.skills = "Add at least one skill.";
    if (splitList(form.languages).length === 0) next.languages = "Add at least one language.";
    if (!/^(\+91[\s-]?)?[6-9]\d{9}$/.test(form.phone.trim())) next.phone = "Enter a valid Indian mobile number.";
    if (!Number.isFinite(experienceYears) || experienceYears < 0) next.experienceYears = "Enter valid experience in years.";
    if (!Number.isFinite(completedJobs) || completedJobs < 0) next.completedJobs = "Enter a valid job count.";
    if (!Number.isFinite(rating) || rating < 1 || rating > 5) next.rating = "Rating must be between 1 and 5.";
    if (!Number.isFinite(reviewCount) || reviewCount < 0) next.reviewCount = "Enter a valid review count.";
    if (form.bio.trim().length < 20) next.bio = "Write a short bio of at least 20 characters.";
    if (professionals.some((entry) => entry.id !== editing?.id && entry.phone.replace(/\D/g, "").slice(-10) === form.phone.replace(/\D/g, "").slice(-10))) {
      next.phone = "Another professional already uses this phone number.";
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const values = {
      name: form.name.trim(),
      avatar: form.avatar,
      categoryId: form.categoryId,
      skills: splitList(form.skills),
      locality: form.locality,
      languages: splitList(form.languages),
      experienceYears,
      completedJobs,
      rating,
      reviewCount,
      available: form.available,
      verified: form.verified,
      phone: form.phone.trim(),
      bio: form.bio.trim(),
    };

    if (editing) {
      updateProfessional(editing.id, values);
      toast.success(`${values.name} updated.`);
    } else {
      addProfessional({ ...values, id: generateId("pro") });
      toast.success(`${values.name} added to the professional network.`);
    }
    setDialogOpen(false);
  };

  const toggleAvailability = (professional: Professional) => {
    updateProfessional(professional.id, { available: !professional.available });
    toast.success(`${professional.name} is now ${professional.available ? "unavailable" : "available"}.`);
  };

  const toggleVerification = (professional: Professional) => {
    updateProfessional(professional.id, { verified: !professional.verified });
    toast.success(`${professional.name} verification ${professional.verified ? "removed" : "marked verified"}.`);
  };

  const handleDelete = (professional: Professional) => {
    const result = deleteProfessional(professional.id);
    if (result.success) toast.success(result.message);
    else toast.error(result.message);
  };

  const exportRows = filtered.map((professional) => ({
    id: professional.id,
    name: professional.name,
    category: categoryById.get(professional.categoryId)?.name ?? professional.categoryId,
    skills: professional.skills.join(" | "),
    locality: professional.locality,
    languages: professional.languages.join(" | "),
    experienceYears: professional.experienceYears,
    completedJobs: professional.completedJobs,
    rating: professional.rating,
    reviewCount: professional.reviewCount,
    available: professional.available ? "Yes" : "No",
    verified: professional.verified ? "Yes" : "No",
    phone: professional.phone,
    activeBookings: assignedCounts.get(professional.id) ?? 0,
  }));

  return (
    <>
      <AdminPageHeader
        eyebrow="People"
        title="Service professionals"
        description="Maintain the local professionals who deliver home services. Availability controls whether they are shown as ready for new assignments."
        meta={
          <>
            <Badge variant="outline" className="border-line bg-white text-[9px]">
              <Wrench className="h-3 w-3" /> {professionals.length} professionals
            </Badge>
            <Badge variant="outline" className="border-green-200 bg-green-50 text-[9px] text-green-700">
              <UserCheck className="h-3 w-3" /> {professionals.filter((professional) => professional.available).length} available
            </Badge>
            <Badge variant="outline" className="border-brand-200 bg-brand-50 text-[9px] text-brand-800">
              <BadgeCheck className="h-3 w-3" /> {professionals.filter((professional) => professional.verified).length} verified
            </Badge>
          </>
        }
        actions={
          <>
            <ExportCsvButton filename="worksaathi-professionals" rows={exportRows} />
            <Button size="sm" onClick={openAdd}>
              <Plus className="h-3.5 w-3.5" /> Add professional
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
            label="professionals"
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
            placeholder="Search name, skill, locality or phone…"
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
                <SelectItem value="all">All categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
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
              <SelectTrigger className="h-10 w-36 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All availability</SelectItem>
                <SelectItem value="available">Available</SelectItem>
                <SelectItem value="unavailable">Unavailable</SelectItem>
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
            {filtered.length} of {professionals.length}
          </p>
        </div>

        <AdminTable minWidth="min-w-[980px]">
          <thead>
            <tr>
              <Th>Professional</Th>
              <Th>Category</Th>
              <Th>Locality</Th>
              <Th>Experience</Th>
              <Th>Rating</Th>
              <Th>Verification</Th>
              <Th>Availability</Th>
              <Th className="text-right">Actions</Th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <TableEmpty
                colSpan={8}
                title="No professionals match these filters"
                description="Try another search or add a new professional to the network."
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
              paged.map((professional) => (
                <tr key={professional.id} className="transition-colors hover:bg-[#FCFCFD]">
                  <Td>
                    <div className="flex items-center gap-2.5">
                      <div className="relative">
                        <Avatar className="h-9 w-9">
                          <AvatarImage src={professional.avatar} alt={professional.name} />
                          <AvatarFallback className="text-[9px]">{getInitials(professional.name)}</AvatarFallback>
                        </Avatar>
                        <span
                          className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white ${
                            professional.available ? "bg-emerald-500" : "bg-slate-300"
                          }`}
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-[11px] font-extrabold">{professional.name}</p>
                        <p className="max-w-[190px] truncate text-[9px] text-muted">{professional.skills.join(" · ")}</p>
                        <p className="font-mono text-[8px] text-muted/60">{professional.id}</p>
                      </div>
                    </div>
                  </Td>
                  <Td>
                    <span className="rounded-md bg-surface px-1.5 py-0.5 text-[9px] font-semibold text-muted">
                      {categoryById.get(professional.categoryId)?.shortName ?? "Unassigned"}
                    </span>
                  </Td>
                  <Td>
                    <p className="flex items-center gap-1 text-[10px] text-muted">
                      <MapPin className="h-2.5 w-2.5" /> {professional.locality}
                    </p>
                    <p className="text-[9px] text-muted">{professional.languages.join(", ")}</p>
                  </Td>
                  <Td>
                    <p className="text-[10px] font-semibold">{professional.experienceYears} years</p>
                    <p className="text-[9px] text-muted">{professional.completedJobs} jobs</p>
                    <p className="text-[8px] text-muted/70">{assignedCounts.get(professional.id) ?? 0} assigned bookings</p>
                  </Td>
                  <Td>
                    <div className="flex items-center gap-1 text-[10px]">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      <span className="font-bold">{professional.rating.toFixed(1)}</span>
                      <span className="text-[9px] text-muted">({professional.reviewCount})</span>
                    </div>
                  </Td>
                  <Td>
                    <button
                      type="button"
                      onClick={() => toggleVerification(professional)}
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[8px] font-extrabold ${
                        professional.verified
                          ? "bg-brand-50 text-brand-800 hover:bg-brand-100"
                          : "bg-surface text-muted hover:bg-line"
                      }`}
                      title="Toggle demo verification"
                    >
                      <BadgeCheck className="h-2.5 w-2.5" /> {professional.verified ? "Verified" : "Unverified"}
                    </button>
                  </Td>
                  <Td>
                    <button
                      type="button"
                      onClick={() => toggleAvailability(professional)}
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[8px] font-extrabold ${
                        professional.available
                          ? "bg-green-100 text-green-800 hover:bg-green-200"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                      title="Toggle availability"
                    >
                      {professional.available ? <UserCheck className="h-2.5 w-2.5" /> : <UserX className="h-2.5 w-2.5" />}
                      {professional.available ? "Available" : "Busy"}
                    </button>
                  </Td>
                  <Td>
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon-sm" onClick={() => openEdit(professional)} aria-label={`Edit ${professional.name}`}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <ConfirmAction
                        title={`Remove ${professional.name}?`}
                        description="The professional will be removed from the network and unassigned from any linked bookings. This action cannot be undone."
                        actionLabel="Remove professional"
                        onConfirm={() => handleDelete(professional)}
                      >
                        <Button variant="ghost" size="icon-sm" aria-label={`Delete ${professional.name}`} className="text-red-600 hover:bg-red-50 hover:text-red-700">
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
            <DialogTitle>{editing ? "Edit professional" : "Add a service professional"}</DialogTitle>
            <DialogDescription>
              Verification and availability are clearly labelled demo statuses. Skills and languages are comma separated.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Full name" htmlFor="pro-name" error={errors.name}>
              <Input
                id="pro-name"
                value={form.name}
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                placeholder="e.g. Imran Ali"
              />
            </FormField>
            <FormField label="Service category" htmlFor="pro-category" error={errors.categoryId}>
              <Select
                value={form.categoryId}
                onValueChange={(value) => setForm((current) => ({ ...current, categoryId: value }))}
              >
                <SelectTrigger id="pro-category">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
            <FormField label="Skills" htmlFor="pro-skills" error={errors.skills} hint="Comma separated, e.g. Tap repair, Pipe fitting">
              <Input
                id="pro-skills"
                value={form.skills}
                onChange={(event) => setForm((current) => ({ ...current, skills: event.target.value }))}
                placeholder="Tap repair, Pipe fitting"
              />
            </FormField>
            <FormField label="Languages" htmlFor="pro-languages" error={errors.languages} hint="Comma separated.">
              <Input
                id="pro-languages"
                value={form.languages}
                onChange={(event) => setForm((current) => ({ ...current, languages: event.target.value }))}
                placeholder="Hindi, English"
              />
            </FormField>
            <FormField label="Locality" htmlFor="pro-locality">
              <Select value={form.locality} onValueChange={(value) => setForm((current) => ({ ...current, locality: value }))}>
                <SelectTrigger id="pro-locality">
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
            <FormField label="Contact number" htmlFor="pro-phone" error={errors.phone}>
              <Input
                id="pro-phone"
                type="tel"
                value={form.phone}
                onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))}
                placeholder="+91 98765 43210"
              />
            </FormField>
            <FormField label="Experience (years)" htmlFor="pro-exp" error={errors.experienceYears}>
              <Input
                id="pro-exp"
                type="number"
                min={0}
                value={form.experienceYears}
                onChange={(event) => setForm((current) => ({ ...current, experienceYears: event.target.value }))}
              />
            </FormField>
            <FormField label="Completed jobs" htmlFor="pro-jobs" error={errors.completedJobs}>
              <Input
                id="pro-jobs"
                type="number"
                min={0}
                value={form.completedJobs}
                onChange={(event) => setForm((current) => ({ ...current, completedJobs: event.target.value }))}
              />
            </FormField>
            <FormField label="Rating (1–5)" htmlFor="pro-rating" error={errors.rating}>
              <Input
                id="pro-rating"
                type="number"
                min={1}
                max={5}
                step={0.1}
                value={form.rating}
                onChange={(event) => setForm((current) => ({ ...current, rating: event.target.value }))}
              />
            </FormField>
            <FormField label="Review count" htmlFor="pro-reviews" error={errors.reviewCount}>
              <Input
                id="pro-reviews"
                type="number"
                min={0}
                value={form.reviewCount}
                onChange={(event) => setForm((current) => ({ ...current, reviewCount: event.target.value }))}
              />
            </FormField>
            <FormField label="Short biography" htmlFor="pro-bio" error={errors.bio} className="sm:col-span-2">
              <Textarea
                id="pro-bio"
                rows={3}
                value={form.bio}
                onChange={(event) => setForm((current) => ({ ...current, bio: event.target.value }))}
                placeholder="Describe local experience, specialties and work style."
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
            <div className="flex flex-wrap items-center gap-6 sm:col-span-2">
              <label className="flex items-center gap-2 text-[11px] font-bold">
                <Switch checked={form.available} onCheckedChange={(checked) => setForm((current) => ({ ...current, available: checked }))} />
                Available for bookings
              </label>
              <label className="flex items-center gap-2 text-[11px] font-bold">
                <Switch checked={form.verified} onCheckedChange={(checked) => setForm((current) => ({ ...current, verified: checked }))} />
                Demo verified
              </label>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button type="button" onClick={saveProfessional}>
              {editing ? "Save changes" : "Add professional"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
