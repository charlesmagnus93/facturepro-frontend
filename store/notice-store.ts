import { create } from "zustand";

type NoticeState = {
    message: string;
    show: (message: string) => void;
    clear: () => void;
};

/** Confirmation affichée en bas de l'écran après une action réussie. */
export const useNoticeStore = create<NoticeState>((set) => ({
    message: "",
    show: (message) => set({ message }),
    clear: () => set({ message: "" }),
}));
