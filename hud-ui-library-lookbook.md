# HUD Project: UI Library Comparison Look Book

**Version:** 1.0  
**Date:** December 2025  
**Purpose:** Evaluate free React UI libraries for cognitive support HUD system

---

## Executive Summary

This document evaluates UI libraries against the specific requirements of the Desktop HUD for biometric-triggered cognitive support. The HUD requires glassmorphism aesthetics, a 5-state color system (GREEN → YELLOW → ORANGE → RED → BLACK), progressive interface simplification under stress, and accessibility as a core requirement rather than afterthought.

**Key Finding:** No single library perfectly matches all requirements. The optimal approach is a **layered architecture** combining a headless accessibility primitive with a styling system.

**Recommended Stack:**
1. **Primary:** Radix UI or React Aria (accessibility primitives)
2. **Styling:** Tailwind CSS + custom glassmorphism layer
3. **Alternative:** Mantine (if speed-to-prototype outweighs customization needs)

---

## Evaluation Criteria

Based on the HUD design specifications from our previous work:

| Criterion | Weight | Rationale |
|-----------|--------|-----------|
| **Accessibility** | Critical | Users in RED/BLACK states cannot navigate complex UIs. Screen reader support, keyboard navigation, focus management are non-negotiable. |
| **Custom Theming** | High | 5-state color system requires dynamic theme switching based on biometric input. Library must support programmatic theme changes. |
| **Glassmorphism Support** | High | Core aesthetic requirement. backdrop-filter, variable opacity, subtle borders. |
| **Animation Control** | High | Must respect prefers-reduced-motion. Animations must be disableable per-state (BLACK state = no animations). |
| **Bundle Size** | Medium | Desktop app has fewer constraints than mobile, but bloat still matters for overlay performance. |
| **Component Coverage** | Medium | Need: Buttons, Cards, Badges, Toasts, Dialogs, Tabs, ScrollArea. Don't need: Charts, Tables, DatePickers. |
| **Dark Mode** | Required | HUD operates in dark mode by default (less visual intrusion). |
| **TypeScript Support** | Required | Non-negotiable for a system this critical. |
| **Free/Open Source** | Required | MIT or similar license. |

---

## Library Evaluations

### 1. shadcn/ui + glasscn-ui

**Status:** Already evaluated in original look book — baseline comparison.

**Architecture:** Copy-paste component library built on Radix UI + Tailwind CSS.

**Pros:**
- Components live in your codebase — full control
- Built on Radix (excellent accessibility)
- glasscn-ui adds `glassy`, `translucency`, `blurStrength` props
- State-aware color theming via CSS variables
- Minimal bundle impact (only import what you use)

**Cons:**
- Requires manual setup of each component
- glasscn-ui is community-maintained, less stable
- No built-in state management for theme switching
- CSS variable approach requires careful architecture for 5-state system

**Glassmorphism Rating:** ★★★★☆  
**Accessibility Rating:** ★★★★★  
**Customization Rating:** ★★★★★  
**Learning Curve:** Medium-High

**HUD Fit Assessment:**
glasscn-ui gives you the glass aesthetic out of the box, but you'll be building the 5-state color engine yourself. The Radix foundation means accessibility is solid. Best choice if you want maximum control and don't mind the setup time.

```tsx
// Example: State-aware glass card
<Card 
  glassy 
  translucency={state === 'BLACK' ? 0.9 : 0.7}
  blurStrength={state === 'BLACK' ? 5 : 10}
  className={`state-${currentState}`}
>
  <SequentialPrompt />
</Card>
```

---

### 2. HeroUI (formerly NextUI)

**Website:** https://heroui.com  
**License:** MIT  
**GitHub Stars:** 23k+

**Architecture:** Full component library built on React Aria + Tailwind CSS. Ships as npm package.

**Pros:**
- Built on React Aria (Adobe's accessibility primitives) — excellent a11y
- Native dark mode with `dark` class toggle
- TailwindCSS plugin for custom themes
- Automatic dark mode detection from HTML attribute
- Beautiful default aesthetic (Apple-inspired)
- Fully typed API
- Nested theme support (different themes for different sections)

**Cons:**
- Opinionated styling harder to override for glassmorphism
- No native glassmorphism support — requires custom CSS layer
- Tailwind dependency is mandatory
- Larger bundle than headless alternatives
- Theme customization requires tailwind.config.js modifications

**Glassmorphism Rating:** ★★☆☆☆ (requires custom work)  
**Accessibility Rating:** ★★★★★  
**Customization Rating:** ★★★☆☆  
**Learning Curve:** Low-Medium

**HUD Fit Assessment:**
Strong accessibility foundation via React Aria, but the Apple-inspired solid aesthetic fights against glassmorphism. You'd be fighting the library's design language. Better suited for standard apps than overlay HUDs.

```tsx
// Theme switching example
<HeroUIProvider>
  <main className={`${currentState === 'BLACK' ? 'dark' : 'dark'}`}>
    {/* HUD always dark, but state changes colors */}
  </main>
</HeroUIProvider>
```

**Verdict:** Skip for this project. Accessibility is great but aesthetic mismatch is significant.

---

### 3. Mantine

**Website:** https://mantine.dev  
**License:** MIT  
**GitHub Stars:** 27k+  
**Version:** 7.x

**Architecture:** Full-featured component library with 100+ components, 50+ hooks. CSS-in-JS via emotion (v6) or CSS modules (v7).

**Pros:**
- Native dark theme support (`defaultColorScheme="dark"`)
- 100+ components covering virtually all needs
- Excellent hooks library (@mantine/hooks)
- Color scheme switching via `useMantineColorScheme`
- CSS variables for theming
- PostCSS preset for server-side dark/light mixins
- Strong TypeScript support
- Notifications system built-in
- Rich text editor, form handling included
- WCAG compliance focus

**Cons:**
- Large bundle size (~200kb for core)
- No native glassmorphism — requires custom styling
- CSS-in-JS approach may conflict with transparent overlay needs
- Theme object is comprehensive but complex
- Breaking changes between major versions (v6 → v7 migration was significant)

**Glassmorphism Rating:** ★★☆☆☆ (requires custom work)  
**Accessibility Rating:** ★★★★☆  
**Customization Rating:** ★★★★☆  
**Learning Curve:** Low

**HUD Fit Assessment:**
Mantine's `useMantineColorScheme` hook and CSS variable approach could support 5-state switching. The hooks library (`useReducedMotion`, `useLocalStorage`, etc.) is genuinely useful. But the aesthetic is opinionated toward solid colors and conventional UI patterns. You'd need significant custom CSS for the glass look.

```tsx
// 5-state color scheme (conceptual)
const stateThemes = {
  green: createTheme({ primaryColor: 'green', ... }),
  yellow: createTheme({ primaryColor: 'yellow', ... }),
  orange: createTheme({ primaryColor: 'orange', ... }),
  red: createTheme({ primaryColor: 'red', ... }),
  black: createTheme({ primaryColor: 'gray', ... }),
};

<MantineProvider theme={stateThemes[currentState]}>
  <HUD />
</MantineProvider>
```

**Verdict:** Strong contender if you value rapid prototyping over aesthetic purity. The hooks library alone might justify using parts of Mantine alongside another styling solution.

---

### 4. Park UI (Ark UI + Panda CSS)

**Website:** https://park-ui.com  
**License:** MIT  
**GitHub Stars:** 1.8k+

**Architecture:** Headless components (Ark UI) + utility-first CSS (Panda CSS). Components are copy-pasted, not installed as packages.

**Pros:**
- Ark UI headless foundation — excellent accessibility (same team as Chakra/Zag.js)
- Panda CSS is zero-runtime (compiles to static CSS)
- Per-component installation (only what you need)
- Supports React, Solid, Vue
- Recipe-based styling system (variants, slots)
- Color palette system with light/dark variants
- No CSS-in-JS runtime overhead

**Cons:**
- Requires Panda CSS setup (another build tool)
- Smaller ecosystem, newer library
- No native glassmorphism
- Documentation still evolving
- Learning curve for Panda CSS if unfamiliar

**Glassmorphism Rating:** ★★☆☆☆ (requires custom recipes)  
**Accessibility Rating:** ★★★★★  
**Customization Rating:** ★★★★★  
**Learning Curve:** Medium-High

**HUD Fit Assessment:**
The recipe system is powerful for defining state variants. You could define a `hudState` recipe with GREEN/YELLOW/ORANGE/RED/BLACK variants that modify colors, opacity, and animation properties. Zero runtime is attractive for overlay performance. But Panda CSS is another thing to learn.

```tsx
// Park UI recipe for state-aware components
export const hudCard = defineSlotRecipe({
  slots: ['root', 'content'],
  base: {
    root: {
      backdropFilter: 'blur(10px)',
      background: 'rgba(0, 0, 0, 0.7)',
    }
  },
  variants: {
    state: {
      green: { root: { borderColor: 'green.500' } },
      yellow: { root: { borderColor: 'yellow.500' } },
      orange: { root: { borderColor: 'orange.500' } },
      red: { root: { borderColor: 'red.500', animation: 'none' } },
      black: { root: { borderColor: 'gray.800', opacity: 0.95 } },
    }
  }
});
```

**Verdict:** Architecturally excellent. If you're willing to invest in Panda CSS, this gives you the best foundation for state-variant styling. Consider seriously.

---

### 5. Radix UI (Primitives)

**Website:** https://radix-ui.com  
**License:** MIT  
**GitHub Stars:** 17k+

**Architecture:** Headless, unstyled component primitives. Zero styling opinions.

**Pros:**
- Industry-leading accessibility (WAI-ARIA compliant)
- Zero styling — complete visual control
- Tiny bundle (only behavior, no CSS)
- Excellent keyboard navigation
- Focus management built-in
- Used by shadcn/ui, Vercel, many others
- Animation-ready (works with any animation library)

**Cons:**
- Requires you to style everything from scratch
- No visual starting point
- More initial setup time
- Must implement reduced-motion yourself

**Glassmorphism Rating:** ★★★★★ (no opinions = full control)  
**Accessibility Rating:** ★★★★★  
**Customization Rating:** ★★★★★  
**Learning Curve:** Medium

**HUD Fit Assessment:**
Radix gives you the behavioral foundation (dialogs that trap focus, dropdowns with proper ARIA, etc.) without any visual baggage. For a HUD that needs custom glassmorphism and state-based styling, this is the cleanest foundation. You're building the visual layer yourself, but that's arguably what you want.

```tsx
// Radix + custom glassmorphism
import * as Dialog from '@radix-ui/react-dialog';

<Dialog.Root>
  <Dialog.Portal>
    <Dialog.Overlay className="hud-overlay state-{state}" />
    <Dialog.Content className="glass-panel state-{state}">
      <SequentialPrompt state={state} />
    </Dialog.Content>
  </Dialog.Portal>
</Dialog.Root>
```

**Verdict:** Top recommendation as the behavioral foundation. Pair with Tailwind + custom glassmorphism CSS.

---

### 6. React Aria / React Spectrum (Adobe)

**Website:** https://react-spectrum.adobe.com  
**License:** Apache 2.0  
**GitHub Stars:** 13k+

**Architecture:** 
- **React Aria:** Hooks for accessibility behavior (headless)
- **React Spectrum:** Adobe's styled component library using React Aria

**Pros:**
- Best-in-class accessibility (Adobe's internal standard)
- React Aria is just hooks — ultimate flexibility
- 40+ components with built-in behavior
- Adaptive interactions (touch, mouse, keyboard handled correctly)
- Internationalization built-in
- WCAG compliance guaranteed
- High contrast mode support
- SSR compatible

**Cons:**
- React Spectrum (styled version) has strong Adobe aesthetic
- React Aria requires more assembly than Radix
- Larger API surface to learn
- Documentation assumes enterprise context

**Glassmorphism Rating:** ★★★★★ (React Aria — no opinions)  
**Accessibility Rating:** ★★★★★+  
**Customization Rating:** ★★★★★ (Aria) / ★★☆☆☆ (Spectrum)  
**Learning Curve:** Medium-High

**HUD Fit Assessment:**
React Aria is the gold standard for accessible interactions. The hooks-based approach means you control rendering entirely. For a cognitive support system where accessibility is literally life-critical (user in crisis needs to navigate UI), React Aria's quality is unmatched.

```tsx
// React Aria button with custom styling
import { useButton } from 'react-aria';
import { useRef } from 'react';

function HUDButton({ state, onPress, children }) {
  const ref = useRef(null);
  const { buttonProps } = useButton({ onPress }, ref);
  
  return (
    <button
      {...buttonProps}
      ref={ref}
      className={`glass-button state-${state}`}
    >
      {children}
    </button>
  );
}
```

**Verdict:** Consider React Aria over Radix if you need the highest possible accessibility standard. Slightly more complex API but more features.

---

### 7. Chakra UI

**Website:** https://chakra-ui.com  
**License:** MIT  
**GitHub Stars:** 38k+

**Architecture:** Component library with style props. CSS-in-JS via emotion.

**Pros:**
- Style props system (e.g., `<Box bg="blue.500" p={4}>`)
- Strong dark mode support
- Excellent accessibility (ARIA by default)
- Large community and ecosystem
- Semantic tokens for theming
- Recipe system for variants

**Cons:**
- CSS-in-JS runtime overhead
- Style props can lead to verbose JSX
- Opinionated toward solid colors
- No native glassmorphism
- Bundle size concerns

**Glassmorphism Rating:** ★★☆☆☆  
**Accessibility Rating:** ★★★★☆  
**Customization Rating:** ★★★☆☆  
**Learning Curve:** Low

**HUD Fit Assessment:**
Chakra's style props are convenient but the runtime CSS-in-JS may impact overlay performance. The aesthetic is conventional — achieving glassmorphism requires fighting the defaults. Skip.

**Verdict:** Not recommended for this use case. Better alternatives exist.

---

### 8. Glassmorphism-Specific Libraries

#### GlassyUI
**Website:** https://glassyui.vercel.app  
**License:** MIT

Dedicated glassmorphism React library. Provides Cards, Buttons, Modals, Inputs with glass effects.

**Assessment:** Interesting but immature. Small community, limited components, no accessibility focus. Use as inspiration, not foundation.

---

#### @mawtech/glass-ui
**License:** MIT

Apple macOS/visionOS style glassmorphism components. Includes GlassCard, GlassButton, GlassInput with variants like `glow`, `aurora`.

**Assessment:** Prettier out-of-box than GlassyUI. Still lacks accessibility primitives. Could layer on top of Radix components for visual styling.

```tsx
import { GlassCard } from '@mawtech/glass-ui';

// Visual-only, would need accessibility wrapper
<GlassCard variant="glow" padding="lg">
  <h2>State: {currentState}</h2>
</GlassCard>
```

---

#### Liquid Glass UI
**Website:** https://liquidglass.liqueai.com  
**License:** MIT

Tailwind + React + Next.js glassmorphism kit. Includes educational components (Quiz, Timeline, Check-in, Mindmap).

**Assessment:** Niche focus on EdTech. Some interesting components but not general-purpose enough. The streaming AI output component is interesting conceptually.

---

#### ui-glassmorphism / react-glassmorphism
Various npm packages offering basic glass cards/buttons. All are:
- Small, unmaintained
- No accessibility focus
- Limited component coverage
- Fine for quick demos, not production systems

---

### 9. Glass UI (CSS Framework)
**Website:** https://ui.glass

CSS-only library (not React-specific). Provides glassmorphism utility classes and a generator tool.

**Assessment:** Useful as reference for CSS techniques. Generator tool helpful for creating custom glass effects. Not a component library but could inform custom styling.

---

## Comparison Matrix

| Library | Glassmorphism | Accessibility | Custom Themes | Bundle Size | 5-State Support | Recommendation |
|---------|---------------|---------------|---------------|-------------|-----------------|----------------|
| **shadcn/ui + glasscn** | ★★★★☆ | ★★★★★ | ★★★★★ | Small | Manual | **Strong** |
| **HeroUI** | ★★☆☆☆ | ★★★★★ | ★★★☆☆ | Medium | Possible | Skip |
| **Mantine** | ★★☆☆☆ | ★★★★☆ | ★★★★☆ | Large | Good hooks | Consider |
| **Park UI** | ★★☆☆☆ | ★★★★★ | ★★★★★ | Small | Excellent | **Strong** |
| **Radix UI** | ★★★★★ | ★★★★★ | ★★★★★ | Tiny | Full control | **Top Pick** |
| **React Aria** | ★★★★★ | ★★★★★+ | ★★★★★ | Small | Full control | **Top Pick** |
| **Chakra UI** | ★★☆☆☆ | ★★★★☆ | ★★★☆☆ | Medium | Possible | Skip |
| **GlassyUI** | ★★★★☆ | ★☆☆☆☆ | ★★☆☆☆ | Small | No | Reference only |
| **@mawtech/glass-ui** | ★★★★★ | ★☆☆☆☆ | ★★★☆☆ | Small | No | Visual layer |

---

## Recommended Architecture

Based on this analysis, here's the recommended stack for the HUD:

### Option A: Maximum Control (Recommended)

```
┌─────────────────────────────────────────────┐
│              Application Code               │
├─────────────────────────────────────────────┤
│         Custom HUD Components               │
│   (StateIndicator, BinaryChoice, etc.)      │
├─────────────────────────────────────────────┤
│         Custom Glassmorphism CSS            │
│   (5-state variants, animations, glass)     │
├─────────────────────────────────────────────┤
│            Tailwind CSS                     │
│        (utilities, dark mode)               │
├─────────────────────────────────────────────┤
│     Radix UI or React Aria                  │
│   (accessibility primitives only)           │
└─────────────────────────────────────────────┘
```

**Why:** Complete control over aesthetics while maintaining rock-solid accessibility. The behavioral layer (Radix/Aria) handles focus management, keyboard navigation, ARIA attributes. You handle everything visual.

**Implementation Path:**
1. Install Radix primitives you need (Dialog, Toast, Tabs, etc.)
2. Create Tailwind theme with CSS variables for 5 states
3. Build glassmorphism utility classes
4. Wrap Radix components with your visual styling
5. Build custom components (StateIndicator, SequentialPrompt)

---

### Option B: Faster Prototype

```
┌─────────────────────────────────────────────┐
│              Application Code               │
├─────────────────────────────────────────────┤
│         Custom HUD Components               │
├─────────────────────────────────────────────┤
│     shadcn/ui + glasscn-ui components       │
│        (pre-styled glass variants)          │
├─────────────────────────────────────────────┤
│            Tailwind CSS                     │
└─────────────────────────────────────────────┘
```

**Why:** shadcn/ui gives you styled components that already work. glasscn adds glass effects. Less work upfront, but you're working within their component patterns.

**Implementation Path:**
1. Initialize shadcn/ui in project
2. Add glasscn-ui variants
3. Customize Tailwind theme for 5 states
4. Modify component variants for state-awareness

---

### Option C: Rapid Development (If Time Critical)

```
┌─────────────────────────────────────────────┐
│              Application Code               │
├─────────────────────────────────────────────┤
│             Mantine Components              │
│        + Custom glass CSS overlay           │
├─────────────────────────────────────────────┤
│        @mantine/hooks for utilities         │
│   (useReducedMotion, useColorScheme, etc.)  │
└─────────────────────────────────────────────┘
```

**Why:** Mantine has everything including forms, notifications, rich text. If you need to ship fast and can live with less-perfect glassmorphism, Mantine gets you there quickly.

---

## Implementation: 5-State Theme System

Regardless of library choice, here's the CSS variable architecture for the 5-state system:

```css
/* Base state variables */
:root {
  /* State colors */
  --state-green: #10b981;
  --state-yellow: #f59e0b;
  --state-orange: #f97316;
  --state-red: #ef4444;
  --state-black: #1f2937;
  
  /* Glass properties */
  --glass-blur: 10px;
  --glass-opacity: 0.7;
  --glass-border-opacity: 0.2;
  
  /* Animation */
  --animation-duration: 250ms;
}

/* State-specific overrides */
[data-state="green"] {
  --current-state-color: var(--state-green);
  --glass-blur: 10px;
  --animation-duration: 250ms;
}

[data-state="yellow"] {
  --current-state-color: var(--state-yellow);
  --glass-blur: 10px;
  --animation-duration: 200ms;
}

[data-state="orange"] {
  --current-state-color: var(--state-orange);
  --glass-blur: 8px;
  --animation-duration: 150ms;
}

[data-state="red"] {
  --current-state-color: var(--state-red);
  --glass-blur: 5px;
  --glass-opacity: 0.85;
  --animation-duration: 0ms; /* No animations in crisis */
}

[data-state="black"] {
  --current-state-color: var(--state-black);
  --glass-blur: 3px;
  --glass-opacity: 0.95;
  --animation-duration: 0ms;
}

/* Respect reduced motion preference */
@media (prefers-reduced-motion: reduce) {
  :root {
    --animation-duration: 0ms;
  }
}

/* Glass utility class */
.glass {
  background: rgba(0, 0, 0, var(--glass-opacity));
  backdrop-filter: blur(var(--glass-blur));
  border: 1px solid rgba(255, 255, 255, var(--glass-border-opacity));
  transition: all var(--animation-duration) ease-out;
}

/* State indicator */
.state-indicator {
  background: var(--current-state-color);
  box-shadow: 0 0 10px var(--current-state-color);
}
```

---

## Final Recommendations

### If You Value Control and Long-Term Maintainability:
**Use Radix UI + Tailwind + Custom Glass CSS**

This is more work upfront but gives you exactly what you need with no fighting library defaults.

### If You Want Balance of Speed and Control:
**Use shadcn/ui + glasscn-ui**

Pre-built components with glass variants. Still full source control. Good middle ground.

### If You Need Additional Utilities:
**Add @mantine/hooks regardless of primary library**

The hooks (`useReducedMotion`, `useLocalStorage`, `useHotkeys`, `useIntersection`) are genuinely useful and work independently of Mantine components.

### Do Not Use:
- Chakra UI (runtime CSS overhead, aesthetic mismatch)
- HeroUI (beautiful but wrong aesthetic)
- Any glassmorphism-only library as primary (no accessibility foundation)

---

## Appendix: Resources

### Glassmorphism CSS Reference
```css
/* Standard glass panel */
.glass-panel {
  background: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.1),
    rgba(255, 255, 255, 0.05)
  );
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 12px;
  box-shadow: 
    0 8px 32px rgba(0, 0, 0, 0.37),
    inset 0 1px 1px rgba(255, 255, 255, 0.1);
}

/* High-contrast mode support */
@media (prefers-contrast: high) {
  .glass-panel {
    background: rgba(0, 0, 0, 0.9);
    backdrop-filter: none;
    border: 2px solid currentColor;
  }
}
```

### Library Links
- Radix UI: https://radix-ui.com
- React Aria: https://react-spectrum.adobe.com/react-aria
- shadcn/ui: https://ui.shadcn.com
- glasscn-ui: https://github.com/itsjavi/glasscn-ui
- Park UI: https://park-ui.com
- Mantine: https://mantine.dev
- Tailwind CSS: https://tailwindcss.com

---

*Document Version: 1.0*  
*Last Updated: December 2025*  
*For: Desktop HUD Project - UI Library Selection*
