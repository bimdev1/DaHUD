# Desktop HUD UI/UX Look Book
## A Science-Based Design Specification for Cognitive Support Systems

---

## Table of Contents

1. [Design Philosophy](#design-philosophy)
2. [Foundational Research Synthesis](#foundational-research-synthesis)
3. [The 5-State Color System](#the-5-state-color-system)
4. [Component Architecture](#component-architecture)
5. [Typography & Readability](#typography--readability)
6. [Layout Zones & Information Hierarchy](#layout-zones--information-hierarchy)
7. [Animation & Motion Design](#animation--motion-design)
8. [Glassmorphism Implementation](#glassmorphism-implementation)
9. [Component Inventory](#component-inventory)
10. [Accessibility Specifications](#accessibility-specifications)
11. [Implementation Guidelines](#implementation-guidelines)

---

## Design Philosophy

### Core Principle: "Cognitive Prosthetic, Not Cognitive Tax"

This HUD exists to **reduce** mental load during stress, not add to it. Every design decision must pass a simple test: *Does this help when my brain is failing, or does it require my brain to be working well?*

The system draws from three domains that have solved this problem before:

1. **Aviation HUDs** — Designed for pilots who must maintain situational awareness while processing critical flight data, often under extreme stress and fatigue
2. **Gaming HUDs** — Optimized for peripheral vision processing and split-second decision-making without breaking flow state
3. **Neurodivergent accessibility research** — Specifically addresses sensory processing differences, executive function challenges, and the need for predictable, low-stimulus interfaces

### Design Mantras

```
"Head up, eyes out" — Aviation HUD principle
"Show only what's needed, when it's needed" — Gaming HUD principle  
"Calm technology that accommodates, not demands" — Neurodivergent design principle
```

---

## Foundational Research Synthesis

### Cognitive Load Theory (Sweller, 1988)

Cognitive load theory identifies three types of mental load that directly inform HUD design:

**Intrinsic Load** — The inherent difficulty of the task itself (reading emails, understanding calendar conflicts). We cannot eliminate this, but we can structure information to support it rather than fight it.

**Extraneous Load** — Mental effort wasted on poor design: confusing layouts, inconsistent patterns, unnecessary decoration. This is our primary target for elimination. Every pixel that doesn't directly serve comprehension is cognitive debt.

**Germane Load** — Mental effort spent building understanding and making connections. This is the "good" load we want to support. The HUD should help you see patterns you'd miss otherwise.

**Design Implication:** The HUD must be learnable through consistent patterns. Once learned, it should become "invisible" — information flows through it without conscious processing, like reading without seeing individual letters.

### Working Memory Constraints (Miller, 1956)

The human working memory can hold approximately 7±2 items simultaneously. Under stress, this capacity degrades significantly — potentially to 3-4 items or fewer.

**Design Implication:** 
- No panel should present more than 5-7 distinct information elements
- During elevated stress states, reduce displayed information further
- Use chunking to group related items (e.g., "3 unread emails" not a list of 3 senders)

### Peripheral Vision Capabilities (Bouma, 1970; Player Research)

Research on peripheral vision reveals critical constraints for HUD design:

**What peripheral vision CAN do:**
- Detect motion and change
- Perceive color (especially warm colors like red/orange)
- Recognize gross shapes and positions
- Notice brightness changes

**What peripheral vision CANNOT do:**
- Read text (even single characters become difficult beyond 10° from fixation)
- Recognize detailed icons
- Distinguish similar shapes
- Process fine details

**Design Implication:** Information that must be perceived without direct focus should use:
- Color changes (visible in periphery)
- Size/position changes (shape recognition)
- Motion/animation (strongest peripheral attention grab)
- Simple, distinct shapes (not detailed icons)

### Aviation HUD Principles (BAE Systems, FAA Guidelines)

Aviation HUDs have decades of research behind them. Key principles that transfer to our context:

**Collimation Effect:** Aviation HUDs project at infinity so pilots don't have to refocus. Our desktop HUD equivalent is **minimal contrast with work content** — the HUD should feel like it exists at the same "depth" as your work, not floating above it.

**Gestalt Organization:** HUD elements must follow proximity, similarity, and closure principles. Related information groups together visually. Pilots turned off HUDs that violated these principles because interference outweighed benefit.

**Display Clutter Research:** Studies found 11 of 17 pilots disabled HUDs during critical mission phases because clutter interfered with performance. The threshold for "too much" is lower than designers typically assume.

**Bicolor Superiority:** Research on fighter aircraft HUDs found that two-color coding significantly outperforms single-color displays for cognitive performance. Hue is more important than saturation for differentiation.

### Neurodivergent Design Principles

Research on designing for ADHD, autism, and related conditions reveals principles that benefit everyone but are critical for neurodivergent users:

**Predictability Over Novelty:** Neurodivergent users strongly prefer interfaces that behave consistently. Unexpected changes, even "helpful" ones, create cognitive disruption. The HUD should do the same thing every time, in the same place, in the same way.

**Sensory Regulation:** Bright colors, rapid animations, and high contrast can cause sensory overload. Muted palettes, gentle animations, and soft contrast reduce the "cost" of looking at the interface.

**Chunked Information:** Dense text and crowded layouts are particularly challenging. Information should be broken into discrete, digestible units with clear visual separation.

**Escape Routes:** Users need to be able to dismiss, hide, or minimize without consequence. The HUD should never trap attention or require interaction to clear.

**Customization:** What works for one person may not work for another. Offer adjustment controls for colors, sizes, animation speeds, and information density.

---

## The 5-State Color System

The HUD uses a five-state system derived from tactical operations research and polyvagal theory (the autonomic nervous system's stress response hierarchy).

### State Definitions and Color Assignments

#### GREEN — Baseline/Ventral Vagal
**Physiological State:** Social engagement system active, parasympathetic dominance
**Cognitive State:** Full executive function, normal working memory, good emotional regulation
**What This Feels Like:** Calm, engaged, present, capable

**Color Specification:**
```css
--state-green-bg: rgba(34, 197, 94, 0.15);      /* Soft green tint */
--state-green-border: rgba(34, 197, 94, 0.4);   /* Subtle border */
--state-green-accent: #22c55e;                   /* For icons/indicators */
--state-green-text: #166534;                     /* Readable on light */
```

**HUD Behavior:** Minimal presence. Background monitoring only. No unsolicited prompts. Information available on request but not pushed.

**UI Treatment:** Thin top bar with time, next appointment, and unread counts. Muted colors, no animation. The HUD should be forgettable when things are going well.

---

#### YELLOW — Early Warning/Sympathetic Activation
**Physiological State:** Early sympathetic activation, elevated but manageable stress
**Cognitive State:** Slightly reduced working memory, increased focus narrowing
**What This Feels Like:** Alert, slightly tense, focused but sustainable

**Color Specification:**
```css
--state-yellow-bg: rgba(234, 179, 8, 0.15);
--state-yellow-border: rgba(234, 179, 8, 0.4);
--state-yellow-accent: #eab308;
--state-yellow-text: #854d0e;
```

**HUD Behavior:** Gentle prompts appear. Context reminders surface proactively. "You have a meeting in 15 minutes" type notifications. Still dismissible, still optional.

**UI Treatment:** Bar expands slightly. Accent color shifts to warm yellow. Subtle pulse animation on new information (1-2 cycles, then static).

---

#### ORANGE — Degraded Function/Fight-or-Flight
**Physiological State:** Full sympathetic activation, fight-or-flight engaged
**Cognitive State:** Executive function degrading, working memory impaired, tunnel vision beginning
**What This Feels Like:** Overwhelmed, losing thread of conversation, struggling to remember what you were doing

**Color Specification:**
```css
--state-orange-bg: rgba(249, 115, 22, 0.2);
--state-orange-border: rgba(249, 115, 22, 0.5);
--state-orange-accent: #f97316;
--state-orange-text: #9a3412;
```

**HUD Behavior:** Active cognitive support. Working memory backup (last 3 conversation points). Binary choices only ("Schedule follow-up? Yes/No"). Simplified language. Pre-loaded context surfaces automatically.

**UI Treatment:** HUD expands to show support panel. Higher contrast for critical information. Reduced information density — show less, but make what's shown unmissable. Animation used sparingly to draw attention to action items.

---

#### RED — Crisis/Freeze Response Beginning
**Physiological State:** Sympathetic overdrive, approaching dorsal vagal (freeze)
**Cognitive State:** Executive function minimal, can follow simple sequences but not generate them
**What This Feels Like:** Can't think, can't decide, following scripts only

**Color Specification:**
```css
--state-red-bg: rgba(239, 68, 68, 0.2);
--state-red-border: rgba(239, 68, 68, 0.5);
--state-red-accent: #ef4444;
--state-red-text: #991b1b;
```

**HUD Behavior:** Sequential scripts only. Pre-written exit lines. One instruction at a time. "Say: 'I need to step out for a moment.'" → [Acknowledged] → "Walk to door" → [Acknowledged] → "You're doing fine. Breathe."

**UI Treatment:** Maximum simplification. One item visible at a time. Large text. High contrast. No choices — just next action and acknowledgment. Ring tap or spacebar to advance.

---

#### BLACK — Shutdown/Dorsal Vagal
**Physiological State:** Dorsal vagal dominance, freeze/shutdown
**Cognitive State:** Minimal processing, dissociation possible, cannot parse complex input
**What This Feels Like:** Frozen, numb, "not here," can't move or think

**Color Specification:**
```css
--state-black-bg: rgba(0, 0, 0, 0.3);
--state-black-border: rgba(255, 255, 255, 0.1);
--state-black-accent: #6b7280;                   /* Muted gray */
--state-black-text: #9ca3af;
```

**HUD Behavior:** Recovery protocol only. Grounding cues. "You are safe. Feel your feet on the floor." No demands. Timer for re-check. If prolonged, gentle suggestion to call emergency contact.

**UI Treatment:** Minimal stimulation. Dark, calm. Single grounding message. Slow breathing animation (optional, can disable). No urgency in design. The goal is to not add to overload while providing anchor point.

---

### Color Accessibility Considerations

The state colors must remain distinguishable for colorblind users (approximately 9% of male population has some form of color vision deficiency).

**Solutions implemented:**
1. **Shape differentiation** — Each state has an associated icon shape (circle, triangle, diamond, octagon, square)
2. **Position coding** — State indicator moves position (or changes size) alongside color change
3. **Text labels** — State name always available as text alongside color
4. **Pattern overlays** — Optional hatching/pattern for high accessibility mode

**Contrast ratios (WCAG 2.1 AA compliance):**
- All text maintains minimum 4.5:1 contrast ratio against backgrounds
- State accent colors maintain minimum 3:1 contrast against adjacent elements
- Interactive elements maintain minimum 3:1 contrast against non-interactive

---

## Component Architecture

### Primary Components (shadcn/ui + glasscn-ui foundation)

The component library builds on shadcn/ui's accessible primitives with glasscn-ui's glassmorphism variants. This combination provides:

- Fully accessible components (keyboard navigation, screen reader support, ARIA compliance)
- Customizable at the code level (not fighting a black-box library)
- Glassmorphism variants that can be enabled/disabled per component
- Consistent API across all components

### Component Hierarchy

```
HUDContainer
├── CollapsedBar (always visible)
│   ├── StateIndicator (color + icon)
│   ├── TimeDisplay
│   ├── NextAppointment (compact)
│   ├── UnreadBadges (email count, calendar conflicts)
│   └── ExpandTrigger (keyboard shortcut hint)
│
├── ExpandedView (shown when toggled)
│   ├── HeaderRow
│   │   ├── StateIndicator (larger)
│   │   ├── CurrentDateTime
│   │   └── CollapseButton
│   │
│   ├── PanelGrid
│   │   ├── EmailPanel
│   │   │   ├── UnreadList (3-5 items max)
│   │   │   ├── AISummary (LLM-generated)
│   │   │   └── QuickActions (archive, snooze, reply)
│   │   │
│   │   ├── CalendarPanel  
│   │   │   ├── TodayView (timeline format)
│   │   │   ├── ConflictAlerts
│   │   │   └── NextEventCard
│   │   │
│   │   ├── AIAssistantPanel
│   │   │   ├── QuickPrompts (pre-defined)
│   │   │   ├── ChatInput
│   │   │   └── ResponseArea
│   │   │
│   │   └── BiometricPanel (placeholder)
│   │       ├── HeartRateDisplay
│   │       ├── StressIndicator
│   │       └── StateHistory (mini graph)
│   │
│   └── FooterRow
│       ├── SettingsButton
│       ├── AccountSwitcher
│       └── StatusText
│
└── CrisisOverlay (RED/BLACK states only)
    ├── SequentialPrompt
    ├── AcknowledgeButton
    └── GroundingCue
```

---

## Typography & Readability

### Font Selection

**Primary Font: Inter**
- Designed specifically for computer screens
- Excellent legibility at small sizes
- Clear differentiation between similar characters (Il1, O0)
- Variable font supports weight adjustments without loading multiple files

**Monospace Font: JetBrains Mono**
- For time displays, numbers, and any data that benefits from fixed-width
- Clear character differentiation
- Designed for extended screen reading

**Fallback Stack:**
```css
--font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
--font-mono: 'JetBrains Mono', 'Fira Code', 'Consolas', monospace;
```

### Type Scale

Based on a 1.25 ratio (major third) for harmonious scaling:

```css
--text-xs: 0.64rem;    /* 10.24px - Badges, timestamps */
--text-sm: 0.8rem;     /* 12.8px - Secondary info, labels */
--text-base: 1rem;     /* 16px - Body text, primary content */
--text-lg: 1.25rem;    /* 20px - Panel headers */
--text-xl: 1.563rem;   /* 25px - Section titles */
--text-2xl: 1.953rem;  /* 31.25px - Crisis mode prompts */
--text-3xl: 2.441rem;  /* 39px - Emergency text */
```

### Neurodivergent Typography Considerations

**Line Height:** Minimum 1.5 for body text, 1.3 for headings. Increased line height reduces visual crowding that can cause tracking difficulties.

**Line Length:** Maximum 65-75 characters per line. The HUD's narrow panels naturally enforce this, but ensure wrapped text doesn't exceed comfortable reading width.

**Letter Spacing:** Slightly increased tracking (0.01-0.02em) improves readability for dyslexic users without noticeably affecting non-dyslexic readers.

**Paragraph Spacing:** Use generous paragraph margins (1.5em minimum) to create clear visual breaks between content blocks.

**Avoid:**
- All caps for more than 2-3 words (harder to read, especially for dyslexic users)
- Italics for long passages (distorts letter shapes)
- Justified text (creates uneven word spacing)
- Text over busy backgrounds (use solid or gradient overlays)

---

## Layout Zones & Information Hierarchy

### The Collapsed Bar (48px height)

The collapsed bar follows the aviation HUD principle of **minimal persistent presence**. It should be glanceable in under 500ms.

```
┌─────────────────────────────────────────────────────────────┐
│ ● 2:45 PM │ Meeting w/ Sarah in 23m │ 📧 3  📅 1  │ ⌘Space │
└─────────────────────────────────────────────────────────────┘
  ^           ^                         ^            ^
  State       Next Event                Unread       Expand
  Indicator   (auto-truncate)           Counts       Hint
```

**Zone Allocation:**
- Left 15%: State indicator (color dot + optional shape)
- Left-Center 35%: Time + next event preview
- Right-Center 35%: Notification badges (email, calendar, alerts)
- Right 15%: Expand shortcut reminder

**Peripheral Vision Optimization:**
- State indicator on far left — color change visible in peripheral vision while working
- Unread counts use size change (not just number change) to signal new items
- Next event uses countdown format ("in 23m") not absolute time for faster parsing

### The Expanded View (600px height)

When expanded, the HUD uses a grid layout that prioritizes based on cognitive state:

**GREEN/YELLOW States — Full Grid:**
```
┌─────────────────────────────────────────────────────────────┐
│ Header: State │ Time │ Date                      │ Collapse │
├─────────────────────────────┬───────────────────────────────┤
│                             │                               │
│     EMAIL PANEL             │      CALENDAR PANEL           │
│     (40% width)             │      (40% width)              │
│                             │                               │
├─────────────────────────────┼───────────────────────────────┤
│                             │                               │
│     AI ASSISTANT            │      BIOMETRICS               │
│     (40% width)             │      (40% width)              │
│                             │                               │
├─────────────────────────────┴───────────────────────────────┤
│ Footer: Settings │ Accounts │ Status                        │
└─────────────────────────────────────────────────────────────┘
```

**ORANGE State — Reduced Grid:**
```
┌─────────────────────────────────────────────────────────────┐
│ ORANGE │ CONTEXT BACKUP: "Client: John, Topic: Medication"  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│     CURRENT FOCUS                                           │
│     (Single panel with working memory support)              │
│     Last 3 conversation points displayed                    │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│     BINARY CHOICE: Schedule follow-up?                      │
│     [ YES ]                              [ NO ]             │
└─────────────────────────────────────────────────────────────┘
```

**RED/BLACK States — Single Focus:**
```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│                                                             │
│              "Say: 'I need to step out.'"                   │
│                                                             │
│                    [ TAP TO CONTINUE ]                      │
│                                                             │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Information Priority Matrix

| Information Type | GREEN | YELLOW | ORANGE | RED | BLACK |
|-----------------|-------|--------|--------|-----|-------|
| Time | ✓ | ✓ | ✓ | ○ | ○ |
| Next appointment | ✓ | ✓ | ✓ | ○ | ✗ |
| Unread email count | ✓ | ✓ | ○ | ✗ | ✗ |
| Email summaries | ✓ | ✓ | ✗ | ✗ | ✗ |
| Calendar full view | ✓ | ✓ | ✗ | ✗ | ✗ |
| AI assistant | ✓ | ✓ | ○ | ✗ | ✗ |
| Biometrics | ✓ | ✓ | ✓ | ○ | ○ |
| Context backup | ✗ | ○ | ✓ | ✓ | ✗ |
| Sequential prompts | ✗ | ✗ | ✗ | ✓ | ○ |
| Grounding cues | ✗ | ✗ | ✗ | ○ | ✓ |

Legend: ✓ = Always shown, ○ = Available but de-emphasized, ✗ = Hidden

---

## Animation & Motion Design

### Core Principles

**Principle 1: Respect "Reduce Motion" preferences**
Always check `prefers-reduced-motion` and provide static alternatives for all animations. Neurodivergent users frequently enable this setting, and animations that can't be disabled are accessibility failures.

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

**Principle 2: Animation as information, not decoration**
Every animation must communicate something. The expand/collapse animation shows spatial relationship. The state transition animation signals change. Decorative motion is cognitive noise.

**Principle 3: Gentle defaults, adjustable intensity**
Default animations should be subtle (200-300ms, ease-out curves). Users who want more dynamic feedback can increase intensity. Users who want less can reduce or disable entirely.

### Animation Specifications

**Expand/Collapse Transition:**
```css
.hud-container {
  transition: height 250ms cubic-bezier(0.4, 0, 0.2, 1),
              width 250ms cubic-bezier(0.4, 0, 0.2, 1);
}
```
- Duration: 250ms (fast enough to feel responsive, slow enough to track)
- Easing: ease-out (fast start, gentle landing)
- Property: height and width only (not transform, to maintain text legibility during transition)

**State Transition:**
```css
.state-indicator {
  transition: background-color 500ms ease-in-out,
              border-color 500ms ease-in-out;
}
```
- Duration: 500ms (slower than UI transitions to signal "state" vs "action")
- Easing: ease-in-out (gradual change emphasizes significance)

**Attention Pulse (YELLOW state, new information):**
```css
@keyframes attention-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.6; }
}

.attention-pulse {
  animation: attention-pulse 1s ease-in-out 2; /* Only 2 cycles */
}
```
- Duration: 1s per cycle
- Repetitions: 2 (then static — avoids sustained distraction)
- Intensity: Opacity change only (not scale or position)

**Crisis Prompt Fade (RED state):**
```css
@keyframes prompt-fade {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}

.crisis-prompt {
  animation: prompt-fade 400ms ease-out forwards;
}
```
- Duration: 400ms
- Movement: Minimal vertical slide (8px)
- Purpose: Gentle appearance that doesn't startle

**Breathing Guide (BLACK state, optional):**
```css
@keyframes breathing-guide {
  0%, 100% { transform: scale(1); opacity: 0.3; }
  50% { transform: scale(1.1); opacity: 0.6; }
}

.breathing-guide {
  animation: breathing-guide 6s ease-in-out infinite;
}
```
- Duration: 6 seconds (roughly 4-second inhale, 2-second exhale pace)
- Can be disabled in settings
- Very subtle scale and opacity change

---

## Glassmorphism Implementation

### Why Glassmorphism for a HUD?

Glassmorphism serves specific functional purposes in our context:

1. **Reduced visual weight** — A solid opaque panel feels heavy and intrusive. Translucency allows the work behind to remain partially visible, maintaining context awareness.

2. **Clear layer distinction** — The blur effect creates visual separation between HUD and content without harsh borders.

3. **Modern aesthetic without distraction** — Clean, minimal look that doesn't demand attention.

4. **Consistent with OS trends** — Users are now familiar with glassmorphism from macOS, Windows 11, and iOS.

### Technical Implementation

**Base Glass Effect:**
```css
.glass-panel {
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
}
```

**State-Specific Glass Tints:**
```css
.glass-panel[data-state="green"] {
  background: linear-gradient(
    135deg,
    rgba(34, 197, 94, 0.1) 0%,
    rgba(0, 0, 0, 0.6) 100%
  );
}

.glass-panel[data-state="yellow"] {
  background: linear-gradient(
    135deg,
    rgba(234, 179, 8, 0.15) 0%,
    rgba(0, 0, 0, 0.6) 100%
  );
}

.glass-panel[data-state="orange"] {
  background: linear-gradient(
    135deg,
    rgba(249, 115, 22, 0.2) 0%,
    rgba(0, 0, 0, 0.65) 100%
  );
}

.glass-panel[data-state="red"] {
  background: linear-gradient(
    135deg,
    rgba(239, 68, 68, 0.2) 0%,
    rgba(0, 0, 0, 0.7) 100%
  );
}

.glass-panel[data-state="black"] {
  background: rgba(0, 0, 0, 0.75);
  backdrop-filter: blur(30px);
}
```

### Blur Performance Considerations

`backdrop-filter` can be GPU-intensive. Mitigation strategies:

1. **Limit blur area** — Keep HUD to reasonable size; don't apply blur to massive panels
2. **Static when possible** — Don't animate blur values
3. **Fallback for low-end systems** — Detect performance issues and offer solid background option

```css
/* Fallback for systems that struggle with blur */
@media (prefers-reduced-motion: reduce) {
  .glass-panel {
    background: rgba(0, 0, 0, 0.85);
    backdrop-filter: none;
  }
}
```

---

## Component Inventory

### From shadcn/ui (core components)

| Component | HUD Usage | Customization Notes |
|-----------|-----------|---------------------|
| **Button** | Actions, acknowledgments | Add `color` and `glassy` variants |
| **Badge** | Unread counts, status labels | State-colored variants |
| **Card** | Panel containers | Glass background, state borders |
| **Dialog** | Settings, confirmations | Centered overlay with glass bg |
| **DropdownMenu** | Account switcher, quick actions | Glass dropdown panels |
| **Input** | AI chat input, search | Subtle glass inset effect |
| **ScrollArea** | Email list, calendar view | Custom glass scrollbar |
| **Separator** | Visual breaks | Glass-compatible opacity |
| **Skeleton** | Loading states | Subtle shimmer on glass |
| **Tabs** | Panel navigation | Glass tab indicator |
| **Toast** | Notifications | Glass notification panels |
| **Tooltip** | Hover explanations | Small glass tooltips |

### From glasscn-ui (glassmorphism variants)

glasscn-ui extends shadcn with:
- `glassy` prop on Card, Dialog, Popover, Toast
- `translucency` prop for opacity control (0-1)
- `blurStrength` prop for blur intensity
- State-aware color theming

### Custom Components to Build

| Component | Description | Priority |
|-----------|-------------|----------|
| **StateIndicator** | Color dot + shape + optional text | P0 |
| **CountdownBadge** | "in 23m" format with live update | P0 |
| **EmailSummaryCard** | Sender + subject + AI summary preview | P1 |
| **CalendarTimeline** | Vertical day view with time markers | P1 |
| **BiometricGauge** | Heart rate display with trend | P2 |
| **SequentialPrompt** | Single-action crisis mode prompt | P0 |
| **GroundingCard** | Breathing guide + grounding text | P1 |
| **BinaryChoice** | Large yes/no button pair | P0 |
| **ContextBackup** | Last N conversation points display | P1 |

---

## Accessibility Specifications

### WCAG 2.1 AA Compliance (minimum)

**Perceivable:**
- All non-text content has text alternatives
- Color is not the only means of conveying information
- Contrast ratios meet 4.5:1 for text, 3:1 for UI components
- Content can be resized to 200% without loss of function

**Operable:**
- All functionality available via keyboard
- No keyboard traps
- Focus indicators visible and high-contrast
- Motion can be disabled

**Understandable:**
- Language is identified programmatically
- Navigation is consistent
- Input assistance provided (labels, error identification)

**Robust:**
- Valid HTML/ARIA markup
- Name, role, value exposed to assistive technology

### Neurodivergent-Specific Accommodations

**Sensory:**
- Option to disable all animations
- Option to use solid backgrounds instead of glass effect
- Option to reduce/mute all colors to grayscale mode
- Option to increase or decrease UI contrast

**Cognitive:**
- Option to reduce information density
- Option to simplify language in prompts
- Option to show/hide specific panels
- Option to customize state thresholds

**Executive Function:**
- Keyboard shortcuts for all major actions
- Consistent, learnable interaction patterns
- Undo available for destructive actions
- State persistence across sessions

### Keyboard Navigation Map

| Shortcut | Action |
|----------|--------|
| `Super+Space` | Toggle HUD expand/collapse |
| `Super+Shift+A` | Focus AI assistant input |
| `Escape` | Collapse HUD / dismiss overlay |
| `Tab` | Navigate between panels |
| `Arrow keys` | Navigate within panels |
| `Enter/Space` | Activate focused element |
| `1-4` | Jump to panel (when expanded) |
| `Super+1-5` | Manual state override (for testing) |

---

## Implementation Guidelines

### Phase 1: Core Shell (Week 1-2)

Build the foundational container with expand/collapse and state indication:

```tsx
// HUDContainer.tsx structure
<div className="hud-container" data-state={currentState}>
  <AnimatePresence mode="wait">
    {isExpanded ? (
      <ExpandedView onCollapse={toggle} />
    ) : (
      <CollapsedBar onExpand={toggle} />
    )}
  </AnimatePresence>
</div>
```

**Key deliverables:**
- Transparent Electron window setup
- Global shortcut registration
- Click-through handling
- State indicator component
- Expand/collapse animation
- Time display

### Phase 2: Email Integration (Week 3-4)

**Key deliverables:**
- Google OAuth flow
- Gmail API integration
- Email panel UI
- Unread count badge
- Email summary card component
- Quick action buttons

### Phase 3: Calendar Integration (Week 5-6)

**Key deliverables:**
- Google Calendar API integration
- Microsoft Graph calendar integration
- Unified calendar view
- Timeline component
- Conflict detection
- Next event countdown

### Phase 4: AI Integration (Week 7-8)

**Key deliverables:**
- Ollama service connection
- Chat interface
- Email summarization
- Calendar conflict analysis
- Quick prompt buttons

### Phase 5: State System (Week 9-10)

**Key deliverables:**
- Manual state override UI
- State-appropriate UI changes
- Crisis prompt system
- Binary choice component
- Grounding card
- Biometric placeholder panel

---

## Appendix A: CSS Custom Properties Reference

```css
:root {
  /* Colors - Base */
  --background: rgba(0, 0, 0, 0.6);
  --background-solid: #0a0a0a;
  --foreground: #fafafa;
  --foreground-muted: #a1a1aa;
  --border: rgba(255, 255, 255, 0.1);
  --border-muted: rgba(255, 255, 255, 0.05);
  
  /* Colors - States */
  --state-green: #22c55e;
  --state-yellow: #eab308;
  --state-orange: #f97316;
  --state-red: #ef4444;
  --state-black: #6b7280;
  
  /* Glass effect */
  --glass-blur: 20px;
  --glass-saturation: 180%;
  --glass-opacity: 0.6;
  
  /* Typography */
  --font-sans: 'Inter', sans-serif;
  --font-mono: 'JetBrains Mono', monospace;
  
  /* Spacing */
  --spacing-xs: 0.25rem;
  --spacing-sm: 0.5rem;
  --spacing-md: 1rem;
  --spacing-lg: 1.5rem;
  --spacing-xl: 2rem;
  
  /* Border radius */
  --radius-sm: 0.375rem;
  --radius-md: 0.5rem;
  --radius-lg: 1rem;
  --radius-full: 9999px;
  
  /* Shadows */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.3);
  --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.3);
  --shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.3);
  
  /* Transitions */
  --transition-fast: 150ms ease-out;
  --transition-normal: 250ms ease-out;
  --transition-slow: 500ms ease-in-out;
  
  /* Z-index layers */
  --z-base: 1;
  --z-dropdown: 10;
  --z-overlay: 100;
  --z-modal: 1000;
  --z-crisis: 9999;
}
```

---

## Appendix B: Component Props Reference

### StateIndicator

```tsx
interface StateIndicatorProps {
  state: 'green' | 'yellow' | 'orange' | 'red' | 'black';
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  showShape?: boolean; // For colorblind accessibility
  className?: string;
}
```

### EmailSummaryCard

```tsx
interface EmailSummaryCardProps {
  sender: string;
  subject: string;
  preview: string;
  aiSummary?: string;
  timestamp: Date;
  isUnread: boolean;
  onArchive?: () => void;
  onSnooze?: () => void;
  onReply?: () => void;
}
```

### SequentialPrompt

```tsx
interface SequentialPromptProps {
  prompt: string;
  subtext?: string;
  onAcknowledge: () => void;
  acknowledgeLabel?: string;
  state: 'red' | 'black';
}
```

### BinaryChoice

```tsx
interface BinaryChoiceProps {
  question: string;
  yesLabel: string;
  noLabel: string;
  onYes: () => void;
  onNo: () => void;
  state?: 'orange' | 'red';
}
```

---

## Appendix C: Research Bibliography

### Cognitive Load Theory
- Sweller, J. (1988). Cognitive load during problem solving. Cognitive Science, 12(2), 257-285.
- Miller, G. A. (1956). The magical number seven, plus or minus two. Psychological Review, 63(2), 81-97.
- Nielsen Norman Group. "Minimize Cognitive Load to Maximize Usability."

### Aviation HUD Design
- Egan, D.E. & Goodson, J. (1978). "Evaluating the effectiveness of Head-Up Displays."
- Josefowitz, J., North, R., & Trimble, E. (1980). Recommendations for HUD symbology.
- BAE Systems. "The Evolution of the Head-Up Display."

### Peripheral Vision & Gaming HUDs
- Bouma, H. (1970). Interaction effects in parafoveal letter recognition. Nature, 226, 177-178.
- Player Research. "Perceiving without looking: Designing HUDs for peripheral vision."
- Whitney, D. & Levi, D. (2011). Visual crowding: A fundamental limit on conscious perception.

### Neurodivergent Design
- W3C WAI. "Making Content Usable for People with Cognitive and Learning Disabilities."
- Suetterlin, K. "How to Design for Neurodiversity: Inclusive Content and UX."
- Various. UXMatters, "Embracing Neurodiversity in UX Design."

### Color Psychology
- Carbon Design System. "Status Indicator Pattern."
- IBM Design Language. "Color in UI."
- Various. "The Traffic Lights of UX: Staying Smart With Color."

---

*Document Version: 1.0*
*Last Updated: December 2025*
*For: Desktop HUD Project - Cognitive Support System*
