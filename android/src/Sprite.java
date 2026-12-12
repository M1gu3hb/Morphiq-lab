package mx.com.morphiq.morfi;

import android.content.Context;
import android.graphics.*;
import android.os.SystemClock;
import android.view.View;
import java.io.*;
import java.lang.ref.WeakReference;

// Cada acción ocupa dos filas de 36 cuadros en el atlas compartido con el lago.
final class Sprite extends View {
    static final int IDLE=0, WAVE=1, WALK=2, LOVE=3, GRUMPY=4, EAT=5, CODE=6,
        SLEEP=7, KICK=8, SWING=9, FLY=10, LAND=11, PRESENT=12, SOAR=13;
    private static WeakReference<Bitmap> cache = new WeakReference<>(null);
    private final Bitmap sheet;
    private final Rect src = new Rect(), dst = new Rect();
    private final Paint paint = new Paint();
    private long started = SystemClock.uptimeMillis();
    private int action = WAVE;
    float stride, tilt, stretch;
    long pressing;
    private final Paint ring=new Paint(Paint.ANTI_ALIAS_FLAG);
    int side=1;
    boolean controlled, rising;

    Sprite(Context context) {
        super(context);
        Bitmap data = cache.get();
        if (data==null) {
            try (InputStream in = context.getAssets().open("atlas.png")) {
                data = BitmapFactory.decodeStream(in);
            } catch (IOException e) { throw new IllegalStateException(e); }
            cache = new WeakReference<>(data);
        }
        sheet=data;
        paint.setFilterBitmap(false);
    }
    void play(int value) {
        rising=false;
        action=value;
        started=SystemClock.uptimeMillis();
        invalidate();
    }
    void standUp() {
        rising=true;
        started=SystemClock.uptimeMillis();
    }
    int action() { return action; }
    long elapsed() { return SystemClock.uptimeMillis()-started; }
    private int frame() {
        int n = (int)(elapsed()*18/1000);
        if (rising) return Math.max(0,16-n);
        if (action==WALK) return (int)(stride*12)%12;
        if (action==CODE || action==SLEEP) return n<72?n:18+(n-18)%54;
        if (action==PRESENT) return Math.min(10,n);
        if (action==LAND) return Math.min(8,n);
        return n%72;
    }
    @Override protected void onDraw(Canvas c) {
        if (!controlled && action!=IDLE && elapsed()>(action==LOVE?1500:2000)) play(IDLE);
        int n=frame(), row=action*2+n/36, col=n%36;
        src.set(col*80,row*98,col*80+80,row*98+98);
        int w=getWidth(), h=getHeight();
        dst.set(0,0,w,h);
        float t=SystemClock.uptimeMillis()*.001f;
        boolean resting=action==IDLE || action==SLEEP;
        float breath=resting ? (float)Math.sin(t*2.7f)*.013f : 0;
        float lean=resting ? (float)Math.sin(t*2.1f)*1.6f : 0;
        c.save();
        c.rotate(tilt+lean,w*.5f,h*.61f);
        c.scale(side*(1-stretch-breath),1+stretch+breath,w*.5f,h*.95f);
        c.drawBitmap(sheet,src,dst,paint);
        c.restore();
        if (pressing!=0) {
            float held=(SystemClock.uptimeMillis()-pressing)/(float)android.view.ViewConfiguration.getLongPressTimeout();
            if (held>.12f) {
                ring.setStyle(Paint.Style.STROKE);
                ring.setStrokeCap(Paint.Cap.ROUND);
                ring.setStrokeWidth(w*.034f);
                ring.setColor(0x881b295c);
                c.drawCircle(w*.5f,h*.51f,w*.46f,ring);
                ring.setColor(Color.WHITE);
                c.drawArc(w*.04f,h*.51f-w*.46f,w*.96f,h*.51f+w*.46f,-90,360*held,false,ring);
            }
        }
        if (!controlled) postInvalidateDelayed(40);
    }
}
