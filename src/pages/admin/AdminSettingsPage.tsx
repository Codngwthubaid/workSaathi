import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCopy,
  Database,
  Download,
  FileJson,
  HardDrive,
  KeyRound,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Trash2,
  UsersRound,
} from "lucide-react";
import { toast } from "sonner";
import type { SeedVersion } from "@/types";
import { useDataStore } from "@/stores/dataStore";
import { useAuthStore } from "@/stores/authStore";
import { useCartStore } from "@/stores/cartStore";
import { useFavouriteStore } from "@/stores/favouriteStore";
import { useRecentlyViewedStore } from "@/stores/recentStore";
import { useSettingsStore } from "@/stores/settingsStore";
import { DEMO_ACCOUNTS, SITE } from "@/constants";
import {
  ALL_STORAGE_KEYS,
  SEED_VERSION,
  STORAGE_KEYS,
  defaultSettings,
  exportAllData,
  readKey,
  resetApplicationData,
  storageAvailable,
  validateRelationships,
  type RelationshipIssue,
} from "@/lib/storage";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AdminPageHeader,
  AdminStatCard,
  AdminTable,
  AdminTableCard,
  ConfirmAction,
  Td,
  Th,
} from "@/components/admin/AdminUI";
import { downloadFile, formatDate, toCsv } from "@/lib/utils";

const COLLECTION_LABELS: Record<string, string> = {
  [STORAGE_KEYS.users]: "User accounts",
  [STORAGE_KEYS.services]: "Services",
  [STORAGE_KEYS.categories]: "Categories",
  [STORAGE_KEYS.professionals]: "Professionals",
  [STORAGE_KEYS.workers]: "Workers",
  [STORAGE_KEYS.bookings]: "Bookings",
  [STORAGE_KEYS.hiringRequests]: "Hiring requests",
  [STORAGE_KEYS.reviews]: "Reviews",
  [STORAGE_KEYS.addresses]: "Addresses",
  [STORAGE_KEYS.cart]: "Cart",
  [STORAGE_KEYS.favourites]: "Favourites",
  [STORAGE_KEYS.notifications]: "Notifications",
  [STORAGE_KEYS.settings]: "App settings",
  [STORAGE_KEYS.auth]: "Auth session",
  [STORAGE_KEYS.seedVersion]: "Seed version",
  [STORAGE_KEYS.banners]: "Banners",
  [STORAGE_KEYS.faqs]: "FAQs",
};

const formatBytes = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const summarizeRaw = (raw: string | null): { records: string; status: "Stored" | "Missing" | "Corrupt" } => {
  if (raw === null) return { records: "0", status: "Missing" };
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) return { records: String(parsed.length), status: "Stored" };
    if (parsed === null) return { records: "Empty", status: "Stored" };
    if (typeof parsed === "object") return { records: "1 object", status: "Stored" };
    return { records: String(parsed), status: "Stored" };
  } catch {
    return { records: "—", status: "Corrupt" };
  }
};

export default function AdminSettingsPage() {
  const navigate = useNavigate();
  const users = useDataStore((state) => state.users);
  const services = useDataStore((state) => state.services);
  const categories = useDataStore((state) => state.categories);
  const professionals = useDataStore((state) => state.professionals);
  const workers = useDataStore((state) => state.workers);
  const bookings = useDataStore((state) => state.bookings);
  const hiringRequests = useDataStore((state) => state.hiringRequests);
  const reviews = useDataStore((state) => state.reviews);
  const addresses = useDataStore((state) => state.addresses);
  const notifications = useDataStore((state) => state.notifications);
  const banners = useDataStore((state) => state.banners);
  const faqs = useDataStore((state) => state.faqs);
  const refresh = useDataStore((state) => state.refresh);

  const [tick, setTick] = useState(0);
  const [issues, setIssues] = useState<RelationshipIssue[]>(() => validateRelationships());
  const [lastChecked, setLastChecked] = useState(() => new Date().toISOString());
  const [resetting, setResetting] = useState(false);

  const storageReady = useMemo(() => storageAvailable(), []);

  const seed = useMemo(
    () => readKey<SeedVersion | null>(STORAGE_KEYS.seedVersion, null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tick],
  );

  const storage = useMemo(() => {
    let bytes = 0;
    let keys = 0;
    let corruptBackups = 0;
    try {
      for (let index = 0; index < window.localStorage.length; index += 1) {
        const key = window.localStorage.key(index);
        if (!key || !key.startsWith("worksaathi_")) continue;
        const value = window.localStorage.getItem(key) ?? "";
        if (key.endsWith("__corrupt_backup")) {
          corruptBackups += 1;
          continue;
        }
        keys += 1;
        bytes += new TextEncoder().encode(value).length;
      }
    } catch {
      // Storage may be unavailable in private browsing; values remain in memory.
    }
    return { bytes, keys, corruptBackups };
  }, [tick, users, services, categories, professionals, workers, bookings, hiringRequests, reviews, addresses, notifications, banners, faqs]);

  const collections = useMemo(
    () =>
      ALL_STORAGE_KEYS.map((key) => {
        let raw: string | null = null;
        try {
          raw = window.localStorage.getItem(key);
        } catch {
          raw = null;
        }
        const summary = summarizeRaw(raw);
        return {
          key,
          label: COLLECTION_LABELS[key] ?? key,
          ...summary,
          bytes: raw ? new TextEncoder().encode(raw).length : 0,
        };
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tick, users, services, categories, professionals, workers, bookings, hiringRequests, reviews, addresses, notifications, banners, faqs],
  );

  const totalRecords = useMemo(
    () =>
      users.length +
      services.length +
      categories.length +
      professionals.length +
      workers.length +
      bookings.length +
      hiringRequests.length +
      reviews.length +
      addresses.length +
      notifications.length +
      banners.length +
      faqs.length,
    [users, services, categories, professionals, workers, bookings, hiringRequests, reviews, addresses, notifications, banners, faqs],
  );

  const runValidation = () => {
    const next = validateRelationships();
    setIssues(next);
    setLastChecked(new Date().toISOString());
    setTick((current) => current + 1);
    if (next.length === 0) toast.success("Relationship check passed. Every record points to a valid related record.");
    else toast.warning(`${next.length} relationship issue${next.length === 1 ? "" : "s"} found. Review the list below.`);
  };

  const refreshSnapshot = () => {
    refresh();
    setTick((current) => current + 1);
    toast.success("Admin data refreshed from LocalStorage.");
  };

  const exportJson = () => {
    const json = exportAllData();
    downloadFile(`worksaathi-data-export-${new Date().toISOString().slice(0, 10)}.json`, json, "application/json");
    toast.success("Full dataset exported as JSON.");
  };

  const copyJson = async () => {
    try {
      await navigator.clipboard.writeText(exportAllData());
      toast.success("Full dataset copied to the clipboard.");
    } catch {
      toast.error("Clipboard access was blocked. Use Export JSON instead.");
    }
  };

  const exportSummaryCsv = () => {
    const rows = collections.map((collection) => ({
      collection: collection.label,
      storageKey: collection.key,
      records: collection.records,
      status: collection.status,
      size: formatBytes(collection.bytes),
    }));
    downloadFile(`worksaathi-storage-summary-${new Date().toISOString().slice(0, 10)}.csv`, `\ufeff${toCsv(rows)}`);
    toast.success("Storage summary exported as CSV.");
  };

  const resetAll = () => {
    setResetting(true);
    try {
      resetApplicationData();
      useDataStore.getState().refresh();
      useCartStore.getState().clear();
      useFavouriteStore.getState().clear();
      useRecentlyViewedStore.getState().clear();
      useSettingsStore.setState({ ...defaultSettings });
      useAuthStore.getState().logout();
      toast.success("Demo data restored to the original seed. Sign in again to continue.");
      navigate("/login");
    } catch (error) {
      console.error("WorkSaathi reset failed", error);
      toast.error("The reset could not be completed. Check browser storage permissions.");
    } finally {
      setResetting(false);
    }
  };

  return (
    <>
      <AdminPageHeader
        eyebrow="System"
        title="Platform settings & demo data"
        description="Inspect the LocalStorage data layer, validate relationships, export a complete JSON backup and restore the original seed dataset for a clean demonstration."
        meta={
          <>
            <Badge variant="outline" className="border-green-200 bg-green-50 text-[9px] text-green-700">
              <span className="mr-0.5 h-1 w-1 rounded-full bg-green-600" /> LocalStorage {storageReady ? "available" : "fallback"}
            </Badge>
            <Badge variant="outline" className="border-line bg-white text-[9px]">
              <Database className="h-3 w-3" /> Seed v{seed?.version ?? SEED_VERSION}
            </Badge>
            <Badge variant="outline" className="border-line bg-white text-[9px]">
              <HardDrive className="h-3 w-3" /> {formatBytes(storage.bytes)} used
            </Badge>
          </>
        }
        actions={
          <>
            <Button variant="outline" size="sm" onClick={refreshSnapshot}>
              <RefreshCw className="h-3.5 w-3.5" /> Refresh
            </Button>
            <Button size="sm" onClick={exportJson}>
              <Download className="h-3.5 w-3.5" /> Export JSON
            </Button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStatCard
          label="Seed version"
          value={`v${seed?.version ?? SEED_VERSION}`}
          hint={seed ? `Seeded ${formatDate(seed.seededAt, "dd MMM yyyy, h:mm a")}` : "Seed metadata not found"}
          icon={Database}
        />
        <AdminStatCard
          label="Stored records"
          value={totalRecords}
          hint="Across all domain collections in the current dataset"
          icon={FileJson}
          tone="blue"
        />
        <AdminStatCard
          label="LocalStorage usage"
          value={formatBytes(storage.bytes)}
          hint={`${storage.keys} WorkSaathi keys · ${storage.corruptBackups} corruption backup(s)`}
          icon={HardDrive}
          tone="amber"
        />
        <AdminStatCard
          label="Relationship issues"
          value={issues.length}
          hint={issues.length === 0 ? "All foreign keys resolve correctly" : "Open the health check to review"}
          icon={issues.length === 0 ? ShieldCheck : AlertTriangle}
          tone={issues.length === 0 ? "green" : "rose"}
        />
      </div>

      <div className="mt-5 grid gap-4 xl:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <div className="rounded-2xl border border-line bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="text-sm font-extrabold">Data health check</h2>
              <p className="mt-0.5 text-[11px] leading-5 text-muted">
                Verifies that services, bookings, reviews and hiring requests reference records that still exist.
              </p>
            </div>
            <Button size="sm" onClick={runValidation}>
              <ShieldCheck className="h-3.5 w-3.5" /> Run check
            </Button>
          </div>

          <p className="mt-2 text-[9px] text-muted">
            Last checked {formatDate(lastChecked, "dd MMM yyyy, h:mm:ss a")}
          </p>

          {issues.length === 0 ? (
            <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-green-200 bg-green-50 p-3">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-700" />
              <div>
                <p className="text-[11px] font-extrabold text-green-800">No relationship issues detected</p>
                <p className="mt-0.5 text-[10px] leading-5 text-green-700">
                  Every service has a category, every booking has a valid customer, address and service, and every review
                  points to a completed booking.
                </p>
              </div>
            </div>
          ) : (
            <div className="mt-3">
              <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                <div>
                  <p className="text-[11px] font-extrabold text-amber-800">
                    {issues.length} issue{issues.length === 1 ? "" : "s"} found
                  </p>
                  <p className="mt-0.5 text-[10px] leading-5 text-amber-700">
                    Review and fix the affected records, or reset the demo data to restore the original seed.
                  </p>
                </div>
              </div>
              <ul className="mt-3 max-h-56 space-y-1.5 overflow-y-auto pr-1">
                {issues.slice(0, 50).map((issue, index) => (
                  <li
                    key={`${issue.entity}-${issue.id}-${index}`}
                    className="rounded-lg border border-line px-2.5 py-2 text-[10px] leading-4"
                  >
                    <span className="font-extrabold">{issue.entity}</span>{" "}
                    <span className="font-mono text-[9px] text-brand-700">{issue.id}</span>
                    <p className="text-muted">{issue.issue}</p>
                  </li>
                ))}
              </ul>
              {issues.length > 50 && (
                <p className="mt-1.5 text-[9px] text-muted">Showing the first 50 of {issues.length} issues.</p>
              )}
            </div>
          )}

          {seed && (
            <div className="mt-4 rounded-xl bg-surface p-3 text-[10px] leading-5">
              <p className="text-[9px] font-extrabold uppercase tracking-wide text-muted">Seed metadata</p>
              <p className="mt-1">
                Version <strong>v{seed.version}</strong> · Seeded {formatDate(seed.seededAt, "dd MMM yyyy, h:mm a")}
              </p>
              <p className="text-muted">{seed.migrationNotes}</p>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-line bg-white p-4 shadow-sm sm:p-5">
          <h2 className="text-sm font-extrabold">Data export</h2>
          <p className="mt-0.5 text-[11px] leading-5 text-muted">
            Download a portable copy of every collection. Exports include user profile data, so treat demo files with the same
            care as the browser storage.
          </p>

          <div className="mt-3 space-y-2">
            <Button variant="outline" className="w-full justify-start" onClick={exportJson}>
              <Download className="h-4 w-4" /> Export full dataset as JSON
            </Button>
            <Button variant="outline" className="w-full justify-start" onClick={copyJson}>
              <ClipboardCopy className="h-4 w-4" /> Copy JSON to clipboard
            </Button>
            <Button variant="outline" className="w-full justify-start" onClick={exportSummaryCsv}>
              <FileJson className="h-4 w-4" /> Export storage summary as CSV
            </Button>
          </div>

          <div className="mt-4 rounded-xl border border-brand-200 bg-brand-50 p-3">
            <p className="flex items-center gap-1.5 text-[10px] font-extrabold text-brand-800">
              <KeyRound className="h-3 w-3" /> Demo accounts
            </p>
            <ul className="mt-2 space-y-2">
              {DEMO_ACCOUNTS.map((account) => (
                <li key={account.email} className="text-[9px] leading-4">
                  <p className="font-bold text-ink">
                    {account.role} · {account.email}
                  </p>
                  <p className="text-muted">
                    Password: <code className="rounded bg-white px-1 py-0.5 font-mono text-[8px]">{account.password}</code>
                  </p>
                </li>
              ))}
            </ul>
            <p className="mt-2 flex items-start gap-1 text-[8px] leading-4 text-brand-700">
              <ShieldCheck className="mt-0.5 h-2.5 w-2.5 shrink-0" /> Demo-only credentials. Never enter real personal or
              payment information.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5">
        <AdminTableCard
          footer={
            <div className="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
              <p className="text-[10px] text-muted">
                {collections.filter((collection) => collection.status === "Stored").length} of {collections.length} storage
                keys present · {storage.keys} total keys
              </p>
              <Button variant="outline" size="sm" onClick={refreshSnapshot}>
                <RefreshCw className="h-3.5 w-3.5" /> Refresh snapshot
              </Button>
            </div>
          }
        >
          <div className="flex flex-col gap-1 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-extrabold">LocalStorage collections</h2>
              <p className="mt-0.5 text-[10px] text-muted">
                Read-only view of the keys behind the Zustand data layer. Updates are written instantly.
              </p>
            </div>
            <Badge variant="outline" className="w-fit border-line bg-white text-[9px]">
              <HardDrive className="h-3 w-3" /> {formatBytes(storage.bytes)}
            </Badge>
          </div>
          <AdminTable minWidth="min-w-[720px]">
            <thead>
              <tr>
                <Th>Collection</Th>
                <Th>Storage key</Th>
                <Th className="text-right">Records</Th>
                <Th className="text-right">Size</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody>
              {collections.map((collection) => (
                <tr key={collection.key} className="transition-colors hover:bg-[#FCFCFD]">
                  <Td>
                    <p className="flex items-center gap-1.5 text-[10px] font-bold">
                      <Database className="h-3 w-3 text-brand-600" /> {collection.label}
                    </p>
                  </Td>
                  <Td>
                    <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-[9px] text-muted">{collection.key}</code>
                  </Td>
                  <Td className="text-right text-[10px] font-extrabold">{collection.records}</Td>
                  <Td className="text-right text-[10px] text-muted">
                    {collection.bytes === 0 ? "—" : formatBytes(collection.bytes)}
                  </Td>
                  <Td>
                    <span
                      className={
                        collection.status === "Stored"
                          ? "inline-flex items-center gap-1 rounded-full border border-green-200 bg-green-50 px-2 py-0.5 text-[9px] font-bold text-green-700"
                          : collection.status === "Corrupt"
                            ? "inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-[9px] font-bold text-red-700"
                            : "inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[9px] font-bold text-amber-700"
                      }
                    >
                      <span className="h-1 w-1 rounded-full bg-current" /> {collection.status}
                    </span>
                  </Td>
                </tr>
              ))}
            </tbody>
          </AdminTable>
        </AdminTableCard>
      </div>

      <div className="mt-5 grid gap-4 xl:grid-cols-2">
        <div className="rounded-2xl border border-line bg-white p-4 shadow-sm sm:p-5">
          <h2 className="flex items-center gap-1.5 text-sm font-extrabold">
            <UsersRound className="h-4 w-4 text-brand-700" /> Dataset composition
          </h2>
          <p className="mt-0.5 text-[11px] leading-5 text-muted">
            Current record counts. The initial seed ships with 120+ services, 40 professionals, 30 workers and 20 customers
            for a realistic demonstration.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {[
              { label: "Users", value: users.length },
              { label: "Categories", value: categories.length },
              { label: "Services", value: services.length },
              { label: "Professionals", value: professionals.length },
              { label: "Workers", value: workers.length },
              { label: "Bookings", value: bookings.length },
              { label: "Hiring requests", value: hiringRequests.length },
              { label: "Reviews", value: reviews.length },
              { label: "Addresses", value: addresses.length },
              { label: "Notifications", value: notifications.length },
              { label: "Banners", value: banners.length },
              { label: "FAQs", value: faqs.length },
            ].map((item) => (
              <div key={item.label} className="rounded-lg bg-surface px-2.5 py-2">
                <p className="text-[8px] font-bold uppercase tracking-wide text-muted">{item.label}</p>
                <p className="mt-0.5 text-sm font-extrabold">{item.value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-red-200 bg-white p-4 shadow-sm sm:p-5">
          <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-red-700">
            <AlertTriangle className="h-4 w-4" /> Danger zone
          </h2>
          <p className="mt-0.5 text-[11px] leading-5 text-muted">
            Reset clears every <code className="rounded bg-surface px-1 font-mono text-[9px]">worksaathi_*</code> LocalStorage
            key in this browser, then reseeds the original demo dataset. Any accounts, bookings, reviews, settings and
            favourites you created will be lost.
          </p>
          <div className="mt-3 rounded-xl border border-red-100 bg-red-50/60 p-3 text-[10px] leading-5 text-red-800">
            <p className="font-bold">Before resetting:</p>
            <ul className="mt-1 list-inside list-disc space-y-0.5">
              <li>Export a JSON backup if you need the current demo records.</li>
              <li>The administrator session is signed out and the app returns to the login page.</li>
              <li>The original seed version, reviews and cash-payment history are restored.</li>
            </ul>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <ConfirmAction
              title="Reset all WorkSaathi demo data?"
              description="This permanently removes the current LocalStorage dataset and restores the original seed. You will be signed out. This cannot be undone unless you exported a JSON backup."
              actionLabel={resetting ? "Resetting…" : "Reset demo data"}
              onConfirm={resetAll}
            >
              <Button variant="outline" size="sm" className="border-red-200 text-red-700 hover:bg-red-50" disabled={resetting}>
                <RotateCcw className="h-3.5 w-3.5" /> Reset demo data
              </Button>
            </ConfirmAction>
            <Button variant="ghost" size="sm" onClick={exportJson}>
              <Download className="h-3.5 w-3.5" /> Back up first
            </Button>
          </div>
          <p className="mt-3 flex items-start gap-1.5 text-[9px] leading-4 text-muted">
            <ShieldCheck className="mt-0.5 h-3 w-3 shrink-0 text-brand-600" />
            This application is a frontend-only academic demonstration for {SITE.city}, {SITE.state}. No server, external
            database or real payment system is connected.
          </p>
        </div>
      </div>

      <p className="mt-4 flex items-center gap-1.5 text-[9px] text-muted">
        <Trash2 className="h-3 w-3" /> LocalStorage is scoped to this browser and profile. Export data before clearing browser
        storage or switching devices.
      </p>
    </>
  );
}
