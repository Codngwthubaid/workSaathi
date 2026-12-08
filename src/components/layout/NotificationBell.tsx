import { Link, useNavigate } from "react-router-dom";
import {
  Bell,
  CalendarDays,
  CheckCheck,
  ChevronRight,
  Heart,
  Inbox,
  Sparkles,
  Tag,
  Trash2,
  UsersRound,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { AppNotification } from "@/types";
import { useDataStore } from "@/stores/dataStore";
import { useCurrentUser } from "@/stores/authStore";
import { useTranslate } from "@/hooks/useApp";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const iconByType = {
  booking: CalendarDays,
  hiring: UsersRound,
  promo: Tag,
  system: Sparkles,
  review: Heart,
} as const;

export const NotificationBell = () => {
  const user = useCurrentUser();
  const t = useTranslate();
  const navigate = useNavigate();
  const notifications = useDataStore((state) => state.notifications);
  const markRead = useDataStore((state) => state.markNotificationRead);
  const markAllRead = useDataStore((state) => state.markAllNotificationsRead);
  const deleteNotification = useDataStore((state) => state.deleteNotification);

  if (!user) return null;

  const userNotifications = notifications
    .filter((notification) => notification.userId === user.id || notification.userId === null)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const unread = userNotifications.filter((notification) => !notification.read).length;

  const openNotification = (notification: AppNotification) => {
    markRead(notification.id);
    if (notification.link) navigate(notification.link);
  };

  return (
    <Sheet>
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label={`${unread} unread notifications`}
          className="relative flex h-10 w-10 items-center justify-center rounded-xl text-ink transition-colors hover:bg-surface"
        >
          <Bell className="h-5 w-5" />
          {unread > 0 && (
            <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-700 px-1 text-[9px] font-extrabold leading-none text-white">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </button>
      </SheetTrigger>
      <SheetContent className="flex w-full flex-col p-0 sm:max-w-md">
        <SheetHeader className="border-b border-line p-5">
          <div className="flex items-center justify-between gap-3 pr-7">
            <div>
              <SheetTitle>{t("nav.notifications") || "Notifications"}</SheetTitle>
              <p className="mt-1 text-xs text-muted">
                {unread > 0 ? `${unread} unread update${unread === 1 ? "" : "s"}` : "You're all caught up"}
              </p>
            </div>
            {unread > 0 && (
              <Button variant="ghost" size="sm" onClick={() => markAllRead(user.id)} className="text-xs">
                <CheckCheck className="h-3.5 w-3.5" /> Mark all read
              </Button>
            )}
          </div>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto">
          {userNotifications.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center px-8 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-surface">
                <Inbox className="h-6 w-6 text-muted" />
              </div>
              <p className="font-bold">No notifications yet</p>
              <p className="mt-1 text-sm text-muted">Booking updates and hiring activity will appear here.</p>
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {userNotifications.map((notification) => {
                const Icon = iconByType[notification.type] ?? Bell;
                return (
                  <li key={notification.id} className={cn("group relative", !notification.read && "bg-brand-50/50")}>
                    <button
                      type="button"
                      onClick={() => openNotification(notification)}
                      className="flex w-full gap-3 p-4 pr-10 text-left transition-colors hover:bg-surface"
                    >
                      <span
                        className={cn(
                          "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                          notification.read ? "bg-surface text-muted" : "bg-brand-100 text-brand-700",
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-start justify-between gap-2">
                          <span className={cn("text-sm text-ink", notification.read ? "font-semibold" : "font-extrabold")}>
                            {notification.title}
                          </span>
                          {!notification.read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-600" />}
                        </span>
                        <span className="mt-1 block text-xs leading-5 text-muted">{notification.message}</span>
                        <span className="mt-1.5 flex items-center gap-1 text-[10px] font-semibold text-muted">
                          {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                          {notification.link && <ChevronRight className="h-3 w-3" />}
                        </span>
                      </span>
                    </button>
                    <button
                      type="button"
                      aria-label="Delete notification"
                      onClick={() => deleteNotification(notification.id)}
                      className="absolute right-3 top-3 hidden h-7 w-7 items-center justify-center rounded-md text-muted hover:bg-white hover:text-red-600 group-hover:flex"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        {user.role === "shop_owner" && (
          <div className="border-t border-line p-4">
            <Button asChild variant="outline" className="w-full" size="sm">
              <Link to="/my-hiring-requests">Review hiring activity</Link>
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
};
