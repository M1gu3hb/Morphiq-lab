package mx.com.morphiq.morfi;

import android.content.*;
import android.hardware.*;
import android.view.*;

// El giro rápido inclina la cabeza. La gravedad da la referencia estable para los pasos.
final class Tilt implements SensorEventListener {
    private final SensorManager manager;
    private final Sensor gyro, gravity;
    private final SharedPreferences prefs;
    private final View view;
    private boolean listening;
    private float roll, twist;
    private long timestamp;
    float lean;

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
        boolean want=active && enabled();
        if (want==listening) return;
        listening=want;
        if (want) {
            if (gyro!=null) manager.registerListener(this,gyro,33000);
            if (gravity!=null) manager.registerListener(this,gravity,50000);
        } else {
            manager.unregisterListener(this);
            lean=roll=twist=0;
            timestamp=0;
        }
    }
    public void onAccuracyChanged(Sensor s,int accuracy) {}
    public void onSensorChanged(SensorEvent e) {
        Display display=view.getDisplay();
        if (!listening || display==null) return;
        int orientation=display.getRotation();
        float x=e.values[0], y=e.values[1];
        if (e.sensor.getType()==Sensor.TYPE_GYROSCOPE) {
            float dt=timestamp==0?0:Math.min(.1f,(e.timestamp-timestamp)*1e-9f);
            timestamp=e.timestamp;
            float side=orientation==Surface.ROTATION_90?-x:orientation==Surface.ROTATION_180?-y:orientation==Surface.ROTATION_270?x:y;
            twist=twist*(float)Math.exp(-dt*4)+dt*(side-e.values[2])*2.4f;
        } else {
            float axis=orientation==Surface.ROTATION_90?-y:orientation==Surface.ROTATION_180?x:orientation==Surface.ROTATION_270?y:-x;
            roll+=.21f*(axis/5f-roll);
        }
        float value=Math.max(-1,Math.min(1,roll+twist));
        lean=Math.abs(value)<.09f?0:value;
    }
}
