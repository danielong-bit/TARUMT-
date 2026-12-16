#!/usr/bin/env bash
set -euo pipefail
[ -s ready.txt ]
mkdir -p verification
for f in tests-final.log final-digest.log final-light.log desktop-game.json phone-game.json offline-production.json final-shots/proof.json; do
 [ -s "$f" ]
 cp "$f" verification/
done
sha256sum TAR-UMT-Gate1-In-Game-Offline.html src/assets/gate1-blender.glb lighting/surface-data.mjs > verification/checksums.txt
zip -rq TAR-UMT-Gate1-In-Game-Source.zip src scripts test lighting verification README.md GATE-INTEGRATION.md PHOTO-REFERENCES.md V5-REFERENCES.md V5-ENGINEERING.md THREE-LICENSE.txt index.html vite.config.mjs package.json package-lock.json -x '*/surface-out/*' '*.o'
unzip -tq TAR-UMT-Gate1-In-Game-Source.zip
