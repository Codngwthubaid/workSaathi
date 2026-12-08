import { useMemo, useState } from "react";
import {
  CalendarDays,
  Eye,
  EyeOff,
  ImageIcon,
  Link2,
  Palette,
  Pencil,
  Plus,
  Store,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import type { Banner } from "@/types";
import { useDataStore } from "@/stores/dataStore";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { SafeImage } from "@/components/common/SafeImage";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { cn, formatDate, generateId } from "@/lib/utils";

const BANNER_IMAGES = [
  "/images/services/cleaning-1.jpg",
  "/images/services/plumbing-2.jpg",
  "/images/services/electrical-1.jpg",
  "/images/services/appliance-1.jpg",
  "/images/services/shop-1.jpg",
  "/images/services/painting-1.jpg",
  "/images/services/carpentry-1.jpg",
  "/images/services/pest-2.jpg",
  "/images/services/installation-1.jpg",
  "/images/services/house-1.jpg",
  "/images/services/kitchen-1.jpg",
  "/images/services/sofa-1.jpg",
];

const THEMES: Banner["theme"][] = ["purple", "green", "amber", "navy"];

const THEME_LABELS: Record<Banner["theme"], string> = {
  purple: "Purple",
  green: "Green",
  amber: "Amber",
  navy: "Navy",
};

const THEME_STYLES: Record<Banner["theme"], string> = {
  purple: "border-brand-200 bg-brand-50 text-brand-800",
  green: "border-green-200 bg-green-50 text-green-800",
  amber: "border-amber-200 bg-amber-50 text-amber-800",
  navy: "border-blue-200 bg-blue-50 text-blue-800",
};

const PREVIEW_BACKGROUNDS: Record<Banner["theme"], string> = {
  purple: "bg-brand-50",
  green: "bg-[#EDF8F0]",
  amber: "bg-[#FFF7E8]",
  navy: "bg-[#EFF3F9]",
};

interface BannerFormState {
  title: string;
  subtitle: string;
  cta: string;
  link: string;
  image: string;
  theme: Banner["theme"];
  active: boolean;
}

const emptyForm: BannerFormState = {
  title: "",
  subtitle: "",
  cta: "",
  link: "/services",
  image: BANNER_IMAGES[0],
  theme: "purple",
  active: true,
};

export default function AdminBannersPage() {
  const banners = useDataStore((state) => state.banners);
  const addBanner = useDataStore((state) => state.addBanner);
  const updateBanner = useDataStore((state) => state.updateBanner);
  const deleteBanner = useDataStore((state) => state.deleteBanner);

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [themeFilter, setThemeFilter] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Banner | null>(null);
  const [form, setForm] = useState<BannerFormState>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return [...banners]
      .filter((banner) =>
        statusFilter === "all"
          ? true
          : statusFilter === "active"
            ? banner.active
            : !banner.active,
      )
      .filter((banner) => (themeFilter === "all" ? true : banner.theme === themeFilter))
      .filter(
        (banner) =>
          !needle ||
          banner.title.toLowerCase().includes(needle) ||
          banner.subtitle.toLowerCase().includes(needle) ||
          banner.cta.toLowerCase().includes(needle) ||
          banner.link.toLowerCase().includes(needle),
      )
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [banners, statusFilter, themeFilter, query]);

  const { paged, page, setPage, pageCount, from, to } = usePagedRows(filtered);

  const activeCount = banners.filter((banner) => banner.active).length;

  const exportRows = filtered.map((banner) => ({
    id: banner.id,
    title: banner.title,
    subtitle: banner.subtitle,
    cta: banner.cta,
    link: banner.link,
    image: banner.image,
    theme: THEME_LABELS[banner.theme],
    active: banner.active ? "Yes" : "No",
    createdAt: formatDate(banner.createdAt),
  }));

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setErrors({});
    setDialogOpen(true);
  };

  const openEdit = (banner: Banner) => {
    setEditing(banner);
    setForm({
      title: banner.title,
      subtitle: banner.subtitle,
      cta: banner.cta,
      link: banner.link,
      image: banner.image,
      theme: banner.theme,
      active: banner.active,
    });
    setErrors({});
    setDialogOpen(true);
  };

  const toggleActive = (banner: Banner) => {
    updateBanner(banner.id, { active: !banner.active });
    toast.success(`“${banner.title}” is now ${banner.active ? "hidden" : "visible"} on the homepage.`);
  };

  const saveBanner = () => {
    const next: Record<string, string> = {};
    const title = form.title.trim();
    const subtitle = form.subtitle.trim();
    const cta = form.cta.trim();
    const link = form.link.trim();
    if (title.length < 5) next.title = "Enter a banner title with at least 5 characters.";
    if (title.length > 80) next.title = "Keep the title under 80 characters.";
    if (subtitle.length < 15) next.subtitle = "Write at least 15 characters so the banner reads clearly.";
    if (subtitle.length > 220) next.subtitle = "Keep the subtitle under 220 characters.";
    if (cta.length < 2) next.cta = "Add a short call-to-action label.";
    if (cta.length > 30) next.cta = "Keep the call-to-action under 30 characters.";
    if (!link.startsWith("/") || link.startsWith("//")) next.link = "Use an internal path such as /services or /hire-staff.";
    if (link.includes(" ")) next.link = "Links cannot contain spaces.";
    if (!BANNER_IMAGES.includes(form.image)) next.image = "Choose one of the bundled banner images.";
    if (!THEMES.includes(form.theme)) next.theme = "Choose a banner theme.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    if (editing) {
      updateBanner(editing.id, {
        title,
        subtitle,
        cta,
        link,
        image: form.image,
        theme: form.theme,
        active: form.active,
      });
      toast.success(`Banner “${title}” updated.`);
    } else {
      addBanner({
        id: generateId("ban"),
        title,
        subtitle,
        cta,
        link,
        image: form.image,
        theme: form.theme,
        active: form.active,
        createdAt: new Date().toISOString(),
      });
      toast.success(`Banner “${title}” created.`);
    }
    setDialogOpen(false);
  };

  const handleDelete = (banner: Banner) => {
    const result = deleteBanner(banner.id);
    if (result.success) toast.success(result.message);
    else toast.error(result.message);
  };

  return (
    <>
      <AdminPageHeader
        eyebrow="Catalogue"
        title="Promotional banners"
        description="Manage the homepage carousel that promotes seasonal services, hiring drives and local offers. Only active banners appear on the storefront."
        meta={
          <>
            <Badge variant="outline" className="border-line bg-white text-[9px]">
              <Store className="h-3 w-3" /> {banners.length} banners
            </Badge>
            <Badge variant="outline" className="border-green-200 bg-green-50 text-[9px] text-green-700">
              <Eye className="h-3 w-3" /> {activeCount} active
            </Badge>
            <Badge variant="outline" className="border-neutral-200 bg-surface text-[9px] text-muted">
              <EyeOff className="h-3 w-3" /> {banners.length - activeCount} hidden
            </Badge>
          </>
        }
        actions={
          <>
            <ExportCsvButton filename="worksaathi-banners" rows={exportRows} />
            <Button size="sm" onClick={openAdd}>
              <Plus className="h-3.5 w-3.5" /> Add banner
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
            label="banners"
          />
        }
      >
        <div className="flex flex-col gap-3 border-b border-line p-4 xl:flex-row xl:items-center">
          <AdminSearch
            value={query}
            onChange={(value) => {
              setQuery(value);
              setPage(1);
            }}
            placeholder="Search banner title, copy or link…"
            className="xl:max-w-sm xl:flex-1"
          />
          <div className="flex flex-wrap items-center gap-2">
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
                <SelectItem value="all">All banners</SelectItem>
                <SelectItem value="active">Active only</SelectItem>
                <SelectItem value="hidden">Hidden only</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={themeFilter}
              onValueChange={(value) => {
                setThemeFilter(value);
                setPage(1);
              }}
            >
              <SelectTrigger className="h-10 w-36 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All themes</SelectItem>
                {THEMES.map((theme) => (
                  <SelectItem key={theme} value={theme}>
                    {THEME_LABELS[theme]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setQuery("");
                setStatusFilter("all");
                setThemeFilter("all");
                setPage(1);
              }}
            >
              Clear
            </Button>
          </div>
          <p className="text-[10px] text-muted xl:ml-auto">
            {filtered.length} of {banners.length} · carousel order follows creation date
          </p>
        </div>

        <AdminTable minWidth="min-w-[960px]">
          <thead>
            <tr>
              <Th>Banner</Th>
              <Th>Copy</Th>
              <Th>CTA & link</Th>
              <Th>Theme</Th>
              <Th>Visibility</Th>
              <Th>Created</Th>
              <Th className="text-right">Actions</Th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <TableEmpty
                colSpan={7}
                title="No banners match these filters"
                description="Try a different status, theme or search term. Add a banner to promote a service or hiring campaign."
                action={
                  <Button variant="outline" size="sm" onClick={openAdd}>
                    Add your first banner
                  </Button>
                }
              />
            ) : (
              paged.map((banner) => (
                <tr key={banner.id} className="transition-colors hover:bg-[#FCFCFD]">
                  <Td>
                    <div className="flex items-center gap-2.5">
                      <SafeImage
                        src={banner.image}
                        alt={banner.title}
                        className="h-11 w-16 shrink-0 rounded-lg border border-line"
                      />
                      <div className="min-w-0">
                        <p className="max-w-[190px] truncate text-[10px] font-extrabold">{banner.title}</p>
                        <p className="font-mono text-[8px] text-muted">{banner.id}</p>
                      </div>
                    </div>
                  </Td>
                  <Td>
                    <p className="max-w-[260px] text-[9px] leading-4 text-muted line-clamp-2">{banner.subtitle}</p>
                  </Td>
                  <Td>
                    <p className="max-w-[130px] truncate text-[10px] font-bold">{banner.cta}</p>
                    <p className="flex max-w-[170px] items-center gap-1 truncate text-[9px] text-brand-700">
                      <Link2 className="h-2.5 w-2.5 shrink-0" /> {banner.link}
                    </p>
                  </Td>
                  <Td>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[9px] font-bold",
                        THEME_STYLES[banner.theme],
                      )}
                    >
                      <Palette className="h-2.5 w-2.5" /> {THEME_LABELS[banner.theme]}
                    </span>
                  </Td>
                  <Td>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={banner.active}
                        onCheckedChange={() => toggleActive(banner)}
                        aria-label={`Toggle banner ${banner.title}`}
                      />
                      <span className="text-[9px] font-semibold text-muted">
                        {banner.active ? "Live" : "Hidden"}
                      </span>
                    </div>
                  </Td>
                  <Td>
                    <p className="flex items-center gap-1 text-[9px] text-muted">
                      <CalendarDays className="h-2.5 w-2.5" /> {formatDate(banner.createdAt)}
                    </p>
                  </Td>
                  <Td>
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => openEdit(banner)}
                        aria-label={`Edit banner ${banner.id}`}
                        title="Edit banner"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <ConfirmAction
                        title={`Delete banner “${banner.title}”?`}
                        description="This permanently removes the banner from the homepage carousel and LocalStorage. Other banners remain unchanged. This action cannot be undone."
                        actionLabel="Delete banner"
                        onConfirm={() => handleDelete(banner)}
                      >
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Delete banner ${banner.id}`}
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

      <p className="mt-3 flex items-start gap-1.5 text-[9px] leading-4 text-muted">
        <ImageIcon className="mt-0.5 h-3 w-3 shrink-0 text-brand-600" />
        The homepage carousel automatically rotates active banners and pauses manual navigation. Use internal links only so
        every call-to-action works without a backend.
      </p>

      <BannerDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editing={editing}
        form={form}
        setForm={setForm}
        errors={errors}
        onSave={saveBanner}
      />
    </>
  );
}

function BannerDialog({
  open,
  onOpenChange,
  editing,
  form,
  setForm,
  errors,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editing: Banner | null;
  form: BannerFormState;
  setForm: React.Dispatch<React.SetStateAction<BannerFormState>>;
  errors: Record<string, string>;
  onSave: () => void;
}) {
  const update = <K extends keyof BannerFormState>(key: K, value: BannerFormState[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{editing ? `Edit banner ${editing.id}` : "Add a promotional banner"}</DialogTitle>
          <DialogDescription>
            Banners appear in the homepage carousel with an image, short promotional copy and a single call-to-action. Only
            active banners are visible to visitors.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Title" htmlFor="banner-title" error={errors.title} className="sm:col-span-2">
            <Input
              id="banner-title"
              value={form.title}
              maxLength={80}
              onChange={(event) => update("title", event.target.value)}
              placeholder="e.g. Make your home monsoon-ready"
            />
          </FormField>
          <FormField
            label="Subtitle"
            htmlFor="banner-subtitle"
            error={errors.subtitle}
            className="sm:col-span-2"
            hint="One or two sentences shown beside the image."
          >
            <Textarea
              id="banner-subtitle"
              rows={3}
              maxLength={220}
              value={form.subtitle}
              onChange={(event) => update("subtitle", event.target.value)}
              placeholder="Explain the offer and why residents should book."
            />
          </FormField>
          <FormField label="CTA label" htmlFor="banner-cta" error={errors.cta}>
            <Input
              id="banner-cta"
              value={form.cta}
              maxLength={30}
              onChange={(event) => update("cta", event.target.value)}
              placeholder="Explore home care"
            />
          </FormField>
          <FormField label="Internal link" htmlFor="banner-link" error={errors.link} hint="Must begin with /, e.g. /services.">
            <Input
              id="banner-link"
              value={form.link}
              onChange={(event) => update("link", event.target.value)}
              placeholder="/services"
            />
          </FormField>
          <FormField label="Theme" htmlFor="banner-theme" error={errors.theme}>
            <Select value={form.theme} onValueChange={(value) => update("theme", value as Banner["theme"])}>
              <SelectTrigger id="banner-theme">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {THEMES.map((theme) => (
                  <SelectItem key={theme} value={theme}>
                    {THEME_LABELS[theme]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
          <FormField label="Visibility" hint="Inactive banners are hidden from the storefront.">
            <label className="flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-line px-3 text-xs font-semibold">
              <Switch
                checked={form.active}
                onCheckedChange={(checked) => update("active", checked)}
                aria-label="Banner active"
              />
              {form.active ? "Active on homepage" : "Hidden from homepage"}
            </label>
          </FormField>

          <div className="sm:col-span-2">
            <FormField label="Banner image" error={errors.image} hint="Choose from the bundled local images.">
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
                {BANNER_IMAGES.map((image) => {
                  const selected = form.image === image;
                  return (
                    <button
                      key={image}
                      type="button"
                      onClick={() => update("image", image)}
                      aria-label={`Use image ${image.split("/").pop()}`}
                      aria-pressed={selected}
                      className={cn(
                        "overflow-hidden rounded-lg border-2 transition-all",
                        selected
                          ? "border-brand-700 ring-2 ring-brand-200"
                          : "border-transparent hover:border-brand-200",
                      )}
                    >
                      <SafeImage src={image} alt="" className="h-14 w-full" />
                    </button>
                  );
                })}
              </div>
            </FormField>
          </div>
        </div>

        <div>
          <p className="mb-1.5 text-[11px] font-bold text-ink">Homepage preview</p>
          <div className={cn("overflow-hidden rounded-2xl p-4 sm:p-5", PREVIEW_BACKGROUNDS[form.theme])}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-brand-700">WorkSaathi · Rampur</p>
                <p className="mt-1 text-base font-extrabold leading-tight">
                  {form.title || "Your banner title appears here"}
                </p>
                <p className="mt-1 line-clamp-2 text-[10px] leading-4 text-muted">
                  {form.subtitle || "Add a short subtitle to explain the promotion."}
                </p>
                <span className="mt-2 inline-flex items-center gap-1 rounded-lg bg-ink px-3 py-1.5 text-[10px] font-bold text-white">
                  {form.cta || "Learn more"} →
                </span>
                <p className="mt-1.5 flex items-center gap-1 text-[9px] text-muted">
                  <Link2 className="h-2.5 w-2.5" /> {form.link || "/services"}
                </p>
              </div>
              <SafeImage
                src={form.image}
                alt="Banner preview"
                className="h-28 w-full rounded-xl border border-white/60 sm:w-44"
              />
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="button" onClick={onSave}>
            {editing ? <Pencil className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {editing ? "Save banner" : "Create banner"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
