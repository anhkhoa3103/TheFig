import { normalizePhone } from "./format";

export interface ReservationRequest {
  name: string;
  phone: string;
  partySize: number;
  arrival: string; // giá trị của input datetime-local, giờ Việt Nam
  note: string;
}

export interface ReservationResult {
  ok: true;
  /** Mã tham chiếu; khi có API sẽ do server trả về. */
  reference: string;
}

/**
 * Gửi yêu cầu giữ chỗ.
 * TODO: POST /api/cafes/{slug}/reservations
 *   const res = await fetch(`${API_BASE}/api/cafes/${slug}/reservations`, {
 *     method: "POST",
 *     headers: { "Content-Type": "application/json" },
 *     body: JSON.stringify(payload),
 *   });
 * Hiện chưa có backend nên chỉ giả lập độ trễ và trả về thành công.
 */
export async function submitReservation(slug: string, request: ReservationRequest): Promise<ReservationResult> {
  // Payload sẽ gửi lên API: { ...request, phone: normalizePhone(request.phone) }
  const phone = normalizePhone(request.phone);
  if (!slug || !phone) throw new Error("Thiếu thông tin đặt chỗ");
  await new Promise((resolve) => setTimeout(resolve, 600));
  return { ok: true, reference: `DEMO-${Date.now().toString(36).toUpperCase()}` };
}
