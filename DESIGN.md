# Design

Story's Signal Caller Summit is a one-day camp site for quarterbacks and wide receivers in Lanett, Alabama. The approved look already lives in this repo. Recorded here from the current source; this is not a new design direction.

Coding agents must read this file before implementing any frontend change.

Approved brand choices in this repo (palette, type, logo, locked copy, and the other locked choices below) take precedence when they conflict with the shared rules.

Do not restyle existing approved screens just to satisfy a shared rule. Apply the rules to new and changed work, and flag remaining conflicts in the PR.

## Approved design already in the repo

### Source of the look

`app/globals.css` states: everything visual is lifted from the shield — its green, black and white, its square-shouldered lettering, and the outlined white name bar.

Logo files in use: `/images/logo-trim.png` (header and footer), `/images/logo.png`.

### Palette tokens

Public marketing surfaces (`:root` in `app/globals.css`):

| Token | Value |
| --- | --- |
| `--green` | `#0d9153` |
| `--green-deep` | `#0a7443` |
| `--turf` | `#0a6b3b` |
| `--black` | `#0a0b0a` |
| `--white` | `#ffffff` |
| `--chalk` | `#f1f4f0` |
| `--ink-soft` | `#46504a` |
| `--rule` | `#c9d1cb` |

Also defined for Tailwind classes on checkout, success, privacy, and admin:

| Token | Value |
| --- | --- |
| `--ss-obsidian` | `var(--black)` |
| `--ss-charcoal` | `#131614` |
| `--ss-elevated` | `#1b1f1c` |
| `--ss-ink` | `#08110c` |
| `--ss-emerald` | `#2ea368` |
| `--ss-emerald-deep` | `#1e7a4c` |
| `--ss-emerald-hover` | `#36b576` |
| `--ss-bone` | `#f5f3ee` |
| `--ss-muted` | `#b7c0b9` |
| `--ss-muted-2` | `#a9b3ac` |
| `--ss-line` | `#2a302c` |
| `--ss-line-strong` | `#343b36` |
| `--ss-radius` | `0px` |
| `--background` | `var(--white)` |
| `--foreground` | `var(--black)` |

`tailwind.config.ts` maps `background`, `foreground`, `obsidian`, `charcoal`, `elevated`, `ink`, `emerald` / `emerald.deep` / `emerald.hover`, `bone`, `muted` / `muted.2`, `line` / `line.strong`, and `borderRadius.ss`.

Admin dashboard and sponsor checkout also hard-code `#1e6b3a`, `#2d8a4e`, `#111`, and black surfaces. Those screens are existing approved UI.

Form error color in `app/globals.css`: `#b3261e` on `#fff4f2`. Waitlist error banner: `#8c1d18`. Timing-drill hit pip: `#23c878`.

### Typography

Loaded in `app/layout.tsx`:

- Display: Teko, weights 600 and 700 (`--font-teko`). Comment in source: Teko Bold is the closest open match to the lettering in the Summit shield.
- Body: Archivo (`--font-archivo`).

CSS stacks:

- `--display`: `var(--font-teko), Impact, "Arial Narrow", sans-serif`
- `--body`: `var(--font-archivo), system-ui, -apple-system, "Segoe UI", sans-serif`

Tailwind `fontFamily.display` and `fontFamily.body` use the same stacks.

Body: `17px` / `line-height: 1.55`. Display (`.ss-display`): Teko 700, `clamp(54px, 6.4vw, 92px)`, `line-height: 0.8`, `letter-spacing: -0.005em`, uppercase. Hero `h1` uses even tighter display leading (`0.7`). Buttons use Teko 700, uppercase.

### Layout and motion tokens

- `--gutter`: `20px` ( `48px` from `900px`)
- `--nav-h`: `64px` (`76px` from `900px`)
- `--section`: `72px` (`104px` from `900px`)
- `--ease`: `cubic-bezier(0.16, 1, 0.3, 1)`
- Content wrap: `.ss-wrap` max-width `1320px`
- Corners: square (`--ss-radius: 0px`; form controls `border-radius: 0`)

### Locked visual choices

- Sticky white header with a `3px` black bottom border; brand is logo plus “Story's Signal Caller / Summit”.
- Primary control is `.ss-btn`: white fill, `3px` black border, `2px` white outline, Teko uppercase — the shield name bar as a button. Hover (fine pointer) fills green. Active scale `0.98`.
- Full-bleed green, turf, deep green, black, and white section bands.
- Real camp photography and the founder cutout; play diagrams are line drawings of routes, not stock illustration of people.
- Timing drill on turf, with a canvas field.
- Camp card maker on the waitlist.
- Mobile sticky waitlist bar (`.mobile-cta`) below `900px`.
- Two-tone `:focus-visible` ring (black outline plus white shadow) so it reads on white, green, and black.
- `prefers-reduced-motion: reduce` disables transitions and animations.

### Locked copy and facts

Keep existing public copy unless the owner changes it. Current locked strings and facts in source include:

- Site name: Story's Signal Caller Summit
- Nav: About, Gallery, Sponsors, Book; header CTA “Join Waitlist”
- Hero lead: “A one-day camp for quarterbacks and wide receivers in Lanett, Alabama.”
- Hero CTA: “Join Next Summit Waitlist”
- Partner line: “Partnered with Sweet Feet Academy”
- Audience tabs: Parent / Athlete / Sponsor, with the current titles and body copy in `components/HeroSection.tsx`
- Founder: Clifford Story, III; quote and facts in `components/AboutSection.tsx`
- 2026 Summit facts in `components/LastSummitSection.tsx`: July 18, 2026; Story Field at Morgan Washburn Stadium, Lanett; QBs and WRs, 6th to 12th grade; $25
- Next Summit date, place, and price are not set; waitlist hears first
- Contact: cliffstoryiii@gmail.com; Lanett, AL
- Sponsor levels and prices on `/sponsors`: Friend $25, Bronze $50, Silver $100, Gold $150, Platinum $250
- Gallery album names and outbound URLs on `/gallery`

Primary nav is labeled with words (About, Gallery, Sponsors, Book). It is not numbered `01, 02, 03`. Gallery album rows are labeled with album names.

### Where approved choices take precedence

These approved choices win over a conflicting shared rule:

- **Palette:** shield green, black, and white, including full-bleed green/turf/black bands, take precedence over shared rules that reserve brand color for a single primary CTA or keep non-status UI strictly gray.
- **Type:** Teko display and Archivo body, including uppercase Teko and tight display line-heights already in CSS, take precedence over shared type-role, tracking, and “fewer font sizes” guidance.
- **Square geometry and 3px shield borders:** `--ss-radius: 0px` and the outlined name-bar button take precedence over shared concentric-radius and 1px-border guidance.
- **Motion:** existing `--ease` and the hero rise/sink treatment take precedence over the shared easing tokens.
- **Locked copy:** headlines, CTAs, founder quote, 2026 facts, sponsor names/prices, and partner line take precedence over shared copy-rewriting rules.
- **Admin, checkout, success, and privacy:** those screens keep their current Tailwind/dark treatment unless the owner asks to change them.

## Shared design rules

Follow these on every screen, component, and form. This project's approved brand choices (palette, type, logo, locked copy) win when they conflict. Don't restyle existing approved screens just to satisfy a rule; apply the rules to new and changed work, and flag conflicts in the PR instead of redesigning on your own.

### UI anti-slop checklist

1. **No colored left borders:** Never put thick colored vertical accent bars on the left edge of cards/rows; use clean, uniform `1px` neutral borders.
2. **Delete extra text:** Strip redundant gray explanatory helper text under modal titles, inputs, and buttons; let clear labels and controls speak for themselves.
3. **Never nest modals:** Never stack modals on modals; handle sub-flows inline via popovers, dropdowns, token pills, or in-place transitions.
4. **Write plain copy:** Replace cute/poetic marketing slogans in app navigation and buttons with direct, standard UI labels (`Files`, `Upload files`, `Storage`, `Backups`, `Shared folders`, `Deleted files`).
5. **Critique it, then delete more:** Remove redundant pill backgrounds on filter tabs and nested bordered cards inside bordered containers; use clean text tabs and flat whitespace-separated lists.
6. **Badges are for exceptions:** Render normal statuses (`Delivered`, `On time`) as plain muted text; reserve colored badges strictly for exceptions needing attention (`Delayed`, `Failed`).
7. **No layout shift:** Always pre-allocate explicit aspect ratios or fixed-height placeholders for images and async regions so inputs and CTAs never jump on load.
8. **Make the full row clickable:** Delete repetitive `View` buttons on list rows; make the entire row clickable with a subtle hover highlight and a quiet trailing chevron (`>`).
9. **Study real apps:** On mobile flows like checkout, pin the total and primary CTA in a sticky bottom bar/sheet while inputs scroll behind it, rather than burying the CTA at the bottom of a long form.
10. **Use one skeleton:** Match every loading skeleton to the exact geometry of the loaded UI (e.g., avatar circles + text lines for a message list), never generic mismatched blocks.
11. **No glows or gradients on cards:** Replace purple/pink card gradients and fuzzy outer glows with solid, high-contrast surfaces; reserve brand color for the primary CTA.
12. **Emoji are not icons:** Never use colorful emoji (`💰`, `⚙️`, `📊`) as UI navigation or list icons—use consistent monochrome line icons.
13. **No fake live dots:** Never put pulsing green "live" dots on future, static, or non-realtime items.
14. **No eyebrow pills:** Delete decorative pill eyebrows (`• POTTERY, REIMAGINED`) above headlines; let the heading stand on its own.
15. **Fix your scrollbar:** Hide or style clunky default gray OS scrollbars on clean lists/panels.
16. **Buttons name the action:** Replace vague `"Submit"`, `"OK"`, `"Confirm"` labels with exact verbs (`"Send invite"`, `"Create term"`, `"Archive class"`).
17. **Use fewer font sizes:** Constrain each card/view to ~3 disciplined type sizes instead of 6–7 arbitrary sizes.
18. **Avoid unusual characters:** Strip decorative typographic/legal symbols (`¶`, `§`) from normal UI headings and lists.
19. **Don't invent numbers:** Never pad dashboards with fake vanity stats (`"6,545+ Happy customers"`, `"7x Faster"`); show real, user-relevant data.
20. **Reuse components:** Use one consistent control type for equivalent inputs (e.g., all toggles for boolean settings—never mix toggles, checkboxes, dropdowns, and segmented controls).
21. **Don't draw your photos:** Use real photography for real-world items/listings, not generic vector sunset/mountain illustrations.
22. **Never use the sparkles icon:** Strip `✨` sparkle icons from AI action buttons (`Summarize`, `Improve`, `Shorten`); plain descriptive labels are cleaner.
23. **Write dates and numbers one way:** Standardize one date format and one currency/decimal format across every table and view.
24. **Use color only for meaning:** Keep non-status icons and normal labels neutral gray; reserve color strictly for items needing attention (e.g., `"Water today"`).
25. **Highlight rows on hover:** Every clickable table/list row needs a clear subtle hover background state.
26. **One primary button:** Limit each view or action group to one solid primary button; demote secondary actions (`Download`, `Duplicate`) to outline/secondary buttons.
27. **Delete AI buzzwords:** Cut `"seamlessly"`, `"unlock"`, `"effortless"`, `"game-changing"`, `"supercharge"`, `"elevate"`, `"cutting-edge"` from UI copy.
28. **Use fewer borders:** Replace nested card/value borders with whitespace, alignment, and subtle horizontal dividers.
29. **Keep every page/tab the same width:** Match max container widths across tabs (`Overview`, `Cards`, `Settings`) so switching tabs never jumps the layout.
30. **Align everything exactly:** Keep labels, inputs, and buttons flush on the same vertical alignment axis.
31. **Make it feel like one app:** Keep card anatomy, label weights, and button widths consistent across adjacent panels and screens.
32. **No toast for the obvious:** Don't fire `"Setting updated successfully"` toasts on instant visual toggles—the state change itself is the feedback.
33. **Say what went wrong:** Replace `"Oops! Something went wrong"` with the exact cause and next action (`"Your card expired in November. Pay with another card."` + `"Change card"`).
34. **Line up your numbers:** Right-align numeric/currency table columns (with `tabular-nums`) so decimals align vertically.
35. **No `->` arrows on standard buttons:** Remove typed/right arrows from normal buttons; use `↗` only for true external links opening a new page.
36. **Use words customers know:** Replace robotic/internal jargon (`"Initiate retrieval"`, `"Umbilical cable"`) with plain human words (`"Send home"`, `"Charger"`).
37. **No grid backgrounds:** Strip decorative gray graph-paper/grid patterns from landing pages; use clean solid backgrounds.
38. **Stop fading everything in:** Don't stagger-fade every heading and divider on page load; render content immediately.
39. **Number only real steps:** Reserve `01, 02, 03` strictly for sequential workflows (`How it works`), never static feature lists.
40. **Match nested corners:** Always match inner media/card corner radii concentrically to their outer container (`outer radius = inner radius + padding`).
41. **One strong visual anchor:** Give a card or page one dominant visual (a real image) and cut dense paragraphs down to the key facts and the action.
42. **Beige is the new AI slop:** Don't default to the generic beige-and-serif look every AI page shares. Commit to a palette that belongs to the brand.
43. **Keep filters in the URL:** Put search and filter state in the URL (`?dogs=yes&max=10km`) so views can be shared, bookmarked, and restored with Back.
44. **No separator characters:** Drop inline `|` and `•` separators between data points; use spacing and aligned columns instead.
45. **Don't squeeze text:** Size controls to their content so labels and descriptions have room to read without awkward wrapping.
46. **Put controls next to what they change:** Replace detached "Quick actions" boxes with actions placed beside the exact item they modify.
47. **Skip the greeting:** Replace "Good morning, Dave! Here's what's happening today." with a title that says what's on the page ("5 repairs today").
48. **Group related things:** Use tight spacing inside a group (label to input) and clearly larger spacing between groups, never one uniform gap everywhere.
49. **Change the default font and icons:** Choose a typeface and icon set with character that fits the brand instead of the stock defaults.
50. **Show logos, skip the names:** For instantly recognizable brands, a compact grid of logo buttons can replace rows of names plus "Connect" buttons. Keep accessible labels on each logo.

### Motion and interface craft

#### Motion & Easing
- **Animate by frequency:** No animation for keyboard shortcuts or actions used 100+ times/day; keep frequent hover and list navigation near-imperceptible. Save expressive motion for rare moments.
- **Use shared easing tokens:** Reuse existing project tokens; otherwise use `cubic-bezier(0.23, 1, 0.32, 1)` for entering/exiting, `cubic-bezier(0.77, 0, 0.175, 1)` for on-screen movement, and `cubic-bezier(0.32, 0.72, 0, 1)` for drawers. Never use `ease-in` on UI.
- **Keep UI motion under 300ms:** Button presses 100–160ms, tooltips/small popovers 125–200ms, dropdowns 150–250ms; modals and drawers may take 200–500ms. Exit along the entry path, slightly faster (e.g., enter 250ms, exit 200ms).
- **Press and enter subtly:** Give enabled pressables `:active` feedback of `scale(0.97)` over 160ms. Never enter from `scale(0)`; start at `scale(0.9–0.97)` with `opacity: 0`, using `0.98–0.99` for large modals and panels.
- **Anchor popovers to their trigger:** Set `transform-origin` at the trigger for popovers, dropdowns, menus, and tooltips; keep centered modals at `center`.
- **Default to springs without bounce:** Use `{ type: "spring", duration: 0.3, bounce: 0 }` by default; reserve bounce of `0.1–0.3` for momentum gestures and playful interactions.
- **Make motion interruptible:** Use transitions, not keyframes, for toggles, toasts, and other rapidly repeated actions; use springs that preserve velocity for gestures.
- **Track drags 1:1:** No transition while dragging; capture the pointer, carry release velocity into the settling spring, dismiss on a quick flick as well as distance, and add increasing resistance past boundaries.
- **Animate cheap properties:** Animate `transform` and `opacity` (accordion height is an exception); name exact transition properties, never `transition: all`. Stagger only infrequent group entrances by 30–80ms without blocking interaction.
- **Gate hover and reduce motion:** Apply hover effects only under `@media (hover: hover) and (pointer: fine)`. Under `prefers-reduced-motion`, replace movement with opacity cross-fades and disable parallax and looping decoration; handle Motion components with `MotionConfig` or `useReducedMotion()`.

#### Surfaces, Radius & Shadows
- **Concentric radii:** For evenly nested surfaces, outer radius = inner radius + padding + border width (e.g., 12px inner + 8px padding = 20px outer). Above 24px padding or with asymmetric padding, use each surface's own radius token.
- **Layered shadows for elevation:** Where a border would exist only to create depth, layered shadows are an alternative: `0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04)`; in dark mode use `0 0 0 1px oklch(1 0 0 / 0.08)`. Pair with `border: 1px solid transparent` for forced-colors mode, and keep real borders on dividers, tables, selected states, and inputs (input boundaries need 3:1 contrast).
- **Outline content images:** Add a 1px inset outline (`outline-offset: -1px`) in pure black at 10% in light mode and pure white at 10% in dark mode; skip transparent logos and illustrations.
- **Group with spacing:** Keep related items closer than separate groups (e.g., 8px within a field group, 24px between groups). Align shared edges; align table text to the start and numeric columns to the end.
- **Contain overlay scrolling:** Set `overscroll-behavior: contain` on scrollable dialogs, drawers, menus, and side panels so scrolling past their end doesn't move the page behind.

#### Typography & Micro-Polish
- **Set type by role:** Use unitless line-height: display `1.1`, headings `1.2–1.3`, body `1.5–1.6`; text wrapping to 3+ lines needs at least `1.4`. Keep text under 18px at weight 400 or heavier.
- **Tune tracking:** Headings at 24px+ take `-0.01em` to `-0.02em`; small uppercase labels (≤14px) take `0.05em`; body stays at `0`.
- **Control line length and wrapping:** Cap long-form text at 60–75 characters (`max-width: 65ch`). Use `text-wrap: balance` for headings and short descriptions, `text-wrap: pretty` for paragraphs, and `overflow-wrap: break-word` for long URLs or IDs.
- **Stabilize numbers and prevent mobile zoom:** Use `font-variant-numeric: tabular-nums` for timers, counters, prices, and numeric columns, not prose. Set mobile inputs to at least 16px so iOS doesn't zoom on focus.
- **Align optically:** Start with 2px less padding on the icon side of a button (e.g., 16px text side, 14px icon side); nudge play triangles toward their point. Use `text-box: trim-both cap alphabetic` as a progressive enhancement to center text in buttons.
- **Match icons to text:** Use one SVG icon library per surface with `currentColor`; size inline icons at `1–1.25em`. Match rendered stroke to text: 1.5px at 400, 2px at 500–600, 2.5px at 700. Outline icons are default; filled icons mark active states.
- **Expand hit areas and show keyboard focus:** Expand small controls to 44×44px touch targets with a non-overlapping `::after` on the button or wrapping label (never the input itself). Give decorative overlays `pointer-events: none`. Use `:focus-visible` with `outline-offset: 2px`; never remove outlines without a visible replacement.

### Art direction and widget craft

#### Studio Art Direction (Concept & Originality)
- **Reject the 4 AI default looks:** (1) *The Paper Edition* (serif headline + one italic accent word + mono labels everywhere), (2) *The Launch Page* (black + purple glow + tilted screenshot), (3) *The Dashboard* (4 KPI cards with sparklines), (4) *The Dark Dev Tool*. If a design shares 3+ traits with one of these, go back to the concept.
- **Avoid the "don't be generic" overcorrection:** Don't fall into the cliché studio template (off-white, giant headline, numbered mono labels, header clock). Aim for **specific** to the brand/idea—minimal is only one route.
- **One signature move:** Give every flagship page or product one memorable interaction someone would actually describe to a friend. Fade-up on scroll and hover lift do not count.
- **Pass the Swap Test:** Put a competitor's logo on the page—if nothing feels off, the real idea never made it onto the page.

#### Tactile Widget & Material Craft
- **Glanceable before the numbers:** Design data widgets so a user reads the state visually before processing any digits (e.g., liquid fill gauges, segmented radial dials, lit vs. recessed LED cells, active vs. dimmed timeline paths).
- **Physical depth & purposeful texture:** Use subtle inner shadows/bevels for recessed tracks and unlit states, crisp specular highlights or restrained light emission for active states, and tactile micro-textures (tick marks, hatched/ribbed progress tracks) where they reinforce real-world clarity rather than flat boxes.
- **Unmistakable state snaps:** Distinguish active/in-progress states (sliding striped bars, live counting numerals) from completed states with a crisp visual snap (e.g., instant shift to solid Ready state).

### Always

- Text contrast at least 4.5:1, non-text UI at least 3:1, touch targets at least 44px.
- No staged stock photos, cluttered card grids, pop-ups before the reader has read anything, or animations that make people wait.
- Never invent stats, reviews, partners, awards, or testimonials.

### Design inspiration library

When you need a reference, browse the matching gallery. References never override the rules above or this project's approved design.

- **Visual design:** [Inspora](https://www.inspora.design/)
- **Creative inspiration:** [Cosmos](https://www.cosmos.so/)
- **UI components:** [Ingot UI](https://ingotui.com/)
- **Minimal websites:** [Siiimple](https://siiimple.com/)
- **Error pages:** [404s](https://404s.design/)
- **Design assets:** [Craftwork](https://craftwork.design/)
- **Social post design:** [posts.design](https://posts.design/)
- **Mobile websites:** [loadmo.re](https://loadmo.re/)
- **DESIGN.md files for AI agents:** [Refero Styles](https://styles.refero.design/)
- **Exceptional designs:** [Recent](https://recent.design/)
- **UI animation:** [60fps](https://60fps.design/)
- **Hero sections:** [Supahero](https://supahero.io/)
- **Navbars:** [Navbar Gallery](https://www.navbar.gallery/)
- **Ecommerce websites:** [Fold by Fold](https://www.foldbyfold.co/)
- **CTA designs:** [CTA.gallery](https://www.cta.gallery/)
- **Logos:** [LogoBook](https://logobook.com/)
- **Dashboards and user flows:** [Page Flows](https://pageflows.com/)
- **Design systems:** [The Component Gallery](https://component.gallery/)
- **Real-world UI patterns:** [Mobbin](https://mobbin.com/)

Sources: @gkurttech "How to unslop your UI" parts 1-5; emilkowalski/skills; jakubkrehel/skills; @tobiadonadon_. Inspiration library from @Abmankendrick.
