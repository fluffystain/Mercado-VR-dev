#!/usr/bin/env bash
# Encode processed PNG maps under public/assets to KTX2 (Basis Universal) with mipmaps.
#   *_albedo*.png -> ETC1S, sRGB      (small, fine for colour)
#   *_orm.png     -> ETC1S, linear
#   *_normal.png  -> UASTC with RDO + zstd, linear (keeps normal detail; RDO trades a little quality for size)
# Needs KTX-Software's `toktx` on PATH (CI installs it; locally: https://github.com/KhronosGroup/KTX-Software/releases).
# With --remove-png the PNG is deleted once its KTX2 exists (used for the Pages build to save space).
set -euo pipefail
cd "$(dirname "$0")/../.."
command -v toktx >/dev/null || { echo "toktx not found: PNGs stay in place and the game loads them instead"; exit 0; }
REMOVE=${1:-}
find public/assets -name '*.png' | while read -r png; do
  out="${png%.png}.ktx2"
  case "$png" in
    *_normal.png) toktx --t2 --encode uastc --uastc_quality 2 --uastc_rdo_l 1.25 --zcmp 18 --genmipmap --assign_oetf linear --assign_primaries none "$out" "$png" ;;
    *_orm.png|*_mask.png) toktx --t2 --encode etc1s --clevel 4 --qlevel 192 --genmipmap --assign_oetf linear --assign_primaries none "$out" "$png" ;;
    *_albedo*.png) toktx --t2 --encode etc1s --clevel 4 --qlevel 224 --genmipmap --assign_oetf srgb "$out" "$png" ;;
    *) continue ;;
  esac
  echo "KTX2 $(du -h "$out" | cut -f1)  $out"
  if [ "$REMOVE" = "--remove-png" ]; then rm -f "$png"; fi
done
