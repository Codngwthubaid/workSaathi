import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Hash, Layers, Pencil, Plus, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { Category } from "@/types";
import { useDataStore } from "@/stores/dataStore";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CategoryIcon } from "@/components/common/CategoryIcon";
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
  Td,
  Th,
} from "@/components/admin/AdminUI";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { generateId, slugify } from "@/lib/utils";

const ICON_OPTIONS = [
  { value: "droplets", label: "Droplets — plumbing" },
  { value: "zap", label: "Zap — electrical" },
  { value: "sparkles", label: "Sparkles — cleaning" },
  { value: "plug", label: "Plug — appliances" },
  { value: "hammer", label: "Hammer — carpentry" },
  { value: "paintbrush", label: "Paintbrush — painting" },
  { value: "bug", label: "Bug — pest control" },
  { value: "wrench", label: "Wrench — maintenance" },
  { value: "drill", label: "Drill — installation" },
];

const IMAGE_OPTIONS = [
  "/images/services/plumbing-1.jpg",
  "/images/services/electrical-1.jpg",
  "/images/services/cleaning-1.jpg",
  "/images/services/appliance-1.jpg",
  "/images/services/carpentry-1.jpg",
  "/images/services/painting-1.jpg",
  "/images/services/pest-2.jpg",
  "/images/services/house-1.jpg",
  "/images/services/installation-1.jpg",
  "/images/services/bathroom-1.jpg",
  "/images/services/kitchen-1.jpg",
  "/images/services/sofa-1.jpg",
];

interface CategoryFormState {
  name: string;
  slug: string;
  shortName: string;
  description: string;
  image: string;
  icon: string;
  accent: string;
  displayOrder: string;
}

const emptyForm: CategoryFormState = {
  name: "",
  slug: "",
  shortName: "",
  description: "",
  image: IMAGE_OPTIONS[0],
  icon: "wrench",
  accent: "#F5F3FF",
  displayOrder: "",
};

export default function AdminCategoriesPage() {
  const categories = useDataStore((state) => state.categories);
  const services = useDataStore((state) => state.services);
  const addCategory = useDataStore((state) => state.addCategory);
  const updateCategory = useDataStore((state) => state.updateCategory);
  const deleteCategory = useDataStore((state) => state.deleteCategory);

  const [query, setQuery] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState<CategoryFormState>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const serviceCounts = useMemo(() => {
    const counts = new Map<string, number>();
    services.forEach((service) => counts.set(service.categoryId, (counts.get(service.categoryId) ?? 0) + 1));
    return counts;
  }, [services]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return [...categories]
      .filter(
        (category) =>
          !needle ||
          category.name.toLowerCase().includes(needle) ||
          category.slug.toLowerCase().includes(needle) ||
          category.shortName.toLowerCase().includes(needle),
      )
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }, [categories, query]);

  const openAdd = () => {
    setEditing(null);
    setForm({ ...emptyForm, displayOrder: String(categories.length + 1) });
    setErrors({});
    setDialogOpen(true);
  };

  const openEdit = (category: Category) => {
    setEditing(category);
    setForm({
      name: category.name,
      slug: category.slug,
      shortName: category.shortName,
      description: category.description,
      image: category.image,
      icon: category.icon,
      accent: category.accent,
      displayOrder: String(category.displayOrder),
    });
    setErrors({});
    setDialogOpen(true);
  };

  const saveCategory = () => {
    const next: Record<string, string> = {};
    const name = form.name.trim();
    const slug = (editing ? form.slug : form.slug || slugify(name)).trim().toLowerCase();
    if (name.length < 2) next.name = "Enter a category name.";
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) next.slug = "Use lowercase letters, numbers and hyphens only.";
    if (form.shortName.trim().length < 2) next.shortName = "Add a short display name.";
    if (form.description.trim().length < 20) next.description = "Write at least 20 characters.";
    if (!form.image) next.image = "Select a category image.";
    const order = Number(form.displayOrder);
    if (!Number.isFinite(order) || order < 1) next.displayOrder = "Enter a display order of 1 or more.";
    if (categories.some((category) => category.id !== editing?.id && category.slug === slug)) {
      next.slug = "Another category already uses this slug.";
    }
    if (categories.some((category) => category.id !== editing?.id && category.name.toLowerCase() === name.toLowerCase())) {
      next.name = "Another category already uses this name.";
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const values = {
      name,
      slug,
      shortName: form.shortName.trim(),
      description: form.description.trim(),
      image: form.image,
      icon: form.icon,
      accent: form.accent,
      displayOrder: order,
    };

    if (editing) {
      updateCategory(editing.id, values);
      toast.success(`${name} updated.`);
    } else {
      addCategory({ ...values, id: generateId("cat") });
      toast.success(`${name} added to the catalogue.`);
    }
    setDialogOpen(false);
  };

  const handleDelete = (category: Category) => {
    const result = deleteCategory(category.id);
    if (result.success) toast.success(result.message);
    else toast.error(result.message);
  };

  const exportRows = categories.map((category) => ({
    id: category.id,
    name: category.name,
    slug: category.slug,
    shortName: category.shortName,
    description: category.description,
    icon: category.icon,
    accent: category.accent,
    displayOrder: category.displayOrder,
    services: serviceCounts.get(category.id) ?? 0,
  }));

  return (
    <>
      <AdminPageHeader
        eyebrow="Catalogue"
        title="Service categories"
        description="Manage the nine home service categories shown on the homepage and service discovery pages. Categories with services cannot be deleted."
        meta={
          <>
            <Badge variant="outline" className="border-line bg-white text-[9px]">
              <Layers className="h-3 w-3" /> {categories.length} categories
            </Badge>
            <Badge variant="outline" className="border-brand-200 bg-brand-50 text-[9px] text-brand-800">
              <Sparkles className="h-3 w-3" /> {services.length} services linked
            </Badge>
          </>
        }
        actions={
          <>
            <ExportCsvButton filename="worksaathi-categories" rows={exportRows} />
            <Button size="sm" onClick={openAdd}>
              <Plus className="h-3.5 w-3.5" /> Add category
            </Button>
          </>
        }
      />

      <AdminTableCard
        footer={
          <p className="text-[10px] text-muted">
            Display order controls the sequence on the homepage category grid and service filters.
          </p>
        }
      >
        <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center">
          <AdminSearch
            value={query}
            onChange={setQuery}
            placeholder="Search categories by name or slug…"
            className="sm:max-w-sm sm:flex-1"
          />
          <p className="text-[10px] text-muted sm:ml-auto">
            {filtered.length} of {categories.length} categories
          </p>
        </div>

        <AdminTable minWidth="min-w-[900px]">
          <thead>
            <tr>
              <Th>Category</Th>
              <Th>Slug</Th>
              <Th>Icon / accent</Th>
              <Th>Services</Th>
              <Th>Order</Th>
              <Th className="text-right">Actions</Th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <TableEmpty
                colSpan={6}
                title="No categories found"
                description="Adjust your search or create a new category for the service catalogue."
                action={
                  <Button variant="outline" size="sm" onClick={() => setQuery("")}>
                    Clear search
                  </Button>
                }
              />
            ) : (
              filtered.map((category) => (
                <tr key={category.id} className="transition-colors hover:bg-[#FCFCFD]">
                  <Td>
                    <div className="flex items-center gap-3">
                      <SafeImage
                        src={category.image}
                        alt={category.name}
                        className="h-11 w-14 shrink-0 rounded-lg border border-line"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-[11px] font-extrabold">{category.name}</p>
                        <p className="max-w-[280px] truncate text-[9px] text-muted">{category.description}</p>
                        <p className="font-mono text-[8px] text-muted/70">{category.id}</p>
                      </div>
                    </div>
                  </Td>
                  <Td>
                    <Link
                      to={`/services/category/${category.slug}`}
                      className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-brand-700 hover:underline"
                    >
                      {category.slug} <ArrowUpRight className="h-2.5 w-2.5" />
                    </Link>
                  </Td>
                  <Td>
                    <div className="flex items-center gap-2">
                      <span
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-line"
                        style={{ backgroundColor: category.accent }}
                      >
                        <CategoryIcon icon={category.icon} className="h-4 w-4 text-ink/70" />
                      </span>
                      <div>
                        <p className="text-[10px] font-semibold">{category.icon}</p>
                        <p className="font-mono text-[8px] text-muted">{category.accent}</p>
                      </div>
                    </div>
                  </Td>
                  <Td>
                    <Badge variant={serviceCounts.get(category.id) ? "default" : "secondary"} className="text-[9px]">
                      {serviceCounts.get(category.id) ?? 0} services
                    </Badge>
                  </Td>
                  <Td>
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-surface text-[10px] font-extrabold">
                      {category.displayOrder}
                    </span>
                  </Td>
                  <Td>
                    <div className="flex items-center justify-end gap-1">
                      <Button asChild variant="ghost" size="icon-sm" aria-label={`View ${category.name}`}>
                        <Link to={`/services/category/${category.slug}`}>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </Button>
                      <Button variant="ghost" size="icon-sm" onClick={() => openEdit(category)} aria-label={`Edit ${category.name}`}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <ConfirmAction
                        title={`Delete ${category.name}?`}
                        description={
                          serviceCounts.get(category.id)
                            ? "This category still has services linked to it. Reassign or delete those services first."
                            : "This removes the category from the catalogue. This action cannot be undone."
                        }
                        actionLabel="Delete category"
                        onConfirm={() => handleDelete(category)}
                      >
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Delete ${category.name}`}
                          className="text-red-600 hover:bg-red-50 hover:text-red-700"
                        >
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
            <DialogTitle>{editing ? "Edit category" : "Add a service category"}</DialogTitle>
            <DialogDescription>
              Category details feed the homepage grid, filters and service pages. Choose a valid included image and icon.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Category name" htmlFor="cat-name" error={errors.name}>
              <Input
                id="cat-name"
                value={form.name}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    name: event.target.value,
                    slug: editing ? current.slug : slugify(event.target.value),
                    shortName: current.shortName || event.target.value.split(" ")[0],
                  }))
                }
                placeholder="e.g. Appliance Repair"
              />
            </FormField>
            <FormField label="Short name" htmlFor="cat-short" error={errors.shortName} hint="Shown on compact category cards.">
              <Input
                id="cat-short"
                value={form.shortName}
                onChange={(event) => setForm((current) => ({ ...current, shortName: event.target.value }))}
                placeholder="e.g. Appliances"
              />
            </FormField>
            <FormField label="URL slug" htmlFor="cat-slug" error={errors.slug} hint="Used in /services/category/:slug.">
              <Input
                id="cat-slug"
                value={form.slug}
                onChange={(event) => setForm((current) => ({ ...current, slug: event.target.value }))}
                placeholder="appliance-repair"
              />
            </FormField>
            <FormField label="Display order" htmlFor="cat-order" error={errors.displayOrder}>
              <Input
                id="cat-order"
                type="number"
                min={1}
                value={form.displayOrder}
                onChange={(event) => setForm((current) => ({ ...current, displayOrder: event.target.value }))}
              />
            </FormField>
            <FormField label="Description" htmlFor="cat-description" error={errors.description} className="sm:col-span-2">
              <Textarea
                id="cat-description"
                rows={2}
                value={form.description}
                onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
                placeholder="A short description used on category cards and collection pages."
              />
            </FormField>
            <FormField label="Category icon" htmlFor="cat-icon">
              <Select value={form.icon} onValueChange={(value) => setForm((current) => ({ ...current, icon: value }))}>
                <SelectTrigger id="cat-icon">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ICON_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
            <FormField label="Accent background" htmlFor="cat-accent">
              <div className="flex items-center gap-2">
                <input
                  id="cat-accent"
                  type="color"
                  value={form.accent}
                  onChange={(event) => setForm((current) => ({ ...current, accent: event.target.value }))}
                  className="h-10 w-12 cursor-pointer rounded-lg border border-line bg-white p-1"
                  aria-label="Category accent colour"
                />
                <Input
                  value={form.accent}
                  onChange={(event) => setForm((current) => ({ ...current, accent: event.target.value }))}
                  className="font-mono text-xs uppercase"
                  maxLength={7}
                />
              </div>
            </FormField>
            <FormField label="Category image" error={errors.image} className="sm:col-span-2">
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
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
                    <SafeImage src={image} alt="" className="h-12 w-full" />
                  </button>
                ))}
              </div>
              <p className="mt-1 flex items-center gap-1 font-mono text-[9px] text-muted">
                <Hash className="h-2.5 w-2.5" /> {form.image}
              </p>
            </FormField>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button type="button" onClick={saveCategory}>
              {editing ? "Save changes" : "Add category"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
