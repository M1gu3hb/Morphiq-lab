package mx.com.morphiq.morfi;

import android.animation.ValueAnimator;
import android.app.Dialog;
import android.content.*;
import android.graphics.*;
import android.graphics.drawable.*;
import android.os.*;
import android.view.*;
import android.view.animation.LinearInterpolator;
import android.widget.*;

// Adaptación Android de GlassDropdownMenu (Antes, apertura stretch).
// Before.java se genera desde GOOEY en el kit original de Liquid.
final class HandMenu extends LinearLayout {
    private final Sprite source;
    private final Dialog dialog;
    private final boolean floating;
    private final Runnable finished, begin=this::showAtHand;
    private final Paint paint=new Paint(Paint.ANTI_ALIAS_FLAG);
    private final RectF body=new RectF();
    private final Path contour=new Path();
    private final float density;
    private float anchor, grip, gap, amount, time;
    private boolean above,closing,done;
    private ValueAnimator animator;

    HandMenu(Sprite pet,Tilt tilt,boolean overlay,Runnable deactivate,Runnable onDismiss) {
        super(pet.getContext());
        source=pet;
        finished=onDismiss;
        floating=overlay;
        density=getResources().getDisplayMetrics().density;
        dialog=new Dialog(getContext(),android.R.style.Theme_Material_Light_NoActionBar) {
            @Override public boolean dispatchTouchEvent(MotionEvent e) {
                if (e.getActionMasked()==MotionEvent.ACTION_OUTSIDE) { close(null); return true; }
                return super.dispatchTouchEvent(e);
            }
            @Override public void cancel() { close(null); }
        };
        setOrientation(VERTICAL);
        setClipChildren(false);
        addRow("Vuelo de Morfi",0,()->Flight.launch(getContext()));
        TextView gyroscope=addRow(tilt.available()?tilt.label():"Sin sensor",1,tilt::toggle);
        gyroscope.setEnabled(tilt.available());
        gyroscope.setContentDescription(gyroscope.getText()+(tilt.enabled()?", activo":", inactivo"));
        gyroscope.setCompoundDrawables(gyroscope.getCompoundDrawables()[0],null,new Symbol(tilt.enabled()?3:4),null);
        boolean start=getContext() instanceof MainActivity && !PetService.running;
        addRow(start?"Activar a Morfi":"Desactivar a Morfi",start?5:2,deactivate);
        dialog.setOnDismissListener(d->finish());
    }
    private int dp(float v) { return Math.round(density*v); }
    private TextView addRow(String title,int kind,Runnable tap) {
        TextView v=new TextView(getContext());
        v.setText(title);
        v.setTextSize(15);
        v.setTypeface(Typeface.create("sans-serif-medium",Typeface.NORMAL));
        v.setGravity(Gravity.CENTER_VERTICAL);
        v.setTextColor(kind==2?0xffb31d40:0xff122034);
        v.setCompoundDrawablePadding(dp(12));
        v.setCompoundDrawables(new Symbol(kind),null,null,null);
        v.setPadding(dp(12),0,dp(12),0);
        v.setOnClickListener(row->close(tap));
        GradientDrawable mask=new GradientDrawable();
        mask.setCornerRadius(dp(16));
        mask.setColor(Color.WHITE);
        v.setBackground(new RippleDrawable(android.content.res.ColorStateList.valueOf(0x302e7dff),null,mask));
        addView(v,new LayoutParams(-1,0,1));
        return v;
    }
    private final class Symbol extends Drawable {
        final int kind;
        final Paint ink=new Paint(Paint.ANTI_ALIAS_FLAG);
        Symbol(int kind) {
            this.kind=kind;
            ink.setStrokeWidth(1.7f);
            ink.setStrokeCap(Paint.Cap.ROUND);
            ink.setStrokeJoin(Paint.Join.ROUND);
            ink.setStyle(Paint.Style.STROKE);
            ink.setColor(kind==2?0xffb31d40:0xff122034);
            setBounds(0,0,dp(kind==3 || kind==4?36:22),dp(22));
        }
        @Override public void draw(Canvas c) {
            c.save();
            c.scale(density,density);
            if (kind==0) {
                Path wing=new Path();
                wing.moveTo(2,10); wing.lineTo(20,3); wing.lineTo(14,20);
                wing.lineTo(10,12); wing.close();
                c.drawPath(wing,ink); c.drawLine(10,12,20,3,ink);
            } else if (kind==1) {
                c.drawCircle(11,11,8,ink);
                c.rotate(-38,11,11);
                c.drawOval(0,8,22,14,ink);
                c.drawCircle(11,11,1,ink);
            } else if (kind==2 || kind==5) {
                c.drawLine(11,2,11,10,ink);
                c.drawArc(3,3,19,19,-50,280,false,ink);
            } else {
                ink.setStyle(Paint.Style.FILL);
                ink.setColor(kind==3?0xff1077f6:0x553a4659);
                c.drawRoundRect(0,1,36,21,10,10,ink);
                ink.setColor(Color.WHITE);
                c.drawCircle(kind==3?26:10,11,8,ink);
            }
            c.restore();
        }
        public int getOpacity() { return PixelFormat.TRANSLUCENT; }
        public void setColorFilter(ColorFilter f) { ink.setColorFilter(f); }
        public void setAlpha(int a) { ink.setAlpha(a); }
    }
    void open() { source.postDelayed(begin,235); }
    private void showAtHand() {
        if (!source.isAttachedToWindow() || done) { cancel(); return; }
        Window win=dialog.getWindow();
        if (floating) win.setType(WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY);
        win.setBackgroundDrawable(new ColorDrawable(Color.TRANSPARENT));
        win.clearFlags(WindowManager.LayoutParams.FLAG_DIM_BEHIND);
        win.setWindowAnimations(0);
        win.addFlags(WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL | WindowManager.LayoutParams.FLAG_WATCH_OUTSIDE_TOUCH);
        if (floating) win.addFlags(WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_ALT_FOCUSABLE_IM);
        WindowMetrics metrics=source.getContext().getSystemService(WindowManager.class).getCurrentWindowMetrics();
        Insets bars=metrics.getWindowInsets().getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout());
        int width=metrics.getBounds().width()-bars.left-bars.right;
        int height=metrics.getBounds().height()-bars.top-bars.bottom;
        int[] loc=new int[2];
        source.getLocationOnScreen(loc);
        int hx=loc[0]-bars.left+Math.round(source.getWidth()*(source.side>0?.91f:.09f));
        int hy=loc[1]-bars.top+Math.round(source.getHeight()*.52f);
        int w=Math.min(dp(244),width-dp(12)), h=Math.min(dp(162),height-dp(28));
        above=hy>=h+dp(12) || hy>height/2;
        int room=above?hy:height-hy;
        int neck=Math.max(0,Math.min(Math.round(source.getHeight()*.46f),room-h-dp(6)));
        int x=Math.max(dp(6),Math.min(width-w-dp(6),hx-w/2));
        int y=Math.max(0,Math.min(height-h-neck,above?hy-h-neck:hy));
        anchor=Math.max(dp(16),Math.min(w-dp(16),hx-x));
        grip=hy-y;
        gap=neck;
        setPadding(dp(7),dp(7)+(above?0:neck),dp(7),dp(7)+(above?neck:0));
        win.setGravity(Gravity.TOP|Gravity.LEFT);
        WindowManager.LayoutParams params=win.getAttributes();
        // Colocación absoluta, independiente de la barra de estado y del teclado.
        win.setDecorFitsSystemWindows(false);
        params.setFitInsetsTypes(0);
        params.x=x+bars.left;
        params.y=y+bars.top;
        win.setAttributes(params);
        win.setContentView(this);
        win.setLayout(w,h+neck);
        try {
            dialog.show();
        } catch (WindowManager.BadTokenException | SecurityException e) { cancel(); return; }
        // El desenfoque lo compone Android. Nunca se muestrea la pantalla de otra aplicación.
        if (Build.VERSION.SDK_INT>=31) {
            win.getDecorView().setOutlineProvider(new ViewOutlineProvider() {
                public void getOutline(View v,Outline outline) {
                    outline.setRoundRect(0,above?0:neck,w,above?h:h+neck,dp(24));
                }
            });
        }
        animateGlass(0,.69f,null);
    }
    private void animateGlass(float from,float to,Runnable after) {
        if (animator!=null) animator.cancel();
        animator=ValueAnimator.ofFloat(from,to);
        float factor=to==0?Before.openSpeed/Before.closeSpeed:1;
        animator.setDuration(Math.max(1,(int)(Math.abs(to-from)*1000*factor)));
        animator.setInterpolator(new LinearInterpolator());
        animator.addUpdateListener(a->{
            time=(float)a.getAnimatedValue();
            float t=time*Before.openSpeed;
            amount=1-(1+t)*(float)Math.exp(-t);
            if (Build.VERSION.SDK_INT>=31) dialog.getWindow().setBackgroundBlurRadius(dp(10.25f*clamp((amount-.86f)*9)));
            for (int i=0;i<getChildCount();i++) {
                View v=getChildAt(i);
                float reveal=clamp((time-.31f-i*Before.itemsGap)/Before.itemsFade);
                if (amount<Before.itemsAt) reveal=0;
                v.setAlpha(reveal*(v.isEnabled()?1:.5f));
                v.setTranslationY((above?1:-1)*dp(9)*(1-reveal));
            }
            invalidate();
            if (closing && to==0 && time<=0 && !done) {
                cancel();
                if (after!=null) after.run();
            }
        });
        animator.start();
    }
    private static float clamp(float v) { return Math.max(0,Math.min(1,v)); }
    private void close(Runnable after) {
        if (closing || done) return;
        closing=true;
        animateGlass(time,0,after);
    }
    private void finish() {
        if (done) return;
        done=true;
        source.removeCallbacks(begin);
        if (animator!=null) animator.cancel();
        finished.run();
    }
    void cancel() {
        if (dialog.isShowing()) dialog.dismiss();
        finish();
    }
    @Override protected void dispatchDraw(Canvas c) {
        float p=amount, q=1-p, r=dp(10), w=getWidth(), h=getHeight();
        float top=above?0:gap, bottom=above?h-gap:h;
        body.set((anchor-r)*q,(grip-r)*q+top*p,(anchor+r)*q+w*p,(grip+r)*q+bottom*p);
        float radius=Math.min(dp(24),Math.min(body.width(),body.height())*.5f);
        float throat=(1-clamp((p-Before.detachAt)*Before.snapSpeed*.33f))*dp(Before.smallNeckSoftness);
        paint.setColor(Color.WHITE);
        paint.setStyle(Paint.Style.FILL);
        paint.setShader(new LinearGradient(0,body.top,0,body.bottom,0xedffffff,0xcfdcecff,Shader.TileMode.CLAMP));
        if (throat>0) {
            float mid=above?body.bottom-radius:body.top+radius;
            contour.reset();
            contour.moveTo(anchor-throat,grip);
            contour.cubicTo(anchor,grip,anchor-throat,mid,anchor-2*throat,mid);
            contour.lineTo(anchor+2*throat,mid);
            contour.cubicTo(anchor+throat,mid,anchor,grip,anchor+throat,grip);
            c.drawPath(contour,paint);
        }
        paint.setShadowLayer(dp(12),0,dp(5),0x360b2444);
        c.drawRoundRect(body,radius,radius,paint);
        paint.clearShadowLayer();
        paint.setShader(null);
        paint.setStyle(Paint.Style.STROKE);
        paint.setStrokeWidth(density*1.6f);
        paint.setColor(0xeaffffff);
        body.inset(density,density);
        c.drawRoundRect(body,radius,radius,paint);
        if (p>Before.itemsAt) {
            paint.setColor(0x34203254);
            paint.setStrokeWidth(density*.7f);
            int y=getChildAt(2).getTop();
            c.drawLine(dp(16),y,w-dp(16),y,paint);
        }
        super.dispatchDraw(c);
    }
}
