import { apiFetch } from "@/lib/api";
import type { Booking, Payment } from "@/lib/types";

export interface PaymentWithBooking extends Payment {
  booking: Booking;
}

export const initPayment = async (bookingId: string): Promise<{ gatewayUrl: string; tranId: string }> => {
  const res = await apiFetch<{ gatewayUrl: string; tranId: string }>("/api/payments/init", {
    method: "POST",
    body: JSON.stringify({ bookingId }),
  });
  return res.data;
};

export const fetchPaymentStatus = async (tranId: string): Promise<PaymentWithBooking> => {
  const res = await apiFetch<PaymentWithBooking>(`/api/payments/status/${encodeURIComponent(tranId)}`);
  return res.data;
};

export const fetchMyPayments = async (): Promise<PaymentWithBooking[]> => {
  const res = await apiFetch<PaymentWithBooking[]>("/api/payments/me");
  return res.data;
};

export const fetchAdminPayments = async (): Promise<PaymentWithBooking[]> => {
  const res = await apiFetch<PaymentWithBooking[]>("/api/payments");
  return res.data;
};

export const retryPaymentRefund = async (paymentId: string): Promise<PaymentWithBooking> => {
  const res = await apiFetch<PaymentWithBooking>(`/api/payments/${encodeURIComponent(paymentId)}/retry-refund`, {
    method: "POST",
  });
  return res.data;
};
