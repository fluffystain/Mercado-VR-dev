#!/usr/bin/env bash
# Encode processed PNG maps under public/assets to KTX2 (Basis Universal) with mipmaps.
#   *_albedo*.png -> ETC1S, sRGB      (small, fine for colour)
#   *_orm.png     -> ETC1S, linear
#   *_normal.png  -> UASTC with RDO + zstd, linear (keeps normal detail; RDO trades a little quality for size)
# Needs KTX-Software's `toktx` on PATH (CI installs it; locally: https://github.com/KhronosGroup/KTX-Software/releases).
# Maps wider than 1024 px also get a 1K build (*.1k.ktx2) for the Low and VR tiers.
# With --remove-png the PNG is deleted once its KTX2 exists (used for the Pages build to save space).
set -euo pipefail
cd "$(dirname "$0")/../.."
command -v toktx >/dev/null || { echo "toktx not found: PNGs stay in place and the game loads them instead"; exit 0; }
REMOVE=${1:-}
enc() {   # enc <png> <out.ktx2> [extra toktx args]
  local png=$1 out=$2; shift 2
  case "$png" in
    *_normal*.png) toktx --t2 --encode uastc --uastc_quality 2 --uastc_rdo_l 1.25 --zcmp 18 --genmipmap --assign_oetf linear --assign_primaries none "$@" "$out" "$png" ;;
    *_orm*.png|*_mask*.png) toktx --t2 --encode etc1s --clevel 4 --qlevel 192 --genmipmap --assign_oetf linear --assign_primaries none "$@" "$out" "$png" ;;
    *) toktx --t2 --encode etc1s --clevel 4 --qlevel 224 --genmipmap --assign_oetf srgb "$@" "$out" "$png" ;;
  esac
}
find public/assets -name '*.png' | while read -r png; do
  case "$png" in *_albedo*.png|*_normal*.png|*_orm*.png|*_mask*.png) ;; *) continue ;; esac
  out="${png%.png}.ktx2"
  enc "$png" "$out"
  echo "KTX2 $(du -h "$out" | cut -f1)  $out"
  # 1K build for the Low and VR tiers (the game asks for *.1k.ktx2 first on those tiers)
  w=$(python3 -c "import struct,sys;print(struct.unpack('>I',open(sys.argv[1],'rb').read(24)[16:20])[0])" "$png")
  if [ "$w" -gt 1024 ]; then
    enc "$png" "${png%.png}.1k.ktx2" --resize 1024x1024
    echo "KTX2 $(du -h "${png%.png}.1k.ktx2" | cut -f1)  ${png%.png}.1k.ktx2"
  fi
  if [ "$REMOVE" = "--remove-png" ]; then rm -f "$png"; fi
done
