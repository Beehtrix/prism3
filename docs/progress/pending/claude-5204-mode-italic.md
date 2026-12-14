## (2026-12-13) — A per-mode italic default, so Brand B's headings are italic and prism3's upright (#5204)

The owner decided on 2026-12-08 that Brand B's headings are italic and prism3's upright (#5185). The engine couldn't
say that: `typography.italicDefault` is brand-wide, and the composite's `fontStyle` and the Figma cut variable were
mode-invariant. Part of #4472.

**The lever.** `modeLevers.<mode>.italicDefault`, named for the brand-wide lever and shaped like it, a list of
categories. It **replaces** the brand's list in its mode rather than adding to it. So `[]` turns an italic-default
category upright there too, and a mode never has to know the base list to say what it wants.

**Validation is the brand-wide lever's, per mode** (`theme-brand.ts`):
- an unknown category, or one the brand binds no face for, is refused;
- a category also in `typography.italics` is refused, since it has no upright weight to pair an `-italic` twin with;
- a `typography.faces` pin on a category the mode sets italic is refused, since a pin binds an upright cut verbatim.

**Where it reaches:**
- **The composite.** A composite whose category the mode sets otherwise carries `italicDefaultByMode`. `tree.ts`
  hangs the mode's `fontStyle` on its per-mode `$value`, or drops the key for a mode that sets it upright.
- **The DTCG overlay and CSS.** The overlay already takes any per-mode value that differs. So brand-b-light's and
  brand-b-dark's overlays carry the italic composites, and `sd.ship.mjs` writes them into those modes' blocks, with no
  CSS-side change.
- **The Figma cut.** Each cut slot records the modes whose slant differs (`emit-figma-font.ts`). Such a mode gets a
  font file even when its families and weights match the base. In a two-brand file `applyBrandLayer` twins the cut, as
  it does any row that differs between brands: `core/font/style/display/default` aliases
  `brand/core/font/style/display/default`, Regular in prism3 and Italic in Brand B. No second resolver.
- **The plugin's preload** (`brandFamilyFaces`). It crossed each brand's family with the style's own cut, the file's
  "Regular", so Clash Display's italic was never loaded before the write. It now also loads each brand mode's pair, its
  family twin's value with its cut twin's value.

**The italic witness is back** (`check-consumability.mjs`, as #5204's comment asked). Brand B's mode, built by a
stock Style Dictionary, sets `--pds3-type-title-lg-default` to open with `italic`, and its body stays upright.

**The template.** `prism3.design.md` adds `italicDefault: [display, title]` to brand-b-light and brand-b-dark. Both
modes must hold the same non-color settings (`applyBrandLayer` refuses otherwise).

**Not changed:**
- A composite's `$description` names its base face and style, as it already did for a per-mode family.
- An added brand's own `typography.italicDefault` is still dropped by `addBrandAsModes`. The lever now exists to carry
  it, and whether it should is filed for the owner.
- A cut twin in another family's spelling isn't respelled by `resolveCutPlan`. Filed.

**Mutations,** each after a `wip:` commit and reset after, each failing by name:
- the lever ignored: `#5204(a) Brand B italic` and the overlay and Figma arms, plus the plugin's `F: #5204` arms;
- prism3 turned italic: `#5204(a) prism3 upright`;
- the Figma cut left mode-invariant: `#5204(c) the cut varies through the brand layer`;
- a category allowed in both lists: `#5204(e) both lists refused`.
