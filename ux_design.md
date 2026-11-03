# HCC TV Assistant — UX Specification

## File Structure

```
app/
  _layout.tsx              # Root layout, wraps with providers
  tabs/
    _layout.tsx            # Bottom tab navigator (2 tabs: Chat, History)
    chat.tsx               # Main chat screen
    history.tsx            # Session history list
  session/
    [sessionId]/
      index.tsx            # View past conversation
```

## Screens

### 1. Chat Screen (`app/tabs/chat.tsx`)
**Purpose:** Main conversational troubleshooting interface.

**Layout (top to bottom):**
- **Header bar:** App name "HCC TV Assistant" centered, HCC Blue (#003DA5) background, white text. Right side: "New Chat" icon button (plus icon) to clear current conversation and start fresh.
- **Chat message area:** Scrollable list of messages.
  - Assistant messages: left-aligned, white card with rounded corners (12px), dark text (#1A1A1A), subtle shadow. Small "HCC TV" avatar circle (blue with eagle icon or initials "TV") to the left.
  - User messages: right-aligned, gold (#FFB81C) background, dark text (#1A1A1A), rounded corners (12px).
  - On first load with no messages, show a welcome message from the assistant: "👋 Hi! I'm the HCC TV Assistant. I can help you troubleshoot camera, audio, editing, and network issues. Pick a quick topic below or type your question!"
- **Quick-Prompt Chips:** Horizontally scrollable row of tappable chips, shown above the input area. Each chip has an emoji + short label. Chips use white background with blue border, blue text. On tap, the chip text is sent as a user message.
  - 📷 Camera won't record
  - 🔇 No audio from mic
  - 🎬 Premiere media offline
  - 🌐 Can't access shared drive
  - 🖥️ No video on monitor
  - 📡 PTZ not responding
  - 📶 Network/WiFi issue
  - 🎥 Camera blurry/out of focus
- **Input area:** Text input with floating placeholder "Ask a question...", rounded (24px), white background. Send button (arrow-up icon) on the right, circular, HCC Blue fill, disabled (grayed) when input is empty. On send: message appears immediately in chat, assistant shows typing indicator (three animated dots in a white card), then assistant response streams/appears.
- **Ad banner:** Fixed at the very bottom of the screen, below the input area.

**User Actions:**
- Type a message and tap Send → message sent to backend, assistant responds
- Tap a quick-prompt chip → sends that prompt as a user message
- Tap "New Chat" → current conversation is saved to local history, chat clears, welcome message reappears
- Scroll up to see earlier messages in current session

**States:**
- Empty/new: welcome message + quick prompts visible
- Loading: typing indicator (three animated dots) in assistant bubble
- Error: if API call fails, show error message in a red-tinted assistant bubble with "Tap to retry" action

### 2. History Screen (`app/tabs/history.tsx`)
**Purpose:** Browse past chat sessions stored locally on device.

**Layout:**
- **Header bar:** "Chat History" title, HCC Blue background, white text.
- **Session list:** Vertical list of past sessions, each card showing:
  - Date/time (e.g., "Jun 15, 2025 · 2:34 PM") in caption text
  - Preview: first user message truncated to one line
  - Message count badge (e.g., "8 messages") in small caption, muted color
  - Right chevron icon
- Cards are white with subtle shadow, rounded 12px, 8px vertical gap between cards.
- **Empty state:** Illustration placeholder area with text: "No conversations yet. Start chatting to see your history here!" and a button "Start Chatting" that switches to the Chat tab.
- **Swipe to delete:** Swipe left on a session card reveals red "Delete" action.

**User Actions:**
- Tap a session → push to Session Detail screen
- Swipe left → delete session from local storage
- Tap "Start Chatting" (empty state) → switch to Chat tab

### 3. Session Detail Screen (`app/session/[sessionId]/index.tsx`)
**Purpose:** View a past conversation in read-only mode.

**Layout:**
- **Header:** Back arrow (pops to History), title showing date of the session (e.g., "Jun 15, 2025")
- **Message list:** Same visual style as Chat screen (assistant left/white, user right/gold), but read-only — no input bar, no quick prompts.
- **Bottom:** "Continue this conversation" button (HCC Blue, full width, rounded). Tapping it loads this session's messages into the Chat tab and switches to it.

**User Actions:**
- Scroll through past messages
- Tap back → return to History
- Tap "Continue this conversation" → loads messages into Chat screen, switches to Chat tab

## Navigation

**Bottom Tab Navigator** (2 tabs):
| Tab | Icon | Label | Screen |
|-----|------|-------|--------|
| 💬 | chat-bubble icon | Chat | `tabs/chat.tsx` |
| 🕐 | clock/history icon | History | `tabs/history.tsx` |

- Tab bar: white background, HCC Blue active icon+label, gray inactive.
- No authentication required — app opens directly to Chat tab.
- Session Detail is outside the tabs folder (stack push from History).

## Design Direction

**Theme:** Light theme — this is an institutional/educational tool.
- Background: Light gray (#F5F6FA)
- Cards: White (#FFFFFF) with subtle shadow
- Header/nav: HCC Blue (#003DA5)
- Accent: Eagle Gold (#FFB81C)

**Color Application:**
- Header bars: solid HCC Blue (#003DA5), white text
- User chat bubbles: Eagle Gold (#FFB81C) background, dark text
- Assistant chat bubbles: White background, dark text
- Buttons (Send, CTA): HCC Blue fill, white icon/text
- Quick-prompt chips: white fill, HCC Blue border and text, on press light blue tint
- Tab bar active: HCC Blue; inactive: gray (#9CA3AF)

**Typography:**
- Headings: Poppins SemiBold (Google Fonts), 20-24px
- Body/messages: Poppins Regular, 16px
- Captions (timestamps, previews): Poppins Regular, 13px, muted gray (#6B7280)

**Spacing:** 8pt grid. Card border radius: 12px. Chat bubble radius: 16px (with tail-side squared corner). Input radius: 24px.

## Animation & Motion

- **New messages:** Fade-in + slight slide-up (150ms)
- **Typing indicator:** Three dots with sequential opacity pulse animation
- **Quick-prompt chips:** Scale 0.96 on press with spring
- **Send button:** Scale 0.95 on press + haptic (light impact), skip haptic on web
- **History list:** Staggered fade-in on mount
- **Screen transitions:** Default stack slide for Session Detail
- **Skeleton loading:** Shimmer placeholders on History screen while loading from local storage
- Respect reduced motion preferences

## Component Standards

- Chat bubbles: rounded cards, max-width 80% of screen
- Send button: 44px circular touch target, accessible label "Send message"
- Quick-prompt chips: min-height 40px, accessible labels matching text
- History cards: min-height 64px, full-width touch target
- Empty states: centered text + action button
- Error states in chat: red-tinted bubble with retry tap target
- Accessibility: contrast ≥ 4.5:1 (blue on white ✓, dark text on gold ✓), touch targets 44pt+, screen reader labels on all interactive elements

## Local Storage (Context + AsyncStorage)

- **ChatProvider** context manages:
  - `currentSession: { id: string, messages: Message[], createdAt: ISO8601 }`
  - `sessions: SessionPreview[]` (id, firstUserMessage, messageCount, createdAt)
  - Functions: `sendMessage(text)`, `startNewSession()`, `loadSession(id)`, `deleteSession(id)`, `continueSession(id)`
- Messages stored as `{ id, role: 'user'|'assistant', content: string, timestamp: ISO8601 }`
- Sessions persisted to AsyncStorage keyed by session ID
- Session list index persisted separately for fast History screen load
