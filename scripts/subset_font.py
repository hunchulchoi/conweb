"""Rebuild the licensed local UI font after Korean source copy changes.

Run: uv run --with 'fonttools[woff]' python scripts/subset_font.py ORIGINAL.woff2
Source: pretendard@1.3.9/dist/web/variable/woff2/PretendardVariable.woff2
"""

import argparse
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="Original Pretendard variable WOFF2")
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[1]
    corpus = [root / "DESIGN.md"]
    corpus += list((root / "src").rglob("*.tsx"))
    corpus += list((root / "src").rglob("*.ts"))
    text = "".join(path.read_text(encoding="utf-8") for path in corpus)

    font = TTFont(args.source)
    options = subset.Options()
    options.flavor = "woff2"
    options.name_IDs = ["*"]
    options.name_legacy = True
    options.name_languages = ["*"]
    subsetter = subset.Subsetter(options=options)
    subsetter.populate(unicodes=set(map(ord, text)) | set(range(32, 127)))
    subsetter.subset(font)

    # OFL reserves the original name: rename the modified font's family records.
    # Copyright and license records remain intact.
    for record in font["name"].names:
        if record.nameID in (1, 3, 4, 6, 16, 17, 25):
            value = record.toUnicode().replace("Pretendard", "ConwebSans")
            record.string = value.encode(record.getEncoding(), errors="replace")
    font.flavor = "woff2"
    target = root / "public/fonts/conweb-sans-subset.woff2"
    target.parent.mkdir(parents=True, exist_ok=True)
    font.save(target)
    print(f"{target}: {target.stat().st_size} bytes")


if __name__ == "__main__":
    main()
