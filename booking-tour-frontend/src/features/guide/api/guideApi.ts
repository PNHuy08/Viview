import { apiClient } from "@/lib/api/client";
import type { GuideDeparture, DepartureParticipantsSummary, Participant } from "../types/guide";

export const guideApi = {
    getMyDepartures: async (): Promise<GuideDeparture[]> => {
        return apiClient<GuideDeparture[]>("/api/guide/departures", { method: "GET" });
    },

    acceptDeparture: async (departureId: number): Promise<GuideDeparture> => {
        return apiClient<GuideDeparture>(`/api/guide/departures/${departureId}/accept`, { method: "PATCH" });
    },

    rejectDeparture: async (departureId: number, reason: string): Promise<GuideDeparture> => {
        return apiClient<GuideDeparture>(`/api/guide/departures/${departureId}/reject`, {
            method: "PATCH",
            body: JSON.stringify({ reason }),
        });
    },

    startDeparture: async (departureId: number): Promise<GuideDeparture> => {
        return apiClient<GuideDeparture>(`/api/guide/departures/${departureId}/start`, { method: "PATCH" });
    },

    completeDeparture: async (departureId: number): Promise<GuideDeparture> => {
        return apiClient<GuideDeparture>(`/api/guide/departures/${departureId}/complete`, { method: "PATCH" });
    },

    getParticipants: async (departureId: number): Promise<DepartureParticipantsSummary> => {
        return apiClient<DepartureParticipantsSummary>(`/api/guide/departures/${departureId}/participants`, { method: "GET" });
    },

    toggleCheckIn: async (
        departureId: number,
        bookingId: number,
        isCheckedIn: boolean,
        note?: string
    ): Promise<Participant> => {
        return apiClient<Participant>(`/api/guide/departures/${departureId}/bookings/${bookingId}/checkin`, {
            method: "PATCH",
            body: JSON.stringify({ isCheckedIn, note }),
        });
    },
};