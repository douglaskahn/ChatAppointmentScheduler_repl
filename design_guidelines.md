# Design Guidelines: Chat-Based Appointment Scheduler

## Design Approach

**Selected System**: Material Design principles adapted for conversational interfaces, drawing inspiration from modern scheduling tools (Calendly, Cal.com) and chat applications (Intercom, Drift).

**Rationale**: This is a utility-focused application where clarity, efficiency, and trust are paramount. Users need to confidently input sensitive information (contact details, schedule preferences) in a conversational flow.

## Core Design Principles

1. **Conversational Clarity**: Each chat message is distinct and easy to scan
2. **Progressive Disclosure**: Information revealed step-by-step as users progress
3. **Trust Signals**: Professional, clean design that instills confidence in sharing contact information
4. **Mobile-First**: Most appointment bookings happen on mobile devices

## Color Palette

### Light Mode (Primary)
- **Primary Brand**: 214 85% 45% (Professional blue - trustworthy, calm)
- **Primary Hover**: 214 85% 38%
- **Background**: 0 0% 100% (Pure white)
- **Surface**: 214 20% 97% (Subtle blue-gray for chat bubbles)
- **Text Primary**: 214 25% 15% (Deep blue-gray, excellent readability)
- **Text Secondary**: 214 15% 45%
- **Border**: 214 15% 88%
- **Success**: 142 70% 45% (Appointment confirmed)
- **Warning**: 38 95% 55% (Time slot limited)

### Dark Mode
- **Primary Brand**: 214 85% 55%
- **Background**: 214 25% 8%
- **Surface**: 214 20% 12% (Chat bubbles)
- **Text Primary**: 214 15% 95%
- **Text Secondary**: 214 10% 70%
- **Border**: 214 15% 20%

## Typography

**Font Family**: 
- Primary: 'Inter' (Google Fonts) - exceptional readability at small sizes
- Monospace: 'JetBrains Mono' for appointment IDs

**Scale**:
- Chat Messages: text-base (16px), font-normal, leading-relaxed
- User Input: text-base, font-normal
- Bot Headers: text-sm, font-semibold, uppercase tracking-wide
- Appointment ID: text-lg, font-mono, font-semibold
- Confirmation Details: text-sm, leading-relaxed
- Timestamps: text-xs, text-secondary

## Layout System

**Spacing Primitives**: Tailwind units of 2, 4, 6, and 8
- Message spacing: space-y-4
- Section padding: p-6
- Button padding: px-6 py-3
- Input padding: p-4

**Container Strategy**:
- Chat container: max-w-3xl mx-auto
- Chat messages: max-w-lg (bot) / max-w-md (user)
- Calendar picker: full width within container
- Form inputs: w-full with max-w-md for individual fields

## Component Library

### Chat Interface

**Bot Messages** (left-aligned):
- Background: surface color
- Border-radius: rounded-2xl rounded-tl-sm (speech bubble)
- Padding: p-4
- Max-width: max-w-lg
- Include small bot avatar (32px circle, gradient or icon)

**User Messages** (right-aligned):
- Background: primary color
- Text: white
- Border-radius: rounded-2xl rounded-tr-sm
- Padding: p-4
- Max-width: max-w-md

**Typing Indicator**:
- Three animated dots within bot message bubble
- Subtle pulse animation

### Calendar/Date Selection

**Date Picker Component**:
- Grid layout: 7 columns (days of week)
- Available dates: border-2 border-primary, hover:bg-primary/10
- Selected date: bg-primary text-white
- Unavailable dates: text-secondary opacity-40 cursor-not-allowed
- Current day: font-semibold with subtle indicator

**Time Slot Buttons**:
- Pill-shaped: rounded-full
- Grid layout: 3-4 columns
- Available: border border-primary text-primary hover:bg-primary hover:text-white
- Selected: bg-primary text-white
- Limited availability: border-warning text-warning (with "Only 2 left" label)

### Form Inputs

**Text Fields**:
- Border: border border-border
- Focus: ring-2 ring-primary/20 border-primary
- Padding: p-4
- Rounded: rounded-lg
- Labels: text-sm font-medium mb-2
- Error states: border-red-500 with error text below

**Input Flow** (appears sequentially in chat):
1. Name input
2. Email input (with validation indicator)
3. Phone input (formatted as user types)
4. Address input (optional but recommended)

### Confirmation Screen

**Appointment Summary Card**:
- Background: surface with subtle border
- Padding: p-6
- Rounded: rounded-xl
- Layout: Two-column grid (desktop), stacked (mobile)

**Details Include**:
- Service name (text-lg font-semibold)
- Date and time (text-base with calendar icon)
- Duration (text-sm text-secondary)
- Contact information (user's details)
- Appointment ID (prominent, copyable with click)
- Action buttons: Edit, Cancel (variant="outline"), Confirm (primary)

### Navigation & Header

**Chat Widget Toggle** (for embedded version):
- Fixed bottom-right position
- Circular button: w-16 h-16
- Primary background with white icon
- Notification badge if needed
- Smooth expand/collapse animation

**Chat Header**:
- Company logo/name (left)
- Status indicator: "Online" with green dot
- Minimize/close buttons (right)
- Sticky position within chat container

### Footer Elements

**Chat Input Area**:
- Fixed at bottom of chat container
- Border-top with surface background
- Quick reply chips for common actions
- Text input with send button
- Character count for limited fields

### Additional Components

**Progress Indicator**:
- Step tracker: Name → Contact → Service → Date/Time → Confirm
- Subtle dots or minimal progress bar
- Current step highlighted in primary color

**Empty States**:
- Welcome message with service overview
- Friendly illustration (simple line art)
- Clear CTA to begin scheduling

**Loading States**:
- Skeleton screens for calendar loading
- Shimmer effect on message bubbles
- Smooth transitions

## Interactions & Animations

**Minimal, Purposeful Motion**:
- Message appearance: Slide up with fade-in (200ms)
- Button hover: Background color transition (150ms)
- Calendar selection: Scale bounce (100ms)
- No scroll-triggered animations
- No parallax effects
- Smooth auto-scroll as chat progresses

## Responsive Behavior

**Mobile (< 768px)**:
- Full-screen chat interface
- Stacked calendar grid (larger touch targets)
- One time slot per row
- Sticky header and input area

**Desktop (> 768px)**:
- Chat centered with max-width
- Multi-column time slot grid
- Hover states for all interactive elements
- Optional sidebar for appointment history

## Accessibility

- WCAG AA contrast ratios maintained
- Keyboard navigation for all interactions
- Focus indicators: ring-2 ring-primary/50
- Screen reader labels for all icons
- Date/time announced clearly
- Error messages associated with inputs

## Trust & Security Indicators

- SSL badge in footer
- Privacy policy link
- "Your data is secure" micro-copy
- Email/SMS verification indicators
- Clear cancellation policy