import { addDays, format, isSameDay, parseISO } from "date-fns";

/** Convert "08:00 AM – 10:00 AM" into a 24-hour start hour. */
export const getSlotStartHour = (slot: string): number => {
  const match = slot.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!match) return 0;
  let hour = Number(match[1]);
  const suffix = match[3].toUpperCase();
  if (suffix === "PM" && hour !== 12) hour += 12;
  if (suffix === "AM" && hour === 12) hour = 0;
  return hour;
};

export const isSlotInPast = (date: string, slot: string) => {
  try {
    const selected = parseISO(date);
    if (!isSameDay(selected, new Date())) return false;
    return getSlotStartHour(slot) <= new Date().getHours();
  } catch {
    return false;
  }
};

export const isoDate = (date: Date) => format(date, "yyyy-MM-dd");

export const todayIso = () => isoDate(new Date());

export const maxBookingDateIso = () => isoDate(addDays(new Date(), 45));

export const bookingDateOptions = (count = 7) =>
  Array.from({ length: count }, (_, index) => {
    const date = addDays(new Date(), index);
    return {
      iso: isoDate(date),
      day: format(date, "EEE"),
      date: format(date, "d MMM"),
      isToday: index === 0,
    };
  });

export const composeAddress = (address: {
  house: string;
  building?: string;
  street: string;
  locality: string;
  pincode: string;
}) =>
  [address.house, address.building, address.street, address.locality, address.pincode]
    .filter(Boolean)
    .join(", ");
