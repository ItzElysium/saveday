package pe.saveday.app;

import android.app.NotificationManager;
import android.app.RemoteInput;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;
import org.json.JSONObject;

// Los botones de los avisos que no abren la app: "No puedo", las estrellas y responder un mensaje.
public class Acciones extends BroadcastReceiver {
  static SharedPreferences caja(Context c) { return c.getSharedPreferences("avisos", Context.MODE_PRIVATE); }

  @Override
  public void onReceive(Context ctx, Intent i) {
    Context c = ctx.getApplicationContext(); String que = i.getStringExtra("que"), valor = i.getStringExtra("valor"); Map<String, String> d = Avisos.mapa(i.getBundleExtra("d"));
    if ("descartar".equals(que)) {
      Set<String> s = new HashSet<>(caja(c).getStringSet("descartados", new HashSet<>())); s.add(Avisos.v(d, "need")); caja(c).edit().putStringSet("descartados", s).apply();
      c.getSystemService(NotificationManager.class).cancel(Avisos.etiqueta(d), 1); return;
    }
    if ("marcar".equals(que)) { Avisos.mostrar(c, d, Integer.parseInt(valor), true); return; }
    final boolean resp = "responder".equals(que);
    if (resp) { Bundle b = RemoteInput.getResultsFromIntent(i); CharSequence t = b == null ? null : b.getCharSequence("texto"); if (t == null || t.toString().trim().isEmpty()) { Avisos.chat(c, d, Avatar.de(d), null, true); return; } valor = t.toString().trim(); }
    final String dato = valor; final PendingResult fin = goAsync();
    new Thread(() -> {
      String error = null;
      try { enviar(c, d, que, dato); } catch (Exception e) { error = e instanceof java.io.IOException && !(e instanceof Rechazo) ? "Revisa tu internet y vuelve a intentar." : e.getMessage(); }
      if (resp && error == null) Avisos.chat(c, d, Avatar.de(d), dato, true);
      else if (resp) { d.put("abre", "chat"); Avisos.nota(c, d, "No se envió tu mensaje", error); }
      else if (error == null) Avisos.nota(c, d, "¡Gracias!", "Calificaste a " + Avisos.v(d, "nombre") + " con " + dato + (dato.equals("1") ? " estrella." : " estrellas."));
      else Avisos.nota(c, d, "No se guardó tu calificación", error);
      fin.finish();
    }).start();
  }

  static class Rechazo extends java.io.IOException { Rechazo(String m) { super(m); } }
  private static void enviar(Context c, Map<String, String> d, String que, String valor) throws Exception {
    // Modo demostración: no hay servidor, lo guarda la propia página si sigue abierta
    if (BuildConfig.API_URL.isEmpty()) {
      JSONObject o = new JSONObject().put("que", que).put("valor", valor).put("chat", Avisos.v(d, "chat")).put("cita", Avisos.v(d, "cita"));
      if (!MainActivity.js("window.saveDayAccion&&saveDayAccion(" + o + ")")) throw new Rechazo("Abre SaveDay para hacerlo desde ahí."); return;
    }
    HttpURLConnection h = (HttpURLConnection) new URL(BuildConfig.API_URL + "/rest/v1/rpc/accion_aviso").openConnection();
    try {
      h.setRequestMethod("POST"); h.setConnectTimeout(6000); h.setReadTimeout(8000); h.setDoOutput(true);
      h.setRequestProperty("apikey", BuildConfig.API_KEY); h.setRequestProperty("Content-Type", "application/json");
      JSONObject o = new JSONObject().put("p_token", caja(c).getString("token", "")).put("p_id", Avisos.v(d, "id")).put("p_accion", que).put("p_valor", valor);
      h.getOutputStream().write(o.toString().getBytes("UTF-8"));
      if (h.getResponseCode() / 100 == 2) return;
      String m = ""; try (InputStream e = h.getErrorStream(); java.util.Scanner s = new java.util.Scanner(e, "UTF-8").useDelimiter("\\A")) { m = new JSONObject(s.next()).optString("message"); } catch (Exception ignored) { }
      throw new Rechazo(m.isEmpty() ? "Ábrelo en la app para intentar de nuevo." : m);
    } finally { h.disconnect(); }
  }
}
