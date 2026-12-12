package mx.com.morphiq.morfi;

import android.app.Activity;
import android.content.*;
import android.os.Bundle;
import android.view.*;

// Solo para los accesos desde dentro de Morfi. El flotante usa PetService directamente.
public final class Flight extends Activity {
    private Arcade arcade;
    static void launch(Context context,boolean maze) {
        context.startActivity(new Intent(context,Flight.class).putExtra("maze",maze));
    }
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().setDecorFitsSystemWindows(false);
        arcade=new Arcade(this,getIntent().getBooleanExtra("maze",false),false,this::finish);
        setContentView(arcade.field);
    }
    @Override public void onWindowFocusChanged(boolean gained) {
        super.onWindowFocusChanged(gained);
        if (gained) {
            WindowInsetsController c=getWindow().getInsetsController();
            c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            c.hide(WindowInsets.Type.systemBars());
        }
    }
    @Override protected void onResume() { super.onResume(); PetService.playing(true); arcade.resume(); }
    @Override protected void onPause() { arcade.stop(); PetService.playing(false); super.onPause(); }
}
