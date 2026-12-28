package pe.saveday.app;

import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RectF;
import android.util.Base64;
import android.util.Xml;
import androidx.core.graphics.PathParser;
import java.io.ByteArrayOutputStream;
import java.io.StringReader;
import java.util.ArrayDeque;
import java.util.HashMap;
import java.util.Map;
import java.util.zip.Inflater;
import org.xmlpull.v1.XmlPullParser;

// Dibuja el avatar de la persona (el mismo SVG de avatars.js) para mostrarlo en el aviso.
final class Avatar {
  private static final String[] CLAVES = { "fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin", "opacity" };

  static Bitmap de(Map<String, String> d) {
    try {
      String svg = d.get("svg");
      if ((svg == null || svg.isEmpty()) && d.get("av") != null && !d.get("av").isEmpty()) {
        Inflater z = new Inflater(true); byte[] b = Base64.decode(d.get("av"), Base64.DEFAULT); z.setInput(b);
        ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] t = new byte[2048]; int n;
        while (!z.finished() && (n = z.inflate(t)) > 0 && o.size() < 20000) o.write(t, 0, n);
        z.end(); svg = o.toString("UTF-8");
      }
      return svg == null || svg.isEmpty() ? null : dibuja(svg, 160);
    } catch (Exception e) { return null; }      // sin foto el aviso igual se muestra
  }

  private static Bitmap dibuja(String svg, int lado) throws Exception {
    Bitmap bmp = Bitmap.createBitmap(lado, lado, Bitmap.Config.ARGB_8888); Canvas c = new Canvas(bmp); c.scale(lado / 64f, lado / 64f);
    Path borde = new Path(); borde.addCircle(32, 32, 32, Path.Direction.CW); c.clipPath(borde);
    XmlPullParser x = Xml.newPullParser(); x.setFeature(XmlPullParser.FEATURE_PROCESS_NAMESPACES, false); x.setInput(new StringReader(svg));
    ArrayDeque<Map<String, String>> pila = new ArrayDeque<>(); pila.push(new HashMap<>()); int recorte = 0;
    for (int ev = x.next(); ev != XmlPullParser.END_DOCUMENT; ev = x.next()) {
      String n = x.getName();
      if (ev == XmlPullParser.END_TAG) { if ("clipPath".equals(n)) recorte--; pila.pop(); continue; }
      if (ev != XmlPullParser.START_TAG) continue;
      Map<String, String> a = new HashMap<>(pila.peek());
      for (String k : CLAVES) { String v = x.getAttributeValue(null, k); if (v != null) a.put(k, v); }
      pila.push(a); if ("clipPath".equals(n)) { recorte++; continue; } if (recorte > 0) continue;
      Path p = new Path();
      if ("path".equals(n)) p = PathParser.createPathFromPathData(x.getAttributeValue(null, "d"));
      else if ("circle".equals(n)) p.addCircle(f(x, "cx"), f(x, "cy"), f(x, "r"), Path.Direction.CW);
      else if ("ellipse".equals(n)) { float cx = f(x, "cx"), cy = f(x, "cy"), rx = f(x, "rx"), ry = f(x, "ry"); p.addOval(new RectF(cx - rx, cy - ry, cx + rx, cy + ry), Path.Direction.CW); }
      else if ("rect".equals(n)) { float X = f(x, "x"), Y = f(x, "y"), r = f(x, "rx"); p.addRoundRect(new RectF(X, Y, X + f(x, "width"), Y + f(x, "height")), r, r, Path.Direction.CW); }
      else continue;
      Paint q = new Paint(Paint.ANTI_ALIAS_FLAG); float op = a.containsKey("opacity") ? Float.parseFloat(a.get("opacity")) : 1f;
      String fill = a.containsKey("fill") ? a.get("fill") : "#000000", st = a.get("stroke");
      if (!"none".equals(fill)) { q.setStyle(Paint.Style.FILL); q.setColor(color(fill)); q.setAlpha(Math.round(255 * op)); c.drawPath(p, q); }
      if (st != null && !"none".equals(st)) { q.setStyle(Paint.Style.STROKE); q.setColor(color(st)); q.setAlpha(Math.round(255 * op)); q.setStrokeWidth(a.containsKey("stroke-width") ? Float.parseFloat(a.get("stroke-width")) : 1f);
        if ("round".equals(a.get("stroke-linecap"))) q.setStrokeCap(Paint.Cap.ROUND); if ("round".equals(a.get("stroke-linejoin"))) q.setStrokeJoin(Paint.Join.ROUND); c.drawPath(p, q); }
    }
    return bmp;
  }
  private static float f(XmlPullParser x, String k) { String v = x.getAttributeValue(null, k); return v == null ? 0 : Float.parseFloat(v); }
  private static int color(String s) { if (s.length() == 4) s = "#" + s.charAt(1) + s.charAt(1) + s.charAt(2) + s.charAt(2) + s.charAt(3) + s.charAt(3); return Color.parseColor(s); }
}
