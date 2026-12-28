package pe.saveday.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Person;
import android.app.RemoteInput;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.drawable.Icon;
import android.os.Build;
import android.os.Bundle;
import android.service.notification.StatusBarNotification;
import android.view.View;
import android.widget.RemoteViews;
import com.google.firebase.messaging.FirebaseMessagingService;
import com.google.firebase.messaging.RemoteMessage;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

// Recibe los avisos de Firebase con la app cerrada o minimizada y los muestra con el diseño de SaveDay:
// marca, foto de la persona y botones. Tipos: urgente, pedido, oferta, chat, cita, camino, califica y general.
public class Avisos extends FirebaseMessagingService {
  static final String URGENTE = "urgencias", GENERAL = "avisos", ACCION = "pe.saveday.ACCION";
  static final int[] ESTRELLAS = { R.id.e1, R.id.e2, R.id.e3, R.id.e4, R.id.e5 };

  static void canales(Context c) {
    NotificationManager nm = c.getSystemService(NotificationManager.class);
    NotificationChannel u = new NotificationChannel(URGENTE, "Pedidos urgentes", NotificationManager.IMPORTANCE_HIGH);
    u.setDescription("Suena y vibra cuando alguien cerca necesita ayuda ahora");
    u.enableVibration(true); u.setVibrationPattern(new long[] { 0, 400, 200, 400, 200, 600 });
    NotificationChannel g = new NotificationChannel(GENERAL, "Cotizaciones, citas y mensajes", NotificationManager.IMPORTANCE_HIGH);
    nm.createNotificationChannel(u); nm.createNotificationChannel(g);
  }

  @Override
  public void onNewToken(String token) { MainActivity.nuevoToken(this, token); }

  @Override
  public void onMessageReceived(RemoteMessage m) {
    Map<String, String> d = new HashMap<>(m.getData());
    if (d.get("id") == null || d.get("titulo") == null) return;
    // Con la app a la vista, la propia pantalla muestra el aviso
    if (MainActivity.enPantalla()) { if (v(d, "sigue").isEmpty()) MainActivity.js("window.saveDayLlego&&saveDayLlego()"); return; }
    if (!v(d, "sigue").isEmpty() && activo(this, etiqueta(d)) == null) return;     // si ya lo descartó, no vuelve a salir
    mostrar(this, d);
  }

  static String v(Map<String, String> d, String k) { String x = d.get(k); return x == null ? "" : x; }
  static String etiqueta(Map<String, String> d) { return v(d, "etiqueta").isEmpty() ? v(d, "id") : v(d, "etiqueta"); }
  static StatusBarNotification activo(Context c, String tag) {
    for (StatusBarNotification s : c.getSystemService(NotificationManager.class).getActiveNotifications()) if (tag.equals(s.getTag())) return s;
    return null;
  }
  static Bundle paquete(Map<String, String> d) { Bundle b = new Bundle(); for (Map.Entry<String, String> e : d.entrySet()) b.putString(e.getKey(), e.getValue()); return b; }
  static Map<String, String> mapa(Bundle b) { Map<String, String> d = new HashMap<>(); if (b != null) for (String k : b.keySet()) { String x = b.getString(k); if (x != null) d.put(k, x); } return d; }

  // Abre la app en el lugar que corresponde: urgente, oferta, chat, cita, mapa o lista
  static PendingIntent abrir(Context c, Map<String, String> d, String donde) {
    Intent i = new Intent(c, MainActivity.class).setAction("abrir." + donde).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP)
      .putExtra("aviso", v(d, "id")).putExtra("abre", donde).putExtra("chat", v(d, "chat")).putExtra("need", v(d, "need")).putExtra("cita", v(d, "cita")).putExtra("etiqueta", etiqueta(d));
    return PendingIntent.getActivity(c, (etiqueta(d) + donde).hashCode(), i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
  }
  // Hace algo sin abrir la app: descartar, marcar estrellas, calificar o responder
  // Para responder, Android tiene que poder agregarle el texto: ese no puede ser inmutable
  static PendingIntent hacer(Context c, Map<String, String> d, String que, String valor, boolean escribe) {
    Intent i = new Intent(c, Acciones.class).setAction(ACCION + "." + que + valor).putExtra("que", que).putExtra("valor", valor).putExtra("d", paquete(d));
    return PendingIntent.getBroadcast(c, (etiqueta(d) + que + valor).hashCode(), i, PendingIntent.FLAG_UPDATE_CURRENT | (!escribe ? PendingIntent.FLAG_IMMUTABLE : Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0));
  }

  // setGroup por aviso: sin eso Android junta los avisos en uno solo y se pierde el diseño
  static void mostrar(Context c, Map<String, String> d) { mostrar(c, d, 0, false); }
  static void mostrar(Context c, Map<String, String> d, int estrellas, boolean callado) {
    canales(c); String tipo = v(d, "tipo"); boolean urg = "urgente".equals(tipo); Bitmap foto = Avatar.de(d);
    if ("chat".equals(tipo)) { chat(c, d, foto, null, callado); return; }
    String destino = urg ? "urgente" : "oferta".equals(tipo) || "pedido".equals(tipo) ? "oferta" : "camino".equals(tipo) ? "mapa" : "cita".equals(tipo) || "califica".equals(tipo) ? "cita" : v(d, "chat").isEmpty() ? "lista" : "chat";
    PendingIntent tocar = abrir(c, d, destino);
    RemoteViews chica = base(c, d, R.layout.aviso_chico, foto), grande = base(c, d, R.layout.aviso_grande, foto), alerta = base(c, d, R.layout.aviso_alerta, foto);
    // La alerta que asoma arriba tiene menos alto que la de la lista: mismo contenido, más compacto
    for (RemoteViews r : new RemoteViews[] { grande, alerta }) {
      if (urg && Build.VERSION.SDK_INT < 31) r.setInt(R.id.caja, "setBackgroundResource", R.drawable.aviso_borde);
      if (urg) botones(r, "Puedo ir", tocar, "No puedo", hacer(c, d, "descartar", "", false));
      else if ("pedido".equals(tipo)) botones(r, "Ver pedido", tocar, null, null);
      else if ("oferta".equals(tipo)) botones(r, "Ver oferta", tocar, "Preguntar", abrir(c, d, "chat"));
      else if ("cita".equals(tipo)) botones(r, "Ver cita", tocar, v(d, "chat").isEmpty() ? null : "Escribirle", abrir(c, d, "chat"));
      else if ("camino".equals(tipo)) {
        int av = 5; try { av = Integer.parseInt(v(d, "avance")); } catch (Exception ignored) { }
        r.setViewVisibility(R.id.viaje, View.VISIBLE); r.setProgressBar(R.id.avance, 100, av, false); if (r == grande) r.setTextViewText(R.id.salio, "Salió " + v(d, "salio"));
        botones(r, "Ver mapa", tocar, "Escribirle", abrir(c, d, "chat"));
      } else if ("califica".equals(tipo)) {
        r.setViewVisibility(R.id.estrellas, View.VISIBLE); r.setViewVisibility(R.id.foto, View.GONE);
        for (int k = 1; k <= 5; k++) { r.setImageViewResource(ESTRELLAS[k - 1], k <= estrellas ? R.drawable.estrella_si : R.drawable.estrella_no); r.setOnClickPendingIntent(ESTRELLAS[k - 1], hacer(c, d, "marcar", "" + k, false)); }
        if (estrellas > 0) { botones(r, "Enviar " + estrellas + (estrellas == 1 ? " estrella" : " estrellas"), hacer(c, d, "calificar", "" + estrellas, false), null, null); if (r == alerta) r.setViewVisibility(R.id.cuerpo, View.GONE); }
      }
    }
    Notification.Builder n = new Notification.Builder(c, urg ? URGENTE : GENERAL).setSmallIcon(R.drawable.ic_aviso).setColor(0xFFFFD952).setContentTitle(v(d, "titulo")).setContentText(v(d, "cuerpo"))
      .setCustomContentView(chica).setCustomBigContentView(grande).setCustomHeadsUpContentView(alerta).setContentIntent(tocar).setAutoCancel(true).setGroup(etiqueta(d)).setShowWhen(true)
      .setOnlyAlertOnce(callado || !v(d, "sigue").isEmpty());
    if (Build.VERSION.SDK_INT >= 31) n.setStyle(new Notification.DecoratedCustomViewStyle()).setSubText(v(d, "canal"));
    if (urg) n.setCategory(Notification.CATEGORY_CALL).setTimeoutAfter(20 * 60 * 1000);      // la urgencia vence a los 20 minutos
    if ("camino".equals(tipo)) n.setTimeoutAfter(10 * 60 * 1000);                             // si se pierde la señal, no queda un dato viejo
    c.getSystemService(NotificationManager.class).notify(etiqueta(d), 1, n.build());
  }

  // Un aviso corto que se va solo: "Gracias por calificar" o por qué no se pudo
  static void nota(Context c, Map<String, String> d, String titulo, String cuerpo) {
    Map<String, String> x = new HashMap<>(d); x.put("tipo", "nota"); x.put("titulo", titulo); x.put("cuerpo", cuerpo); Bitmap foto = Avatar.de(x);
    Notification.Builder n = new Notification.Builder(c, GENERAL).setSmallIcon(R.drawable.ic_aviso).setColor(0xFFFFD952).setContentTitle(titulo).setContentText(cuerpo)
      .setCustomContentView(base(c, x, R.layout.aviso_chico, foto)).setCustomBigContentView(base(c, x, R.layout.aviso_grande, foto)).setContentIntent(abrir(c, x, "cita")).setAutoCancel(true).setGroup(etiqueta(d)).setOnlyAlertOnce(true).setTimeoutAfter(8000);
    if (Build.VERSION.SDK_INT >= 31) n.setStyle(new Notification.DecoratedCustomViewStyle());
    c.getSystemService(NotificationManager.class).notify(etiqueta(d), 1, n.build());
  }

  private static RemoteViews base(Context c, Map<String, String> d, int capa, Bitmap foto) {
    RemoteViews r = new RemoteViews(c.getPackageName(), capa);
    // Android reutiliza el aviso anterior de la misma cita: todo lo opcional se apaga primero para que no quede pegado
    if (capa != R.layout.aviso_chico) { for (int id : new int[] { R.id.viaje, R.id.estrellas, R.id.botones }) r.setViewVisibility(id, View.GONE); r.setViewVisibility(R.id.no, View.VISIBLE); r.setInt(R.id.caja, "setBackgroundResource", R.drawable.aviso_caja); }
    r.setViewVisibility(R.id.foto, View.GONE);
    r.setTextViewText(R.id.titulo, v(d, "titulo")); r.setTextViewText(R.id.cuerpo, v(d, "cuerpo")); r.setViewVisibility(R.id.cuerpo, v(d, "cuerpo").isEmpty() ? View.GONE : View.VISIBLE);
    // Desde Android 12 el sistema pone su propia cabecera con el ícono y la hora
    if (Build.VERSION.SDK_INT >= 31) r.setViewVisibility(R.id.marca, View.GONE);
    else if (capa == R.layout.aviso_grande) { r.setTextViewText(R.id.canal, "SaveDay · " + v(d, "canal")); r.setTextViewText(R.id.hora, new SimpleDateFormat("H:mm", Locale.US).format(new Date())); }
    if (foto != null) { r.setImageViewBitmap(R.id.foto, foto); r.setViewVisibility(R.id.foto, View.VISIBLE); }
    return r;
  }
  private static void botones(RemoteViews r, String si, PendingIntent a, String no, PendingIntent b) {
    r.setViewVisibility(R.id.botones, View.VISIBLE); r.setTextViewText(R.id.si, si); r.setOnClickPendingIntent(R.id.si, a);
    if (no == null) { r.setViewVisibility(R.id.no, View.GONE); return; }
    r.setTextViewText(R.id.no, no); r.setOnClickPendingIntent(R.id.no, b);
  }

  // Mensajes: conversación con foto y respuesta directa. mio = lo que se acaba de responder desde el aviso
  static void chat(Context c, Map<String, String> d, Bitmap foto, String mio, boolean callado) {
    String quien = v(d, "titulo"); StatusBarNotification ya = activo(c, etiqueta(d));
    ArrayList<String> hist = ya == null ? null : ya.getNotification().extras.getStringArrayList("hist"); hist = hist == null ? new ArrayList<>() : new ArrayList<>(hist);
    if (mio != null) hist.add("1" + mio); else if (!callado) hist.add("0" + v(d, "cuerpo"));
    while (hist.size() > 6) hist.remove(0);
    Notification.MessagingStyle s; Person el = null;
    if (Build.VERSION.SDK_INT >= 28) { Person.Builder p = new Person.Builder().setName(quien).setKey(v(d, "chat")); if (foto != null) p.setIcon(Icon.createWithBitmap(foto)); el = p.build(); s = new Notification.MessagingStyle(new Person.Builder().setName("Tú").build()); }
    else s = new Notification.MessagingStyle("Tú");
    long t = System.currentTimeMillis();
    for (int k = 0; k < hist.size(); k++) { String x = hist.get(k); boolean yo = x.charAt(0) == '1'; long h = t - (hist.size() - k) * 100L;
      if (Build.VERSION.SDK_INT >= 28) s.addMessage(x.substring(1), h, yo ? (Person) null : el); else s.addMessage(x.substring(1), h, yo ? null : quien); }
    Bundle extra = new Bundle(); extra.putStringArrayList("hist", hist);
    Notification.Action resp = new Notification.Action.Builder(Icon.createWithResource(c, R.drawable.ic_enviar), "Responder", hacer(c, d, "responder", "", true))
      .addRemoteInput(new RemoteInput.Builder("texto").setLabel("Escribe tu mensaje").build()).setAllowGeneratedReplies(true).build();
    Notification.Builder n = new Notification.Builder(c, GENERAL).setSmallIcon(R.drawable.ic_aviso).setColor(0xFFFFD952).setSubText("Mensajes").setStyle(s).addAction(resp).addExtras(extra)
      .setCategory(Notification.CATEGORY_MESSAGE).setContentIntent(abrir(c, d, "chat")).setAutoCancel(true).setGroup(etiqueta(d)).setShowWhen(true).setOnlyAlertOnce(callado || mio != null);
    if (foto != null) n.setLargeIcon(foto);
    c.getSystemService(NotificationManager.class).notify(etiqueta(d), 1, n.build());
  }
}
