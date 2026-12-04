package fr.julienots.nuit;
import android.app.Activity;
import android.os.Bundle;
import android.view.KeyEvent;
import android.webkit.WebView;
public final class Main extends Activity {
    private WebView game;
    private void fullscreen() {
        getWindow().getDecorView().setSystemUiVisibility(5894);
    }
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        fullscreen();
        game = new WebView(this);
        game.setBackgroundColor(0xff0a131a);
        game.getSettings().setJavaScriptEnabled(true);
        game.getSettings().setDomStorageEnabled(true);
        setContentView(game);
        game.loadUrl("file:///android_asset/index.html");
    }
    @Override public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (focus) fullscreen();
    }
    @Override public boolean dispatchKeyEvent(KeyEvent event) {
        if (event.getKeyCode() == KeyEvent.KEYCODE_BACK) {
            if (event.getAction() == KeyEvent.ACTION_UP) onBackPressed();
            return true;
        }
        return super.dispatchKeyEvent(event);
    }
    @Override public void onBackPressed() {
        game.evaluateJavascript("window.pauseGame && pauseGame(true)", null);
    }
    @Override protected void onPause() {
        game.evaluateJavascript("window.pauseGame && pauseGame(true)", null);
        super.onPause();
        game.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        game.onResume();
    }
}
