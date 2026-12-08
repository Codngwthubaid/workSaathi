import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Banknote,
  CalendarCheck2,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  IndianRupee,
  LayoutDashboard,
  RefreshCw,
  Sparkles,
  Star,
  Store,
  TrendingUp,
  UserCheck,
  Users,
  UsersRound,
  Wrench,
  XCircle,
} from "lucide-react";
import {
  Bar,
  BarChart,
  Cell,
  CartesianGrid,
  ComposedChart,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import { AdminPageHeader, AdminStatCard, AdminTable, AdminTableCard, Td, Th } from "@/components/admin/AdminUI";
import { AdminQuickLink } from "@/components/admin/AdminLayout";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useDataStore } from "@/stores/dataStore";
import { useCurrentUser } from "@/stores/authStore";
import { formatDate, formatINR, getInitials } from "@/lib/utils";
import { BOOKING_STATUSES, HIRING_STATUSES } from "@/constants";
import { format, isSameMonth, parseISO, startOfMonth, subMonths } from "date-fns";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { BookingStatus, HiringStatus } from "@/types";

const CHART_COLORS = ["#6D28D9", "#8B5CF6", "#C4B5FD", "#16A34A", "#F59E0B", "#0EA5E9", "#EF4444", "#64748B"];

const tooltipStyle = {
  borderRadius: 12,
  border: "1px solid #E5E7EB",
  fontSize: 11,
  boxShadow: "0 10px 30px rgba(23,23,23,0.08)",
};

const axisTick = { fontSize: 9, fill: "#6B7280" };

export default function AdminDashboardPage() {
  const user = useCurrentUser();
  const users = useDataStore((state) => state.users);
  const services = useDataStore((state) => state.services);
  const categories = useDataStore((state) => state.categories);
  const professionals = useDataStore((state) => state.professionals);
  const workers = useDataStore((state) => state.workers);
  const bookings = useDataStore((state) => state.bookings);
  const hiringRequests = useDataStore((state) => state.hiringRequests);
  const reviews = useDataStore((state) => state.reviews);
  const addresses = useDataStore((state) => state.addresses);
  const refresh = useDataStore((state) => state.refresh);

  const stats = useMemo(() => {
    const completed = bookings.filter((booking) => booking.status === "Completed");
    const paid = bookings.filter((booking) => booking.paymentStatus === "Paid");
    const activeHiring = hiringRequests.filter((request) =>
      ["Accepted", "Worker Assigned", "Active"].includes(request.status),
    );
    const averageRating = services.length
      ? services.reduce((sum, service) => sum + service.rating, 0) / services.length
      : 0;

    return {
      customers: users.filter((entry) => entry.role === "customer").length,
      shopOwners: users.filter((entry) => entry.role === "shop_owner").length,
      services: services.length,
      professionals: professionals.length,
      workers: workers.length,
      bookings: bookings.length,
      pending: bookings.filter((booking) =>
        ["Pending", "Confirmed", "Professional Assigned", "On the Way", "In Progress"].includes(booking.status),
      ).length,
      completed: completed.length,
      cancelled: bookings.filter((booking) => booking.status === "Cancelled").length,
      activeHiring: activeHiring.length,
      completedHiring: hiringRequests.filter((request) => request.status === "Completed").length,
      cashCollected: paid.reduce((sum, booking) => sum + booking.total, 0),
      averageRating,
      paidBookings: paid.length,
      addresses: addresses.length,
      reviews: reviews.length,
    };
  }, [users, services, professionals, workers, bookings, hiringRequests, reviews, addresses]);

  const trendData = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 6 }, (_, index) => {
      const month = startOfMonth(subMonths(now, 5 - index));
      const monthBookings = bookings.filter((booking) => {
        try {
          return isSameMonth(parseISO(booking.createdAt), month);
        } catch {
          return false;
        }
      });
      const monthHires = hiringRequests.filter((request) => {
        try {
          return isSameMonth(parseISO(request.createdAt), month);
        } catch {
          return false;
        }
      });
      const revenue = bookings
        .filter((booking) => {
          if (booking.paymentStatus !== "Paid") return false;
          try {
            return isSameMonth(parseISO(booking.paidAt ?? booking.updatedAt), month);
          } catch {
            return false;
          }
        })
        .reduce((sum, booking) => sum + booking.total, 0);

      return {
        month: format(month, "MMM yy"),
        bookings: monthBookings.length,
        hiring: monthHires.length,
        revenue,
      };
    });
  }, [bookings, hiringRequests]);

  const categoryData = useMemo(() => {
    const serviceById = new Map(services.map((service) => [service.id, service]));
    const categoryById = new Map(categories.map((category) => [category.id, category.name]));
    const counts = new Map<string, number>();
    bookings.forEach((booking) => {
      booking.services.forEach((item) => {
        const service = serviceById.get(item.serviceId);
        if (!service) return;
        const name = categoryById.get(service.categoryId) ?? "Other";
        counts.set(name, (counts.get(name) ?? 0) + item.quantity);
      });
    });
    return [...counts.entries()]
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [bookings, services, categories]);

  const statusData = useMemo(
    () =>
      BOOKING_STATUSES.map((status) => ({
        status: status.replace("Professional Assigned", "Pro. Assigned"),
        full: status,
        count: bookings.filter((booking) => booking.status === status).length,
      })),
    [bookings],
  );

  const hiringStatusData = useMemo(
    () =>
      HIRING_STATUSES.map((status) => ({
        status,
        count: hiringRequests.filter((request) => request.status === status).length,
      })),
    [hiringRequests],
  );

  const popularServices = useMemo(() => {
    const serviceById = new Map(services.map((service) => [service.id, service]));
    const counts = new Map<string, { name: string; count: number; revenue: number }>();
    bookings.forEach((booking) => {
      booking.services.forEach((item) => {
        const current = counts.get(item.serviceId) ?? {
          name: serviceById.get(item.serviceId)?.name ?? item.name,
          count: 0,
          revenue: 0,
        };
        current.count += item.quantity;
        current.revenue += item.price * item.quantity;
        counts.set(item.serviceId, current);
      });
    });
    return [...counts.values()].sort((a, b) => b.count - a.count).slice(0, 6);
  }, [bookings, services]);

  const recentBookings = useMemo(
    () =>
      [...bookings]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 6),
    [bookings],
  );

  const userById = useMemo(() => new Map(users.map((entry) => [entry.id, entry])), [users]);
  const categoryById = useMemo(() => new Map(categories.map((category) => [category.id, category])), [categories]);

  const refreshDashboard = () => {
    refresh();
    toast.success("Dashboard refreshed from LocalStorage.");
  };

  const snapshotCsv = [
    {
      metric: "Registered customers",
      value: stats.customers,
    },
    { metric: "Shop owners", value: stats.shopOwners },
    { metric: "Services", value: stats.services },
    { metric: "Professionals", value: stats.professionals },
    { metric: "Workers", value: stats.workers },
    { metric: "Total bookings", value: stats.bookings },
    { metric: "Pending bookings", value: stats.pending },
    { metric: "Completed bookings", value: stats.completed },
    { metric: "Cancelled bookings", value: stats.cancelled },
    { metric: "Active hiring requests", value: stats.activeHiring },
    { metric: "Completed hiring requests", value: stats.completedHiring },
    { metric: "Cash recorded (INR)", value: stats.cashCollected },
    { metric: "Average service rating", value: stats.averageRating.toFixed(2) },
  ];

  const downloadSnapshot = () => {
    const rows = [
      ...snapshotCsv,
      { metric: "— Monthly booking trend —", value: "" },
      ...trendData.map((row) => ({
        metric: `${row.month} bookings / hiring / cash`,
        value: `${row.bookings} / ${row.hiring} / ${row.revenue}`,
      })),
    ];
    const csv = ["metric,value", ...rows.map((row) => `"${row.metric}","${row.value}"`)].join("\n");
    const blob = new Blob([`\ufeff${csv}`], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "worksaathi-dashboard-report.csv";
    anchor.click();
    URL.revokeObjectURL(url);
    toast.success("Dashboard report downloaded.");
  };

  return (
    <>
      <AdminPageHeader
        eyebrow="Platform overview"
        title={`Namaste, ${user?.fullName.split(" ")[0] ?? "Admin"}`}
        description="A live snapshot of WorkSaathi activity in Rampur. Every number and chart below is calculated from the LocalStorage demo data."
        meta={
          <>
            <Badge variant="outline" className="border-line bg-white text-[9px]">
              <CalendarClock className="h-3 w-3 text-brand-600" /> {formatDate(new Date(), "EEEE, dd MMM yyyy")}
            </Badge>
            <Badge variant="outline" className="border-green-200 bg-green-50 text-[9px] text-green-700">
              <CheckCircle2 className="h-3 w-3" /> Data hydrated
            </Badge>
            <Badge variant="outline" className="border-line bg-white text-[9px]">
              {stats.addresses} saved addresses · {stats.reviews} reviews
            </Badge>
          </>
        }
        actions={
          <>
            <Button type="button" variant="outline" size="sm" onClick={refreshDashboard}>
              <RefreshCw className="h-3.5 w-3.5" /> Refresh
            </Button>
            <Button type="button" size="sm" onClick={downloadSnapshot}>
              <TrendingUp className="h-3.5 w-3.5" /> Export report
            </Button>
          </>
        }
      />

      <section aria-label="Key platform statistics" className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6">
        <AdminStatCard label="Customers" value={stats.customers} hint="Registered customer accounts" icon={Users} tone="brand" />
        <AdminStatCard
          label="Shop owners"
          value={stats.shopOwners}
          hint="Business accounts hiring staff"
          icon={Store}
          tone="blue"
        />
        <AdminStatCard label="Services" value={stats.services} hint="Across the full catalogue" icon={Sparkles} tone="amber" />
        <AdminStatCard
          label="Professionals"
          value={stats.professionals}
          hint="Home service professionals"
          icon={Wrench}
          tone="green"
        />
        <AdminStatCard label="Workers" value={stats.workers} hint="Profiles available to hire" icon={UsersRound} tone="slate" />
        <AdminStatCard
          label="Total bookings"
          value={stats.bookings}
          hint={`${stats.pending} still in progress`}
          icon={CalendarCheck2}
          tone="brand"
        />
        <AdminStatCard
          label="Pending bookings"
          value={stats.pending}
          hint="Pending through in-progress"
          icon={CalendarClock}
          tone="amber"
        />
        <AdminStatCard label="Completed" value={stats.completed} hint="Successfully finished services" icon={CheckCircle2} tone="green" />
        <AdminStatCard label="Cancelled" value={stats.cancelled} hint="Customer or admin cancellations" icon={XCircle} tone="rose" />
        <AdminStatCard
          label="Active hiring"
          value={stats.activeHiring}
          hint="Accepted to active agreements"
          icon={UserCheck}
          tone="blue"
        />
        <AdminStatCard
          label="Completed hiring"
          value={stats.completedHiring}
          hint="Closed staffing agreements"
          icon={ClipboardList}
          tone="slate"
        />
        <AdminStatCard
          label="Cash recorded"
          value={formatINR(stats.cashCollected, true)}
          hint={`${stats.paidBookings} bookings marked paid`}
          icon={Banknote}
          tone="green"
        />
        <AdminStatCard
          label="Average rating"
          value={stats.averageRating.toFixed(2)}
          hint="Average across all services"
          icon={Star}
          tone="amber"
        />
        <AdminStatCard
          label="Recorded revenue"
          value={formatINR(stats.cashCollected)}
          hint="Cash after service only"
          icon={IndianRupee}
          tone="brand"
        />
        <AdminStatCard
          label="Professionals available"
          value={professionals.filter((professional) => professional.available).length}
          hint="Ready for new assignments"
          icon={LayoutDashboard}
          tone="green"
        />
        <AdminStatCard
          label="Workers available"
          value={workers.filter((worker) => worker.availability === "Available").length}
          hint="Open to shop hiring"
          icon={UsersRound}
          tone="blue"
        />
      </section>

      <div className="mt-5 grid gap-4 xl:grid-cols-3">
        <ChartCard
          title="Monthly booking & hiring trends"
          description="Bookings created vs hiring requests raised over the last six months."
          className="xl:col-span-2"
        >
          <ResponsiveContainer width="100%" height={270}>
            <ComposedChart data={trendData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F1F4" vertical={false} />
              <XAxis dataKey="month" tick={axisTick} axisLine={false} tickLine={false} />
              <YAxis tick={axisTick} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="bookings" name="Bookings" fill="#6D28D9" radius={[5, 5, 0, 0]} maxBarSize={34} />
              <Line
                type="monotone"
                dataKey="hiring"
                name="Hiring requests"
                stroke="#F59E0B"
                strokeWidth={2}
                dot={{ r: 3, fill: "#F59E0B" }}
              />
            </ComposedChart>
          </ResponsiveContainer>
          <div className="mt-2 flex flex-wrap items-center gap-4 text-[9px] font-semibold text-muted">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-sm bg-brand-700" /> Home service bookings
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-amber-500" /> Shop hiring requests
            </span>
            <span className="ml-auto">Calculated from createdAt timestamps</span>
          </div>
        </ChartCard>

        <ChartCard title="Bookings by category" description="Share of service quantity booked per category.">
          {categoryData.length === 0 ? (
            <ChartEmpty message="No bookings yet. Category distribution will appear here." />
          ) : (
            <>
              <ResponsiveContainer width="100%" height={210}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={52}
                    outerRadius={82}
                    paddingAngle={2}
                    stroke="#fff"
                    strokeWidth={2}
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={entry.name} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
              <div className="grid grid-cols-2 gap-1.5">
                {categoryData.slice(0, 6).map((entry, index) => (
                  <div key={entry.name} className="flex min-w-0 items-center gap-1.5 text-[9px] text-muted">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }}
                    />
                    <span className="truncate">{entry.name}</span>
                    <span className="ml-auto font-bold text-ink">{entry.value}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </ChartCard>

        <ChartCard title="Cash payments recorded" description="Cash marked as paid per month — no online gateway.">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={trendData} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F1F4" vertical={false} />
              <XAxis dataKey="month" tick={axisTick} axisLine={false} tickLine={false} />
              <YAxis tick={axisTick} axisLine={false} tickLine={false} tickFormatter={(value: number) => `${Math.round(value / 1000)}k`} />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(value) => [formatINR(Number(value ?? 0)), "Cash recorded"]}
              />
              <Bar dataKey="revenue" name="Cash recorded" fill="#16A34A" radius={[5, 5, 0, 0]} maxBarSize={34} />
            </BarChart>
          </ResponsiveContainer>
          <p className="mt-1 text-[9px] text-muted">
            Only Completed → Paid bookings are included. Amounts are illustrative demo values.
          </p>
        </ChartCard>

        <ChartCard title="Booking status distribution" description="Where the current booking pipeline sits.">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={statusData} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F1F4" vertical={false} />
              <XAxis dataKey="status" tick={{ ...axisTick, fontSize: 8 }} axisLine={false} tickLine={false} interval={0} angle={-18} textAnchor="end" height={44} />
              <YAxis tick={axisTick} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="count" name="Bookings" radius={[5, 5, 0, 0]} maxBarSize={30}>
                {statusData.map((entry, index) => (
                  <Cell key={entry.full} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[8px] text-muted">
            {statusData.map((entry, index) => (
              <span key={entry.full} className="flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }} />
                {entry.status}: <strong className="text-ink">{entry.count}</strong>
              </span>
            ))}
          </div>
        </ChartCard>

        <ChartCard title="Most popular services" description="Ranked by quantity booked across all demo bookings.">
          {popularServices.length === 0 ? (
            <ChartEmpty message="No service bookings recorded yet." />
          ) : (
            <div className="space-y-2.5">
              {popularServices.map((service, index) => {
                const max = popularServices[0]?.count || 1;
                return (
                  <div key={`${service.name}-${index}`}>
                    <div className="mb-1 flex items-center justify-between gap-3 text-[10px]">
                      <p className="flex min-w-0 items-center gap-1.5 font-semibold text-ink">
                        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded bg-surface text-[8px] font-extrabold text-muted">
                          {index + 1}
                        </span>
                        <span className="truncate">{service.name}</span>
                      </p>
                      <p className="shrink-0 font-bold text-muted">
                        {service.count} booked · {formatINR(service.revenue, true)}
                      </p>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-surface">
                      <div
                        className="h-full rounded-full bg-brand-600"
                        style={{ width: `${Math.max(8, (service.count / max) * 100)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </ChartCard>

        <ChartCard title="Hiring request pipeline" description="Every staffing request by its current workflow status.">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={hiringStatusData} layout="vertical" margin={{ top: 4, right: 16, left: 4, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F1F4" horizontal={false} />
              <XAxis type="number" tick={axisTick} axisLine={false} tickLine={false} allowDecimals={false} />
              <YAxis
                type="category"
                dataKey="status"
                tick={{ fontSize: 9, fill: "#6B7280" }}
                axisLine={false}
                tickLine={false}
                width={78}
              />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="count" name="Requests" fill="#0EA5E9" radius={[0, 5, 5, 0]} maxBarSize={18} />
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-1 flex items-center justify-between text-[9px] text-muted">
            <span>{hiringRequests.length} requests in total</span>
            <Link to="/admin/hiring-requests" className="font-bold text-brand-700">
              Manage hiring →
            </Link>
          </div>
        </ChartCard>

        <ChartCard title="Jobs needing attention" description="The current workload across both workflows.">
          <div className="space-y-2">
            {[
              {
                label: "Bookings awaiting assignment",
                value: bookings.filter((booking) => booking.status === "Pending").length,
                to: "/admin/bookings",
                tone: "amber",
              },
              {
                label: "Bookings ready for cash collection",
                value: bookings.filter((booking) => booking.status === "Completed" && booking.paymentStatus === "Unpaid").length,
                to: "/admin/bookings",
                tone: "green",
              },
              {
                label: "Hiring requests under review",
                value: hiringRequests.filter((request) => ["Requested", "Under Review"].includes(request.status)).length,
                to: "/admin/hiring-requests",
                tone: "blue",
              },
              {
                label: "Hiring requests with no worker",
                value: hiringRequests.filter((request) => !request.workerId && request.status !== "Cancelled").length,
                to: "/admin/hiring-requests",
                tone: "rose",
              },
              {
                label: "Unavailable service professionals",
                value: professionals.filter((professional) => !professional.available).length,
                to: "/admin/professionals",
                tone: "slate",
              },
            ].map((item) => (
              <Link
                key={item.label}
                to={item.to}
                className="flex items-center gap-2 rounded-xl border border-line px-3 py-2 transition-colors hover:border-brand-200 hover:bg-brand-50/30"
              >
                <span
                  className={
                    item.tone === "green"
                      ? "h-1.5 w-1.5 rounded-full bg-green-500"
                      : item.tone === "amber"
                        ? "h-1.5 w-1.5 rounded-full bg-amber-500"
                        : item.tone === "blue"
                          ? "h-1.5 w-1.5 rounded-full bg-sky-500"
                          : item.tone === "rose"
                            ? "h-1.5 w-1.5 rounded-full bg-rose-500"
                            : "h-1.5 w-1.5 rounded-full bg-slate-400"
                  }
                />
                <span className="flex-1 text-[10px] font-semibold text-ink">{item.label}</span>
                <span className="text-[11px] font-extrabold">{item.value}</span>
                <ArrowRight className="h-3 w-3 text-muted" />
              </Link>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <AdminQuickLink label="Manage services" to="/admin/services" icon={Sparkles} />
            <AdminQuickLink label="Review users" to="/admin/users" icon={Users} />
            <AdminQuickLink label="All bookings" to="/admin/bookings" icon={CalendarCheck2} />
            <AdminQuickLink label="Data settings" to="/admin/settings" icon={LayoutDashboard} />
          </div>
        </ChartCard>
      </div>

      <section className="mt-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-extrabold">Recent bookings</h2>
            <p className="text-[10px] text-muted">Latest six bookings across all customers in Rampur.</p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link to="/admin/bookings">
              View all bookings <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
        <AdminTableCard
          footer={
            <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-muted">
              <span>
                Total recorded: <strong className="text-ink">{formatINR(stats.cashCollected)}</strong> across{" "}
                {stats.paidBookings} paid bookings
              </span>
              <Link to="/admin/bookings" className="font-bold text-brand-700">
                Open booking management →
              </Link>
            </div>
          }
        >
          <AdminTable minWidth="min-w-[900px]">
            <thead>
              <tr>
                <Th>Booking</Th>
                <Th>Customer</Th>
                <Th>Services</Th>
                <Th>Schedule</Th>
                <Th>Status</Th>
                <Th>Payment</Th>
                <Th className="text-right">Total</Th>
                <Th />
              </tr>
            </thead>
            <tbody>
              {recentBookings.map((booking) => {
                const customer = userById.get(booking.userId);
                const category = booking.services
                  .map((item) => services.find((service) => service.id === item.serviceId)?.categoryId)
                  .map((categoryId) => (categoryId ? categoryById.get(categoryId)?.shortName : undefined))
                  .find(Boolean);
                return (
                  <tr key={booking.id} className="transition-colors hover:bg-[#FCFCFD]">
                    <Td>
                      <p className="font-mono text-[10px] font-bold text-brand-800">{booking.id}</p>
                      <p className="mt-0.5 text-[9px] text-muted">{formatDate(booking.createdAt)}</p>
                    </Td>
                    <Td>
                      <div className="flex items-center gap-2">
                        <Avatar className="h-7 w-7">
                          <AvatarImage src={customer?.avatar} alt={customer?.fullName ?? "Customer"} />
                          <AvatarFallback className="text-[8px]">{getInitials(customer?.fullName ?? "WS")}</AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="max-w-[120px] truncate text-[10px] font-bold">{customer?.fullName ?? "Deleted user"}</p>
                          <p className="text-[9px] text-muted">{category ?? "Service"}</p>
                        </div>
                      </div>
                    </Td>
                    <Td>
                      <p className="max-w-[170px] truncate text-[10px]">{booking.services.map((item) => item.name).join(", ")}</p>
                      <p className="text-[9px] text-muted">{booking.services.length} item(s)</p>
                    </Td>
                    <Td>
                      <p className="text-[10px] font-semibold">{formatDate(booking.date)}</p>
                      <p className="text-[9px] text-muted">{booking.timeSlot}</p>
                    </Td>
                    <Td>
                      <StatusBadge status={booking.status} />
                    </Td>
                    <Td>
                      <StatusBadge status={booking.paymentStatus} />
                    </Td>
                    <Td className="text-right font-extrabold">{formatINR(booking.total)}</Td>
                    <Td>
                      <Button asChild variant="ghost" size="icon-sm" aria-label={`Open ${booking.id}`}>
                        <Link to="/admin/bookings">
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </Button>
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </AdminTable>
        </AdminTableCard>
      </section>

      <p className="mt-4 text-[9px] leading-4 text-muted">
        Dashboard values are computed from LocalStorage on every render. Demo statistics are illustrative and do not
        represent real transactions. Booking status types include{" "}
        {(BOOKING_STATUSES as readonly BookingStatus[]).join(", ")}; hiring statuses include{" "}
        {(HIRING_STATUSES as readonly HiringStatus[]).join(", ")}.
      </p>
    </>
  );
}

function ChartCard({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-2xl border border-line bg-white p-4 shadow-sm sm:p-5 ${className ?? ""}`}>
      <div className="mb-3">
        <h2 className="text-xs font-extrabold text-ink">{title}</h2>
        <p className="mt-0.5 text-[10px] leading-4 text-muted">{description}</p>
      </div>
      {children}
    </div>
  );
}

function ChartEmpty({ message }: { message: string }) {
  return (
    <div className="flex h-[220px] items-center justify-center rounded-xl border border-dashed border-line bg-surface/50 px-4 text-center text-[10px] text-muted">
      {message}
    </div>
  );
}
