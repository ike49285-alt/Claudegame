package game.citysurvival;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.IOException;

/** Shows the game page from inside the app. The page itself checks GitHub for newer versions (see app-page.js). */
public class MainActivity extends Activity {
    private static final String HOST = "citysurvival.local", HOME = "https://" + HOST + "/index.html";
    private WebView web;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        web.setBackgroundColor(0xFF1D1A22);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);          // saves live here
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (HOST.equals(u.getHost()) && "/index.html".equals(u.getPath())) {
                    try { return new WebResourceResponse("text/html", "utf-8", getAssets().open("index.html")); } catch (IOException e) { /* falls through */ }
                }
                return HOST.equals(u.getHost()) ? new WebResourceResponse("text/plain", "utf-8", new ByteArrayInputStream(new byte[0])) : null;
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                if (HOST.equals(r.getUrl().getHost())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (Exception e) { /* no browser */ }
                return true;
            }
        });
        setContentView(web);
        web.loadUrl(HOME);
    }

    /** Back leaves the app open in the background, so a run is never lost to a stray swipe. */
    @Override public void onBackPressed() { moveTaskToBack(true); }

    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
}
