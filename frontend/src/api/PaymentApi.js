import axiosClient from "./axiosClient";

export async function simulatePayment(eventId, outcome, idempotencyKey) {
    const { data } = await axiosClient.post(
        `/events/${eventId}/simulated-payments`,
        { outcome },
        { headers: { "Idempotency-Key": idempotencyKey } },
    );
    return data;
}
