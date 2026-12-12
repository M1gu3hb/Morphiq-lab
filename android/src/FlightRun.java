package mx.com.morphiq.morfi;

import java.util.Random;

// Unidades de altura de pantalla. El tamaño físico del teléfono no afecta al salto.
final class FlightRun {
    static final int READY=0, RUNNING=1, PAUSED=2, LOST=3;
    static final float RADIUS=.031f, WIDTH=.078f;
    static final class Gate {
        float x,mid,gap;
        boolean passed;
    }
    final Gate[] gates={new Gate(),new Gate(),new Gate(),new Gate(),new Gate(),new Gate()};
    private final Random random=new Random();
    private float previous;
    float y=.5f,velocity,age;
    int score,state=READY;

    void tap() {
        if (state==PAUSED) { state=RUNNING; return; }
        if (state!=RUNNING) {
            state=RUNNING;
            score=0; age=0; y=.5f;
            previous=.45f;
            for (int i=0;i<gates.length;i++) place(gates[i],.4f+i*.414f,i==0);
        }
        velocity=-.49f;
    }
    private void place(Gate g,float x,boolean first) {
        g.x=x;
        if (!first) previous=Math.max(.27f,Math.min(.73f,previous+(random.nextFloat()-.5f)*.39f));
        g.mid=previous;
        g.gap=Math.max(.24f,.315f-score*.003f);
        g.passed=false;
    }
    void advance(float dt) {
        while (state==RUNNING && dt>0) {
            float step=Math.min(dt,1/120f);
            dt-=step;
            age+=step;
            velocity+=step*1.58f;
            y+=velocity*step;
            if (y<RADIUS || y>1-RADIUS) { state=LOST; return; }
            for (Gate gate:gates) {
                gate.x-=step*Math.min(.405f,.275f+.005f*score);
                if (Math.abs(gate.x)<WIDTH/2+RADIUS*.76f && Math.abs(y-gate.mid)+RADIUS>gate.gap/2) {
                    state=LOST;
                    return;
                }
                if (!gate.passed && gate.x < -WIDTH/2-RADIUS) { score++; gate.passed=true; }
                if (gate.x<-.82f) place(gate,gate.x+gates.length*.414f,false);
            }
        }
    }
}
