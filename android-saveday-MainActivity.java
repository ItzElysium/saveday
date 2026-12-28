package pe.saveday.app;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowInsets;
import android.webkit.CookieManager;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

// App SaveDay: abre el sitio en un WebView, con cámara para el escaneo de rostro,
// subida de fotos para la verificación y enlaces externos (WhatsApp) fuera de la app.
public class MainActivity extends Activity {
  private static final int FILE_REQ = 41, CAM_REQ = 42, AVISO_REQ = 44;
  private static java.lang.ref.WeakReference<MainActivity> actual = new java.lang.ref.WeakReference<>(null);
  private static volatile boolean visible = false;
  private static volatile String token = "";
  private String pendiente = null;   // aviso que se tocó y la página aún no abre

  static boolean enPantalla() { return visible; }
  static void nuevoToken(android.content.Context c, String t) { token = t; Acciones.caja(c).edit().putString("token", t).apply(); js("window.saveDayToken&&saveDayToken()"); }
  static boolean js(String codigo) { MainActivity a = actual.get(); if (a == null || a.isDestroyed()) return false; a.runOnUiThread(() -> { if (a.web != null) a.web.evaluateJavascript(codigo, null); }); return true; }

  // Lo que la página puede pedirle a la app
  private class Nativo {
    @android.webkit.JavascriptInterface public String token() { return token; }
    @android.webkit.JavascriptInterface public String avisoPendiente() { synchronized (MainActivity.this) { String p = pendiente; pendiente = null; return p; } }
    // Pedidos en los que tocó "No puedo" desde el aviso: la página ya no muestra su alerta
    @android.webkit.JavascriptInterface public String descartados() { return new org.json.JSONArray(Acciones.caja(MainActivity.this).getStringSet("descartados", new java.util.HashSet<>())).toString(); }
    // La página muestra un aviso ella misma cuando la app está minimizada (modo demostración, sin servidor)
    @android.webkit.JavascriptInterface public void mostrar(String json) {
      if (visible) return;
      try { org.json.JSONObject o = new org.json.JSONObject(json); java.util.Map<String, String> d = new java.util.HashMap<>(); for (java.util.Iterator<String> k = o.keys(); k.hasNext();) { String x = k.next(); if (!o.isNull(x)) d.put(x, o.getString(x)); } Avisos.mostrar(MainActivity.this, d); } catch (Exception ignored) { }
    }
    @android.webkit.JavascriptInterface public void pedirPermiso() {
      if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED)
        runOnUiThread(() -> requestPermissions(new String[] { Manifest.permission.POST_NOTIFICATIONS }, AVISO_REQ));
    }
  }
  private void guardarAviso(Intent i) {
    if (i == null || !i.hasExtra("aviso")) return;
    try { org.json.JSONObject o = new org.json.JSONObject(); for (String k : new String[] { "abre", "chat", "need", "cita" }) o.put(k, i.getStringExtra(k)); synchronized (this) { pendiente = o.toString(); } } catch (Exception ignored) { }
    String et = i.getStringExtra("etiqueta"); if (et != null) getSystemService(android.app.NotificationManager.class).cancel(et, 1);     // los botones no cierran solos el aviso
    i.removeExtra("aviso");
  }
  @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); guardarAviso(i); js("window.saveDayAviso&&saveDayAviso()"); }
  @Override protected void onStart() { super.onStart(); visible = true; js("window.saveDayLlego&&saveDayLlego()"); }
  @Override protected void onStop() { visible = false; super.onStop(); }
  private WebView web;
  private ValueCallback<Uri[]> fileCb;
  private PermissionRequest pendingCam;

  @Override
  protected void onCreate(Bundle saved) {
    super.onCreate(saved);
    actual = new java.lang.ref.WeakReference<>(this);
    if (saved == null) guardarAviso(getIntent());
    Avisos.canales(this);
    try { com.google.firebase.messaging.FirebaseMessaging.getInstance().getToken().addOnCompleteListener(t -> { if (t.isSuccessful() && t.getResult() != null) nuevoToken(this, t.getResult()); else android.util.Log.w("SaveDay", "Sin token de avisos", t.getException()); }); }
    catch (Exception e) { android.util.Log.w("SaveDay", "Avisos sin configurar", e); }
    web = new WebView(this);
    web.setBackgroundColor(Color.parseColor("#131416"));
    setContentView(web);
    // Android 15+ dibuja de borde a borde: dejamos espacio para la barra de estado y la de navegación
    if (Build.VERSION.SDK_INT >= 30) {
      web.setOnApplyWindowInsetsListener((v, insets) -> {
        android.graphics.Insets b = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.ime());
        v.setPadding(b.left, b.top, b.right, b.bottom);
        return WindowInsets.CONSUMED;
      });
    }

    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setDatabaseEnabled(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setUserAgentString(s.getUserAgentString() + " SaveDayApp/" + BuildConfig.VERSION_NAME);
    CookieManager.getInstance().setAcceptThirdPartyCookies(web, true);

    web.setWebViewClient(new WebViewClient() {
      @Override
      public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req) {
        Uri u = req.getUrl();
        String scheme = u.getScheme() == null ? "" : u.getScheme();
        String host = u.getHost() == null ? "" : u.getHost();
        if (scheme.startsWith("http") && (BuildConfig.APP_HOST.equals(host) || host.endsWith("supabase.co"))) return false;
        openExternal(u);
        return true;
      }
      @Override
      public void onReceivedError(WebView v, WebResourceRequest req, WebResourceError err) {
        if (!req.isForMainFrame()) return;
        String html = "<html><body style='font-family:sans-serif;background:#FFD952;color:#131416;display:flex;flex-direction:column;align-items:center;justify-content:center;height:90vh;text-align:center;padding:24px'>"
          + "<h1 style='font-size:28px'>Sin conexión</h1><p>Revisa tu internet y vuelve a intentar.</p>"
          + "<a href='" + BuildConfig.APP_URL + "' style='background:#131416;color:#FFD952;padding:14px 22px;border-radius:14px;font-weight:bold;text-decoration:none'>Reintentar</a></body></html>";
        v.loadDataWithBaseURL(BuildConfig.APP_URL, html, "text/html", "utf-8", null);
      }
    });

    web.setWebChromeClient(new WebChromeClient() {
      @Override
      public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams params) {
        if (fileCb != null) fileCb.onReceiveValue(null);
        fileCb = cb;
        try {
          startActivityForResult(params.createIntent(), FILE_REQ);
        } catch (ActivityNotFoundException e) {
          fileCb = null;
          return false;
        }
        return true;
      }

      // La página pide la cámara para el escaneo de rostro
      @Override
      public void onPermissionRequest(final PermissionRequest request) {
        runOnUiThread(() -> {
          boolean wantsCam = false;
          for (String r : request.getResources()) if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(r)) wantsCam = true;
          if (!wantsCam) { request.deny(); return; }
          if (checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) {
            request.grant(new String[] { PermissionRequest.RESOURCE_VIDEO_CAPTURE });
          } else {
            pendingCam = request;
            requestPermissions(new String[] { Manifest.permission.CAMERA }, CAM_REQ);
          }
        });
      }
    });

    web.addJavascriptInterface(new Nativo(), "SaveDayNativo");
    if (saved != null) web.restoreState(saved);
    else web.loadUrl(BuildConfig.APP_URL);
  }

  @Override
  public void onRequestPermissionsResult(int code, String[] perms, int[] results) {
    super.onRequestPermissionsResult(code, perms, results);
    if (code == CAM_REQ && pendingCam != null) {
      if (results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED)
        pendingCam.grant(new String[] { PermissionRequest.RESOURCE_VIDEO_CAPTURE });
      else pendingCam.deny();
      pendingCam = null;
    }
  }

  private void openExternal(Uri u) {
    try {
      Intent i = "intent".equals(u.getScheme())
        ? Intent.parseUri(u.toString(), Intent.URI_INTENT_SCHEME)
        : new Intent(Intent.ACTION_VIEW, u);
      i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
      startActivity(i);
    } catch (Exception ignored) { }
  }

  @Override
  protected void onActivityResult(int req, int res, Intent data) {
    if (req == FILE_REQ && fileCb != null) {
      fileCb.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(res, data));
      fileCb = null;
      return;
    }
    super.onActivityResult(req, res, data);
  }

  @Override
  protected void onSaveInstanceState(Bundle out) {
    super.onSaveInstanceState(out);
    web.saveState(out);
  }

  @Override
  public void onBackPressed() {
    if (web.canGoBack()) web.goBack();
    else super.onBackPressed();
  }
}
