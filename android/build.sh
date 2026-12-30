#!/usr/bin/env bash
# Builds city-survival.apk from index.html. Needs the Android SDK (ANDROID_HOME) and a JDK. No Gradle.
set -euo pipefail
cd "$(dirname "$0")"
TOOLS=$(ls -d "$ANDROID_HOME"/build-tools/* | grep -v -- - | sort -V | tail -1)
JAR=$(ls -d "$ANDROID_HOME"/platforms/android-*/android.jar | sort -V | tail -1)
rm -rf out && mkdir -p out/gen out/classes out/assets
node app-page.js out/assets/index.html
"$TOOLS/aapt2" compile --dir res -o out/res.zip
"$TOOLS/aapt2" link -o out/base.apk -I "$JAR" --manifest AndroidManifest.xml --java out/gen -A out/assets --min-sdk-version 26 --target-sdk-version 34 --version-code "${BUILD:-1}" --version-name "0.${BUILD:-1}" out/res.zip
javac -nowarn --release 11 -classpath "$JAR" -d out/classes $(find src out/gen -name '*.java')
"$TOOLS/d8" --min-api 26 --lib "$JAR" --output out $(find out/classes -name '*.class')
(cd out && zip -q base.apk classes.dex)
"$TOOLS/zipalign" -f 4 out/base.apk out/aligned.apk
"$TOOLS/apksigner" sign --ks debug.keystore --ks-pass pass:android --key-pass pass:android --out out/city-survival.apk out/aligned.apk
"$TOOLS/apksigner" verify out/city-survival.apk
"$TOOLS/aapt2" dump badging out/city-survival.apk | head -3
