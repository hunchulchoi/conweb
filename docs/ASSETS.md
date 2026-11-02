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
