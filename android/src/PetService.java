package mx.com.morphiq.morfi;

import android.app.*;
import android.content.*;
import android.content.pm.ServiceInfo;
import android.graphics.*;
import android.graphics.drawable.Icon;
import android.os.*;
import android.provider.Settings;
import android.view.*;
import android.widget.Toast;
import static android.view.WindowManager.LayoutParams.*;

public final class PetService extends Service {
    static final String CHANNEL="floating";
    static boolean running;
    private static PetService instance;
    // El juego sustituye temporalmente la ventana flotante, sin terminar su sesión.
    static void playing(boolean playing) {
        PetService s=instance;
        if (s==null) return;
        s.pet.setVisibility(playing?View.INVISIBLE:View.VISIBLE);
        s.motion.active(!playing);
    }
    private Backdrop backdrop;
    static Backdrop glass() { return instance==null?null:instance.backdrop; }
    private void endGlass() {
        if (backdrop==null) return;
        Backdrop old=backdrop;
        backdrop=null;
        if (motion!=null) motion.dismiss();
        old.close();
        if (running) foreground(false);
    }
    private void foreground(boolean sharing) {
        int type=Build.VERSION.SDK_INT>=34?ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE:0;
        if (sharing) type|=ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PROJECTION;
        startForeground(42,notification(sharing),type);
    }
    private Arcade arcade;
    private final BroadcastReceiver screen=new BroadcastReceiver() {
        public void onReceive(Context c,Intent i) {
            if (Intent.ACTION_SCREEN_OFF.equals(i.getAction())) {
                endGlass();
                motion.active(false);
                if (arcade!=null) { arcade.stop(); arcade.field.setVisibility(View.INVISIBLE); }
            } else if (arcade!=null) {
                arcade.field.setVisibility(View.VISIBLE);
                arcade.resume();
            }
        }
    };
    static void game(boolean maze) {
        PetService s=instance;
        if (s==null || s.arcade!=null) return;
        s.arcade=new Arcade(s.pet.getContext(),maze,true,s::exitGame);
        WindowManager.LayoutParams p=new WindowManager.LayoutParams(-1,-1,TYPE_APPLICATION_OVERLAY,
            FLAG_NOT_FOCUSABLE|FLAG_ALT_FOCUSABLE_IM|FLAG_HARDWARE_ACCELERATED,PixelFormat.TRANSLUCENT);
        p.setTitle("Morfi · "+(maze?"Laberinto":"Vuelo"));
        p.softInputMode=SOFT_INPUT_ADJUST_RESIZE;
        p.setFitInsetsTypes(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
        playing(true);
        try {
            s.windows.addView(s.arcade.field,p);
            s.arcade.resume();
        } catch (SecurityException | WindowManager.BadTokenException ex) { s.exitGame(); }
    }
    private void exitGame() {
        if (arcade==null) return;
        Arcade previous=arcade;
        arcade=null;
        previous.stop();
        if (previous.field.isAttachedToWindow()) windows.removeViewImmediate(previous.field);
        if (running) playing(false);
    }
    private WindowManager windows;
    private WindowManager.LayoutParams params;
    private Sprite pet;
    private Motion motion;
    private long lastCheck;
    private final Handler main=new Handler(Looper.getMainLooper());
    private final AppOpsManager.OnOpChangedListener access=(op,pkg) ->
        main.post(() -> { if (!Settings.canDrawOverlays(this)) stopSelf(); });

    static void createChannel(Context c) {
        NotificationChannel channel=new NotificationChannel(CHANNEL,"Morfi flotante",NotificationManager.IMPORTANCE_LOW);
        channel.setShowBadge(false);
        c.getSystemService(NotificationManager.class).createNotificationChannel(channel);
    }
    private Notification notification(boolean sharing) {
        createChannel(this);
        int flags=PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        PendingIntent open=PendingIntent.getActivity(this,1,new Intent(this,MainActivity.class),flags);
        PendingIntent stop=PendingIntent.getService(this,2,new Intent(this,PetService.class).setAction("stop"),flags);
        return new Notification.Builder(this,CHANNEL)
            .setSmallIcon(R.drawable.notice).setContentTitle("Morfi está contigo")
            .setContentText(sharing?"Refracción activa · Compartiendo pantalla":"Mantén pulsado a Morfi para ver el menú.")
            .setContentIntent(open).setOngoing(true).setOnlyAlertOnce(true)
            .addAction(new Notification.Action.Builder(Icon.createWithResource(this,R.drawable.notice),"Ocultar",stop).build())
            .build();
    }
    @Override public IBinder onBind(Intent intent) { return null; }
    @Override public int onStartCommand(Intent intent,int flags,int id) {
        if (intent==null || "stop".equals(intent.getAction()) || !Settings.canDrawOverlays(this)) {
            stopSelf();
            return START_NOT_STICKY;
        }
        if ("endGlass".equals(intent.getAction())) { endGlass(); if (!running) stopSelf(); return START_NOT_STICKY; }
        Intent consent=intent.getParcelableExtra("consent");
        try {
            if (!running) { foreground(false); show(); }
            if (consent!=null && backdrop==null) {
                try {
                    foreground(true);
                    backdrop=new Backdrop(this,consent,this::endGlass);
                } catch (RuntimeException error) {
                    foreground(false);
                    Toast.makeText(this,"Android no permitió la refracción",Toast.LENGTH_SHORT).show();
                }
            }
        } catch (SecurityException | WindowManager.BadTokenException | IllegalStateException e) {
            Toast.makeText(this,"Android no permitió mostrar a Morfi. Revisa sus permisos.",Toast.LENGTH_LONG).show();
            stopSelf();
        }
        return START_NOT_STICKY;
    }
    private void show() {
        Context context=createDisplayContext(getSystemService(android.hardware.display.DisplayManager.class)
                .getDisplay(Display.DEFAULT_DISPLAY)).createWindowContext(TYPE_APPLICATION_OVERLAY,null);
        windows=context.getSystemService(WindowManager.class);
        pet=new Sprite(context);
        pet.setContentDescription("Morfi. Toca o arrastra. Mantén pulsado para abrir el menú.");
        int unit=Math.round(96*getResources().getDisplayMetrics().density);
        motion=new Motion(pet,unit,true,this::stopSelf);
        params=new WindowManager.LayoutParams(unit,Math.round(unit*1.225f),TYPE_APPLICATION_OVERLAY,
            FLAG_NOT_FOCUSABLE | FLAG_NOT_TOUCH_MODAL | FLAG_ALT_FOCUSABLE_IM,PixelFormat.TRANSLUCENT);
        params.setTitle("Morfi");
        params.gravity=Gravity.LEFT | Gravity.BOTTOM;
        params.softInputMode=SOFT_INPUT_ADJUST_RESIZE;
        // Android coloca la ventana encima del borde del IME y conserva el foco de la otra app.
        params.setFitInsetsTypes(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
        pet.setOnApplyWindowInsetsListener((v,insets) -> {
            bounds(insets);
            return insets;
        });
        bounds(windows.getCurrentWindowMetrics().getWindowInsets());
        motion.x=motion.screenW*.78f;
        params.x=Math.round(motion.x);
        windows.addView(pet,params);
        getSystemService(AppOpsManager.class).startWatchingMode(AppOpsManager.OPSTR_SYSTEM_ALERT_WINDOW,getPackageName(),access);
        IntentFilter filter=new IntentFilter(Intent.ACTION_SCREEN_OFF);
        filter.addAction(Intent.ACTION_SCREEN_ON);
        registerReceiver(screen,filter);
        running=true;
        instance=this;
        motion.active(true);
        pet.postOnAnimation(tick);
    }
    private void bounds(WindowInsets i) {
        WindowMetrics m=windows.getCurrentWindowMetrics();
        Insets bars=m.getWindowInsets().getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout());
        int screenW=Math.max(0,m.getBounds().width()-bars.left-bars.right-params.width);
        boolean visible=i.isVisible(WindowInsets.Type.ime());
        int keyboardHeight=visible ? Math.max(0,i.getInsets(WindowInsets.Type.ime()).bottom-bars.bottom) : 0;
        int screenH=Math.max(0,m.getBounds().height()-bars.top-bars.bottom-keyboardHeight-params.height);
        motion.bounds(screenW,screenH,visible);
    }
    @Override public void onConfigurationChanged(android.content.res.Configuration c) {
        super.onConfigurationChanged(c);
        if (running) { motion.dismiss(); bounds(windows.getCurrentWindowMetrics().getWindowInsets()); }
    }
    private final Runnable tick=new Runnable() {
        public void run() {
            if (!running) return;
            long now=SystemClock.uptimeMillis();
            if (!pet.isShown() || pet.getDisplay()==null || pet.getDisplay().getState()!=Display.STATE_ON) {
                motion.tilt.listen(false);
                pet.postDelayed(this,750);
                return;
            }
            if (now-lastCheck>=1200) {
                if (!Settings.canDrawOverlays(PetService.this)) { stopSelf(); return; }
                lastCheck=now;
                motion.tilt.listen(true);
            }
            motion.advance(now);
            int px=Math.round(motion.x),py=Math.round(motion.y);
            if (params.x!=px || params.y!=py) {
                params.x=px; params.y=py;
                try { windows.updateViewLayout(pet,params); }
                catch (IllegalArgumentException | SecurityException e) { stopSelf(); return; }
            }
            if (Math.abs(motion.tilt.axis(false))>.1f || motion.touching || pet.action()==Sprite.FLY || pet.action()==Sprite.WALK) pet.postOnAnimation(this);
            else pet.postDelayed(this,48);
        }
    };
    @Override public void onDestroy() {
        if (running) unregisterReceiver(screen);
        instance=null;
        exitGame();
        running=false;
        endGlass();
        main.removeCallbacksAndMessages(null);
        getSystemService(AppOpsManager.class).stopWatchingMode(access);
        if (motion!=null) motion.close();
        if (pet!=null) {
            pet.removeCallbacks(tick);
            if (pet.isAttachedToWindow()) windows.removeViewImmediate(pet);
        }
        stopForeground(STOP_FOREGROUND_REMOVE);
        super.onDestroy();
    }
}
