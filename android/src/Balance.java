package mx.com.morphiq.morfi;

// Las muestras de gravedad y velocidad angular caducan por separado.
final class Balance {
    private long gravityAt, gyroAt;
    private float roll, pitch, twist, nod, zeroX, zeroY;
    private boolean capture, released=true;
    private int rotation=-1;
    private static float limit(float v) { return Math.max(-1,Math.min(1,v)); }
    void clear() {
        roll=pitch=twist=nod=zeroX=zeroY=0;
        gravityAt=gyroAt=0;
    }
    void orient(int value,boolean maze) {
        if (rotation==value) return;
        clear();
        rotation=value;
        capture=maze;
        released=true;
    }
    void center() {
        capture=gravityAt==0;
        zeroX=roll; zeroY=pitch;
        twist=nod=0;
    }
    void release() { released=false; twist=nod=0; }
    void sample(boolean gyro,float x,float y,float z,long time) {
        if (!Float.isFinite(x+y+z)) return;
        float a=rotation==1?-y:rotation==2?-x:rotation==3?y:x;
        float b=rotation==1?x:rotation==2?-y:rotation==3?-x:y;
        if (gyro) {
            float dt=(time-gyroAt)*1e-9f;
            if (gyroAt==0 || dt>.35f || dt<=0) { twist=nod=0; dt=0; }
            gyroAt=time;
            float fade=(float)Math.exp(-dt*5);
            twist=limit(twist*fade+dt*(b-z)*1.9f);
            nod=limit(nod*fade-dt*a*1.6f);
        } else {
            float f=gravityAt==0 || time-gravityAt>400000000L?1:.23f;
            gravityAt=time;
            roll+=f*(-a/5-roll);
            float angle=(float)Math.atan2(b,z);
            // La referencia se toma al empezar el laberinto, incluso en vertical.
            float delta=angle-pitch;
            pitch+=f*(float)Math.atan2(Math.sin(delta),Math.cos(delta));
            if (capture) center();
        }
    }
    private float fresh(long last,long now) {
        return last==0?0:Math.max(0,Math.min(1,(550000000L-(now-last))/250000000f));
    }
    float axis(boolean vertical,long time) {
        float value=vertical?(pitch-zeroY)*2.25f:roll-zeroX;
        float v=limit(value*fresh(gravityAt,time)+(vertical?nod:twist)*fresh(gyroAt,time));
        if (!released && !vertical) {
            if (Math.abs(v)<.2f) released=true;
            return 0;
        }
        return Math.abs(v)<.09f?0:v;
    }
}
