package asedio.juego;

import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageInstaller;
import android.os.Build;
import android.system.ErrnoException;
import android.system.OsConstants;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Iterator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.regex.Pattern;

/**
 * El juego guardado en el móvil y su actualización: lo mismo que herramientas/exe/app/actualiza.js.
 * Cada archivo se guarda una sola vez con su huella por nombre (casa/obj/&lt;sha256&gt;) y casa/actual.json dice qué huella es cada archivo.
 * Actualizar es bajar las huellas que faltan y cambiar esa lista: si se corta, sigue por donde iba y lo que había no se toca. La partida guardada está en otro sitio.
 */
final class Juego {
  interface Oye { void cambio(String estado); }

  static final int HILOS = 8;
  private static final Pattern HUELLA = Pattern.compile("[0-9a-f]{64}"), COMMIT = Pattern.compile("[0-9a-f]{40}"), RUTA = Pattern.compile("\\w[\\w./ ()+-]*");

  private final Context cx; private final File casa, obj, apunte; private final String[] listas, sitios; private final int programa;
  private volatile Map<String, String> mapa = new HashMap<>();   // archivo → huella, de la versión que se está jugando
  private volatile Oye oye; private JSONObject nueva, apk; private boolean ocupado; private long ultimo;

  // lo que ve el juego (mismos nombres que en el programa de Windows)
  private String fase = "nada", fecha = "", nfecha = "", msg = ""; private long n, bytes, hecho; private boolean programaNuevo; private JSONArray notas = new JSONArray();

  Juego(Context c, String raw, String pagina, int programa) {
    cx = c.getApplicationContext(); this.programa = programa; casa = new File(cx.getNoBackupFilesDir(), "juego"); obj = new File(casa, "obj"); obj.mkdirs(); apunte = new File(casa, "actual.json");
    listas = new String[] { raw + "HEAD/beta/version.json", pagina + "beta/version.json" };
    sitios = new String[] { pagina, raw };   // primero la página, que aguanta mejor una descarga entera; de reserva, el commit exacto
    System.setProperty("http.maxConnections", String.valueOf(HILOS + 2)); carga();
  }

  void oye(Oye o) { oye = o; }
  boolean hay() { return n > 0; }

  // ---------------------------------------------------------------- lo que hay guardado
  private static boolean buena(String r) { if (!RUTA.matcher(r).matches()) return false; for (String p : r.split("/", -1)) if (p.isEmpty() || p.equals(".") || p.equals("..")) return false; return true; }

  private static boolean valida(JSONObject v) {
    if (v == null || v.optLong("n") <= 0 || !COMMIT.matcher(v.optString("commit")).matches()) return false; JSONObject a = v.optJSONObject("archivos"); if (a == null || !a.has("index.html")) return false;
    for (Iterator<String> i = a.keys(); i.hasNext(); ) { String r = i.next(); JSONArray q = a.optJSONArray(r); if (q == null || !buena(r) || !HUELLA.matcher(q.optString(0)).matches() || q.optLong(1, -1) < 0) return false; }
    return true;
  }

  private File de(String huella) { return new File(obj, huella); }
  private boolean esta(JSONArray q) { File f = de(q.optString(0)); return f.isFile() && f.length() == q.optLong(1); }

  /** Lee qué versión hay. Si le falta algún archivo cuenta como si no hubiera nada: se vuelve a pedir solo lo que falte. */
  synchronized void carga() {
    Map<String, String> m = new HashMap<>(); long k = 0; String f = "";
    try {
      JSONObject v = new JSONObject(new String(todo(new FileInputStream(apunte), 16 << 20), StandardCharsets.UTF_8));
      if (valida(v)) { JSONObject a = v.getJSONObject("archivos"); boolean bien = true; for (Iterator<String> i = a.keys(); i.hasNext(); ) { String r = i.next(); JSONArray q = a.getJSONArray(r); if (!esta(q)) { bien = false; break; } m.put(r, q.getString(0)); } if (bien) { k = v.getLong("n"); f = v.optString("fecha"); } else m.clear(); }
    } catch (Exception e) { m.clear(); }
    mapa = m; n = k; fecha = f;
  }

  File archivo(String r) { String h = mapa.get(r); return h == null ? null : de(h); }

  /** Pasa a la versión recién bajada y borra lo que ya no usa nadie. */
  synchronized void usa() {
    carga(); nueva = null; if (fase.equals("lista")) fase = "dia";
    if (n > 0) { Set<String> s = new HashSet<>(mapa.values()); File[] L = obj.listFiles(); if (L != null) for (File f : L) if (!s.contains(f.getName())) f.delete(); }
  }

  // ---------------------------------------------------------------- avisos al juego
  synchronized String estado() {
    try { return new JSONObject().put("fase", fase).put("n", n).put("fecha", fecha).put("nfecha", nfecha).put("bytes", bytes).put("hecho", hecho).put("msg", msg).put("programa", programaNuevo).put("notas", notas).toString(); } catch (JSONException e) { return "{\"fase\":\"nada\"}"; }
  }
  private void avisa() { Oye o = oye; if (o != null) o.cambio(estado()); }
  private void pon(String f, String m) { synchronized (this) { fase = f; msg = m; } avisa(); }

  // ---------------------------------------------------------------- red
  private static final class Http extends IOException { final int c; Http(int c) { super("HTTP " + c); this.c = c; } }

  private static byte[] todo(InputStream e, long max) throws IOException {
    try (InputStream i = e) { ByteArrayOutputStream o = new ByteArrayOutputStream(1 << 16); byte[] b = new byte[1 << 16]; int k; long t = 0; while ((k = i.read(b)) > 0) { if ((t += k) > max) throw new IOException("demasiado grande"); o.write(b, 0, k); } return o.toByteArray(); }
  }
  private static byte[] trae(String u, long max) throws IOException {
    HttpURLConnection c = (HttpURLConnection) new URL(u).openConnection(); c.setConnectTimeout(20000); c.setReadTimeout(30000); c.setUseCaches(false); c.setRequestProperty("Cache-Control", "no-cache");
    int r = c.getResponseCode(); if (r != 200) { c.disconnect(); throw new Http(r); } return todo(c.getInputStream(), max);
  }
  private static String huella(byte[] b) { try { StringBuilder s = new StringBuilder(64); for (byte q : MessageDigest.getInstance("SHA-256").digest(b)) s.append(String.format(Locale.ROOT, "%02x", q)); return s.toString(); } catch (Exception e) { throw new IllegalStateException(e); } }
  private static String url(String r) { return r.replace("%", "%25").replace(" ", "%20").replace("+", "%2B"); }
  private static void escribe(File f, byte[] b) throws IOException { File t = new File(f.getPath() + ".t"); try (FileOutputStream o = new FileOutputStream(t)) { o.write(b); o.getFD().sync(); } if (!t.renameTo(f)) throw new IOException("no se puede guardar"); }
  private static boolean lleno(Throwable e) { for (; e != null; e = e.getCause()) if (e instanceof ErrnoException && ((ErrnoException) e).errno == OsConstants.ENOSPC || String.valueOf(e.getMessage()).contains("ENOSPC")) return true; return false; }

  // ---------------------------------------------------------------- mirar si hay algo nuevo
  void mira() { synchronized (this) { if (ocupado || fase.equals("lista")) return; ocupado = true; } pon("mirando", ""); new Thread(this::busca, "mira").start(); }

  private void busca() {
    String f, m = "";
    try {
      byte[] b = null; IOException er = null; for (String u : listas) try { b = trae(u, 16 << 20); break; } catch (IOException e) { er = e; } if (b == null) throw er;
      JSONObject v = new JSONObject(new String(b, StandardCharsets.UTF_8)); if (!valida(v)) throw new IOException("lista rota"); JSONObject q = v.optJSONObject("apk");
      synchronized (this) {
        apk = q; programaNuevo = q != null && q.optInt("n") > programa && HUELLA.matcher(q.optString("h")).matches();
        if (v.getLong("n") <= n) { nueva = null; f = "dia"; }
        else { nueva = v; bytes = 0; hecho = 0; Set<String> ya = new HashSet<>(); JSONObject a = v.getJSONObject("archivos"); for (Iterator<String> i = a.keys(); i.hasNext(); ) { JSONArray w = a.getJSONArray(i.next()); if (!esta(w) && ya.add(w.getString(0))) bytes += w.getLong(1); }
          nfecha = v.optString("fecha"); notas = new JSONArray(); JSONArray L = v.optJSONArray("notas"); for (int i = 0; L != null && i < Math.min(12, L.length()); i++) { String s = L.optString(i); notas.put(s.length() > 240 ? s.substring(0, 240) : s); } f = "hay"; }
      }
    } catch (Exception e) { f = "error"; m = e instanceof Http && ((Http) e).c == 404 ? "Todavía no hay ninguna versión publicada." : "No se ha podido comprobar. ¿Tienes internet?"; }
    synchronized (this) { ocupado = false; } pon(f, m);
  }

  // ---------------------------------------------------------------- bajar
  void baja() { synchronized (this) { if (ocupado || nueva == null || !fase.equals("hay") && !fase.equals("fallo")) return; ocupado = true; hecho = 0; } pon("bajando", ""); new Thread(this::descarga, "baja").start(); }

  private void descarga() {
    final JSONObject v = nueva; final Throwable[] mal = new Throwable[1]; String f = "lista", m = "";
    try {
      JSONObject a = v.getJSONObject("archivos"); String commit = v.getString("commit"); ConcurrentLinkedQueue<String[]> cola = new ConcurrentLinkedQueue<>(); Set<String> ya = new HashSet<>(); long falta = 0;
      for (Iterator<String> i = a.keys(); i.hasNext(); ) { String r = i.next(); JSONArray q = a.getJSONArray(r); if (esta(q) || !ya.add(q.getString(0))) continue; cola.add(new String[] { r, q.getString(0), String.valueOf(q.getLong(1)) }); falta += q.getLong(1); }
      synchronized (this) { hecho = Math.max(0, bytes - falta); }   // lo de un intento anterior ya cuenta
      List<Thread> H = new ArrayList<>();
      for (int i = 0; i < HILOS; i++) { Thread t = new Thread(() -> { String[] q; while (mal[0] == null && (q = cola.poll()) != null) try { uno(q[0], q[1], Long.parseLong(q[2]), commit); } catch (Throwable e) { synchronized (mal) { if (mal[0] == null) mal[0] = e; } } }, "baja" + i); t.start(); H.add(t); }
      for (Thread t : H) t.join(); if (mal[0] != null) throw new IOException(mal[0]);
      escribe(apunte, v.toString().getBytes(StandardCharsets.UTF_8)); synchronized (this) { hecho = bytes; }
    } catch (Throwable e) { f = "fallo"; m = lleno(e) ? "No queda sitio en el móvil." : "Se ha cortado la descarga. Al volver a intentarlo sigue por donde iba."; }
    synchronized (this) { ocupado = false; } pon(f, m);
  }
  private void uno(String r, String h, long tam, String commit) throws Exception {
    IOException er = null;
    for (int i = 0; i < 6; i++) {
      try { byte[] b = trae(i % 2 == 0 ? sitios[0] + "beta/" + url(r) : sitios[1] + commit + "/beta/" + url(r), tam); if (b.length != tam || !huella(b).equals(h)) throw new IOException("huella distinta: " + r); escribe(de(h), b); boolean toca; synchronized (this) { hecho += tam; long t = System.currentTimeMillis(); toca = t - ultimo > 120; if (toca) ultimo = t; } if (toca) avisa(); return; }
      catch (IOException e) { if (lleno(e)) throw e; er = e; if (i > 0) Thread.sleep(500L << (i >> 1)); }
    }
    throw er;
  }

  // ---------------------------------------------------------------- la propia aplicación (casi nunca cambia: el juego va aparte)
  void instala() { synchronized (this) { if (ocupado || !programaNuevo || apk == null) return; ocupado = true; bytes = apk.optLong("b"); hecho = 0; msg = ""; } String antes = fase; new Thread(() -> {
    String er = "";
    try {
      byte[] b = null; for (String u : new String[] { sitios[0] + "Asedio.apk", sitios[1] + "HEAD/Asedio.apk" }) try { byte[] q = trae(u, 64 << 20); if (huella(q).equals(apk.optString("h"))) { b = q; break; } } catch (IOException e) { /* se prueba en el otro sitio */ } if (b == null) throw new IOException("sin descarga");
      PackageInstaller I = cx.getPackageManager().getPackageInstaller(); PackageInstaller.SessionParams p = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL); p.setAppPackageName(cx.getPackageName()); if (Build.VERSION.SDK_INT >= 31) p.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
      int id = I.createSession(p); String AC = cx.getPackageName() + ".INSTALADA";
      BroadcastReceiver R = new BroadcastReceiver() { @Override public void onReceive(Context c, Intent t) { int s = t.getIntExtra(PackageInstaller.EXTRA_STATUS, -1); if (s == PackageInstaller.STATUS_PENDING_USER_ACTION) { Intent q = t.getParcelableExtra(Intent.EXTRA_INTENT); if (q != null) cx.startActivity(q.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } else { cx.unregisterReceiver(this); if (s != PackageInstaller.STATUS_SUCCESS) pon("dia", "No se ha instalado la aplicación nueva."); } } };
      if (Build.VERSION.SDK_INT >= 33) cx.registerReceiver(R, new IntentFilter(AC), Context.RECEIVER_NOT_EXPORTED); else cx.registerReceiver(R, new IntentFilter(AC));
      try (PackageInstaller.Session s = I.openSession(id)) { try (OutputStream o = s.openWrite("asedio", 0, b.length)) { o.write(b); s.fsync(o); } s.commit(PendingIntent.getBroadcast(cx, id, new Intent(AC).setPackage(cx.getPackageName()), PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0)).getIntentSender()); }
    } catch (Exception e) { er = "No se ha podido bajar la aplicación nueva."; }
    synchronized (this) { ocupado = false; } pon(er.isEmpty() ? antes : "error", er);
  }, "instala").start(); }
}
