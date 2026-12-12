package mx.com.morphiq.morfi;

import android.app.*;
import android.content.*;
import android.graphics.*;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.*;
import android.provider.Settings;
import android.util.TypedValue;
import android.view.*;
import android.widget.*;
import java.io.IOException;

public final class MainActivity extends Activity {
    private static final int INK = 0xff161e3d, BLUE = 0xff194dcc, CREAM = 0xfffff9e4;
    private Motion preview;
    private final Runnable animatePreview=new Runnable() {
        public void run() {
            preview.advance(SystemClock.uptimeMillis());
            handler.postDelayed(this,42);
        }
    };
    private TextView overlay, alerts, toggle, notice, glass;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private final Runnable monitor = new Runnable() {
        public void run() {
            refresh();
            handler.postDelayed(this, 850);
        }
    };

    private int dp(int v) { return Math.round(v * getResources().getDisplayMetrics().density); }
    private GradientDrawable panel(int color) {
        GradientDrawable g = new GradientDrawable();
        g.setColor(color);
        g.setCornerRadius(dp(13));
        g.setStroke(dp(2), INK);
        return g;
    }
    private TextView label(LinearLayout column, String text, int size, boolean bold) {
        TextView view = new TextView(this);
        view.setText(text);
        view.setTextColor(INK);
        view.setTextSize(TypedValue.COMPLEX_UNIT_SP, size);
        view.setTypeface(Typeface.DEFAULT, bold ? Typeface.BOLD : Typeface.NORMAL);
        view.setGravity(Gravity.CENTER);
        view.setLineSpacing(dp(2),1);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1,-2);
        lp.topMargin = dp(9);
        column.addView(view, lp);
        return view;
    }
    private TextView button(LinearLayout column, String text, Runnable action) {
        Button button = new Button(this);
        button.setAllCaps(false);
        button.setText(text);
        button.setTextSize(15);
        button.setTextColor(INK);
        button.setTypeface(Typeface.DEFAULT_BOLD);
        button.setBackground(panel(Color.WHITE));
        button.setPadding(dp(8),dp(10),dp(8),dp(10));
        button.setMinHeight(dp(48));
        button.setOnClickListener(v -> action.run());
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1,-2);
        lp.topMargin = dp(11);
        column.addView(button,lp);
        return button;
    }

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setDecorFitsSystemWindows(false);
        PetService.createChannel(this);
        FrameLayout root = new FrameLayout(this);
        ImageView lake = new ImageView(this);
        lake.setScaleType(ImageView.ScaleType.CENTER_CROP);
        try (java.io.InputStream in = getAssets().open("pet/assets/lake-mobile.png")) {
            lake.setImageBitmap(BitmapFactory.decodeStream(in));
        } catch (IOException ignored) {}
        root.addView(lake);
        ScrollView scroll = new ScrollView(this);
        scroll.setFillViewport(true);
        scroll.setOnApplyWindowInsetsListener((v,i) -> {
            Insets b = i.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
            v.setPadding(b.left+dp(14),b.top+dp(16),b.right+dp(14),b.bottom+dp(20));
            return i;
        });
        root.addView(scroll);
        LinearLayout content = new LinearLayout(this);
        content.setOrientation(LinearLayout.VERTICAL);
        content.setGravity(Gravity.CENTER);
        scroll.addView(content);
        ImageView title = new ImageView(this);
        title.setImageResource(R.drawable.title);
        title.setContentDescription("Morfi");
        content.addView(title,dp(128),dp(33));
        Sprite hero = new Sprite(this);
        int size = getResources().getConfiguration().screenHeightDp<660 ? 76 : 100;
        content.addView(hero,dp(size),dp(size*98/80));
        preview=new Motion(hero,dp(size),false,this::toggle);
        hero.setOnClickListener(v -> preview.play(Sprite.LOVE,1500));
        hero.setContentDescription("Morfi. Mantén pulsado para abrir su menú.");
        LinearLayout card = new LinearLayout(this);
        card.setOrientation(LinearLayout.VERTICAL);
        card.setPadding(dp(14),dp(6),dp(14),dp(16));
        card.setBackground(panel(CREAM));
        content.addView(card,Math.min(dp(410),getResources().getDisplayMetrics().widthPixels-dp(36)),-2);
        label(card,"Morfi en tu pantalla",19,true);
        label(card,"Mantén pulsado a Morfi para jugar o ajustar el giroscopio.",14,false);
        overlay = button(card,"",this::overlaySettings);
        alerts = button(card,"",this::notificationSettings);
        notice = label(card,"",13,false);
        toggle = button(card,"",this::toggle);
        toggle.setBackground(panel(BLUE));
        toggle.setTextColor(Color.WHITE);
        button(card,"Vuelo de Morfi",()->Flight.launch(this,false));
        button(card,"Jugar en el lago",() -> {
            stopService(service());
            startActivity(new Intent(this,Lake.class));
        });
        glass=button(card,"Refracción sobre apps",this::share);
        setContentView(root);
    }
    private Intent service() { return new Intent(this,PetService.class); }
    private void overlaySettings() {
        try {
            startActivity(new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:"+getPackageName())));
        } catch (ActivityNotFoundException e) {
            startActivity(new Intent(Settings.ACTION_SETTINGS));
        }
    }
    private void notificationSettings() {
        if (Build.VERSION.SDK_INT>=33 && !notifications() &&
            !getPreferences(0).getBoolean("asked",false)) {
            getPreferences(0).edit().putBoolean("asked",true).apply();
            requestPermissions(new String[]{android.Manifest.permission.POST_NOTIFICATIONS},1);
        } else {
            startActivity(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS)
                .putExtra(Settings.EXTRA_APP_PACKAGE,getPackageName()));
        }
    }
    private boolean notifications() {
        NotificationManager nm = getSystemService(NotificationManager.class);
        NotificationChannel channel = nm.getNotificationChannel(PetService.CHANNEL);
        return nm.areNotificationsEnabled() && channel != null && channel.getImportance()!=NotificationManager.IMPORTANCE_NONE;
    }
    private void toggle() {
        if (PetService.running) stopService(service());
        else if (!Settings.canDrawOverlays(this)) overlaySettings();
        else {
            try {
                startForegroundService(service());
                moveTaskToBack(true);
            } catch (IllegalStateException | SecurityException e) {
                Toast.makeText(this,"No se pudo iniciar. Revisa los permisos de Morfi.",Toast.LENGTH_LONG).show();
            }
        }
    }
    private void share() {
        if (PetService.glass()!=null) { startService(service().setAction("endGlass")); return; }
        if (!Settings.canDrawOverlays(this)) { overlaySettings(); return; }
        new AlertDialog.Builder(this).setTitle("Refracción sobre otras apps")
            .setMessage("Android te pedirá compartir la pantalla. Morfi iniciará el modo flotante y tomará una imagen al abrir el menú para refractar el fondo. Solo usa el área del menú, sin guardar ni enviar imágenes. La sesión sigue activa hasta que la detengas o apagues la pantalla. También puedes jugar sin compartir.")
            .setNegativeButton("Cancelar",null)
            .setPositiveButton("Continuar",(d,id)->{
                android.media.projection.MediaProjectionManager pm=getSystemService(android.media.projection.MediaProjectionManager.class);
                Intent ask=Build.VERSION.SDK_INT>=34?
                    pm.createScreenCaptureIntent(android.media.projection.MediaProjectionConfig.createConfigForDefaultDisplay()):
                    pm.createScreenCaptureIntent();
                startActivityForResult(ask,89);
            }).show();
    }
    @Override protected void onActivityResult(int request,int result,Intent data) {
        super.onActivityResult(request,result,data);
        if (request==89 && result==RESULT_OK && data!=null && Settings.canDrawOverlays(this)) {
            startForegroundService(service().putExtra("consent",data));
            moveTaskToBack(true);
        }
    }
    private void refresh() {
        String caption=PetService.glass()==null?"Refracción sobre apps":"Dejar de compartir pantalla";
        if (!caption.contentEquals(glass.getText())) glass.setText(caption);
        boolean ok = Settings.canDrawOverlays(this);
        boolean n = notifications();
        status(overlay, "Sobre otras apps",ok);
        status(alerts, "Avisos opcionales",n);
        String text = !ok ? "En Ajustes, selecciona Morfi y permite que aparezca sobre otras apps. Luego vuelve aquí."
            : !n ? "Los avisos son opcionales. Puedes ocultarme desde el menú de mi mano."
            : "Arrástrame o inclina el teléfono. La refracción sobre otras apps es opcional.";
        if (!text.contentEquals(notice.getText())) notice.setText(text);
        String action = PetService.running ? "Ocultar a Morfi" : ok ? "Iniciar Morfi flotante" : "Activar permiso en Ajustes";
        if (!action.contentEquals(toggle.getText())) toggle.setText(action);
    }
    private void status(TextView button, String title, boolean enabled) {
        String text = title + (enabled ? "  ·  Activo" : "  ·  Inactivo");
        if (!text.contentEquals(button.getText())) {
            button.setText(text);
            button.setBackground(panel(enabled ? 0xffc1f3bd : 0xffffe6ab));
        }
    }
    @Override protected void onResume() { super.onResume(); preview.active(true); animatePreview.run(); monitor.run(); }
    @Override protected void onPause() { handler.removeCallbacks(monitor); handler.removeCallbacks(animatePreview); preview.active(false); super.onPause(); }
}
