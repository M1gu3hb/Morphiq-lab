package mx.com.morphiq.morfi;

import android.content.Context;
import android.graphics.*;
import android.os.SystemClock;
import android.view.*;

// Misma pista 137×60, lente 81×51 y muelle del Switch de Before.
final class GlassToggle extends View {
    private final Paint brush=new Paint(Paint.ANTI_ALIAS_FLAG);
    private final RectF knob=new RectF();
    private final Tilt tilt;
    private float position,velocity,press,target,origin,initial;
    private boolean held,moved;
    private long last;
    GlassToggle(Context c,Tilt sensor) {
        super(c);
        tilt=sensor;
        target=position=tilt.enabled()?1:0;
        setEnabled(tilt.available());
        setClickable(true);
        describe();
    }
    private void describe() { setContentDescription(tilt.label()+(tilt.enabled()?" activo":" desactivado")); }
    private void commit(boolean on) {
        if (on!=tilt.enabled()) tilt.toggle();
        describe();
        target=on?1:0;
        held=false;
        invalidate();
    }
    @Override public boolean performClick() {
        super.performClick();
        commit(!tilt.enabled());
        return true;
    }
    @Override public boolean onTouchEvent(MotionEvent e) {
        if (!isEnabled()) return false;
        float unit=getWidth()/176f;
        switch(e.getActionMasked()) {
            case MotionEvent.ACTION_DOWN:
                held=true; moved=false; origin=e.getX(); initial=target; invalidate(); break;
            case MotionEvent.ACTION_MOVE:
                if (Math.abs(e.getX()-origin)>6*unit) moved=true;
                if (moved) target=Math.min(1,Math.max(0,initial+(e.getX()-origin)/(47*unit)));
                invalidate(); break;
            case MotionEvent.ACTION_UP:
                if (!moved) performClick(); else commit(target>.5f); break;
            case MotionEvent.ACTION_CANCEL: commit(tilt.enabled()); break;
        }
        return true;
    }
    @Override protected void onDraw(Canvas c) {
        long now=SystemClock.uptimeMillis();
        float elapsed=Math.min(.06f,(now-last)*.001f);
        last=now;
        float swell=held || Math.abs(position-target)>.08f?1:0;
        press+=(swell-press)*(1-(float)Math.exp(-elapsed*18));
        float omega=held?40:15;
        while(elapsed>0) {
            float dt=Math.min(.008f,elapsed);
            velocity+=((target-position)*omega*omega-velocity*omega*(held?2:1.4f))*dt;
            position+=velocity*dt;
            elapsed-=dt;
        }
        float unit=getWidth()/176f;
        c.translate((getWidth()-137*unit)/2,(getHeight()-60*unit)/2);
        c.scale(unit,unit);
        brush.setStyle(Paint.Style.FILL);
        brush.setColor(0x70727f96);
        c.drawRoundRect(0,0,137,60,30,30,brush);
        brush.setColor(0xff167aff);
        brush.setAlpha((int)(Math.min(1,Math.max(0,position))*255));
        c.drawRoundRect(0,0,137,60,30,30,brush);
        float cx=45+47*position,s=1+.55f*press;
        knob.set(cx-40.5f*s,30-25.5f*s,cx+40.5f*s,30+25.5f*s);
        brush.setColor(Color.WHITE);
        brush.setAlpha((int)(255-press*160));
        brush.setShader(new LinearGradient(0,knob.top,0,knob.bottom,0xffffffff,0xffe9ebef,Shader.TileMode.CLAMP));
        brush.setShadowLayer(7,0,3,0x49314465);
        c.drawRoundRect(knob,26*s,26*s,brush);
        brush.clearShadowLayer(); brush.setShader(null);
        brush.setStyle(Paint.Style.STROKE); brush.setStrokeWidth(2);
        brush.setColor(0xfaffffff);
        c.drawRoundRect(knob,26*s,26*s,brush);
        if (Math.abs(position-target)>.001f || Math.abs(velocity)>.01f || Math.abs(press-swell)>.01f)
            postInvalidateOnAnimation();
    }
}
