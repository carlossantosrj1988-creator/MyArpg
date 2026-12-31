package br.dimensoes.planos;

import android.app.Activity;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

// Só uma janela: o jogo vem do site, então publicar no site já atualiza o app.
public class Jogo extends Activity {
  static final String HOST = "carlossantosrj1988-creator.github.io";
  static final String SITE = "https://" + HOST + "/MyArpg/";
  // {site} no lugar do endereço: a tela aparece quando não há internet
  static final String SEM_REDE = "<meta name=viewport content='width=device-width'><body onclick=\"location.href='" + SITE + "'\" "
    + "style='margin:0;height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#07041a;color:#ffe14a;font:bold 22px monospace;text-align:center'>"
    + "SEM INTERNET<p style='color:#8e86c8;font-size:15px'>TOQUE PARA TENTAR DE NOVO</p>";
  WebView tela;

  @Override protected void onCreate(Bundle estado) {
    super.onCreate(estado);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    if (Build.VERSION.SDK_INT >= 28) { // ocupa também a faixa da câmera
      try {
        WindowManager.LayoutParams p = getWindow().getAttributes();
        p.getClass().getField("layoutInDisplayCutoutMode").setInt(p, 1);
        getWindow().setAttributes(p);
      } catch (Exception e) { /* fica com a faixa */ }
    }
    abrir();
  }

  void abrir() {
    tela = new WebView(this);
    tela.setBackgroundColor(0xff07041a);
    WebSettings s = tela.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true); // onde fica o save
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    s.setTextZoom(100);
    s.setUserAgentString(s.getUserAgentString() + " DimensoesApp/1");
    tela.setWebViewClient(new WebViewClient() {
      @Override public boolean shouldOverrideUrlLoading(WebView v, String url) { return !HOST.equals(Uri.parse(url).getHost()); }
      @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
        if (r.isForMainFrame()) v.loadDataWithBaseURL(null, SEM_REDE, "text/html", "utf-8", null);
      }
      // Compilado com o Android 6; nos novos é esta que o sistema chama quando a memória acaba
      public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { v.destroy(); abrir(); return true; }
    });
    setContentView(tela);
    encher();
    tela.loadUrl(SITE);
  }

  void encher() {
    getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
      | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
  }

  @Override public void onWindowFocusChanged(boolean foco) { super.onWindowFocusChanged(foco); if (foco) encher(); }
  @Override protected void onPause() { tela.onPause(); super.onPause(); }
  @Override protected void onResume() { super.onResume(); tela.onResume(); encher(); }
  @Override protected void onDestroy() { tela.destroy(); super.onDestroy(); }
  @Override public void onBackPressed() { moveTaskToBack(true); } // voltar não derruba a partida
}
