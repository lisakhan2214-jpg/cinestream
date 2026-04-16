# Design Brief

## Direction

Content-Forward Cinema — a maximalist dark streaming interface where vibrant movie posters dominate, backed by deep charcoal and deliberately layered surface hierarchy.

## Tone

Theatrical and immersive with dark-first maximalism. Red-orange hero color commands attention on CTAs; electric blue accent provides rhythmic contrast. Every surface intentionally differentiated through depth and elevation, never flat defaults.

## Differentiation

Poster-first aesthetic where movie cards are vivid, elevated, and compositionally dominant — dark background recedes to amplify content. Smooth inline episode switching preserves immersion without context-breaking navigation.

## Color Palette

| Token      | OKLCH          | Role                                    |
|------------|----------------|-----------------------------------------|
| background | 0.15 0 0 / 0.98 0 0 | Deep charcoal (dark) / off-white (light) |
| foreground | 0.95 0 0 / 0.15 0 0 | Near-white (dark) / near-black (light)   |
| primary    | 0.65 0.22 29 / 0.55 0.22 29 | Vibrant red-orange for CTAs & highlights |
| accent     | 0.70 0.20 290  | Electric blue secondary highlight        |
| card       | 0.22 0 0 / 0.95 0 0 | Elevated surface for movie cards         |
| muted      | 0.25 0 0 / 0.92 0 0 | Subtle backgrounds & tertiary text       |

## Typography

- Display: General Sans (600–700) — bold geometric feel for headings, section titles, feature labels
- Body: General Sans (400–500) — modern, high-contrast for descriptions, UI labels, metadata
- Mono: Geist Mono — code blocks, timestamps, API documentation
- Scale: h1 48px/700, h2 28px/700, h3 18px/600, body 14px/400, caption 12px/400

## Elevation & Depth

Card surfaces elevated via `shadow-card` (0 4px 12px with 15–40% opacity). Hover states amplify to `shadow-hover` (0 12px 24px). Dark mode shadows are stronger to maintain separation from charcoal background. No gradients — depth through layers and shadow hierarchy only.

## Structural Zones

| Zone       | Background  | Border       | Notes                                      |
|-----------|-------------|--------------|---------------------------------------------|
| Header    | card/0.22   | border/0.32  | Sticky, elevated with strong shadow, logo + search + nav |
| Featured  | transparent | —            | Hero poster with overlay gradient, play button, metadata |
| Grid      | transparent | —            | Responsive 2–3 columns, 16px gap, alternating muted/10 section backgrounds |
| Ad Space  | muted/5     | border/dashed | Subtle outlined placeholder, preserves layout |
| Footer    | card/0.22   | border/0.32  | Elevated, dark background, pricing & contact links |

## Spacing & Rhythm

Base 8px unit. Section padding: 32px horizontal, 40px vertical (mobile: 16px/24px). Movie grid gap 16px. Component internal padding: buttons 12px/8px, cards 16px. Alternating content sections with `bg-muted/10` for visual rhythm without overwhelming.

## Component Patterns

- Buttons: rounded-md, primary (red-orange bg, white text), hover amplifies shadow & scaling (102%)
- Cards: rounded-lg (12px), `bg-card`, shadow-card, 2:3 poster ratio with overlay gradient on hover
- Badges: rounded-md, muted background, small caps typography, accent for "new" or "trending"
- Links: text-primary, underline on hover, transition-smooth

## Motion

- Entrance: fade-in 0.3s ease-out for cards, slide-in-up for modals
- Hover: 0.2s transition-smooth on shadows and scale transforms
- Episode swap: fade-in/fade-out inline player 0.25s, smooth link update

## Constraints

- No gradients on backgrounds — reserve for overlays on poster images only
- No rainbow palettes — max 3 primary + 2 accent colors
- Dark mode default; light mode preserves primary vibrancy and contrast
- Never use default Tailwind colors; always consume from CSS variables

## Signature Detail

Poster cards cast dynamic shadows that intensify on hover, creating a tactile "cardboard" depth — the interface feels like a physical media cabinet that responds to interaction.
