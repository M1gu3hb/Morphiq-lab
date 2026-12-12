#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
sdk="${ANDROID_HOME:?Indica ANDROID_HOME}"
platform="${ANDROID_JAR:-$sdk/platforms/android-36/android.jar}"
export PATH="$JAVA_HOME/bin:${BUILD_TOOLS:-$sdk/build-tools/36.0.0}:$PATH"
keys="${MORFI_KEYS:-$HOME/.local/share/morfi-signing}"
out=$(mktemp -d)
trap 'rm -r "$out"' EXIT
mkdir -p "$out"/{classes,dex,res/drawable-nodpi,assets/pet/assets}
cp -r android/res/* "$out/res/"
cp experiments/pet/assets/icon-512.png "$out/res/drawable-nodpi/morfi.png"
node android/atlas.cjs "$out/assets/atlas.png" "$out/res/drawable-nodpi/title.png"
cp experiments/liquid/assets/LICENSE-liquid-glass.txt "$out/assets/"
cp experiments/pet/assets/{sky,crystal,flight,maze}.png experiments/pet/assets/lake*.png "$out/assets/pet/assets/"
aapt2 compile --dir "$out/res" -o "$out/res.zip"
aapt2 link -o "$out/base.apk" -I "$platform" --manifest android/AndroidManifest.xml -A "$out/assets" --java "$out/gen" "$out/res.zip"
javac --release 8 -encoding UTF-8 -cp "$platform" -d "$out/classes" "$out/Before.java" android/src/*.java "$out/gen/mx/com/morphiq/morfi/R.java"
jar cf "$out/code.jar" -C "$out/classes" .
d8 --release --min-api 30 --lib "$platform" --output "$out/dex" "$out/code.jar"
zip -qj "$out/base.apk" "$out/dex/classes.dex"
zipalign -f 4 "$out/base.apk" "$out/aligned.apk"
apksigner sign --ks "$keys/morfi.p12" --ks-pass "file:$keys/pass" --out "$out/morfi.apk" "$out/aligned.apk"
apksigner verify --verbose --print-certs "$out/morfi.apk"
cp "$out/morfi.apk" experiments/pet/assets/morfi.apk
sha256sum experiments/pet/assets/morfi.apk
