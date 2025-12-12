import { create } from 'zustand';

// Define the 5 cognitive states
export type CognitiveState = 'GREEN' | 'YELLOW' | 'ORANGE' | 'RED' | 'BLACK';

interface HUDState {
    isExpanded: boolean;
    state: CognitiveState;

    // Actions
    toggleExpanded: () => void;
    setExpanded: (expanded: boolean) => void;
    setState: (state: CognitiveState) => void;
}

export const useHUDStore = create<HUDState>((set) => ({
    isExpanded: false,
    state: 'GREEN',

    toggleExpanded: () => set((s) => {
        // Notify Main process to resize window
        const newExpanded = !s.isExpanded;
        notifyResize(newExpanded);
        return { isExpanded: newExpanded };
    }),

    setExpanded: (expanded) => {
        notifyResize(expanded);
        set({ isExpanded: expanded });
    },

    setState: (state) => set({ state }),
}));

// Helper to communicate with Electron
function notifyResize(expanded: boolean) {
    // Typical sizes for collapsed vs expanded
    // These matches the Look Book
    const width = expanded ? 800 : 400;
    const height = expanded ? 600 : 60; // Collapsed height matches main.ts initial

    if (window.hud) {
        window.hud.resize(width, height);
    } else {
        console.warn('Electron HUD API not found (running in browser?)');
    }
}

// Add type definition for window.hud
declare global {
    interface Window {
        hud: {
            resize: (w: number, h: number) => void;
            setIgnoreMouse: (ignore: boolean) => void;
            onToggle: (cb: () => void) => void;
            onFocusAI: (cb: () => void) => void;
            removeListeners: () => void;
        }
    }
}
