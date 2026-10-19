# NexLeads — Frontend Prototype Design Specification (Phase 1)

## Role & Objective

Act as a Senior Product Designer, UI Engineer, and Design System Specialist.

Build a high-fidelity, responsive frontend prototype for **NexLeads**, a B2B SaaS lead management product.

The immediate objective is to accurately reproduce the **visual composition, layout structure, spacing, component proportions, color hierarchy, and overall aesthetic** of the provided dashboard reference image.

Combine the reference screenshot's design language with a custom color system inspired by the visual identity of Venturo (https://venturo.id/).

**IMPORTANT: This is Phase 1 — Visual Foundation Only.**

Do not attempt to design full product functionality, complex user journeys, real business data, or additional features. The page's actual information architecture and content will be provided in a later phase.

Prioritize visual fidelity over functionality.

---

## 1. Design Direction

Create a dashboard that feels like a carefully designed, premium digital SaaS product rather than a generic admin template.

Design keywords:

- Soft minimalism
- Editorial SaaS dashboard
- Contemporary B2B product
- Subtle neo-brutalist framing
- Pastel surfaces
- Strong geometric structure
- Rounded modular components
- Refined utility interface
- Compact information density
- Elegant visual restraint

The design should balance two contrasting elements:

1. A bold, dark external dashboard outline.
2. Light, soft, airy surfaces inside the application.

The reference image must remain the primary source of truth for visual hierarchy, component arrangement, and layout composition.

Do not replicate the original brands, offers, or textual content shown inside the reference image.

## 2. Brand Identity & Color Tokens

Use Venturo's turquoise/teal and lime-green identity, interpreted as a modern application color system.

The following are suggested prototype color tokens, not verified official corporate HEX values.

### Primary Brand Colors

```css
--brand-primary: #239FAB;
--brand-primary-hover: #147E89;
--brand-primary-soft: #DFF2F0;

--brand-secondary: #A4D977;
--brand-secondary-soft: #E7F4D8;
--brand-mint: #79CDA6;
```

### Neutral & Surface Colors

```css
--background-page: #E8F5ED;
--background-app: #F1F5EC;
--background-card: #FBFCF9;
--background-muted: #EBF1E8;
--background-pill: #F5F8F2;

--text-primary: #242929;
--text-secondary: #68736F;
--text-muted: #929C95;

--border-strong: #242929;
--border-subtle: #DEE7DC;
```

### Semantic Colors

```css
--status-success: #2C9A68;
--status-success-bg: #E3F6E9;

--status-warning: #B98D45;
--status-warning-bg: #FFF4DD;

--status-danger: #C66A6A;
--status-danger-bg: #FBE9E9;
```

### Background Treatment

The outer page background should use a subtle pastel gradient:

```css
background:
  linear-gradient(
    115deg,
    #F2F3E9 0%,
    #E4F4E9 48%,
    #D3F3E9 100%
  );
```

Avoid saturated gradients, excessive opacity effects, glassmorphism, neon colors, and large decorative blobs.

The color system should feel calm and professional.

### Color Distribution

- 75–80% light neutral surfaces.
- 10–15% teal and mint accents.
- 5–10% dark ink, lime accents, and semantic colors.

Teal should be the primary interactive accent.

Lime green should be used selectively for positive states, small decorative details, and subtle secondary highlights.

Do not use the original screenshot's purple accents as a primary brand color.

## 3. Global Page Layout

The application should be presented inside a large, floating dashboard frame, matching the screenshot.

### Outer Page

- Full viewport width.
- Minimum viewport height of 100vh.
- Soft mint/cream gradient background.
- Generous whitespace surrounding the application.
- Small editorial label positioned above the dashboard at the upper-left.
- Small two-digit index positioned above the dashboard at the upper-right.

The outer label and index must remain visually separate from the dashboard frame.

### Main Dashboard Frame

Create one dominant rounded rectangular container.

Desktop specifications:

```css
.dashboard-frame {
  width: calc(100% - 80px);
  max-width: 1500px;
  min-height: calc(100vh - 140px);
  margin: 0 auto;

  border: 3px solid #242929;
  border-radius: 24px;

  background: #F1F5EC;
  overflow: hidden;
}
```

Adjust dimensions responsively while preserving the reference image's general proportions.

Important:

- The dashboard should appear as one cohesive framed application.
- Do not break the page into multiple disconnected panels.
- Maintain the strong dark external outline.
- Internal components should feel significantly softer than the external frame.
- Avoid large drop shadows.

Use a subtle inset border treatment when useful, without introducing multiple heavy outlines.

## 4. Application Structure

Build the application using the following visual hierarchy:

```text
PAGE BACKGROUND
│
├── Small editorial page label
├── Small page index
│
└── MAIN DASHBOARD FRAME
    │
    ├── LEFT ICON SIDEBAR
    │   ├── Brand icon
    │   ├── Navigation icon group
    │   ├── Flexible empty space
    │   └── Bottom utility icons
    │
    └── MAIN APPLICATION AREA
        │
        ├── TOP HEADER
        │   ├── Current page title
        │   └── Utility controls / Avatar
        │
        ├── TAB NAVIGATION
        │   ├── Tab pill
        │   ├── Tab pill
        │   └── Active tab pill
        │
        └── CONTENT AREA
            │
            ├── Section heading
            │
            └── CARD GRID
                ├── Placeholder Card 01
                ├── Placeholder Card 02
                ├── Placeholder Card 03
                ├── Placeholder Card 04
                ├── Placeholder Card 05
                └── Placeholder Card 06
```

The implementation should focus on proportions, positioning, alignment, and component styling.

Do not introduce a separate full-width marketing navigation, analytics chart section, or large hero component.

## 5. Left Sidebar

Recreate the narrow icon-only navigation rail shown in the reference.

Desktop width: approximately 60–72px.

Design specifications:

- Vertically aligned circular icon buttons.
- Consistent icon button size of 36–40px.
- Small monochrome line icons.
- Icons centered within each button.
- Subtle separation between navigation groups.
- Active icon should use a dark charcoal circular background.
- Active icon color should be white.
- Inactive icons should use muted gray.
- Very light backgrounds for inactive icon containers.
- Bottom utility controls anchored near the bottom of the sidebar.

Use Lucide icons.

Do not include navigation labels beside icons in desktop mode.

Do not create a traditional expanded CRM sidebar.

The left rail should feel compact, minimal, and almost architectural.

## 6. Top Header

Design a compact horizontal header matching the reference's layout.

### Left Area

- Product/page title aligned to the left.
- Medium-large typography.
- Normal or medium font weight.
- Minimal supporting text.

### Right Area

Group the following utility elements horizontally:

- Small circular utility button.
- Notification icon button.
- Compact profile/avatar pill.
- Optional dropdown chevron.

Styling:

- Rounded pill containers.
- Light surfaces.
- Minimal borders.
- Compact horizontal spacing.
- No large or colorful header background.

Suggested layout:

```css
display: flex;
align-items: center;
justify-content: space-between;
```

The header should feel like an integrated part of the dashboard frame rather than an independent navigation bar.

## 7. Tab Navigation

Directly below the header, create a horizontal tab navigation system inspired by the reference image.

Characteristics:

- Soft pill-shaped tab backgrounds.
- Small circular icons where appropriate.
- Compact labels.
- Optional small count indicators.
- One clearly selected tab.
- Horizontal alignment.
- Small gaps between neighboring tabs.

Active tab styling:

- Slightly more prominent surface.
- Small teal circular accent.
- More visible text emphasis.

Inactive tabs:

- Off-white or pale sage background.
- Neutral text.
- Very subtle borders.

Avoid conventional underline-style navigation.

Tabs should appear as smooth floating capsules.

Do not add unnecessary colorful tab backgrounds.

## 8. Main Content Area

The content section begins beneath the tabs.

Use a compact section heading, then a structured card grid.

### Content Layout

- Generous but balanced internal padding.
- Compact heading-to-grid spacing.
- Clear alignment with tab navigation.
- Visual consistency across all cards.

Avoid introducing unnecessary subheaders, filters, statistics sections, or banners during this phase.

### Card Grid

Desktop: 3 equal-width columns.

Medium screens: 2 columns.

Mobile: 1 column.

Use CSS Grid.

```css
.content-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}
```

Preserve a balanced 3-column, 2-row arrangement on desktop.

Cards should be relatively close together, as in the screenshot.

Do not introduce extremely large gaps or oversized cards.

## 9. Card Component Styling

Cards are one of the most important visual elements.

Recreate their visual characteristics:

- Soft white/off-white background.
- Rounded corners.
- Consistent heights.
- No heavy dark border.
- Subtle or nearly invisible shadow.
- Refined internal spacing.
- Light background sections for metadata.
- Small labels and pill indicators.
- Compact action area near the bottom.

Recommended values:

```css
.card {
  background: #FBFCF9;
  border: 1px solid rgba(36, 41, 41, 0.04);
  border-radius: 18px;
  padding: 20px;

  box-shadow:
    0 4px 16px rgba(36, 41, 41, 0.025);
}
```

Each placeholder card should demonstrate the same composition:

1. Compact upper identity row.
2. Optional small badge positioned on the right.
3. Two muted metadata blocks.
4. Primary title placeholder.
5. Secondary text placeholder.
6. Bottom action row.

Use generic visual placeholders or very short neutral mock text.

Content accuracy is not important yet.

Do not invent a detailed NexLeads data model.

Do not copy the sponsorship offers shown in the screenshot.

## 10. Buttons & Interactive Components

Buttons should look almost identical in visual density to the reference.

### Dark Button

Use dark charcoal for the most visually prominent action within cards.

```css
background: #242929;
color: #FFFFFF;
border-radius: 9999px;
```

### Secondary Button

Use a soft neutral surface.

```css
background: #EDF2E9;
color: #242929;
border-radius: 9999px;
```

### Brand Button

Use Venturo teal selectively.

```css
background: #239FAB;
color: #FFFFFF;
border-radius: 9999px;
```

Do not make every button teal.

Buttons should be compact rather than oversized.

Icons should be small and consistently aligned with labels.

Hover and focus states should be subtle, polished, and accessible.

## 11. Typography

Use **Inter** or **Plus Jakarta Sans**.

Preferred: Plus Jakarta Sans for a soft modern SaaS feel.

Typography should be visually close to the screenshot.

Suggested scale:

| Element | Size | Weight |
|---|---|---|
| Application title | 22–26px | 500 |
| Section heading | 18–20px | 600 |
| Card title | 15–17px | 500–600 |
| Body | 13–14px | 400 |
| Metadata | 11–12px | 400 |
| Navigation label | 12–13px | 500 |
| Button text | 12–13px | 500 |

Typography rules:

- Avoid overly bold headings.
- Use moderately tight heading letter spacing.
- Body line-height around 1.45–1.6.
- Use dark charcoal instead of pure black.
- Metadata should remain readable but visually secondary.
- Avoid oversized typography or excessively spacious card content.

The visual identity should feel sophisticated and compact.

## 12. Spacing & Geometry

Use a consistent 4px-based spacing system.

Suggested values:

- Outer frame margin: 32–48px.
- Main application padding: 20–28px.
- Sidebar width: 60–72px.
- Header-to-tabs spacing: 12–16px.
- Tabs-to-content spacing: 24–28px.
- Grid gap: 12–16px.
- Card internal padding: 18–20px.
- Card inner group gap: 12–16px.

### Border Radius

```css
--radius-frame: 24px;
--radius-card: 18px;
--radius-panel: 12px;
--radius-pill: 9999px;
--radius-icon: 50%;
```

Maintain a clear radius hierarchy.

The outer frame should have the strongest geometry; cards and pills should be softer.

## 13. Depth & Surface Treatment

This interface should have minimal but intentional depth.

Use:

- Very light soft shadows.
- Off-white elevated cards.
- Light inset backgrounds for metadata.
- Strong external frame border.
- Small differences in neutral surface colors.

Avoid:

- Excessive drop shadows.
- Glassmorphism.
- Glowing components.
- Strong surface gradients.
- Thick borders around every card.
- Oversaturated colored panels.
- Decorative illustrations that compete with content.

The final effect should resemble a calm premium productivity workspace.

## 14. Responsive Behavior

Desktop fidelity is the main priority.

Primary design target: 1440 × 900.

Secondary targets:

- 1280 × 800.
- 768 × 1024.
- 390 × 844.

Desktop requirements:

- Full floating dashboard frame.
- Visible icon-only sidebar.
- Three-column content grid.
- Complete header utilities.

Tablet requirements:

- Preserve the sidebar where space allows.
- Two-column content grid.
- Reduced outer frame margin.
- Condensed header spacing.

Mobile requirements:

- Single-column cards.
- Preserve rounded surfaces and brand identity.
- Replace or collapse the left icon rail if necessary.
- Keep the header readable.
- Allow horizontal tab scrolling where appropriate.
- Avoid horizontal overflow.

Do not sacrifice desktop accuracy to create an entirely different mobile composition.

## 15. Technical Implementation

Use:

- React.
- TypeScript.
- Tailwind CSS.
- Lucide React icons.
- CSS variables for design tokens.

Use Vite for a standalone React project if no existing frontend framework is provided.

If the project already has a working frontend environment, adapt to that environment instead of rebuilding the project structure.

Recommended component architecture:

```text
src/
├── components/
│   ├── layout/
│   │   ├── DashboardShell.tsx
│   │   ├── SidebarRail.tsx
│   │   ├── TopHeader.tsx
│   │   └── TabNavigation.tsx
│   │
│   └── ui/
│       ├── DashboardCard.tsx
│       ├── IconButton.tsx
│       ├── StatusBadge.tsx
│       └── ActionButton.tsx
│
├── pages/
│   └── DashboardPrototype.tsx
│
├── styles/
│   └── tokens.css
│
└── App.tsx
```

Requirements:

- Reusable components.
- Consistent design tokens.
- Accessible semantic HTML.
- Responsive CSS.
- Minimal dependencies.
- No external data dependencies.
- No backend integration.
- No authentication implementation.
- No complex application logic.

Use static placeholder data to demonstrate layout density.

Implement minimal local UI state only where needed to demonstrate selected tabs or hover/active styles.

## 16. Strict Visual Fidelity Requirements

The screenshot is a structural design reference, not merely a source of inspiration.

Match its visual characteristics as closely as possible.

Priorities in order:

1. Overall dashboard frame dimensions and placement.
2. Outer background gradient.
3. Strong dark rounded frame border.
4. Left vertical icon navigation.
5. Header proportions and alignment.
6. Floating pill-style tabs.
7. Three-column card layout.
8. Card proportions and internal spacing.
9. Surface color hierarchy.
10. Typography, icons, and small decorative details.

The screenshot's layout takes priority over generic SaaS design conventions.

Do not redesign the composition to resemble common templates such as a standard HubSpot, Salesforce, or generic shadcn dashboard.

Do not add unnecessary components for the sake of making the interface look more feature-rich.

## 17. Out-of-Scope for Phase 1

Do not implement:

- Real lead management workflows.
- Prospect databases.
- Real analytics.
- CRM pipelines.
- Functional search or advanced filters.
- AI features.
- API integrations.
- Authentication.
- Database schemas.
- Multiple fully designed pages.
- Marketing landing pages.

Actual page content, navigation architecture, and feature specifications will be defined in Phase 2.

## 18. Final Deliverable

Deliver one complete, runnable, visually polished frontend prototype.

The prototype must include:

- Global design tokens.
- Responsive dashboard shell.
- Minimal icon navigation.
- Styled application header.
- Pill-style tab navigation.
- Reusable soft card components.
- Example three-column grid.
- Brand-consistent colors.
- Basic UI states.

The initial view must render without backend dependencies.

Use the provided screenshot to visually evaluate the result.

If the first implementation differs noticeably from the reference in framing, spacing, geometry, color balance, or hierarchy, refine those aspects before adding anything else.

**Success Criteria**

The final prototype should immediately resemble the provided screenshot in structure and visual rhythm, while clearly incorporating Venturo's teal-and-lime visual identity.

It should feel like a premium custom-designed B2B SaaS interface — not a generic dashboard template.

Most importantly: this phase is about achieving the correct visual foundation, not deciding what the final NexLeads product pages should contain.