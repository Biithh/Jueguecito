package asedio.juego;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageInfo;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.util.Log;
import android.view.Display;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.ConsoleMessage;
import android.webkit.JavascriptInterface;
import android.webkit.JsResult;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

/** Asedio para Android: una pantalla con el juego dentro. Los archivos salen del propio móvil (Juego.java); a la red solo se va a actualizar y a jugar con un amigo. */
public class Principal extends Activity {
  // OJO: no cambiar nunca SITIO ni el nombre del paquete, o se perderían las partidas guardadas. Es un dominio reservado para esto: no existe en internet.
  static final String SITIO = "https://appassets.androidplatform.net/", RAW = "https://raw.githubusercontent.com/Biithh/Jueguecito/", PAGINA = "https://biithh.github.io/Jueguecito/";
  private static final int ELIGE = 1, GUARDA = 2;
  private static Juego juego; private static final long[] caidas = { -99999, -99999 };
  private WebView web; private ValueCallback<Uri[]> elige; private String texto; private boolean parada;

  @SuppressLint({ "SetJavaScriptEnabled", "AddJavascriptInterface" })
  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    if (juego == null) { int k = 1; try { k = getPackageManager().getPackageInfo(getPackageName(), 0).versionCode; } catch (Exception e) { /* 1 */ } String q = depura() ? getIntent().getStringExtra("prueba") : null;   // servidor de mentira, solo en la copia de pruebas (DEPURA=1 monta.sh)
      juego = new Juego(this, q == null ? RAW : q + "raw/", q == null ? PAGINA : q + "pag/", k); }
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); WindowManager.LayoutParams lp = getWindow().getAttributes();
    if (Build.VERSION.SDK_INT >= 28) lp.layoutInDisplayCutoutMode = Build.VERSION.SDK_INT >= 30 ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
    Display d = getWindowManager().getDefaultDisplay(); Display.Mode a = d.getMode(), mejor = a;   // la pantalla, a todos los hercios que dé
    for (Display.Mode m : d.getSupportedModes()) if (m.getPhysicalWidth() == a.getPhysicalWidth() && m.getPhysicalHeight() == a.getPhysicalHeight() && m.getRefreshRate() > mejor.getRefreshRate()) mejor = m;
    lp.preferredDisplayModeId = mejor.getModeId(); getWindow().setAttributes(lp);

    web = new WebView(this); web.setBackgroundColor(Color.rgb(7, 11, 20)); web.setOverScrollMode(View.OVER_SCROLL_NEVER); web.setVerticalScrollBarEnabled(false); web.setHorizontalScrollBarEnabled(false); web.setHapticFeedbackEnabled(false);
    web.setOnLongClickListener(v -> { int t = web.getHitTestResult().getType(); return t != WebView.HitTestResult.EDIT_TEXT_TYPE; });   // sin menú de copiar encima del juego, salvo en las casillas de escribir
    web.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, false);
    WebSettings s = web.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setMediaPlaybackRequiresUserGesture(false); s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setTextZoom(100); s.setUseWideViewPort(true); s.setSupportZoom(false); s.setCacheMode(WebSettings.LOAD_DEFAULT); s.setGeolocationEnabled(false);
    if (Build.VERSION.SDK_INT >= 33) s.setAlgorithmicDarkeningAllowed(false);
    WebView.setWebContentsDebuggingEnabled(depura());
    web.addJavascriptInterface(new Puente(), "AsedioNativo"); web.setWebViewClient(new Sirve()); web.setWebChromeClient(new Avisos());
    setContentView(web, new ViewGroup.LayoutParams(-1, -1)); juego.oye(e -> runOnUiThread(() -> { if (web != null) web.evaluateJavascript("window.__act&&__act(" + e + ")", null); })); entera(); abre(); vieja();
  }
  /** El juego pide un WebView de 2022 o más nuevo; con uno viejo saldría en negro sin explicación. */
  private void vieja() {
    PackageInfo p = WebView.getCurrentWebViewPackage(); int k = 999; try { k = Integer.parseInt(p.versionName.split("\\.")[0]); } catch (Exception e) { /* no se sabe */ }
    if (k < 100) new AlertDialog.Builder(this).setMessage("Este móvil tiene una versión antigua de «Android System WebView» (" + k + ") y el juego puede no abrirse. Actualízala en Play Store y vuelve a entrar.").setPositiveButton("Vale", null).show();
  }
  private boolean depura() { return (getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0; }
  private void abre() { web.loadUrl(SITIO + (juego.hay() ? "j/index.html" : "a/carga.html")); }

  /** Pantalla completa de verdad: sin barra de estado ni botones. */
  private void entera() {
    if (Build.VERSION.SDK_INT >= 30) { getWindow().setDecorFitsSystemWindows(false); WindowInsetsController c = getWindow().getInsetsController(); if (c != null) { c.hide(WindowInsets.Type.systemBars()); c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE); } }
    else getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
  }
  @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) entera(); }

  // al salir se para todo (juego y sonido), salvo si se está jugando con un amigo: ahí se sigue mientras Android deje
  @Override protected void onStop() { super.onStop(); parada = true; if (web != null) web.evaluateJavascript("typeof net==='object'&&!!net.role", r -> { if (parada && !"true".equals(r) && web != null) web.onPause(); }); }
  @Override protected void onStart() { super.onStart(); parada = false; if (web != null) web.onResume(); }
  @Override protected void onDestroy() { juego.oye(null); WebView w = web; web = null; if (w != null) { ((ViewGroup) w.getParent()).removeView(w); w.destroy(); } super.onDestroy(); }
  @SuppressWarnings("deprecation") @Override public void onBackPressed() { if (web != null) web.evaluateJavascript("window.__atras?__atras():'sale'", r -> { if (r != null && r.contains("sale")) moveTaskToBack(true); }); }

  // ---------------------------------------------------------------- archivos elegidos y guardados (exportar e importar la partida)
  @Override protected void onActivityResult(int q, int r, Intent i) {
    Uri u = r == RESULT_OK && i != null ? i.getData() : null;
    if (q == ELIGE && elige != null) { elige.onReceiveValue(u == null ? null : new Uri[] { u }); elige = null; }
    if (q == GUARDA && u != null && texto != null) try (OutputStream o = getContentResolver().openOutputStream(u)) { o.write(texto.getBytes(StandardCharsets.UTF_8)); } catch (Exception e) { new AlertDialog.Builder(this).setMessage("No se ha podido guardar el archivo.").setPositiveButton("Vale", null).show(); }
    if (q == GUARDA) texto = null;
  }

  /** Lo que el juego puede pedir (assets/puente.js). Se llama desde otro hilo. */
  private final class Puente {
    @JavascriptInterface public String estado() { return juego.estado(); }
    @JavascriptInterface public void mira() { juego.mira(); }
    @JavascriptInterface public void baja() { juego.baja(); }
    @JavascriptInterface public void instala() { juego.instala(); }
    @JavascriptInterface public void usa() { runOnUiThread(() -> { juego.usa(); if (web != null) { web.clearCache(false); abre(); } }); }
    @JavascriptInterface public String aparato() { PackageInfo p = WebView.getCurrentWebViewPackage(); return "aplicación de Android · " + Build.MANUFACTURER + " " + Build.MODEL + ", Android " + Build.VERSION.RELEASE + (p == null ? "" : ", WebView " + p.versionName); }
    @JavascriptInterface public void guarda(String nombre, String t) { runOnUiThread(() -> { texto = t; try { startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE, nombre), GUARDA); } catch (Exception e) { texto = null; } }); }
  }

  /** Contesta a lo que pide la página con los archivos del móvil. */
  private final class Sirve extends WebViewClient {
    @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest q) {
      String u = q.getUrl().toString(); if (!u.startsWith(SITIO)) return null; String r = q.getUrl().getPath().substring(1);
      try {
        if (r.startsWith("a/")) { InputStream i = getAssets().open(r.substring(2)); return da(r, i, i.available()); }
        if (r.startsWith("j/")) {
          File f = juego.archivo(r.substring(2)); if (f == null) return nada();
          if (r.equals("j/index.html")) { byte[] b = new byte[(int) f.length()]; try (java.io.DataInputStream i = new java.io.DataInputStream(new FileInputStream(f))) { i.readFully(b); } b = new String(b, StandardCharsets.UTF_8).replaceFirst("<head>", "<head><script src=\"/a/puente.js\"></script>").getBytes(StandardCharsets.UTF_8); return da(r, new ByteArrayInputStream(b), b.length); }
          return da(r, new FileInputStream(f), f.length());
        }
      } catch (IOException e) { Log.w("Asedio", r + ": " + e.getMessage()); }
      return nada();
    }
    private WebResourceResponse nada() { return new WebResourceResponse("text/plain", "utf-8", 404, "No esta", new HashMap<>(), new ByteArrayInputStream(new byte[0])); }
    // siempre el archivo entero: si se pide un trozo (las voces), lo recorta el propio WebView; recortarlo aquí también lo estropearía
    private WebResourceResponse da(String r, InputStream i, long tam) {
      Map<String, String> h = new HashMap<>(); h.put("Cache-Control", "no-cache"); String e = r.substring(r.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT), t = TIPOS.getOrDefault(e, "application/octet-stream"), c = t.startsWith("text/") || e.equals("json") || e.equals("svg") ? "utf-8" : null;
      h.put("Content-Length", String.valueOf(tam)); return new WebResourceResponse(t, c, 200, "OK", h, i);
    }
    @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest q) {   // nada de salir a otras páginas dentro del juego: un enlace se abre en el navegador
      Uri u = q.getUrl(); if (u.toString().startsWith(SITIO)) return false; if (q.hasGesture() && "https".equals(u.getScheme())) try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception e) { /* sin navegador */ } return true;
    }
    @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {   // si Android mata el proceso que dibuja, se vuelve a abrir; si pasa tres veces en un minuto se explica, en vez de reabrirse sin parar
      if (v != web) return true; long t = SystemClock.elapsedRealtime(); boolean mucho = t - caidas[0] < 60000; caidas[0] = caidas[1]; caidas[1] = t; if (!mucho) { recreate(); return true; }
      caidas[0] = caidas[1] = -99999; new AlertDialog.Builder(Principal.this).setCancelable(false).setMessage("El juego se ha cerrado varias veces seguidas. Cierra otras aplicaciones y actualiza «Android System WebView» en Play Store. Tu partida está guardada.").setPositiveButton("Volver a abrir", (q, k) -> recreate()).show(); return true;
    }
  }

  private static final Map<String, String> TIPOS = new HashMap<>();
  static { String[] t = { "html", "text/html", "css", "text/css", "js", "text/javascript", "json", "application/json", "webp", "image/webp", "png", "image/png", "jpg", "image/jpeg", "svg", "image/svg+xml", "mp3", "audio/mpeg", "ogg", "audio/ogg", "woff2", "font/woff2", "txt", "text/plain" }; for (int i = 0; i < t.length; i += 2) TIPOS.put(t[i], t[i + 1]); }

  /** Los avisos del juego (alert y confirm), con su nombre y no con el de una página web, y el elegir un archivo. */
  private final class Avisos extends WebChromeClient {
    @Override public boolean onJsAlert(WebView v, String u, String m, JsResult r) { new AlertDialog.Builder(Principal.this).setMessage(m).setPositiveButton("Vale", null).setOnDismissListener(d -> r.confirm()).show(); return true; }
    @Override public boolean onJsConfirm(WebView v, String u, String m, JsResult r) { new AlertDialog.Builder(Principal.this).setMessage(m).setPositiveButton("Sí", (d, k) -> r.confirm()).setNegativeButton("No", (d, k) -> r.cancel()).setOnCancelListener(d -> r.cancel()).show(); return true; }
    @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> c, FileChooserParams p) { if (elige != null) elige.onReceiveValue(null); elige = c; try { startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), ELIGE); } catch (Exception e) { elige = null; return false; } return true; }
    @Override public boolean onConsoleMessage(ConsoleMessage m) { if (m.messageLevel() == ConsoleMessage.MessageLevel.ERROR) Log.w("Asedio", m.message() + " (" + m.sourceId() + ":" + m.lineNumber() + ")"); return true; }
  }
}
