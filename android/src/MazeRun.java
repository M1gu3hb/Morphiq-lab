package mx.com.morphiq.morfi;

import java.util.Random;

// El recorrido se mide en fracciones de pantalla. Cada cruce tiene una salida
// y una rama corta. El borde de abajo es el único punto de eliminación.
final class MazeRun extends Run {
    static final float SPACE=.246f, HALF=.161f, THICK=.021f, BRANCH=.096f;
    static final int GEM=0, SHIELD=1, ICE=2;
    static final class Row {
        float y,gap,post,prize;
        boolean passed,collected;
        int type;
    }
    final Row[] rows={new Row(),new Row(),new Row(),new Row(),new Row(),new Row()};
    private final Random random=new Random();
    private int index,lane;
    float inputX,inputY,vx,shield,ice,rx=.064f,ry=.032f;
    void aspect(float ratio) {
        rx=Math.min(.064f,.038f/ratio);
        ry=Math.min(.038f,.064f*ratio);
    }
    private void place(Row row,float top) {
        if (index>0) lane=lane==1?(random.nextBoolean()?0:2):1;
        row.y=top;
        row.gap=.215f+.285f*lane;
        row.post=lane==0?.71f:lane==2?.29f:random.nextBoolean()?.18f:.82f;
        row.prize=row.gap;
        row.type=index%6==1?SHIELD:index%6==4?ICE:GEM;
        row.passed=row.collected=false;
        index++;
    }
    void tap() {
        if (state==PAUSED) { state=RUNNING; return; }
        if (state==RUNNING) return;
        state=RUNNING;
        x=.5f; y=.34f;
        vx=velocity=age=ice=shield=0;
        score=index=0; lane=1;
        for (int i=0;i<rows.length;i++) place(rows[i],-i*SPACE);
    }
    private static float limit(float value,float low,float high) { return Math.max(low,Math.min(high,value)); }
    void advance(float dt) {
        while (state==RUNNING && dt>0) {
            float h=Math.min(dt,1/120f);
            dt-=h;
            age+=h;
            shield=Math.max(0,shield-h); ice=Math.max(0,ice-h);
            float scroll=Math.min(.215f,.119f+score*.0018f)*(ice>0?.44f:1)*h;
            vx+=(limit(inputX,-1,1)*.94f-vx)*h*9;
            velocity+=(limit(inputY,-1,1)*.57f-velocity)*h*9;
            x=limit(x+vx*h,rx,1-rx);
            y=limit(y+velocity*h,.11f,1-ry);
            for (Row r:rows) {
                r.y+=scroll;
                if (r.y>1.16f) place(r,r.y-rows.length*SPACE);
                if (!r.collected && Math.abs(x-r.prize)<rx+.032f && Math.abs(y-r.y-.054f)<ry+.018f) {
                    r.collected=true;
                    if (r.type==SHIELD) shield=4.5f;
                    else if (r.type==ICE) ice=5;
                    else score+=2;
                }
                if (shield<=0) {
                    // Resolver por el eje de menor penetración evita atravesar esquinas.
                    wall(0,r.gap-HALF,r.y-THICK/2,r.y+THICK/2);
                    wall(r.gap+HALF,1,r.y-THICK/2,r.y+THICK/2);
                    wall(r.post-.018f,r.post+.018f,r.y,r.y+BRANCH);
                }
                if (!r.passed && r.y>y+ry+THICK/2) { score++; r.passed=true; }
            }
            if (y>1-ry) state=LOST;
        }
    }
    private void wall(float l,float r,float t,float b) {
        float dx=limit(x,l,r)-x,dy=limit(y,t,b)-y;
        if (Math.abs(dx)>=rx || Math.abs(dy)>=ry) return;
        if (rx-Math.abs(dx)<ry-Math.abs(dy) && dx!=0) {
            x=dx>0?l-rx:r+rx; vx=0;
        } else {
            y=y<(t+b)/2?t-ry:b+ry;
            velocity=0;
        }
    }
}
