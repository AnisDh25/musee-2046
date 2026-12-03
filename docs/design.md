# Musée 2046 — Direction artistique

## Inspirations (recherche web)
- **Nobel Peace Center**: an immersive interactive timeline of laureates, the model for our `/frise`.
- **British Museum, "Museum of the World"**: you choose a time and a place by moving through the history; idea: a horizontal timeline with hall "lanes".
- **Webby 2026 Cultural Institutions** (National Gallery Imaginarium, Reina Sofía): large typography, generous whitespace, text animations triggered by scroll.
- **Museum of the Future (Dubaï)**: each floor is a "film set of the future". We borrow the idea that each hall is a world, plus the Arabic calligraphy blended with futuristic forms (important for the FR/AR version).
- **Zellige / Tunisian ceramics**: geometric star patterns; traditional palette of cobalt blue, ochre, terracotta, olive and raw clay. Carthage: Tyrian purple (murex).
- **Sujet officiel 2026**: night blue and moon yellow; we reuse them for continuity with the event.

Ideas only: no branding, logo or asset is copied.

## Palette (tokens Tailwind)
| Token | Hex | Usage |
|---|---|---|
| `nuit` | `#0b1630` | page background (night) |
| `nuit-2` | `#13224a` | cards, panels |
| `lune` | `#f6c945` | primary accent, CTA, focus (moon yellow, from the subject) |
| `sidi` | `#2f7fe0` | links, Sidi Bou Saïd blue |
| `carthage` | `#8a2f6b` | Tyrian purple, Tunisia hall |
| `terre` | `#d0643f` | terracotta, temporary exhibitions |
| `sable` | `#f4ead5` | main text on dark background |

Contrast: `sable` on `nuit` ≈ 15:1, `lune` on `nuit` ≈ 11:1 (AA/AAA OK). High-contrast mode: pure black background, white text, yellow links.

## Typographie
- Display: **Space Grotesk** (futuristic, readable)
- Body + Arabic: **Cairo** (Latin + Arabic in the same family, so FR/AR stay visually consistent)
- Accessibility mode: **Atkinson Hyperlegible** (designed for low vision)

## Layout patterns
- **Entrance (home)**: full-screen hero, "2026 → 2046" with a glitch effect, CTA "Entrer dans le musée", then a grid of hall "doors".
- **Hall**: coloured banner + zellige pattern in SVG (CSS background), grid of exhibit cards.
- **Exhibit**: hero with a large year number, "fiche de musée" panel (inventors, date, type), story, "Impact en 2046", read-aloud button, previous/next navigation.
- **Timeline**: horizontal axis 2006–2046 with scroll-snap, points coloured by hall, filters as chips; keyboard navigation with arrows.
- **RTL**: logical CSS properties (`ms-`, `me-`, `ps-`, `pe-`, `start`/`end`) everywhere, so the Arabic version mirrors itself automatically.

## Motion — "les souvenirs s'effacent"
- After a random idle delay (10–25 s), a card goes into blur(3px) + grayscale + opacity .55 over 4 s.
- Hover / focus / tap restores the memory instantly (transition .4 s) with a subtle "flash".
- A "souvenirs restaurés : n / 24" counter in the header encourages exploring.
- `prefers-reduced-motion` disables blur and glitch (opacity only).
