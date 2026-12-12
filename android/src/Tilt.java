package mx.com.morphiq.morfi;

import android.content.*;
import android.hardware.*;
import android.view.*;
import android.os.SystemClock;

// El giro rápido inclina la cabeza. La gravedad da la referencia estable para los pasos.
final class Tilt implements SensorEventListener {
    private final SensorManager manager;
    private final Sensor gyro, gravity;
    private final SharedPreferences prefs;
    private final View view;
    private boolean listening;
    final Balance balance=new Balance();
    private boolean maze;
    void maze(boolean on) { maze=on; listen(on); if (on) balance.center(); }
    float axis(boolean vertical) {
        Display d=view.getDisplay();
        if (d!=null) balance.orient(d.getRotation(),maze);
        return balance.axis(vertical,SystemClock.elapsedRealtimeNanos());
    }

    Tilt(View target) {
        view=target;
        Context c=target.getContext();
        prefs=c.getSharedPreferences("morfi",0);
        manager=c.getSystemService(SensorManager.class);
        gyro=manager.getDefaultSensor(Sensor.TYPE_GYROSCOPE);
        Sensor g=manager.getDefaultSensor(Sensor.TYPE_GRAVITY);
        gravity=g!=null?g:manager.getDefaultSensor(Sensor.TYPE_ACCELEROMETER);
    }
    boolean available() { return gyro!=null || gravity!=null; }
    String label() { return gyro!=null?"Giroscopio":"Inclinación"; }
    boolean enabled() { return available() && prefs.getBoolean("tilt",true); }
    void toggle() {
        prefs.edit().putBoolean("tilt",!enabled()).apply();
        listen(true);
    }
    void listen(boolean active) {
        boolean want=active && (maze?available():enabled());
        if (want==listening) return;
        listening=want;
        if (want) {
            if (gyro!=null) manager.registerListener(this,gyro,33000);
            if (gravity!=null) manager.registerListener(this,gravity,50000);
        } else {
            manager.unregisterListener(this);
            balance.clear();
        }
    }
    public void onAccuracyChanged(Sensor s,int accuracy) {}
    public void onSensorChanged(SensorEvent e) {
        Display display=view.getDisplay();
        if (!listening || display==null) return;
        balance.orient(display.getRotation(),maze);
        balance.sample(e.sensor==gyro,e.values[0],e.values[1],e.values[2],e.timestamp);
    }
}
