# Technical plan for a Linux desktop HUD overlay application

Building a transparent, always-on-top HUD overlay on Linux using web technologies is achievable, but requires careful framework selection and understanding of X11/Wayland limitations. **Electron emerges as the recommended choice** for this project due to its mature transparent window APIs and click-through support, despite its larger bundle size. The MVP should target **X11/XWayland initially** for reliable overlay behavior, with Wayland-native support as a later enhancement.

## Recommended tech stack with justifications

The architecture centers on Electron with React/Next.js for the frontend, communicating with a Rust sidecar for performance-critical operations and Ollama for local LLM inference.

| Layer | Technology | Justification |
|-------|------------|---------------|
| **Desktop wrapper** | Electron 35+ | Most mature transparent window support on Linux; working `setIgnoreMouseEvents()` with forwarding; tray icon click events work (Tauri's don't on Linux); `electron-overlay-window` library available |
| **Frontend framework** | React + Vite | Faster builds than Next.js for desktop app; SSR unnecessary; simpler Electron integration |
| **UI components** | shadcn/ui + GlassCN UI | Free, accessible components; GlassCN provides glassmorphism variants; Radix primitives for overlays |
| **Animations** | Framer Motion | Layout animations, `AnimatePresence` for expand/collapse; spring physics for native feel |
| **State management** | Zustand | Lightweight, no boilerplate; works well with Electron IPC |
| **Local LLM** | Ollama + Llama 3.2 3B (Q4_K_M) | Fits in **3.4GB VRAM**; explicitly optimized for "summarizing messages, extracting action items, calendar invites" |
| **Token storage** | libsecret (GNOME Keyring/KWallet) | D-Bus Secret Service API; secure credential storage on Linux |
| **Build/package** | electron-builder | AppImage for portable distribution; deb/rpm for package managers |

### Why Electron over Tauri for this project

Tauri offers compelling advantages (3-10MB bundles vs 150MB, 28MB RAM vs 300MB), but has critical limitations for Linux overlay applications:

- **Click-through broken**: `setIgnoreCursorEvents()` has open issues; requires third-party `tauri-plugin-polygon` workaround
- **Tray events unsupported**: Linux tray icon click events don't fire—only context menu works
- **Frameless window black bar**: Known upstream WebKitGTK issue on Ubuntu/GTK causes visual artifacts
- **Window effects**: Blur/vibrancy explicitly unsupported on Linux in official docs

Electron's mature APIs make the MVP significantly faster to build. **Consider migrating to Tauri v3+** once Linux overlay support matures.

---

## Architecture overview

```
┌──────────────────────────────────────────────────────────────────────┐
│                         ELECTRON MAIN PROCESS                         │
├──────────────────────────────────────────────────────────────────────┤
│  Window Manager        │  IPC Bridge          │  Native Integrations │
│  - Transparent overlay │  - Main ↔ Renderer   │  - Global shortcuts  │
│  - Always-on-top       │  - Secure contexts   │  - System tray       │
│  - Click-through zones │                      │  - libsecret tokens  │
└──────────────────────────────────────────────────────────────────────┘
                                    │
                    ┌───────────────┼───────────────┐
                    ▼               ▼               ▼
┌──────────────────────┐ ┌──────────────────┐ ┌──────────────────────┐
│   RENDERER PROCESS   │ │   OLLAMA SIDECAR │ │   API INTEGRATIONS   │
│   (React + Vite)     │ │                  │ │                      │
│  ┌─────────────────┐ │ │  localhost:11434 │ │  Google OAuth 2.0    │
│  │ HUD Components  │ │ │  ├─ Llama 3.2 3B │ │  ├─ Gmail API        │
│  │ ├─ Collapsed bar│ │ │  │  (Q4_K_M)     │ │  ├─ Calendar API     │
│  │ ├─ Expanded view│ │ │  └─ ~3.4GB VRAM  │ │  └─ Drive API        │
│  │ └─ Email panel  │ │ │                  │ │                      │
│  │   Calendar panel│ │ │  Tasks:          │ │  Microsoft Graph     │
│  │   AI assistant  │ │ │  ├─ Summarize    │ │  ├─ MSAL Node        │
│  └─────────────────┘ │ │  ├─ Extract      │ │  ├─ Mail.Read        │
│  shadcn/ui + GlassCN │ │  └─ Assist       │ │  ├─ Calendars.Read   │
│  Framer Motion       │ │                  │ │  └─ Files.Read       │
└──────────────────────┘ └──────────────────┘ └──────────────────────┘
                                                        │
                    ┌───────────────────────────────────┘
                    ▼
┌──────────────────────────────────────────────────────────────────────┐
│                         FUTURE: BIOMETRIC FEEDS                       │
│  Placeholder interfaces for Gadgetbridge, OpenScale, custom wearables │
└──────────────────────────────────────────────────────────────────────┘
```

### Window architecture on Linux

The HUD uses a single transparent BrowserWindow positioned at center-top of screen:

```javascript
// main.js - Electron main process
const { BrowserWindow, screen, globalShortcut } = require('electron');

function createOverlayWindow() {
  const display = screen.getPrimaryDisplay();
  const { width } = display.workAreaSize;
  
  const win = new BrowserWindow({
    width: 400,           // Collapsed width
    height: 48,           // Collapsed height (bar mode)
    x: (width - 400) / 2, // Center horizontally
    y: 0,                 // Top of screen
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    focusable: true,      // Allow focus when expanded
    resizable: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    }
  });

  // Linux-specific flags for transparency issues (NVIDIA drivers)
  if (process.platform === 'linux') {
    app.commandLine.appendSwitch('enable-transparent-visuals');
    // Delay show to allow compositor to initialize transparency
    setTimeout(() => win.show(), 500);
  }

  return win;
}
```

### Click-through implementation

```javascript
// Renderer sends mouse position to main process
// Main process toggles click-through based on whether cursor is over interactive elements

// In preload.js
const { ipcRenderer } = require('electron');

// Track if mouse is over interactive element
document.addEventListener('mousemove', (e) => {
  const interactive = e.target.closest('.interactive');
  ipcRenderer.send('set-ignore-mouse', !interactive, { forward: true });
});

// In main.js
ipcMain.on('set-ignore-mouse', (event, ignore, options) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  win.setIgnoreMouseEvents(ignore, options);
});
```

---

## X11 vs Wayland handling

For reliable overlay functionality, **target X11 or XWayland initially**. KDE Plasma 6+ defaults to Wayland, but XWayland provides compatibility.

| Feature | X11 | Wayland (KDE/layer-shell) | XWayland |
|---------|-----|---------------------------|----------|
| Always-on-top | ✅ EWMH hints | ✅ Layer-shell `overlay` layer | ✅ Via X11 hints |
| Click-through | ✅ XShape extension | ⚠️ Limited per-region | ✅ XShape works |
| Window positioning | ✅ Full control | ❌ Anchors only | ✅ Via X11 |
| Global shortcuts | ✅ Native | ⚠️ Portal-based | ✅ Via X11 |

### Recommended approach

1. **Default to XWayland** on Wayland sessions—Electron does this automatically
2. Detect session type: `process.env.XDG_SESSION_TYPE`
3. For future Wayland-native: Investigate `electron-overlay-window` Wayland support or layer-shell integration

```javascript
// Detect and log session type
const sessionType = process.env.XDG_SESSION_TYPE || 'unknown';
console.log(`Running on ${sessionType} session`);

// Force X11 via XWayland if needed
if (sessionType === 'wayland') {
  // Electron uses XWayland by default; explicit Wayland requires:
  // app.commandLine.appendSwitch('ozone-platform', 'wayland');
  // For overlays, staying on XWayland is more reliable
}
```

### Global keyboard shortcuts

```javascript
// main.js
const { globalShortcut } = require('electron');

// For Wayland portal-based shortcuts (Electron 35+)
app.commandLine.appendSwitch('enable-features', 'GlobalShortcutsPortal');

app.whenReady().then(() => {
  // Toggle HUD expand/collapse
  globalShortcut.register('Super+Space', () => {
    mainWindow.webContents.send('toggle-hud');
  });
  
  // Quick AI prompt
  globalShortcut.register('Super+Shift+A', () => {
    mainWindow.webContents.send('focus-ai-input');
  });
});
```

---

## OAuth implementation for Google services

Google requires **Authorization Code Flow with PKCE** for desktop apps. Store tokens securely using Linux's Secret Service API.

### Setup flow

1. **Google Cloud Console setup**:
   - Create project → Enable Gmail, Calendar, Drive APIs
   - Create OAuth 2.0 credentials → Select "Desktop app"
   - Download `client_secrets.json`

2. **Required scopes** (request incrementally):
   ```javascript
   const GOOGLE_SCOPES = [
     'https://www.googleapis.com/auth/gmail.readonly',      // Read emails
     'https://www.googleapis.com/auth/calendar.events',     // Read/write calendar
     'https://www.googleapis.com/auth/drive.readonly',      // Read Drive files
   ];
   ```

3. **Authentication implementation**:

```javascript
// google-auth.js
const crypto = require('crypto');
const http = require('http');
const { shell } = require('electron');
const keytar = require('keytar'); // Uses libsecret on Linux

const GOOGLE_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';

class GoogleAuthProvider {
  constructor(clientId, clientSecret) {
    this.clientId = clientId;
    this.clientSecret = clientSecret;
  }

  // Generate PKCE values
  generatePKCE() {
    const verifier = crypto.randomBytes(32).toString('base64url');
    const challenge = crypto.createHash('sha256')
      .update(verifier)
      .digest('base64url');
    return { verifier, challenge };
  }

  async login(scopes) {
    const { verifier, challenge } = this.generatePKCE();
    const state = crypto.randomBytes(16).toString('hex');
    
    // Start loopback server for redirect
    const { code, port } = await this.startCallbackServer(state);
    
    // Open browser for auth
    const authUrl = new URL(GOOGLE_AUTH_URL);
    authUrl.searchParams.set('client_id', this.clientId);
    authUrl.searchParams.set('redirect_uri', `http://127.0.0.1:${port}`);
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set('scope', scopes.join(' '));
    authUrl.searchParams.set('code_challenge', challenge);
    authUrl.searchParams.set('code_challenge_method', 'S256');
    authUrl.searchParams.set('state', state);
    authUrl.searchParams.set('access_type', 'offline');
    authUrl.searchParams.set('prompt', 'consent');
    
    await shell.openExternal(authUrl.toString());
    
    // Wait for callback
    const authCode = await code;
    
    // Exchange code for tokens
    const tokens = await this.exchangeCodeForTokens(authCode, verifier, port);
    
    // Store refresh token securely
    await keytar.setPassword('my-hud-app', 'google-refresh', tokens.refresh_token);
    
    return tokens;
  }

  startCallbackServer(expectedState) {
    return new Promise((resolve) => {
      const server = http.createServer((req, res) => {
        const url = new URL(req.url, 'http://127.0.0.1');
        const code = url.searchParams.get('code');
        const state = url.searchParams.get('state');
        
        if (state === expectedState && code) {
          res.writeHead(200, { 'Content-Type': 'text/html' });
          res.end('<h1>Authenticated!</h1><p>You can close this window.</p>');
          server.close();
          resolve({ code, port: server.address().port });
        }
      });
      
      server.listen(0, '127.0.0.1'); // Random available port
    });
  }

  async exchangeCodeForTokens(code, verifier, port) {
    const response = await fetch(GOOGLE_TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: this.clientId,
        client_secret: this.clientSecret,
        code,
        code_verifier: verifier,
        grant_type: 'authorization_code',
        redirect_uri: `http://127.0.0.1:${port}`
      })
    });
    return response.json();
  }
}
```

---

## Microsoft Graph authentication

Microsoft requires **MSAL Node** (not browser) for Electron apps. Support both personal and work/school accounts via the "common" endpoint.

### Azure AD app registration

1. **Microsoft Entra admin center** → App registrations → New registration
2. **Supported account types**: Select "Accounts in any organizational directory and personal Microsoft accounts"
3. **Redirect URI**: Platform "Mobile and desktop applications" → `http://localhost`
4. **Authentication settings**: Enable "Allow public client flows"

### MSAL Node implementation

```javascript
// microsoft-auth.js
const { PublicClientApplication, InteractionRequiredAuthError } = require('@azure/msal-node');
const { PersistenceCreator, PersistenceCachePlugin } = require('@azure/msal-node-extensions');
const { shell } = require('electron');
const path = require('path');

const msalConfig = {
  auth: {
    clientId: process.env.MS_CLIENT_ID,
    authority: 'https://login.microsoftonline.com/common', // Both personal + work
  }
};

const MICROSOFT_SCOPES = [
  'User.Read',
  'Mail.Read',
  'Calendars.ReadWrite',
  'Files.Read.All',
  'offline_access'
];

class MicrosoftAuthProvider {
  async initialize() {
    // Configure persistent token cache using libsecret
    const persistence = await PersistenceCreator.createPersistence({
      cachePath: path.join(app.getPath('userData'), 'msal-cache.json'),
      serviceName: 'MyHUDApp',
      accountName: 'MSALCache',
      usePlaintextFileOnLinux: false // Use libsecret
    });

    this.pca = new PublicClientApplication({
      ...msalConfig,
      cache: { cachePlugin: new PersistenceCachePlugin(persistence) }
    });
  }

  async login() {
    try {
      // Try silent acquisition first
      const accounts = await this.pca.getTokenCache().getAllAccounts();
      if (accounts.length > 0) {
        return await this.pca.acquireTokenSilent({
          account: accounts[0],
          scopes: MICROSOFT_SCOPES
        });
      }
    } catch (error) {
      if (!(error instanceof InteractionRequiredAuthError)) throw error;
    }

    // Interactive login
    return await this.pca.acquireTokenInteractive({
      scopes: MICROSOFT_SCOPES,
      openBrowser: async (url) => await shell.openExternal(url),
      successTemplate: '<h1>Signed in!</h1><p>You can close this window.</p>'
    });
  }
}
```

### Linux dependency

```bash
# Required for secure token storage
sudo apt install libsecret-1-dev  # Debian/Ubuntu
sudo pacman -S libsecret          # Arch
```

---

## Local LLM configuration with Ollama

For email summarization and calendar parsing within **4GB VRAM**, Llama 3.2 3B offers the best balance of capability and efficiency.

### Model selection rationale

| Model | VRAM Usage | Summarization | Extraction | Speed |
|-------|------------|---------------|------------|-------|
| **Llama 3.2 3B** (Q4_K_M) | ~3.4GB | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ~35 tok/s |
| Qwen 2.5 3B (Q4_K_M) | ~3.0GB | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ~40 tok/s |
| Phi-3 Mini 4K | ~3.5GB | ⭐⭐⭐ | ⭐⭐⭐ | ~30 tok/s |
| Llama 3.2 1B | ~1.8GB | ⭐⭐⭐ | ⭐⭐⭐ | ~60 tok/s |

**Primary recommendation**: Llama 3.2 3B—Meta explicitly designed it for "summarizing messages, extracting action items, and sending calendar invites."

**Fallback for tight VRAM**: Qwen 2.5 3B uses slightly less memory with excellent JSON output for extraction tasks.

### Ollama setup

```bash
# Install Ollama
curl -fsSL https://ollama.com/install.sh | sh

# Pull recommended model
ollama pull llama3.2:3b

# Or for better extraction/JSON output
ollama pull qwen2.5:3b
```

### Custom modelfile for HUD tasks

```dockerfile
# Save as ~/.ollama/modelfiles/hud-assistant
FROM llama3.2:3b

# Optimize for 4GB VRAM - limit context to 4K tokens
PARAMETER num_ctx 4096

# Lower temperature for consistent extraction
PARAMETER temperature 0.3

# Reduce repetition in summaries
PARAMETER repeat_penalty 1.1

SYSTEM """You are a concise desktop assistant integrated into a HUD overlay. Your tasks:

1. SUMMARIZE emails in 2-4 bullet points, highlighting:
   - Main topic and sender's intent
   - Action items with deadlines
   - People mentioned who need follow-up

2. EXTRACT calendar information as JSON:
   {"events": [{"title": "", "date": "YYYY-MM-DD", "time": "HH:MM", "duration_min": 0}]}

3. DETECT conflicts between proposed meetings and existing calendar.

4. ANSWER questions briefly and accurately.

Never fabricate information. If uncertain, say so."""
```

### LLM integration service

```javascript
// llm-service.js
class OllamaService {
  constructor(baseUrl = 'http://localhost:11434') {
    this.baseUrl = baseUrl;
  }

  async generate(prompt, options = {}) {
    const response = await fetch(`${this.baseUrl}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: options.model || 'llama3.2:3b',
        prompt,
        stream: false,
        options: {
          num_ctx: options.contextLength || 4096,
          temperature: options.temperature || 0.3
        }
      })
    });
    
    const data = await response.json();
    return data.response;
  }

  async summarizeEmail(emailContent) {
    const prompt = `Summarize this email in 2-4 bullet points:\n\n${emailContent}`;
    return this.generate(prompt);
  }

  async extractCalendarEvents(text) {
    const prompt = `Extract all scheduling information from this text as JSON with format:
{"events": [{"title": "", "date": "YYYY-MM-DD", "time": "HH:MM", "duration_min": 0, "attendees": []}]}

Text: ${text}`;
    
    const response = await this.generate(prompt);
    try {
      return JSON.parse(response);
    } catch {
      return { events: [], raw: response };
    }
  }

  async detectConflicts(proposedEvent, existingEvents) {
    const prompt = `Given existing calendar:
${JSON.stringify(existingEvents, null, 2)}

And proposed event:
${JSON.stringify(proposedEvent)}

Is there a time conflict? If yes, suggest alternative times.`;
    
    return this.generate(prompt);
  }
}
```

### VRAM optimization

```bash
# Enable Flash Attention (reduces VRAM, increases speed)
export OLLAMA_FLASH_ATTENTION=1

# Optional: KV cache quantization (use cautiously)
export OLLAMA_KV_CACHE_TYPE=q8_0
```

---

## Frontend architecture and UI components

### Component structure

```
src/
├── components/
│   ├── hud/
│   │   ├── HUDContainer.tsx      # Main overlay container
│   │   ├── CollapsedBar.tsx      # Minimal top bar
│   │   ├── ExpandedView.tsx      # Full dropdown panel
│   │   └── animations.ts         # Framer Motion variants
│   ├── panels/
│   │   ├── EmailPanel.tsx        # Gmail + Outlook unified view
│   │   ├── CalendarPanel.tsx     # Calendar events + conflicts
│   │   ├── AIAssistant.tsx       # Chat interface to Ollama
│   │   └── QuickActions.tsx      # Common shortcuts
│   └── ui/                       # shadcn/ui components
├── services/
│   ├── google-auth.ts
│   ├── microsoft-auth.ts
│   ├── gmail-service.ts
│   ├── calendar-service.ts
│   └── ollama-service.ts
├── stores/
│   └── hud-store.ts              # Zustand state
└── styles/
    └── glass.css                 # Glassmorphism styles
```

### HUD container with animations

```tsx
// HUDContainer.tsx
import { motion, AnimatePresence, useCycle } from 'framer-motion';
import { useHUDStore } from '@/stores/hud-store';

const containerVariants = {
  collapsed: {
    height: 48,
    width: 400,
    borderRadius: 24,
    transition: { type: 'spring', damping: 25, stiffness: 300 }
  },
  expanded: {
    height: 600,
    width: 800,
    borderRadius: 16,
    transition: { type: 'spring', damping: 20, stiffness: 200 }
  }
};

export function HUDContainer() {
  const { isExpanded, toggle } = useHUDStore();

  return (
    <motion.div
      className="fixed top-0 left-1/2 -translate-x-1/2 bg-black/60 backdrop-blur-xl 
                 border border-white/10 shadow-2xl overflow-hidden"
      variants={containerVariants}
      animate={isExpanded ? 'expanded' : 'collapsed'}
      initial="collapsed"
    >
      <AnimatePresence mode="wait">
        {isExpanded ? (
          <motion.div
            key="expanded"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <ExpandedView onCollapse={toggle} />
          </motion.div>
        ) : (
          <motion.div
            key="collapsed"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <CollapsedBar onExpand={toggle} />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
```

### Glassmorphism CSS

```css
/* glass.css */
:root {
  --glass-bg: rgba(0, 0, 0, 0.6);
  --glass-border: rgba(255, 255, 255, 0.08);
  --glass-blur: 20px;
}

.glass-panel {
  background: var(--glass-bg);
  backdrop-filter: blur(var(--glass-blur)) saturate(180%);
  -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(180%);
  border: 1px solid var(--glass-border);
}

.glass-button {
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  transition: background 0.2s;
}

.glass-button:hover {
  background: rgba(255, 255, 255, 0.15);
}

/* Interactive areas (not click-through) */
.interactive {
  pointer-events: all;
}

/* Click-through areas */
.passthrough {
  pointer-events: none;
}
```

---

## MVP feature set and implementation phases

### Phase 1: Core overlay infrastructure (Weeks 1-2)

**Goal**: Working transparent overlay with expand/collapse on keyboard shortcut

- [ ] Electron app with transparent, frameless, always-on-top window
- [ ] Global shortcut registration (`Super+Space` toggle)
- [ ] Click-through for non-interactive areas
- [ ] Collapsed bar with clock and expand trigger
- [ ] Framer Motion expand/collapse animation
- [ ] System tray icon with context menu
- [ ] Basic glassmorphism UI

**Deliverable**: Expandable HUD bar that stays on top and handles click-through

### Phase 2: Google integration (Weeks 3-4)

**Goal**: Display Gmail inbox and Google Calendar in HUD

- [ ] Google OAuth 2.0 flow with PKCE
- [ ] Secure token storage via libsecret/keytar
- [ ] Gmail service: fetch unread, search, mark read
- [ ] Calendar service: fetch events, check availability
- [ ] Email panel with unread count badge
- [ ] Calendar panel with day/week view
- [ ] Auto-refresh with token renewal

**Deliverable**: HUD shows Google email summaries and calendar events

### Phase 3: Microsoft integration (Weeks 5-6)

**Goal**: Unified email/calendar view for Microsoft accounts

- [ ] MSAL Node integration
- [ ] Support for personal + work/school accounts
- [ ] Outlook mail service
- [ ] Microsoft Calendar service
- [ ] Unified inbox view (Gmail + Outlook combined)
- [ ] Unified calendar view (all calendars merged)
- [ ] Account switching UI

**Deliverable**: Single HUD view for all email and calendar accounts

### Phase 4: LLM integration (Weeks 7-8)

**Goal**: AI-powered email summaries and assistant

- [ ] Ollama service integration
- [ ] Email summarization on demand
- [ ] Calendar conflict detection
- [ ] AI chat interface panel
- [ ] Context-aware suggestions (e.g., "You have a meeting in 15 minutes")
- [ ] Quick actions: "Summarize last 5 emails", "Any conflicts this week?"

**Deliverable**: Functional AI assistant within HUD

### Phase 5: Polish and extensibility (Weeks 9-10)

**Goal**: Production-ready MVP with extensibility hooks

- [ ] Settings panel (shortcuts, integrations, model selection)
- [ ] Multi-monitor support
- [ ] Notification integration
- [ ] Biometric data placeholder API
- [ ] Error handling and offline mode
- [ ] AppImage packaging for distribution
- [ ] Documentation

**Deliverable**: Distributable AppImage with all core features

---

## Known challenges and mitigations

| Challenge | Impact | Mitigation |
|-----------|--------|------------|
| **Transparent windows on NVIDIA drivers** | Black window instead of transparent | Add `--enable-transparent-visuals --disable-gpu` flags; 500ms delay before showing window |
| **Click-through edge cases** | Some areas may not pass through correctly | Use CSS `pointer-events: none` on passthrough areas + Electron's `setIgnoreMouseEvents` with forwarding |
| **Wayland overlay limitations** | Can't position windows, no global shortcuts without portal | Target X11/XWayland initially; Wayland-native in future phase |
| **MSAL token cache on headless Linux** | libsecret requires display session | Fallback to encrypted file with `usePlaintextFileOnLinux: true` |
| **LLM context window vs VRAM** | Long emails exceed 4K tokens | Chunk emails; use 8K context with 1B model as fallback |
| **Google restricted scopes** | Gmail readonly requires app verification | Use test mode with 100 users during development; submit for verification before launch |
| **Electron bundle size** | 150MB+ AppImage | Accept tradeoff for mature overlay support; consider Tauri migration when Linux support improves |

---

## Code structure recommendations

```
hud-app/
├── electron/
│   ├── main.ts                  # Main process entry
│   ├── preload.ts               # Secure IPC bridge
│   ├── window-manager.ts        # Overlay window logic
│   ├── shortcuts.ts             # Global shortcut registration
│   └── tray.ts                  # System tray
├── src/
│   ├── App.tsx                  # React root
│   ├── components/              # UI components
│   ├── services/
│   │   ├── auth/
│   │   │   ├── google.ts
│   │   │   └── microsoft.ts
│   │   ├── api/
│   │   │   ├── gmail.ts
│   │   │   ├── gcalendar.ts
│   │   │   ├── outlook.ts
│   │   │   └── msgraph-calendar.ts
│   │   └── llm/
│   │       └── ollama.ts
│   ├── stores/
│   │   ├── auth-store.ts
│   │   ├── email-store.ts
│   │   ├── calendar-store.ts
│   │   └── hud-store.ts
│   ├── hooks/
│   │   ├── useGlobalShortcut.ts
│   │   └── useClickThrough.ts
│   └── styles/
├── package.json
├── electron-builder.yml         # Build config for AppImage/deb
├── vite.config.ts
└── tsconfig.json
```

### Key patterns

1. **IPC communication**: Use Electron's contextBridge for secure main↔renderer communication
2. **Service layer**: Abstract all API calls behind services for testability
3. **Zustand stores**: Separate stores for auth, email, calendar, and UI state
4. **Token refresh**: Implement automatic token refresh with retry logic
5. **Error boundaries**: Wrap panels in React error boundaries to prevent full HUD crash

---

## Summary and next steps

This technical plan provides a clear path to building a functional Linux desktop HUD with email, calendar, and AI capabilities. **Electron is the recommended framework** for its mature transparent window support, though the architecture allows future migration to Tauri as its Linux overlay support matures.

**Immediate next steps**:
1. Set up Electron + Vite + React boilerplate with transparent window
2. Implement global shortcut and basic expand/collapse animation
3. Configure Google Cloud project and test OAuth flow
4. Pull Llama 3.2 3B in Ollama and test email summarization prompts

The MVP timeline of 10 weeks assumes full-time development. The phased approach ensures each integration works independently before combining them into the unified HUD experience.