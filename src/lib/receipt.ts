import type { Address, Booking, User } from "@/types";
import { formatDate, formatINR } from "@/lib/utils";
import { composeAddress } from "@/lib/booking";

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export const printBookingReceipt = (booking: Booking, address: Address | undefined, user: User | null) => {
  const win = window.open("", "_blank", "width=820,height=920");
  if (!win) {
    return false;
  }
  const serviceRows = booking.services
    .map(
      (item) => `
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #eee;">
            <strong>${escapeHtml(item.name)}</strong>
            <div style="color:#6b7280;font-size:11px;margin-top:2px;">${escapeHtml(item.duration)} · Qty ${item.quantity}</div>
          </td>
          <td style="padding:10px 0;border-bottom:1px solid #eee;text-align:right;white-space:nowrap;">
            ${formatINR(item.price * item.quantity)}
          </td>
        </tr>`,
    )
    .join("");

  win.document.write(`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>WorkSaathi Receipt ${escapeHtml(booking.id)}</title>
<style>
  * { box-sizing: border-box; }
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; color: #171717; margin: 0; padding: 36px; }
  .wrap { max-width: 720px; margin: 0 auto; }
  .brand { display:flex; align-items:center; gap:10px; }
  .mark { width:36px; height:36px; border-radius:10px; background:#6d28d9; color:#fff; display:flex; align-items:center; justify-content:center; font-weight:800; }
  h1 { font-size: 22px; margin: 24px 0 4px; }
  .muted { color:#6b7280; font-size:12px; }
  .meta { display:flex; justify-content:space-between; gap:24px; margin-top:24px; padding:16px; background:#f7f7f8; border-radius:10px; font-size:12px; }
  table { width:100%; border-collapse:collapse; margin-top:20px; font-size:12px; }
  th { text-align:left; font-size:10px; text-transform:uppercase; letter-spacing:.08em; color:#6b7280; padding-bottom:6px; border-bottom:1px solid #ddd; }
  .total { display:flex; justify-content:space-between; align-items:baseline; margin-top:18px; padding-top:14px; border-top:2px solid #171717; font-weight:800; font-size:16px; }
  .badge { display:inline-block; padding:4px 8px; border-radius:999px; background:#dcfce7; color:#166534; font-size:10px; font-weight:700; }
  .note { margin-top:28px; padding:14px; border:1px solid #e5e7eb; border-radius:10px; font-size:11px; line-height:1.6; color:#6b7280; }
  .footer { margin-top:32px; border-top:1px solid #e5e7eb; padding-top:14px; font-size:10px; color:#9ca3af; text-align:center; }
  @media print { body { padding: 0; } }
</style>
</head>
<body>
  <div class="wrap">
    <div class="brand">
      <div class="mark">W</div>
      <div>
        <div style="font-weight:800;font-size:16px;">WorkSaathi</div>
        <div class="muted">Trusted Local Services, Just a Click Away.</div>
      </div>
    </div>
    <h1>Service receipt</h1>
    <div class="muted">Booking ${escapeHtml(booking.id)} · Issued ${formatDate(new Date(), "dd MMM yyyy, h:mm a")}</div>

    <div class="meta">
      <div>
        <div style="font-weight:700;">Billed to</div>
        <div>${escapeHtml(user?.fullName ?? "WorkSaathi customer")}</div>
        <div class="muted">${escapeHtml(user?.email ?? "")}</div>
        <div class="muted">${escapeHtml(user?.phone ?? "")}</div>
      </div>
      <div>
        <div style="font-weight:700;">Service address</div>
        <div>${escapeHtml(address ? composeAddress(address) : "Rampur, Uttar Pradesh")}</div>
        <div class="muted">${escapeHtml(booking.timeSlot)} · ${formatDate(booking.date, "dd MMM yyyy")}</div>
      </div>
      <div style="text-align:right;">
        <span class="badge">PAID · CASH AFTER SERVICE</span>
        <div class="muted" style="margin-top:8px;">${booking.paidAt ? formatDate(booking.paidAt, "dd MMM yyyy, h:mm a") : ""}</div>
      </div>
    </div>

    <table>
      <thead><tr><th>Service</th><th style="text-align:right;">Amount</th></tr></thead>
      <tbody>${serviceRows}</tbody>
    </table>

    <div style="display:flex;justify-content:space-between;font-size:12px;margin-top:14px;color:#6b7280;">
      <span>Payment method</span><span>Cash After Service</span>
    </div>
    <div class="total"><span>Total paid</span><span>${formatINR(booking.total)}</span></div>

    <div class="note">
      This receipt confirms that the demo cash payment for booking ${escapeHtml(booking.id)} was recorded as Paid by the
      WorkSaathi administrator. No online payment, GST invoice or real financial transaction is involved.
      WorkSaathi is an independent academic demonstration project.
    </div>

    <div class="footer">
      WorkSaathi · Civil Lines, Rampur, Uttar Pradesh 244901 · support@worksaathi.example · +91 90000 24490<br/>
      All names, services and payments are fictional.
    </div>
  </div>
</body>
</html>`);
  win.document.close();
  win.focus();
  window.setTimeout(() => win.print(), 350);
  return true;
};
