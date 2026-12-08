import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  BadgeIndianRupee,
  Clock3,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Sparkles,
  Star,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import type { Service } from "@/types";
import { useDataStore } from "@/stores/dataStore";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { SafeImage } from "@/components/common/SafeImage";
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
import { formatINR, generateId, getDiscountPercent, slugify } from "@/lib/utils";

const IMAGE_OPTIONS = [
  "/images/services/plumbing-1.jpg",
  "/images/services/plumbing-2.jpg",
  "/images/services/plumbing-3.jpg",
  "/images/services/bathroom-1.jpg",
  "/images/services/electrical-1.jpg",
  "/images/services/electrical-2.jpg",
  "/images/services/electrical-3.jpg",
  "/images/services/fan-1.jpg",
  "/images/services/cleaning-1.jpg",
  "/images/services/cleaning-2.jpg",
  "/images/services/cleaning-3.jpg",
  "/images/services/kitchen-1.jpg",
  "/images/services/appliance-1.jpg",
  "/images/services/appliance-2.jpg",
  "/images/services/appliance-3.jpg",
  "/images/services/carpentry-1.jpg",
  "/images/services/carpentry-2.jpg",
  "/images/services/carpentry-3.jpg",
  "/images/services/painting-1.jpg",
  "/images/services/painting-2.jpg",
  "/images/services/pest-2.jpg",
  "/images/services/house-1.jpg",
  "/images/services/installation-1.jpg",
  "/images/services/installation-2.jpg",
  "/images/services/sofa-1.jpg",
];

interface ServiceFormState {
  name: string;
  slug: string;
  categoryId: string;
  subcategory: string;
  shortDescription: string;
  description: string;
  originalPrice: string;
  price: string;
  priceNote: string;
  duration: string;
  image: string;
  includedWork: string;
  excludedWork: string;
  instructions: string;
  warranty: string;
  popular: boolean;
  available: boolean;
}

const defaultIncluded = "Expert inspection of the reported issue\nStandard labour and basic consumables\nPost-work testing and cleanup";
const defaultExcluded = "New parts or fixtures unless selected\nCivil or wall restoration work\nConcealed work requiring additional approval";
const defaultInstructions = "Keep the work area accessible\nShare photos of the issue in booking notes\nSecure pets before the professional arrives";

const emptyForm = (categoryId: string): ServiceFormState => ({
  name: "",
  slug: "",
  categoryId,
  subcategory: "",
  shortDescription: "",
  description: "",
  originalPrice: "",
  price: "",
  priceNote: "Labour included • spare parts extra",
  duration: "45–60 mins",
  image: IMAGE_OPTIONS[0],
  includedWork: defaultIncluded,
  excludedWork: defaultExcluded,
  instructions: defaultInstructions,
  warranty: "7-day workmanship warranty on labour",
  popular: false,
  available: true,
});

const lines = (value: string) =>
  value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

export default function AdminServicesPage() {
  const services = useDataStore((state) => state.services);
  const categories = useDataStore((state) => state.categories);
  const bookings = useDataStore((state) => state.bookings);
  const reviews = useDataStore((state) => state.reviews);
  const addService = useDataStore((state) => state.addService);
  const updateService = useDataStore((state) => state.updateService);
  const deleteService = useDataStore((state) => state.deleteService);

  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);
  const [form, setForm] = useState<ServiceFormState>(emptyForm(categories[0]?.id ?? ""));
  const [errors, setErrors] = useState<Record<string, string>>({});

  const categoryById = useMemo(() => new Map(categories.map((category) => [category.id, category])), [categories]);

  const bookingCounts = useMemo(() => {
    const counts = new Map<string, number>();
    bookings.forEach((booking) =>
      booking.services.forEach((item) => counts.set(item.serviceId, (counts.get(item.serviceId) ?? 0) + item.quantity)),
    );
    return counts;
  }, [bookings]);

  const reviewCounts = useMemo(() => {
    const counts = new Map<string, number>();
    reviews.forEach((review) => counts.set(review.serviceId, (counts.get(review.serviceId) ?? 0) + 1));
    return counts;
  }, [reviews]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return [...services]
      .filter((service) => (categoryFilter === "all" ? true : service.categoryId === categoryFilter))
      .filter((service) =>
        statusFilter === "all"
          ? true
          : statusFilter === "available"
            ? service.available
            : statusFilter === "unavailable"
              ? !service.available
              : statusFilter === "popular"
                ? service.popular
                : true,
      )
      .filter(
        (service) =>
          !needle ||
          service.name.toLowerCase().includes(needle) ||
          service.slug.toLowerCase().includes(needle) ||
          service.subcategory.toLowerCase().includes(needle) ||
          service.shortDescription.toLowerCase().includes(needle),
      )
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [services, categoryFilter, statusFilter, query]);

  const { paged, page, setPage, pageCount, from, to } = usePagedRows(filtered);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm(categories[0]?.id ?? ""));
    setErrors({});
    setDialogOpen(true);
  };

  const openEdit = (service: Service) => {
    setEditing(service);
    setForm({
      name: service.name,
      slug: service.slug,
      categoryId: service.categoryId,
      subcategory: service.subcategory,
      shortDescription: service.shortDescription,
      description: service.description,
      originalPrice: String(service.originalPrice),
      price: String(service.price),
      priceNote: service.priceNote,
      duration: service.duration,
      image: service.image,
      includedWork: service.includedWork.join("\n"),
      excludedWork: service.excludedWork.join("\n"),
      instructions: service.instructions.join("\n"),
      warranty: service.warranty,
      popular: service.popular,
      available: service.available,
    });
    setErrors({});
    setDialogOpen(true);
  };

  const saveService = () => {
    const next: Record<string, string> = {};
    const name = form.name.trim();
    const slug = (editing ? form.slug : form.slug || slugify(name)).trim().toLowerCase();
    const price = Number(form.price);
    const originalPrice = Number(form.originalPrice);
    if (name.length < 3) next.name = "Enter a service name with at least 3 characters.";
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) next.slug = "Use lowercase letters, numbers and hyphens only.";
    if (!form.categoryId) next.categoryId = "Select a category.";
    if (form.subcategory.trim().length < 2) next.subcategory = "Enter a subcategory.";
    if (form.shortDescription.trim().length < 10) next.shortDescription = "Add a short description of at least 10 characters.";
    if (form.description.trim().length < 30) next.description = "Write a detailed description of at least 30 characters.";
    if (!Number.isFinite(price) || price < 1) next.price = "Enter a valid discounted price.";
    if (!Number.isFinite(originalPrice) || originalPrice < 1) next.originalPrice = "Enter a valid original price.";
    if (Number.isFinite(price) && Number.isFinite(originalPrice) && originalPrice < price) {
      next.originalPrice = "Original price must be greater than or equal to the discounted price.";
    }
    if (!form.duration.trim()) next.duration = "Enter an estimated duration.";
    if (!form.priceNote.trim()) next.priceNote = "Add a price note.";
    if (!form.warranty.trim()) next.warranty = "Add warranty information or 'No warranty'.";
    if (lines(form.includedWork).length === 0) next.includedWork = "Add at least one included item.";
    if (lines(form.excludedWork).length === 0) next.excludedWork = "Add at least one exclusion.";
    if (services.some((service) => service.id !== editing?.id && service.slug === slug)) {
      next.slug = "Another service already uses this slug.";
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const common = {
      name,
      slug,
      categoryId: form.categoryId,
      subcategory: form.subcategory.trim(),
      shortDescription: form.shortDescription.trim(),
      description: form.description.trim(),
      originalPrice,
      price,
      priceNote: form.priceNote.trim(),
      duration: form.duration.trim(),
      image: form.image,
      images:
        editing && editing.images.length > 0
          ? [form.image, ...editing.images.filter((image) => image !== form.image)]
          : [form.image],
      includedWork: lines(form.includedWork),
      excludedWork: lines(form.excludedWork),
      instructions: lines(form.instructions),
      warranty: form.warranty.trim(),
      popular: form.popular,
      available: form.available,
    };

    if (editing) {
      updateService(editing.id, common);
      toast.success(`${name} updated.`);
    } else {
      addService({
        ...common,
        id: generateId("srv"),
        rating: 4.5,
        reviewCount: 0,
        createdAt: new Date().toISOString(),
      });
      toast.success(`${name} added to the catalogue.`);
    }
    setDialogOpen(false);
  };

  const toggleAvailability = (service: Service) => {
    updateService(service.id, { available: !service.available });
    toast.success(`${service.name} is now ${service.available ? "unavailable" : "available"}.`);
  };

  const handleDelete = (service: Service) => {
    const result = deleteService(service.id);
    if (result.success) toast.success(result.message);
    else toast.error(result.message);
  };

  const exportRows = filtered.map((service) => ({
    id: service.id,
    name: service.name,
    slug: service.slug,
    category: categoryById.get(service.categoryId)?.name ?? service.categoryId,
    subcategory: service.subcategory,
    originalPrice: service.originalPrice,
    price: service.price,
    discountPercent: getDiscountPercent(service.originalPrice, service.price),
    duration: service.duration,
    rating: service.rating,
    reviewCount: service.reviewCount,
    bookings: bookingCounts.get(service.id) ?? 0,
    available: service.available ? "Yes" : "No",
    popular: service.popular ? "Yes" : "No",
  }));

  return (
    <>
      <AdminPageHeader
        eyebrow="Catalogue"
        title="Service catalogue"
        description="Manage pricing, descriptions, imagery and availability for every home service. Services referenced by a booking cannot be deleted — mark them unavailable instead."
        meta={
          <>
            <Badge variant="outline" className="border-line bg-white text-[9px]">
              <Sparkles className="h-3 w-3" /> {services.length} services
            </Badge>
            <Badge variant="outline" className="border-green-200 bg-green-50 text-[9px] text-green-700">
              {services.filter((service) => service.available).length} available
            </Badge>
            <Badge variant="outline" className="border-amber-200 bg-amber-50 text-[9px] text-amber-800">
              <Star className="h-3 w-3" /> {services.filter((service) => service.popular).length} popular
            </Badge>
            <Badge variant="outline" className="border-line bg-white text-[9px]">
              <BadgeIndianRupee className="h-3 w-3" /> {reviews.length} linked reviews
            </Badge>
          </>
        }
        actions={
          <>
            <ExportCsvButton filename="worksaathi-services" rows={exportRows} />
            <Button size="sm" onClick={openAdd}>
              <Plus className="h-3.5 w-3.5" /> Add service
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
            label="services"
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
            placeholder="Search service name, slug, subcategory…"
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
                <SelectValue placeholder="Category" />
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
              value={statusFilter}
              onValueChange={(value) => {
                setStatusFilter(value);
                setPage(1);
              }}
            >
              <SelectTrigger className="h-10 w-36 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="available">Available only</SelectItem>
                <SelectItem value="unavailable">Unavailable only</SelectItem>
                <SelectItem value="popular">Popular only</SelectItem>
              </SelectContent>
            </Select>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setQuery("");
                setCategoryFilter("all");
                setStatusFilter("all");
                setPage(1);
              }}
            >
              Clear
            </Button>
          </div>
          <p className="text-[10px] text-muted lg:ml-auto">
            {filtered.length} of {services.length}
          </p>
        </div>

        <AdminTable minWidth="min-w-[1050px]">
          <thead>
            <tr>
              <Th>Service</Th>
              <Th>Category</Th>
              <Th>Price</Th>
              <Th>Duration</Th>
              <Th>Rating</Th>
              <Th>Activity</Th>
              <Th>Status</Th>
              <Th className="text-right">Actions</Th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <TableEmpty
                colSpan={8}
                title="No services match these filters"
                description="Try another search, choose a different category, or add a new service to the catalogue."
                action={
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setQuery("");
                        setCategoryFilter("all");
                        setStatusFilter("all");
                      }}
                    >
                      Clear filters
                    </Button>
                    <Button size="sm" onClick={openAdd}>
                      Add service
                    </Button>
                  </div>
                }
              />
            ) : (
              paged.map((service) => {
                const category = categoryById.get(service.categoryId);
                const discount = getDiscountPercent(service.originalPrice, service.price);
                return (
                  <tr key={service.id} className="transition-colors hover:bg-[#FCFCFD]">
                    <Td>
                      <div className="flex items-center gap-3">
                        <SafeImage
                          src={service.image}
                          alt={service.name}
                          className="h-12 w-16 shrink-0 rounded-lg border border-line"
                        />
                        <div className="min-w-0">
                          <p className="flex items-center gap-1.5">
                            <Link
                              to={`/services/${service.slug}`}
                              className="max-w-[220px] truncate text-[11px] font-extrabold text-ink hover:text-brand-700"
                            >
                              {service.name}
                            </Link>
                            {service.popular && <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />}
                          </p>
                          <p className="max-w-[240px] truncate text-[9px] text-muted">{service.subcategory}</p>
                          <p className="font-mono text-[8px] text-muted/60">{service.slug}</p>
                        </div>
                      </div>
                    </Td>
                    <Td>
                      <span className="rounded-md bg-surface px-1.5 py-0.5 text-[9px] font-semibold text-muted">
                        {category?.shortName ?? "Missing"}
                      </span>
                    </Td>
                    <Td>
                      <p className="text-[11px] font-extrabold">{formatINR(service.price)}</p>
                      <p className="text-[9px] text-muted line-through">{formatINR(service.originalPrice)}</p>
                      {discount > 0 && <p className="text-[8px] font-bold text-green-700">{discount}% off</p>}
                    </Td>
                    <Td>
                      <span className="flex items-center gap-1 text-[10px] text-muted">
                        <Clock3 className="h-2.5 w-2.5" /> {service.duration}
                      </span>
                    </Td>
                    <Td>
                      <div className="flex items-center gap-1 text-[10px]">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        <span className="font-bold">{service.rating.toFixed(1)}</span>
                        <span className="text-[9px] text-muted">({reviewCounts.get(service.id) ?? service.reviewCount})</span>
                      </div>
                    </Td>
                    <Td>
                      <div className="flex flex-wrap gap-1">
                        <span className="rounded bg-surface px-1.5 py-0.5 text-[8px] font-bold text-muted">
                          {bookingCounts.get(service.id) ?? 0} booked
                        </span>
                        <Badge variant={service.popular ? "warning" : "secondary"} className="px-1.5 py-0 text-[8px]">
                          {service.popular ? "Popular" : "Standard"}
                        </Badge>
                      </div>
                    </Td>
                    <Td>
                      <button
                        type="button"
                        onClick={() => toggleAvailability(service)}
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[8px] font-extrabold ${
                          service.available
                            ? "bg-green-100 text-green-800 hover:bg-green-200"
                            : "bg-red-100 text-red-700 hover:bg-red-200"
                        }`}
                        title="Toggle availability"
                      >
                        {service.available ? <Eye className="h-2.5 w-2.5" /> : <EyeOff className="h-2.5 w-2.5" />}
                        {service.available ? "Available" : "Hidden"}
                      </button>
                    </Td>
                    <Td>
                      <div className="flex items-center justify-end gap-1">
                        <Button asChild variant="ghost" size="icon-sm" aria-label={`View ${service.name}`}>
                          <Link to={`/services/${service.slug}`}>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>
                        </Button>
                        <Button variant="ghost" size="icon-sm" onClick={() => openEdit(service)} aria-label={`Edit ${service.name}`}>
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <ConfirmAction
                          title={`Delete ${service.name}?`}
                          description="This removes the service and its reviews. If the service appears in any booking, deletion will be blocked and you should mark it unavailable instead."
                          actionLabel="Delete service"
                          onConfirm={() => handleDelete(service)}
                        >
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Delete ${service.name}`}
                            className="text-red-600 hover:bg-red-50 hover:text-red-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </ConfirmAction>
                      </div>
                    </Td>
                  </tr>
                );
              })
            )}
          </tbody>
        </AdminTable>
      </AdminTableCard>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit service" : "Add a home service"}</DialogTitle>
            <DialogDescription>
              All prices are in Indian Rupees. Clearly distinguish labour, inspection and material charges in the price
              note.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Service name" htmlFor="srv-name" error={errors.name}>
              <Input
                id="srv-name"
                value={form.name}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    name: event.target.value,
                    slug: editing ? current.slug : slugify(event.target.value),
                  }))
                }
                placeholder="e.g. Ceiling fan installation"
              />
            </FormField>
            <FormField label="URL slug" htmlFor="srv-slug" error={errors.slug}>
              <Input
                id="srv-slug"
                value={form.slug}
                onChange={(event) => setForm((current) => ({ ...current, slug: event.target.value }))}
                placeholder="ceiling-fan-installation"
              />
            </FormField>
            <FormField label="Category" htmlFor="srv-category" error={errors.categoryId}>
              <Select
                value={form.categoryId}
                onValueChange={(value) => setForm((current) => ({ ...current, categoryId: value }))}
              >
                <SelectTrigger id="srv-category">
                  <SelectValue placeholder="Select a category" />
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
            <FormField label="Subcategory" htmlFor="srv-subcategory" error={errors.subcategory}>
              <Input
                id="srv-subcategory"
                value={form.subcategory}
                onChange={(event) => setForm((current) => ({ ...current, subcategory: event.target.value }))}
                placeholder="e.g. Fan installation"
              />
            </FormField>
            <FormField label="Short description" htmlFor="srv-short" error={errors.shortDescription} className="sm:col-span-2">
              <Input
                id="srv-short"
                value={form.shortDescription}
                onChange={(event) => setForm((current) => ({ ...current, shortDescription: event.target.value }))}
                placeholder="One line shown on service cards."
              />
            </FormField>
            <FormField label="Detailed description" htmlFor="srv-description" error={errors.description} className="sm:col-span-2">
              <Textarea
                id="srv-description"
                rows={3}
                value={form.description}
                onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
                placeholder="Explain the scope of work, typical use cases and what makes the service useful."
              />
            </FormField>
            <FormField label="Original price (₹)" htmlFor="srv-original" error={errors.originalPrice}>
              <Input
                id="srv-original"
                type="number"
                min={1}
                value={form.originalPrice}
                onChange={(event) => setForm((current) => ({ ...current, originalPrice: event.target.value }))}
                placeholder="699"
              />
            </FormField>
            <FormField label="Discounted price (₹)" htmlFor="srv-price" error={errors.price}>
              <Input
                id="srv-price"
                type="number"
                min={1}
                value={form.price}
                onChange={(event) => setForm((current) => ({ ...current, price: event.target.value }))}
                placeholder="499"
              />
            </FormField>
            <FormField label="Price note" htmlFor="srv-pricenote" error={errors.priceNote} hint="State what the price includes and excludes.">
              <Input
                id="srv-pricenote"
                value={form.priceNote}
                onChange={(event) => setForm((current) => ({ ...current, priceNote: event.target.value }))}
                placeholder="Labour included • parts extra"
              />
            </FormField>
            <FormField label="Estimated duration" htmlFor="srv-duration" error={errors.duration}>
              <Input
                id="srv-duration"
                value={form.duration}
                onChange={(event) => setForm((current) => ({ ...current, duration: event.target.value }))}
                placeholder="45–60 mins"
              />
            </FormField>
            <FormField label="Warranty" htmlFor="srv-warranty" error={errors.warranty} className="sm:col-span-2">
              <Input
                id="srv-warranty"
                value={form.warranty}
                onChange={(event) => setForm((current) => ({ ...current, warranty: event.target.value }))}
                placeholder="15-day workmanship warranty"
              />
            </FormField>
            <FormField label="Included work" htmlFor="srv-included" error={errors.includedWork} hint="One item per line.">
              <Textarea
                id="srv-included"
                rows={3}
                value={form.includedWork}
                onChange={(event) => setForm((current) => ({ ...current, includedWork: event.target.value }))}
              />
            </FormField>
            <FormField label="Excluded work" htmlFor="srv-excluded" error={errors.excludedWork} hint="One item per line.">
              <Textarea
                id="srv-excluded"
                rows={3}
                value={form.excludedWork}
                onChange={(event) => setForm((current) => ({ ...current, excludedWork: event.target.value }))}
              />
            </FormField>
            <FormField label="Service instructions" htmlFor="srv-instructions" hint="One item per line." className="sm:col-span-2">
              <Textarea
                id="srv-instructions"
                rows={2}
                value={form.instructions}
                onChange={(event) => setForm((current) => ({ ...current, instructions: event.target.value }))}
              />
            </FormField>
            <FormField label="Service image" error={errors.image} className="sm:col-span-2">
              <div className="grid grid-cols-5 gap-2 sm:grid-cols-7">
                {IMAGE_OPTIONS.map((image) => (
                  <button
                    key={image}
                    type="button"
                    onClick={() => setForm((current) => ({ ...current, image }))}
                    className={`overflow-hidden rounded-lg border-2 transition-colors ${
                      form.image === image ? "border-brand-600" : "border-transparent hover:border-brand-200"
                    }`}
                    aria-label={`Use image ${image}`}
                    aria-pressed={form.image === image}
                  >
                    <SafeImage src={image} alt="" className="h-11 w-full" />
                  </button>
                ))}
              </div>
            </FormField>
            <div className="flex flex-wrap items-center gap-6 sm:col-span-2">
              <label className="flex items-center gap-2 text-[11px] font-bold">
                <Switch checked={form.available} onCheckedChange={(checked) => setForm((current) => ({ ...current, available: checked }))} />
                Available for booking
              </label>
              <label className="flex items-center gap-2 text-[11px] font-bold">
                <Switch checked={form.popular} onCheckedChange={(checked) => setForm((current) => ({ ...current, popular: checked }))} />
                Mark as popular
              </label>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button type="button" onClick={saveService}>
              {editing ? "Save changes" : "Add service"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
