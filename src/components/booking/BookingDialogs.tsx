import { useEffect, useMemo, useState } from "react";
import { CalendarClock, Star, XCircle } from "lucide-react";
import { toast } from "sonner";
import type { Booking } from "@/types";
import { TIME_SLOTS } from "@/constants";
import { useDataStore } from "@/stores/dataStore";
import { isSlotInPast, todayIso } from "@/lib/booking";
import { friendlyDate, formatINR } from "@/lib/utils";
import { reviewSchema } from "@/lib/validation";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface DialogBaseProps {
  booking: Booking;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const CancelBookingDialog = ({ booking, open, onOpenChange }: DialogBaseProps) => {
  const cancelBooking = useDataStore((state) => state.cancelBooking);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setReason("");
      setError("");
    }
  }, [open]);

  const submit = () => {
    if (reason.trim().length < 5) {
      setError("Please share a short reason (at least 5 characters).");
      return;
    }
    const result = cancelBooking(booking.id, reason.trim());
    if (!result.success) {
      toast.error(result.message);
      return;
    }
    toast.success("Booking cancelled", { description: `${booking.id} has been cancelled.` });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <XCircle className="h-5 w-5 text-red-600" /> Cancel booking {booking.id}?
          </DialogTitle>
          <DialogDescription>
            This cannot be undone. The booking will be marked Cancelled and the slot will be released. Cash has not been
            collected for upcoming bookings.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-1.5">
          <Label htmlFor="cancel-reason">Reason for cancellation</Label>
          <Textarea
            id="cancel-reason"
            value={reason}
            onChange={(event) => {
              setReason(event.target.value);
              setError("");
            }}
            placeholder="e.g. My plans changed and I no longer need the service."
            rows={3}
            maxLength={200}
          />
          <p className="text-[11px] text-muted">{reason.length}/200 characters</p>
          {error && <p className="text-xs font-semibold text-red-600">{error}</p>}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Keep booking
          </Button>
          <Button variant="destructive" onClick={submit}>
            Cancel booking
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export const RescheduleBookingDialog = ({ booking, open, onOpenChange }: DialogBaseProps) => {
  const rescheduleBooking = useDataStore((state) => state.rescheduleBooking);
  const [date, setDate] = useState(booking.date);
  const [timeSlot, setTimeSlot] = useState(booking.timeSlot);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setDate(booking.date >= todayIso() ? booking.date : todayIso());
      setTimeSlot(booking.timeSlot);
      setError("");
    }
  }, [open, booking.date, booking.timeSlot]);

  const availableSlots = TIME_SLOTS.filter((slot) => !isSlotInPast(date, slot) && !(date === todayIso() && isSlotInPast(date, slot)));

  const submit = () => {
    if (!date) {
      setError("Choose a new booking date.");
      return;
    }
    if (date < todayIso()) {
      setError("Past dates cannot be selected.");
      return;
    }
    if (!timeSlot || isSlotInPast(date, timeSlot)) {
      setError("Choose an available time slot for the selected date.");
      return;
    }
    const result = rescheduleBooking(booking.id, date, timeSlot);
    if (!result.success) {
      toast.error(result.message);
      return;
    }
    toast.success("Booking rescheduled", {
      description: `${booking.id} is now scheduled for ${friendlyDate(date)}, ${timeSlot}.`,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarClock className="h-5 w-5 text-brand-700" /> Reschedule {booking.id}
          </DialogTitle>
          <DialogDescription>
            Choose a new date and an available slot. Your assigned professional will be informed in a real platform.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="reschedule-date">New date</Label>
            <Input
              id="reschedule-date"
              type="date"
              min={todayIso()}
              value={date}
              onChange={(event) => {
                setDate(event.target.value);
                setTimeSlot("");
                setError("");
              }}
            />
          </div>
          <div className="space-y-2">
            <Label>Available time slots</Label>
            <div className="grid grid-cols-2 gap-2">
              {TIME_SLOTS.map((slot) => {
                const disabled = isSlotInPast(date, slot);
                return (
                  <button
                    key={slot}
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      setTimeSlot(slot);
                      setError("");
                    }}
                    className={`rounded-lg border px-2.5 py-2 text-[11px] font-semibold transition-colors ${
                      timeSlot === slot
                        ? "border-brand-600 bg-brand-50 text-brand-800"
                        : "border-line bg-white text-muted hover:border-brand-200 hover:text-ink"
                    } ${disabled ? "cursor-not-allowed opacity-45" : ""}`}
                  >
                    {slot}
                    {disabled && <span className="block text-[9px] font-medium">Past for today</span>}
                  </button>
                );
              })}
            </div>
            {availableSlots.length === 0 && (
              <p className="text-[11px] font-semibold text-red-600">
                No slots remain for today. Please choose a later date.
              </p>
            )}
          </div>
          {error && <p className="text-xs font-semibold text-red-600">{error}</p>}
          <div className="rounded-xl bg-surface p-3 text-[11px] leading-5 text-muted">
            Current schedule: <span className="font-bold text-ink">{friendlyDate(booking.date)}, {booking.timeSlot}</span>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Keep current slot
          </Button>
          <Button onClick={submit}>Confirm new slot</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export const ReviewDialog = ({ booking, open, onOpenChange }: DialogBaseProps) => {
  const addReview = useDataStore((state) => state.addReview);
  const reviews = useDataStore((state) => state.reviews);
  const [serviceId, setServiceId] = useState(booking.services[0]?.serviceId ?? "");
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");

  const unreviewedServices = useMemo(
    () =>
      booking.services.filter(
        (item) => !reviews.some((review) => review.bookingId === booking.id && review.serviceId === item.serviceId),
      ),
    [booking, reviews],
  );

  useEffect(() => {
    if (open) {
      setServiceId(unreviewedServices[0]?.serviceId ?? booking.services[0]?.serviceId ?? "");
      setRating(5);
      setTitle("");
      setComment("");
      setError("");
    }
  }, [open, booking, unreviewedServices]);

  const submit = () => {
    const parsed = reviewSchema.safeParse({ rating, title, comment });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please check your review.");
      return;
    }
    if (!serviceId) {
      setError("Select a service to review.");
      return;
    }
    const service = booking.services.find((item) => item.serviceId === serviceId);
    const user = useDataStore.getState().users.find((candidate) => candidate.id === booking.userId);
    if (!user || !service) {
      setError("Unable to submit this review. Please refresh and try again.");
      return;
    }
    const result = addReview({
      userId: user.id,
      userName: user.fullName,
      userAvatar: user.avatar,
      serviceId,
      bookingId: booking.id,
      rating,
      title: title.trim() || undefined,
      comment: comment.trim(),
    });
    if (!result.success) {
      toast.error(result.message);
      return;
    }
    toast.success("Review published", { description: `Thank you for reviewing ${service.name}.` });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Rate your completed service</DialogTitle>
          <DialogDescription>
            Your feedback appears publicly against the service and helps other Rampur residents choose with confidence.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Service</Label>
            <Select value={serviceId} onValueChange={setServiceId}>
              <SelectTrigger>
                <SelectValue placeholder="Select a service" />
              </SelectTrigger>
              <SelectContent>
                {booking.services.map((item) => {
                  const reviewed = reviews.some(
                    (review) => review.bookingId === booking.id && review.serviceId === item.serviceId,
                  );
                  return (
                    <SelectItem key={item.serviceId} value={item.serviceId} disabled={reviewed}>
                      {item.name} {reviewed ? "· already reviewed" : ""}
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Overall rating</Label>
            <div className="flex items-center gap-1.5">
              {Array.from({ length: 5 }).map((_, index) => {
                const value = index + 1;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-label={`${value} star${value === 1 ? "" : "s"}`}
                    onClick={() => setRating(value)}
                    className="rounded-md p-0.5"
                  >
                    <Star
                      className={`h-8 w-8 transition-colors ${
                        value <= rating ? "fill-amber-400 text-amber-400" : "text-neutral-300 hover:text-amber-300"
                      }`}
                    />
                  </button>
                );
              })}
              <span className="ml-2 text-xs font-bold text-muted">{rating}/5</span>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="review-title">Review title (optional)</Label>
            <Input
              id="review-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. Neat, quick and professional"
              maxLength={80}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="review-comment">Your review</Label>
            <Textarea
              id="review-comment"
              value={comment}
              onChange={(event) => {
                setComment(event.target.value);
                setError("");
              }}
              placeholder="Describe the quality of work, punctuality and overall experience."
              rows={4}
              maxLength={500}
            />
            <p className="text-[11px] text-muted">{comment.length}/500 characters · minimum 12</p>
          </div>
          {error && <p className="text-xs font-semibold text-red-600">{error}</p>}
          <div className="rounded-xl bg-surface p-3 text-[11px] leading-5 text-muted">
            Booking total: <span className="font-bold text-ink">{formatINR(booking.total)}</span> · Cash after service ·
            Completed bookings only
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Later
          </Button>
          <Button onClick={submit}>Publish review</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
