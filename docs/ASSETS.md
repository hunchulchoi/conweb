# Asset sources

## Architectural hero photograph

- Source: [Unsplash image photo-1486406146926-c627a92ad1ab](https://images.unsplash.com/photo-1486406146926-c627a92ad1ab).
- License: [Unsplash License](https://unsplash.com/license), downloaded 2026-11-02. Free commercial use and modification under the license; do not redistribute as a competing photo collection or imply endorsement.
- Local files: `public/media/hero-desktop.webp` (1920×1080), `public/media/hero-mobile.webp` (900×1200). Unsplash CDN crop/encoding parameters produce WebP quality 60 desktop / 72 mobile. Runtime uses local files, with no remote photo request.
- Purpose: illustrative architectural atmosphere. The buildings do not represent CONWEB offices, customers, or results. This asset was not copied from the Wishket reference sites.
- Image generation was attempted for an original architectural hero but the built-in tool returned missing scope `api.model.images.request`; no generated asset is used.

## UI and typography

- CONWEB text wordmark and layout are project source. No real business identity is implied.
- `public/fonts/conweb-sans-subset.woff2`: a UI-character subset of Pretendard Variable 1.3.9, sourced from [the published npm distribution](https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/variable/woff2/PretendardVariable.woff2). SIL OFL 1.1, bundled in `public/fonts/Pretendard-OFL.txt`. The modified font's family records are renamed `ConwebSans` to respect the reserved original name. Original copyright/license records remain intact. CSS can expose it as `Conweb Sans`, weight 100–900, with system fallbacks for characters outside the subset.
- Rebuild the UI subset after changing Korean copy: download the source above, then run `uv run --with 'fonttools[woff]' python scripts/subset_font.py /path/to/PretendardVariable.woff2`. The script covers all TypeScript/TSX source, DESIGN.md, and printable ASCII. FontTools is a build-time tool only.
- `public/fonts/cormorant-garamond-latin-500.woff2`: [Fontsource Cormorant Garamond 5.3.0](https://cdn.jsdelivr.net/npm/@fontsource/cormorant-garamond@5.3.0/files/cormorant-garamond-latin-500-normal.woff2), Latin weight 500, SIL OFL 1.1, bundled in `public/fonts/Cormorant-Garamond-OFL.txt`.
- Both fonts are local; no font CDN or tracking request is needed at runtime. Typography retains system fallbacks.
- SVG icons must be original simple geometry or a documented licensed package; no reference-site logos or icons are copied.

- Matching Latin weight 600: `public/fonts/cormorant-garamond-latin-600.woff2`, same Fontsource 5.3.0 distribution and bundled Cormorant OFL license.


## Medical practice opening consulting imagery (user-directed update)

Added 2026-11-02 following the user's request to adapt the MVP to 병·의원 개원 컨설팅 and add imagery. These are illustrative stock images, not CONWEB's clinic, staff, customers or results. Each use must retain a visible example-image caption and descriptive alt text.

| Local file | Source | Intended role |
| --- | --- | --- |
| `public/media/clinic-interior.webp` | [Unsplash photo-1629909613654-28e377c37b09](https://images.unsplash.com/photo-1629909613654-28e377c37b09) | Bright clinic/dental treatment-space example, 1600×1000 WebP q72 |
| `public/media/medical-planning.webp` | [Unsplash photo-1576091160550-2173dba999ef](https://images.unsplash.com/photo-1576091160550-2173dba999ef) | Stethoscope/laptop healthcare-work planning example, 1200×900 WebP q72 |
| `public/media/medical-professional.webp` | [Unsplash photo-1576091160399-112ba8d25d1d](https://images.unsplash.com/photo-1576091160399-112ba8d25d1d) | Medical professional at work, illustrative close-up, 1200×900 WebP q72 |

All three use the [Unsplash License](https://unsplash.com/license), downloaded locally. No source-site hotlink at runtime. The original architectural hero remains an illustrative background; the additional images explain medical practice opening, planning and operations without inventing actual clients.

## Consultant suit and tablet photograph

- Source: [Woman Wearing Beige Blazer Holding a Tablet Computer](https://www.pexels.com/photo/woman-wearing-beige-blazer-holding-a-tablet-computer-9304686/) by Mikhail Nilov, downloaded 2026-11-02 under the [Pexels License](https://www.pexels.com/license/), which permits website use. Do not imply endorsement by the person pictured.
- Local file: `public/media/consultant-suit-tablet.webp` (1200×1800 WebP, quality 82), encoded from the source JPEG without semantic edits. It is a stock photograph, not AI-generated; the person pictured is unrelated to the fictional example profile and is not presented as its consultant.
- Built-in image generation was attempted but failed due to missing `api.model.images.request` scope.

## Earlier consultant profile portrait (historical)

- Source: [Unsplash portrait photo-1580489944761-15a19d654956](https://images.unsplash.com/photo-1580489944761-15a19d654956?fm=webp&w=1200&q=80), downloaded 2026-11-02 under the [Unsplash License](https://unsplash.com/license).
- Local file: `public/media/consultant-portrait.webp` (1200×1510 WebP). The image is a stock example, unrelated to the fictional profile; the person is not an actual CONWEB consultant and does not endorse CONWEB.
- Built-in image generation was attempted but failed due to missing `api.model.images.request` scope; no generated asset is used.

## Infographic icons

The opening blueprint, location framework, and process roadmap use Solar Linear icons by [480 Design](https://www.figma.com/community/file/1166831539721848736), licensed under [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/). Artwork was sourced from [Iconify's Solar collection, version 1.2.13](https://www.npmjs.com/package/@iconify-json/solar/v/1.2.13); its metadata identifies the creator and license. The selected `*-linear` SVG shapes are embedded locally in `src/features/home/DiagramIcon.tsx`, converted to JSX and styled for size and color; their geometry is unchanged. No runtime icon service or package is used.
