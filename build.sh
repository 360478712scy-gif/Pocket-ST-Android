#!/bin/bash
set -eu
source ./env
python3 prepare.py
python3 pack.py
key="$HOME/.android/st-pocket"
mkdir -p "$key" build/classes build/gen
chmod 700 "$key"
if ! test -e "$key/sign.p12";then
 (umask 077;openssl rand -hex 22 >"$key/pass"
 keytool -genkeypair -alias pocket -keystore "$key/sign.p12" -storepass:file "$key/pass" -keyalg RSA -keysize 3072 -validity 12000 -dname "CN=Pocket Edition")
fi
python3 - <<'PY'
import zipfile,hashlib
f="build/assets/site.zip"
open("android/res/values/build.xml","w").write('<resources><string name="count">%s</string><string name="build">%s</string></resources>'%(len(zipfile.ZipFile(f).namelist()),'b'+hashlib.sha256(open(f,'rb').read()).hexdigest()[:10]))
PY
jar="$ANDROID_HOME/platforms/android-36/android.jar"
aapt2 compile --dir android/res -o build/res.zip
aapt2 link "$@" --min-sdk-version 30 --target-sdk-version 35 -I "$jar" -A build/assets -0 zip --manifest android/AndroidManifest.xml --java build/gen -o build/app.apk build/res.zip
javac --release 17 -cp "$jar" -d build/classes $(find android build/gen -name '*.java')
d8 --lib "$jar" --min-api 30 --output build $(find build/classes -name '*.class')
cd build
/usr/bin/zip -q app.apk classes.dex
(cd native; /usr/bin/zip -qr ../app.apk lib)
zipalign -f -P 16 4 app.apk aligned.apk
apksigner sign --ks "$key/sign.p12" --ks-pass file:"$key/pass" --out Pocket.apk aligned.apk
apksigner verify Pocket.apk
ls -lh Pocket.apk
