package mx.com.morphiq.morfi;

import android.os.*;
import android.view.*;

// Coordenadas relativas al suelo, compartidas por el lago y la ventana flotante.
final class Motion {
    final Sprite pet;
    final Tilt tilt;
    HandMenu menu;
    private boolean consumed, steering;
    private final Runnable deactivate;
    private final boolean floating;
    int screenW,screenH,unit;
    float x,y;
    private float vx,vy,target,spin,squash,speed;
    boolean touching,dragging,keyboard;
    private long last,until,downAt,lastTap;
    private int taps;
    private float originX,originY,downX,downY;
    private VelocityTracker tracker;
    private final Handler main=new Handler(Looper.getMainLooper());
    private final Runnable reveal=this::showMenu;
    private void showMenu() {
        if (!touching || dragging || !pet.isAttachedToWindow()) return;
        consumed=true;
        pet.pressing=0;
        pet.performHapticFeedback(HapticFeedbackConstants.LONG_PRESS);
        pet.side=x>screenW*.5f?-1:1;
        pet.stretch=pet.tilt=spin=squash=0;
        play(Sprite.PRESENT,3000);
        menu=new HandMenu(pet,tilt,floating,deactivate,()->{
            menu=null;
            if (y>0) play(Sprite.FLY,0);
            else rest();
        });
        menu.open();
    }
    void dismiss() {
        main.removeCallbacks(reveal);
        pet.pressing=0;
        if (menu!=null) menu.cancel();
    }
    void active(boolean value) {
        tilt.listen(value);
        if (!value) {
            dismiss();
            if (tracker!=null) tracker.recycle();
            tracker=null;
            touching=dragging=false;
            if (pet.action()==Sprite.SWING) play(Sprite.FLY,0);
        }
    }

    Motion(Sprite view, int size, boolean overlay, Runnable onHide) {
        pet=view;
        unit=size;
        tilt=new Tilt(view);
        floating=overlay;
        deactivate=onHide;
        pet.controlled=true;
        pet.setOnTouchListener(this::touch);
        play(Sprite.WAVE,2000);
    }
    void bounds(int width,int height,boolean visible) {
        screenW=Math.max(0,width);
        screenH=Math.max(0,height);
        x=clamp(x,0,screenW);
        y=clamp(y,0,screenH);
        target=clamp(target,0,screenW);
        if (keyboard!=visible) {
            keyboard=visible;
            if (!touching) {
                y=vx=vy=speed=0;
                if (!keyboard && pet.action()==Sprite.CODE) standUp();
                else play(keyboard ? Sprite.CODE : Sprite.WAVE,2000);
            }
        }
    }
    private static float clamp(float a,float min,float max) { return Math.max(min,Math.min(max,a)); }
    void play(int action,long length) {
        pet.play(action);
        until=SystemClock.uptimeMillis()+length;
    }
    void standUp() {
        pet.standUp();
        until=SystemClock.uptimeMillis()+920;
    }
    void rest() {
        speed=0;
        play(keyboard ? Sprite.CODE : Sprite.IDLE,3000+(int)(Math.random()*4300));
    }
    void walk(float where) {
        target=clamp(where,0,screenW);
        speed=0;
        play(Sprite.WALK,0);
    }
    private void wander() {
        if (keyboard) { rest(); return; }
        double choice=Math.random();
        if (choice<.56) walk(x<screenW*.5f ? screenW*.91f : screenW*.09f);
        else if (choice<.68) play(Sprite.EAT,2500);
        else if (choice<.81) play(Sprite.WAVE,2000);
        else play(choice<.9?Sprite.SLEEP:Sprite.CODE,6500);
    }
    private void physics(float dt) {
        if (menu!=null) return;
        int a=pet.action();
        float lean=tilt.axis(false);
        if (steering && a!=Sprite.WALK) steering=false;
        if (!touching && !keyboard && (a==Sprite.IDLE || a==Sprite.WALK)) {
            if (Math.abs(lean)>(steering?.22f:.32f)) {
                steering=true;
                target=lean>0?screenW:0;
                if (a==Sprite.IDLE && Math.abs(target-x)>unit*.025f) {
                    walk(target);
                    a=Sprite.WALK;
                }
            } else if (steering) {
                steering=false;
                if (a==Sprite.WALK) target=clamp(x+speed*.08f,0,screenW);
            }
        }
        boolean air=a==Sprite.SWING || a==Sprite.FLY;
        float angle=air ? clamp(vx/unit*5,-17,17) : a==Sprite.WALK ? speed/unit*5 : 0;
        if (!touching) angle+=lean*(air?6:11);
        spin+=((angle-pet.tilt)*145-spin*16)*dt;
        pet.tilt+=spin*dt;
        squash+=(-pet.stretch*190 - squash*17)*dt;
        pet.stretch+=squash*dt;
        if (touching) return;
        if (a==Sprite.FLY) {
            vx+=lean*unit*3*dt;
            vy-=unit*7.8f*dt;
            vx*=Math.exp(-.32*dt);
            x+=vx*dt; y+=vy*dt;
            if (x<0 || x>screenW) { x=clamp(x,0,screenW); vx*=-.62f; }
            if (y>screenH) { y=screenH; vy=-Math.abs(vy)*.35f; }
            if (y<=0) {
                y=0;
                squash=-Math.min(1.7f,Math.abs(vy)/unit*.4f);
                if (vy < -unit*2.1f) { vy*=-.33f; vx*=.58f; }
                else { vx=vy=0; play(Sprite.LAND,490); }
            }
        } else if (a==Sprite.WALK) {
            float cap=unit*(steering?.4f+.9f*Math.abs(lean):.9f);
            float desired=clamp((target-x)*8,-cap,cap);
            speed+=(desired-speed)*(1-Math.exp(-dt*12));
            x=clamp(x+speed*dt,0,screenW);
            pet.stride+=Math.abs(speed*dt)/(unit*.525f);
            pet.side=speed<0?-1:1;
            if (Math.abs(x-target)<unit*.02f && Math.abs(speed)<unit*.12f) rest();
        } else if (SystemClock.uptimeMillis()>=until) {
            if (a==Sprite.IDLE) wander();
            else if (a==Sprite.GRUMPY && !keyboard) walk(x<screenW/2f ? screenW : 0);
            else if (keyboard && a==Sprite.CODE) until=Long.MAX_VALUE;
            else if ((a==Sprite.CODE || a==Sprite.SLEEP) && !pet.rising) standUp();
            else rest();
        }
    }
    float advance(long now) {
        float dt=Math.min(.08f,(now-last)/1000f);
        last=now;
        int n=Math.max(1,(int)Math.ceil(dt*90));
        for (int i=0;i<n;i++) physics(dt/n);
        pet.invalidate();
        return dt;
    }
    void close() {
        active(false);
        main.removeCallbacksAndMessages(null);
    }
    private boolean touch(View view, MotionEvent e) {
        float rx=e.getRawX(), ry=e.getRawY();
        int type=e.getActionMasked();
        if (type==MotionEvent.ACTION_DOWN) {
            if (menu!=null) return true;
            touching=true; dragging=consumed=steering=false;
            pet.pressing=e.getEventTime();
            originX=x; originY=y; downX=rx; downY=ry;
            downAt=e.getEventTime();
            vx=vy=0;
            tracker=VelocityTracker.obtain();
            main.postAtTime(reveal,downAt+ViewConfiguration.getLongPressTimeout());
        }
        if (!touching) return true;
        // VelocityTracker necesita las coordenadas físicas porque la ventana se desplaza con el dedo.
        MotionEvent raw=MotionEvent.obtain(e);
        raw.setLocation(rx,ry);
        tracker.addMovement(raw);
        raw.recycle();
        if (!consumed && type==MotionEvent.ACTION_MOVE) {
            if (!dragging && Math.hypot(rx-downX,ry-downY)>unit*.06) {
                dragging=true;
                tilt.balance.release();
                pet.pressing=0; main.removeCallbacks(reveal);
                play(Sprite.SWING,0);
            }
            if (dragging) {
                x=clamp(originX+rx-downX,0,screenW);
                y=clamp(originY-ry+downY,0,screenH);
                tracker.computeCurrentVelocity(1000,unit*5);
                vx=tracker.getXVelocity();
            }
        }
        if (type==MotionEvent.ACTION_UP || type==MotionEvent.ACTION_CANCEL) {
            pet.pressing=0; main.removeCallbacks(reveal);
            touching=false;
            if (consumed) {
                tracker.recycle();
                tracker=null;
                return true;
            }
            if (dragging || y>0 || type==MotionEvent.ACTION_CANCEL) {
                tracker.computeCurrentVelocity(1000,unit*5);
                vx=type==MotionEvent.ACTION_UP?tracker.getXVelocity():0;
                vy=type==MotionEvent.ACTION_UP?-tracker.getYVelocity():0;
                if (y<unit*.13 && Math.abs(vx)>unit) vy=Math.max(vy,Math.abs(vx)*.46f);
                play(Sprite.FLY,0);
            } else {
                taps=downAt-lastTap<1400?taps+1:1;
                lastTap=downAt;
                if (taps>=3) { play(Sprite.GRUMPY,1500); taps=0; }
                else play(Sprite.LOVE,1500);
            }
            tracker.recycle();
            tracker=null;
        }
        return true;
    }
}
