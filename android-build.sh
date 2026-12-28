#!/usr/bin/env bash
# Crea el proyecto Android de una de las dos apps y lo deja listo para "gradle assembleRelease".
#   ./android-build.sh saveday    -> app que abre el sitio (con cámara para el escaneo de rostro)
#   ./android-build.sh cobros   -> SaveDay Cobros (lee los avisos de Yape/Plin del celular de la empresa)
# Variables: APP_URL, APP_HOST, VERSION_NAME, VERSION_CODE
# Avisos con la app cerrada (saveday): API_URL y API_KEY (la clave pública de Supabase) y el archivo google-services.json de Firebase.
# Sin eso la app compila igual y los avisos salen solo mientras está minimizada.
set -euo pipefail
APP=${1:?saveday o cobros}
ROOT=$(cd "$(dirname "$0")" && pwd)
D="$ROOT/build-$APP"; rm -rf "$D"; mkdir -p "$D"; cd "$D"
P=src/main
VERSION_CODE=${VERSION_CODE:-1}; VERSION_NAME=${VERSION_NAME:-1.1}
APP_URL=${APP_URL:-https://itzelysium.github.io/saveday/}; APP_HOST=${APP_HOST:-itzelysium.github.io}

# Paquetes pe.saveday.app y pe.saveday.cobros.
if [ "$APP" = saveday ]; then PKG=pe.saveday.app; LABEL=SaveDay; BG='#FFD952'; FG='#131416'; A='#FFD952'
else PKG=pe.saveday.cobros; LABEL='SaveDay Cobros'; BG='#131416'; FG='#FFD952'; A='#FFD952'; fi
PDIR=$P/java/${PKG//.//}
mkdir -p "$PDIR" $P/res/values $P/res/drawable $P/res/mipmap-anydpi

cat > settings.gradle <<EOF
pluginManagement { repositories { google(); mavenCentral(); gradlePluginPortal() } }
dependencyResolutionManagement { repositories { google(); mavenCentral() } }
rootProject.name = '$APP'
EOF
printf 'android.useAndroidX=true\norg.gradle.jvmargs=-Xmx2g\n' > gradle.properties

API_URL=${API_URL:-}; API_KEY=${API_KEY:-}; DEPS=''; FCM=''
if [ "$APP" = saveday ]; then
  DEPS="dependencies {
  implementation platform('com.google.firebase:firebase-bom:35.1.0')
  implementation 'com.google.firebase:firebase-messaging'
  implementation 'androidx.core:core:1.13.1'
}"
  if [ -f "$ROOT/google-services.json" ]; then FCM=$(python3 - "$ROOT/google-services.json" "$PKG" <<'PY'
import json, sys
d = json.load(open(sys.argv[1])); c = [x for x in d['client'] if x['client_info']['android_client_info']['package_name'] == sys.argv[2]]
if c:
    c = c[0]
    for k, v in (('google_app_id', c['client_info']['mobilesdk_app_id']), ('google_api_key', c['api_key'][0]['current_key']), ('gcm_defaultSenderId', d['project_info']['project_number']), ('project_id', d['project_info']['project_id'])):
        print("    resValue 'string', '%s', '%s'" % (k, v))
PY
); fi
fi
cat > build.gradle <<EOF
plugins { id 'com.android.application' version '8.9.1' }
android {
  namespace '$PKG'
  compileSdk 36
  defaultConfig {
    applicationId '$PKG'
    minSdk 26
    targetSdk 36
    versionCode $VERSION_CODE
    versionName '$VERSION_NAME.$VERSION_CODE'
    buildConfigField 'String', 'APP_URL', '"$APP_URL"'
    buildConfigField 'String', 'APP_HOST', '"$APP_HOST"'
    buildConfigField 'String', 'API_URL', '"$API_URL"'
    buildConfigField 'String', 'API_KEY', '"$API_KEY"'
$FCM
  }
  buildFeatures { buildConfig true; resValues true }
  compileOptions { sourceCompatibility JavaVersion.VERSION_17; targetCompatibility JavaVersion.VERSION_17 }
  lint { checkReleaseBuilds false }
  signingConfigs {
    if (System.getenv('KS_PATH')) {
      release {
        storeFile file(System.getenv('KS_PATH'))
        storePassword System.getenv('KS_PASS')
        keyAlias System.getenv('KS_ALIAS')
        keyPassword System.getenv('KS_PASS')
      }
    }
  }
  buildTypes {
    release {
      minifyEnabled false
      signingConfig System.getenv('KS_PATH') ? signingConfigs.release : signingConfigs.debug
    }
  }
}
$DEPS
EOF

if [ "$APP" = saveday ]; then
  for f in MainActivity Avisos Acciones Avatar; do cp "$ROOT/android-saveday-$f.java" "$PDIR/$f.java"; done
  cp -r "$ROOT/android-avisos/." $P/res/
  EXTRA_PERM='<uses-permission android:name="android.permission.CAMERA" />
  <uses-feature android:name="android.hardware.camera" android:required="false" />
  <uses-feature android:name="android.hardware.camera.front" android:required="false" />
  <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
  <uses-permission android:name="android.permission.VIBRATE" />'
  SERVICE='<service android:name=".Avisos" android:exported="false">
      <intent-filter><action android:name="com.google.firebase.MESSAGING_EVENT" /></intent-filter>
    </service>
    <receiver android:name=".Acciones" android:exported="false" />'
else
  cp "$ROOT/android-cobros-MainActivity.java" "$PDIR/MainActivity.java"
  cp "$ROOT/android-cobros-AvisoService.java" "$PDIR/AvisoService.java"
  EXTRA_PERM=''
  SERVICE='<service android:name=".AvisoService" android:exported="true" android:label="SaveDay Cobros"
      android:permission="android.permission.BIND_NOTIFICATION_LISTENER_SERVICE">
      <intent-filter><action android:name="android.service.notification.NotificationListenerService" /></intent-filter>
    </service>'
fi

cat > $P/AndroidManifest.xml <<EOF
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
  <uses-permission android:name="android.permission.INTERNET" />
  <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
  $EXTRA_PERM
  <application android:label="$LABEL" android:icon="@mipmap/ic_launcher" android:roundIcon="@mipmap/ic_launcher"
    android:theme="@style/SaveDay" android:usesCleartextTraffic="false" android:supportsRtl="true">
    <activity android:name=".MainActivity" android:exported="true" android:launchMode="singleTop"
      android:configChanges="orientation|screenSize|screenLayout|keyboardHidden|uiMode"
      android:windowSoftInputMode="adjustResize">
      <intent-filter>
        <action android:name="android.intent.action.MAIN" />
        <category android:name="android.intent.category.LAUNCHER" />
      </intent-filter>
    </activity>
    $SERVICE
  </application>
</manifest>
EOF

cat > $P/res/values/styles.xml <<EOF
<?xml version="1.0" encoding="utf-8"?>
<resources>
  <color name="fondo">$BG</color>
  <style name="SaveDay" parent="android:Theme.Material.NoActionBar">
    <item name="android:statusBarColor">#131416</item>
    <item name="android:navigationBarColor">#131416</item>
    <item name="android:windowBackground">#131416</item>
    <item name="android:colorAccent">$A</item>
  </style>
</resources>
EOF

# Ícono SaveDay: la "S" de la marca (League Spartan) sobre el color de fondo.
cat > $P/res/drawable/ic_bg.xml <<EOF
<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle"><solid android:color="$BG"/></shape>
EOF
cat > $P/res/drawable/ic_fg.xml <<EOF
<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108">
  <group android:scaleX="0.038012" android:scaleY="0.038012" android:translateX="33.664" android:translateY="79.088">
    <path android:fillColor="$FG" android:pathData="M581 -1344Q706 -1344 802.5 -1316.5Q899 -1289 958.0 -1258.5Q1017 -1228 1030 -1218L864 -938Q848 -951 809.0 -973.0Q770 -995 719.5 -1012.5Q669 -1030 619 -1030Q555 -1030 514.5 -1009.5Q474 -989 474 -946Q474 -916 496.0 -892.0Q518 -868 566.5 -844.0Q615 -820 695 -792Q770 -766 834.5 -729.0Q899 -692 947.0 -641.0Q995 -590 1022.5 -524.0Q1050 -458 1050 -375Q1050 -269 1006.5 -193.5Q963 -118 889.5 -70.0Q816 -22 724.0 1.0Q632 24 536 24Q394 24 282.5 -7.5Q171 -39 102.5 -76.0Q34 -113 20 -127L191 -418Q202 -409 238.0 -389.0Q274 -369 324.5 -347.0Q375 -325 431.0 -310.0Q487 -295 537 -295Q613 -295 650.0 -320.5Q687 -346 687 -391Q687 -424 664.0 -450.5Q641 -477 589.0 -503.5Q537 -530 450 -563Q364 -596 288.5 -645.5Q213 -695 165.5 -773.0Q118 -851 118 -967Q118 -1084 183.5 -1168.5Q249 -1253 355.0 -1298.5Q461 -1344 581 -1344Z"/>
  </group>
</vector>
EOF
cat > $P/res/mipmap-anydpi/ic_launcher.xml <<'EOF'
<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
  <background android:drawable="@drawable/ic_bg"/>
  <foreground android:drawable="@drawable/ic_fg"/>
  <monochrome android:drawable="@drawable/ic_fg"/>
</adaptive-icon>
EOF
echo "Proyecto listo en $D"
