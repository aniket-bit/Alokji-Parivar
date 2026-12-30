import { create } from "zustand";

type State = {
  overrideUrl: string | null;
  overrideLabel: string | null;
  setBookingContact: (url: string | null, label?: string | null) => void;
};

export const useWhatsAppContactStore = create<State>((set) => ({
  overrideUrl: null,
  overrideLabel: null,
  setBookingContact: (url, label = null) => set({ overrideUrl: url, overrideLabel: label }),
}));
