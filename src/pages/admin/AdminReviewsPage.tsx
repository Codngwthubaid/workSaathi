import { useMemo, useState } from "react";
import {
  CalendarDays,
  MessageSquareQuote,
  Pencil,
  Plus,
  Star,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import type { Booking, Review, Service, User } from "@/types";
import { useDataStore } from "@/stores/dataStore";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import { formatDate, getInitials } from "@/lib/utils";

const RATING_STARS = [5, 4, 3, 2, 1] as const;

function StarPicker({
  value,
  onChange,
  error,
}: {
  value: number;
  onChange: (value: number) => void;
  error?: string;
}) {
  return (
    <div>
      <div className="flex items-center gap-1.5" role="group" aria-label="Review rating">
        {RATING_STARS.slice()
          .reverse()
          .map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => onChange(star)}
              aria-label={`${star} star${star === 1 ? "" : "s"}`}
              aria-pressed={value === star}
              className="rounded-md p-0.5 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            >
              <Star
                className={
                  star <= value
                    ? "h-6 w-6 fill-amber-400 text-amber-400"
                    : "h-6 w-6 text-neutral-300"
                }
              />
            </button>
          ))}
        <span className="ml-1 text-xs font-extrabold text-ink">{value}.0</span>
      </div>
      {error && <p className="mt-1 text-[10px] font-semibold text-red-600">{error}</p>}
    </div>
  );
}

function Stars({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={
            star <= Math.round(rating)
              ? "h-3 w-3 fill-amber-400 text-amber-400"
              : "h-3 w-3 text-neutral-300"
          }
        />
      ))}
    </span>
  );
}

export default function AdminReviewsPage() {
  const reviews = useDataStore((state) => state.reviews);
  const services = useDataStore((state) => state.services);
  const categories = useDataStore((state) => state.categories);
  const users = useDataStore((state) => state.users);
  const bookings = useDataStore((state) => state.bookings);
  const addReview = useDataStore((state) => state.addReview);
  const updateReview = useDataStore((state) => state.updateReview);
  const deleteReview = useDataStore((state) => state.deleteReview);

  const [query, setQuery] = useState("");
  const [ratingFilter, setRatingFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  const serviceById = useMemo(() => new Map(services.map((service) => [service.id, service])), [services]);
  const categoryById = useMemo(() => new Map(categories.map((category) => [category.id, category])), [categories]);
  const userById = useMemo(() => new Map(users.map((user) => [user.id, user])), [users]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return [...reviews]
      .filter((review) =>
        ratingFilter === "all" ? true : review.rating === Number(ratingFilter),
      )
      .filter((review) => {
        if (categoryFilter === "all") return true;
        return serviceById.get(review.serviceId)?.categoryId === categoryFilter;
      })
      .filter((review) => {
        if (!needle) return true;
        const service = serviceById.get(review.serviceId);
        const customer = userById.get(review.userId);
        return (
          review.id.toLowerCase().includes(needle) ||
          review.userName.toLowerCase().includes(needle) ||
          review.comment.toLowerCase().includes(needle) ||
          (review.title ?? "").toLowerCase().includes(needle) ||
          service?.name.toLowerCase().includes(needle) ||
          customer?.email.toLowerCase().includes(needle) ||
          review.bookingId.toLowerCase().includes(needle)
        );
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [reviews, ratingFilter, categoryFilter, query, serviceById, userById]);

  const { paged, page, setPage, pageCount, from, to } = usePagedRows(filtered);

  const stats = useMemo(() => {
    const total = reviews.length;
    const average = total === 0 ? 0 : reviews.reduce((sum, review) => sum + review.rating, 0) / total;
    const fiveStar = reviews.filter((review) => review.rating === 5).length;
    return { total, average, fiveStar };
  }, [reviews]);

  const editing = editingId ? reviews.find((review) => review.id === editingId) ?? null : null;

  const exportRows = filtered.map((review) => {
    const service = serviceById.get(review.serviceId);
    const category = service ? categoryById.get(service.categoryId) : undefined;
    return {
      id: review.id,
      customer: review.userName,
      customerEmail: userById.get(review.userId)?.email ?? "",
      bookingId: review.bookingId,
      service: service?.name ?? review.serviceId,
      category: category?.name ?? "",
      rating: review.rating,
      title: review.title ?? "",
      comment: review.comment,
      createdAt: formatDate(review.createdAt),
    };
  });

  const handleDelete = (review: Review) => {
    deleteReview(review.id);
    toast.success("Review deleted from the demo dataset.");
    if (editingId === review.id) setEditingId(null);
  };

  return (
    <>
      <AdminPageHeader
        eyebrow="Quality"
        title="Review management"
        description="Moderate customer ratings and written feedback, correct inappropriate content and keep the marketplace trustworthy for Rampur residents."
        meta={
          <>
            <Badge variant="outline" className="border-line bg-white text-[9px]">
              <MessageSquareQuote className="h-3 w-3" /> {reviews.length} reviews
            </Badge>
            <Badge variant="outline" className="border-amber-200 bg-amber-50 text-[9px] text-amber-800">
              <Star className="h-3 w-3 fill-amber-500 text-amber-500" /> {stats.average.toFixed(2)} average
            </Badge>
            <Badge variant="outline" className="border-green-200 bg-green-50 text-[9px] text-green-700">
              <ThumbsUp className="h-3 w-3" /> {reviews.filter((review) => review.rating >= 4).length} positive
            </Badge>
            <Badge variant="outline" className="border-red-200 bg-red-50 text-[9px] text-red-700">
              <ThumbsDown className="h-3 w-3" /> {reviews.filter((review) => review.rating <= 2).length} low ratings
            </Badge>
          </>
        }
        actions={
          <>
            <ExportCsvButton filename="worksaathi-reviews" rows={exportRows} />
            <Button size="sm" onClick={() => setAddOpen(true)}>
              <Plus className="h-3.5 w-3.5" /> Add review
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
            label="reviews"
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
            placeholder="Search customer, service, booking ID or comment…"
            className="xl:max-w-sm xl:flex-1"
          />
          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={ratingFilter}
              onValueChange={(value) => {
                setRatingFilter(value);
                setPage(1);
              }}
            >
              <SelectTrigger className="h-10 w-36 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All ratings</SelectItem>
                {RATING_STARS.map((star) => (
                  <SelectItem key={star} value={String(star)}>
                    {star} star{star === 1 ? "" : "s"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={categoryFilter}
              onValueChange={(value) => {
                setCategoryFilter(value);
                setPage(1);
              }}
            >
              <SelectTrigger className="h-10 w-48 text-xs">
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
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setQuery("");
                setRatingFilter("all");
                setCategoryFilter("all");
                setPage(1);
              }}
            >
              Clear
            </Button>
          </div>
          <p className="text-[10px] text-muted xl:ml-auto">
            {filtered.length} of {reviews.length} · {stats.fiveStar} five-star
          </p>
        </div>

        <AdminTable minWidth="min-w-[1020px]">
          <thead>
            <tr>
              <Th>Review</Th>
              <Th>Customer</Th>
              <Th>Service</Th>
              <Th>Rating</Th>
              <Th>Comment</Th>
              <Th className="text-right">Actions</Th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <TableEmpty
                colSpan={6}
                title="No reviews match these filters"
                description="Try a different rating, category or search term. Reviews can also be added for completed bookings."
                action={
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setQuery("");
                      setRatingFilter("all");
                      setCategoryFilter("all");
                    }}
                  >
                    Clear filters
                  </Button>
                }
              />
            ) : (
              paged.map((review) => {
                const service = serviceById.get(review.serviceId);
                const category = service ? categoryById.get(service.categoryId) : undefined;
                return (
                  <tr key={review.id} className="transition-colors hover:bg-[#FCFCFD]">
                    <Td>
                      <p className="font-mono text-[9px] font-extrabold text-brand-800">{review.id}</p>
                      <p className="mt-0.5 flex items-center gap-1 text-[9px] text-muted">
                        <CalendarDays className="h-2.5 w-2.5" /> {formatDate(review.createdAt)}
                      </p>
                      <p className="text-[8px] text-muted/70">{review.bookingId}</p>
                    </Td>
                    <Td>
                      <div className="flex items-center gap-2">
                        <Avatar className="h-7 w-7">
                          <AvatarImage src={review.userAvatar} alt={review.userName} />
                          <AvatarFallback className="text-[8px]">{getInitials(review.userName)}</AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="max-w-[130px] truncate text-[10px] font-bold">{review.userName}</p>
                          <p className="max-w-[130px] truncate text-[9px] text-muted">
                            {userById.get(review.userId)?.email ?? "Account deleted"}
                          </p>
                        </div>
                      </div>
                    </Td>
                    <Td>
                      <p className="max-w-[170px] truncate text-[10px] font-semibold">
                        {service?.name ?? "Deleted service"}
                      </p>
                      <p className="text-[9px] text-muted">{category?.name ?? "Unknown category"}</p>
                    </Td>
                    <Td>
                      <Stars rating={review.rating} />
                      <p className="mt-0.5 text-[9px] font-bold text-muted">{review.rating}/5</p>
                    </Td>
                    <Td>
                      {review.title && <p className="max-w-[220px] truncate text-[10px] font-bold">{review.title}</p>}
                      <p className="max-w-[240px] truncate text-[9px] leading-4 text-muted">{review.comment}</p>
                    </Td>
                    <Td>
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => setEditingId(review.id)}
                          aria-label={`Edit review ${review.id}`}
                          title="View and edit review"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <ConfirmAction
                          title={`Delete review by ${review.userName}?`}
                          description="This permanently removes the rating and comment from the demo dataset. The linked booking and service remain. This action cannot be undone."
                          actionLabel="Delete review"
                          onConfirm={() => handleDelete(review)}
                        >
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Delete review ${review.id}`}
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

      <p className="mt-3 flex items-start gap-1.5 text-[9px] leading-4 text-muted">
        <TrendingUp className="mt-0.5 h-3 w-3 shrink-0 text-brand-600" />
        Only customers with a completed booking can review a service. Service card ratings are curated demo aggregates;
        moderation edits here update the individual review text and rating record.
      </p>

      {editing && (
        <EditReviewDialog key={editing.id} review={editing} onClose={() => setEditingId(null)} onSave={updateReview} />
      )}

      <AddReviewDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        bookings={bookings}
        services={services}
        users={users}
        reviews={reviews}
        addReview={addReview}
      />
    </>
  );
}

function EditReviewDialog({
  review,
  onClose,
  onSave,
}: {
  review: Review;
  onClose: () => void;
  onSave: (id: string, updates: Partial<Review>) => void;
}) {
  const services = useDataStore((state) => state.services);
  const service = services.find((entry) => entry.id === review.serviceId);
  const [rating, setRating] = useState(review.rating);
  const [title, setTitle] = useState(review.title ?? "");
  const [comment, setComment] = useState(review.comment);
  const [error, setError] = useState("");

  const save = () => {
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      setError("Choose a rating between 1 and 5 stars.");
      return;
    }
    if (comment.trim().length < 10) {
      setError("The review comment must be at least 10 characters.");
      return;
    }
    setError("");
    onSave(review.id, {
      rating,
      title: title.trim() || undefined,
      comment: comment.trim(),
    });
    toast.success(`Review ${review.id} updated.`);
    onClose();
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Review {review.id}
            <Stars rating={rating} />
          </DialogTitle>
          <DialogDescription>
            {review.userName} · {service?.name ?? "Deleted service"} · Booking {review.bookingId} ·{" "}
            {formatDate(review.createdAt, "dd MMM yyyy")}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="rounded-xl bg-surface p-3">
            <p className="text-[9px] font-extrabold uppercase tracking-wide text-muted">Customer & service</p>
            <div className="mt-2 flex items-center gap-2">
              <Avatar className="h-8 w-8">
                <AvatarImage src={review.userAvatar} alt={review.userName} />
                <AvatarFallback className="text-[9px]">{getInitials(review.userName)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="text-[11px] font-bold">{review.userName}</p>
                <p className="text-[9px] text-muted">{service?.name ?? review.serviceId}</p>
              </div>
            </div>
          </div>

          <FormField label="Rating">
            <StarPicker value={rating} onChange={setRating} />
          </FormField>

          <FormField label="Review title" htmlFor="review-title" hint="Optional, shown above the comment.">
            <Input
              id="review-title"
              value={title}
              maxLength={80}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Summarise the experience"
            />
          </FormField>

          <FormField label="Comment" htmlFor="review-comment" hint="10–600 characters, visible on the service page.">
            <Textarea
              id="review-comment"
              rows={5}
              maxLength={600}
              value={comment}
              onChange={(event) => setComment(event.target.value)}
            />
          </FormField>

          {error && <p className="text-[10px] font-semibold text-red-600">{error}</p>}
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="button" onClick={save}>
            Save review
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function AddReviewDialog({
  open,
  onOpenChange,
  bookings,
  services,
  users,
  reviews,
  addReview,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bookings: Booking[];
  services: Service[];
  users: User[];
  reviews: Review[];
  addReview: (review: Omit<Review, "id" | "createdAt">) => { success: boolean; message: string };
}) {
  const [bookingId, setBookingId] = useState("");
  const [serviceId, setServiceId] = useState("");
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const userById = useMemo(() => new Map(users.map((user) => [user.id, user])), [users]);
  const serviceById = useMemo(() => new Map(services.map((service) => [service.id, service])), [services]);

  const reviewedKeys = useMemo(
    () => new Set(reviews.map((review) => `${review.bookingId}::${review.serviceId}::${review.userId}`)),
    [reviews],
  );

  const reviewableBookings = useMemo(
    () =>
      bookings
        .filter((booking) => {
          if (booking.status !== "Completed") return false;
          if (!userById.has(booking.userId)) return false;
          return booking.services.some(
            (item) => !reviewedKeys.has(`${booking.id}::${item.serviceId}::${booking.userId}`),
          );
        })
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [bookings, userById, reviewedKeys],
  );

  const selectedBooking = bookings.find((booking) => booking.id === bookingId);
  const availableItems = useMemo(() => {
    if (!selectedBooking) return [];
    return selectedBooking.services.filter(
      (item) => !reviewedKeys.has(`${selectedBooking.id}::${item.serviceId}::${selectedBooking.userId}`),
    );
  }, [selectedBooking, reviewedKeys]);

  const selectBooking = (id: string) => {
    const booking = bookings.find((entry) => entry.id === id);
    setBookingId(id);
    setServiceId(
      booking
        ? booking.services.find(
            (item) => !reviewedKeys.has(`${booking.id}::${item.serviceId}::${booking.userId}`),
          )?.serviceId ?? ""
        : "",
    );
    setErrors({});
  };

  const submit = () => {
    const next: Record<string, string> = {};
    if (!selectedBooking) next.bookingId = "Select a completed booking.";
    if (!serviceId) next.serviceId = "Select the service being reviewed.";
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) next.rating = "Choose a rating between 1 and 5.";
    if (comment.trim().length < 10) next.comment = "Write at least 10 characters.";
    if (comment.length > 600) next.comment = "Keep the comment under 600 characters.";
    setErrors(next);
    if (Object.keys(next).length > 0 || !selectedBooking) return;

    const customer = userById.get(selectedBooking.userId);
    const result = addReview({
      userId: selectedBooking.userId,
      userName: customer?.fullName ?? "Customer",
      userAvatar: customer?.avatar ?? "/images/people/women/w6.jpg",
      serviceId,
      bookingId: selectedBooking.id,
      rating,
      title: title.trim() || undefined,
      comment: comment.trim(),
    });
    if (result.success) {
      toast.success(result.message);
      setBookingId("");
      setServiceId("");
      setRating(5);
      setTitle("");
      setComment("");
      setErrors({});
      onOpenChange(false);
    } else {
      toast.error(result.message);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Add a customer review</DialogTitle>
          <DialogDescription>
            Record a review on behalf of a customer with a completed booking. This is useful for demo data corrections, but
            normal reviews are submitted by customers from their booking details.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <FormField label="Completed booking" htmlFor="review-booking" error={errors.bookingId}>
            <Select value={bookingId} onValueChange={selectBooking}>
              <SelectTrigger id="review-booking">
                <SelectValue placeholder={reviewableBookings.length ? "Select a completed booking" : "No reviewable bookings"} />
              </SelectTrigger>
              <SelectContent>
                {reviewableBookings.map((booking) => {
                  const customer = userById.get(booking.userId);
                  return (
                    <SelectItem key={booking.id} value={booking.id}>
                      {booking.id} · {customer?.fullName ?? "Customer"} · {formatDate(booking.date)}
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
            {reviewableBookings.length === 0 && (
              <p className="text-[10px] font-semibold text-amber-700">
                Every completed booking already has a review for each of its services. Complete another booking to add a new
                review.
              </p>
            )}
          </FormField>

          <FormField label="Service" htmlFor="review-service" error={errors.serviceId}>
            <Select value={serviceId} onValueChange={setServiceId} disabled={!selectedBooking}>
              <SelectTrigger id="review-service">
                <SelectValue placeholder="Select a service from the booking" />
              </SelectTrigger>
              <SelectContent>
                {availableItems.map((item) => (
                  <SelectItem key={item.serviceId} value={item.serviceId}>
                    {serviceById.get(item.serviceId)?.name ?? item.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <FormField label="Rating" error={errors.rating}>
            <StarPicker value={rating} onChange={setRating} />
          </FormField>

          <FormField label="Review title" htmlFor="review-new-title" hint="Optional, up to 80 characters.">
            <Input
              id="review-new-title"
              value={title}
              maxLength={80}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. Quick, tidy and professional"
            />
          </FormField>

          <FormField label="Comment" htmlFor="review-new-comment" error={errors.comment} hint="10–600 characters.">
            <Textarea
              id="review-new-comment"
              rows={4}
              maxLength={600}
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              placeholder="Describe the customer's experience."
            />
          </FormField>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="button" onClick={submit} disabled={reviewableBookings.length === 0}>
            <Plus className="h-4 w-4" /> Add review
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
