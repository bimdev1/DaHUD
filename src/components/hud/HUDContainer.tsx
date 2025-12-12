import { useEffect } from 'react';
import { useHUDStore } from '@/stores/hud-store';
import { GlassCard } from '@/components/ui/glass-card';
import { StateIndicator } from '@/components/hud/StateIndicator';
import { AnimatePresence, motion } from 'framer-motion';

export function HUDContainer() {
    const { isExpanded, state, toggleExpanded, setExpanded } = useHUDStore();

    // Listen for Electron global shortcuts
    useEffect(() => {
        if (window.hud) {
            window.hud.onToggle(() => toggleExpanded());
            window.hud.onFocusAI(() => {
                setExpanded(true);
                // Focus logic would go here
            });

            return () => {
                window.hud.removeListeners();
            };
        }
    }, [toggleExpanded, setExpanded]);

    // Click-through logic
    const handleMouseEnter = () => {
        window.hud?.setIgnoreMouse(false);
    };

    const handleMouseLeave = () => {
        // When mouse leaves the HUD area, we want clicks to go through
        // UNLESS we are interacting with a popup or input.
        // For MVP, just set ignore mouse.
        window.hud?.setIgnoreMouse(true);
    };

    return (
        <div
            className="flex justify-center w-full h-full pt-[10px]"
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
        >
            <AnimatePresence mode="wait">
                {!isExpanded ? (
                    <motion.div
                        key="collapsed"
                        initial={{ y: -20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -20, opacity: 0 }}
                        transition={{ duration: 0.15, ease: "easeOut" }} // Snappy
                        className="w-[400px]"
                    >
                        <GlassCard
                            state={state}
                            className="h-12 rounded-full flex items-center px-4 justify-between app-drag"
                        >
                            <div className="flex items-center gap-3">
                                <StateIndicator state={state} />
                                <span className="font-mono text-sm opacity-80 select-none">14:35</span>
                                <span
                                    className="text-sm border-l border-white/10 pl-3 opacity-90 cursor-pointer app-no-drag hover:text-white transition-colors"
                                    onClick={() => toggleExpanded()}
                                >
                                    Meeting w/ Sarah
                                </span>
                            </div>
                            <div className="text-xs opacity-50 font-mono app-no-drag cursor-pointer" onClick={() => toggleExpanded()}>⌘Space</div>
                        </GlassCard>
                    </motion.div>
                ) : (
                    <motion.div
                        key="expanded"
                        initial={{ y: -20, opacity: 0, scale: 0.95 }}
                        animate={{ y: 0, opacity: 1, scale: 1 }}
                        exit={{ y: -20, opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.15, ease: "easeOut" }} // Snappy
                        className="w-[800px]"
                    >
                        <GlassCard state={state} className="h-[600px] rounded-2xl p-6 flex flex-col gap-4">
                            {/* Header */}
                            <div className="flex justify-between items-center app-drag">
                                <div className="flex items-center gap-3">
                                    <StateIndicator state={state} />
                                    <h2 className="text-lg font-medium select-none">Dashboard</h2>
                                </div>
                                <button
                                    onClick={() => toggleExpanded()}
                                    className="p-2 hover:bg-white/10 rounded-full transition-colors app-no-drag"
                                >
                                    Close
                                </button>
                            </div>

                            {/* Content Grid */}
                            <div className="grid grid-cols-2 gap-4 flex-1">
                                <div className="bg-black/20 rounded-xl p-4 border border-white/5">
                                    <h3 className="text-sm font-medium mb-3 opacity-70">Email</h3>
                                    <div className="space-y-2">
                                        <div className="p-3 bg-white/5 rounded-lg text-sm">
                                            <div className="font-medium">Project Updates</div>
                                            <div className="opacity-60 text-xs">Looking at the timeline...</div>
                                        </div>
                                    </div>
                                </div>
                                <div className="bg-black/20 rounded-xl p-4 border border-white/5">
                                    <h3 className="text-sm font-medium mb-3 opacity-70">Calendar</h3>
                                    <div className="p-3 bg-white/5 rounded-lg text-sm border-l-2 border-green-500">
                                        <div className="font-medium">Sync</div>
                                        <div className="opacity-60 text-xs">2:00 PM - 2:30 PM</div>
                                    </div>
                                </div>
                            </div>

                            {/* Debug Controls */}
                            <div className="border-t border-white/10 pt-4 mt-auto">
                                <div className="flex gap-2">
                                    {(['GREEN', 'YELLOW', 'ORANGE', 'RED', 'BLACK'] as const).map(s => (
                                        <button
                                            key={s}
                                            onClick={() => useHUDStore.getState().setState(s)}
                                            className="px-2 py-1 text-xs bg-white/10 rounded hover:bg-white/20"
                                        >
                                            {s}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </GlassCard>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
