#!/usr/bin/env bash
# Membuat build/NaviJam.apk tanpa Android Studio. Butuh Ubuntu dengan:
#   apt install openjdk-21-jdk aapt apksigner dalvik-exchange zipalign libhamcrest-java
set -euo pipefail
cd "$(dirname "$0")"
unset JAVA_TOOL_OPTIONS _JAVA_OPTIONS
mkdir -p build/gen build/classes build/test
CENTRAL=https://repo1.maven.org/maven2
SDK=build/android-all.jar
JUNIT=build/junit.jar
KEY=${NAVIJAM_KEYSTORE:-build/navijam.keystore}
HAMCREST=/usr/share/java/hamcrest-all.jar:/usr/share/java/hamcrest.jar

[ -s "$SDK" ] || curl -fL -o "$SDK" "$CENTRAL/org/robolectric/android-all/14-robolectric-10818077/android-all-14-robolectric-10818077.jar"
[ -s "$JUNIT" ] || curl -fL -o "$JUNIT" "$CENTRAL/junit/junit/4.13.2/junit-4.13.2.jar"

echo "== tes"
javac -d build/test -cp "$JUNIT" src/id/navijam/app/{NavInfo,NavParser,SendPolicy,ArrowGuess}.java test/id/navijam/app/*.java
java -Djava.awt.headless=true -cp "build/test:$JUNIT:$HAMCREST" org.junit.runner.JUnitCore id.navijam.app.LogicTest

echo "== apk"
rm -rf build/classes/* build/*.apk build/classes.dex
aapt package -f -m -J build/gen -M AndroidManifest.xml -S res -I "$SDK" -F build/raw.apk
javac -nowarn --release 8 -cp "$SDK" -d build/classes build/gen/id/navijam/app/R.java src/id/navijam/app/*.java
dalvik-exchange --dex --min-sdk-version=26 --output=build/classes.dex build/classes
(cd build && aapt add raw.apk classes.dex > /dev/null)
zipalign -f 4 build/raw.apk build/aligned.apk

# Kunci yang sama wajib dipakai lagi supaya versi baru bisa menimpa versi lama di ponsel.
[ -s "$KEY" ] || keytool -genkeypair -keystore "$KEY" -storepass navijam -alias navijam \
    -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=NaviJam"
apksigner sign --ks "$KEY" --ks-pass pass:navijam --out build/NaviJam.apk build/aligned.apk
apksigner verify --min-sdk-version 26 --verbose build/NaviJam.apk | head -4
ls -l build/NaviJam.apk
