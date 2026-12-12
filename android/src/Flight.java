package mx.com.morphiq.morfi;

import android.app.Activity;
import android.content.*;
import android.graphics.*;
import android.graphics.drawable.GradientDrawable;
import android.os.*;
import android.view.*;
import android.widget.*;
import java.io.*;

public final class Flight extends Activity {
    private final FlightRun run=new FlightRun();
    private Field field;
    private Sprite hero;
    private TextView pause,score,hint,record;
    private ImageView logo;
    private long last,ended;
    private boolean foreground;
    private int best;
    static void launch(Context context) {
        context.startActivity(new Intent(context,Flight.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
    }
    private int dp(int n) { return Math.round(getResources().getDisplayMetrics().density*n); }
    private Bitmap load(String file) {
        try(InputStream in=getAssets().open("pet/assets/"+file+".png")) {
            return BitmapFactory.decodeStream(in);
        } catch (IOException e) { throw new IllegalStateException(e); }
    }
    private TextView label(String title,int size,boolean glass) {
        TextView view=new TextView(this);
        view.setText(title);
        view.setTypeface(Typeface.DEFAULT_BOLD);
        view.setTextSize(size);
        view.setGravity(Gravity.CENTER);
        view.setTextColor(Color.WHITE);
        if (glass) {
            GradientDrawable g=new GradientDrawable(GradientDrawable.Orientation.TOP_BOTTOM,new int[]{0xb840397d,0xd2212056});
            g.setStroke(dp(1),0xbaffffff);
            g.setCornerRadius(dp(26));
            view.setBackground(g);
            view.setMinHeight(dp(46));
            view.setMinWidth(dp(46));
            view.setPadding(dp(12),0,dp(12),0);
            view.setElevation(dp(3));
        } else view.setShadowLayer(dp(3),0,dp(2),0xff312052);
        field.addView(view,-2,-2);
        return view;
    }
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().setDecorFitsSystemWindows(false);
        best=getPreferences(0).getInt("best",0);
        field=new Field();
        hero=new Sprite(this);
        hero.controlled=true;
        hero.play(Sprite.SOAR);
        field.addView(hero,1,1);
        logo=new ImageView(this);
        logo.setImageBitmap(load("flight"));
        field.addView(logo,1,1);
        score=label("",19,true);
        hint=label("",16,true);
        record=label("",18,false);
        TextView back=label("×",25,true);
        back.setContentDescription("Salir del vuelo");
        back.setOnClickListener(v->finish());
        pause=label("Ⅱ",20,true);
        pause.setContentDescription("Pausar vuelo");
        pause.setOnClickListener(v->{ run.state=FlightRun.PAUSED; update(); });
        field.setOnApplyWindowInsetsListener((v,i)->{
            Insets bars=i.getInsetsIgnoringVisibility(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout());
            int y=Math.max(dp(14),bars.top);
            back.setX(dp(14)+bars.left); back.setY(y);
            pause.setX(v.getWidth()-dp(60)-bars.right); pause.setY(y);
            score.setY(y);
            return i;
        });
        field.setOnClickListener(v->tap());
        hint.setOnClickListener(v->tap());
        setContentView(field);
        update();
    }
    private void tap() {
        if (SystemClock.uptimeMillis()-ended<380) return;
        boolean resume=run.state!=FlightRun.RUNNING;
        run.tap();
        if (resume) { last=SystemClock.uptimeMillis(); update(); }
    }
    private void update() {
        boolean live=run.state==FlightRun.RUNNING;
        boolean lost=run.state==FlightRun.LOST;
        boolean ready=run.state==FlightRun.READY;
        if (lost && run.score>best) {
            best=run.score;
            getPreferences(0).edit().putInt("best",best).apply();
        }
        if (lost) ended=SystemClock.uptimeMillis();
        pause.setVisibility(live?View.VISIBLE:View.GONE);
        score.setVisibility(ready?View.GONE:View.VISIBLE);
        score.setText(String.valueOf(run.score));
        hint.setVisibility(live?View.GONE:View.VISIBLE);
        hint.setText(ready?"Toca para volar":lost?"Volver a jugar":"Continuar");
        record.setText(ready?"Récord  "+best:lost?"Fin del vuelo  ·  Récord  "+best:"En pausa");
        record.setVisibility(live?View.GONE:View.VISIBLE);
        logo.setVisibility(ready?View.VISIBLE:View.GONE);
        hero.play(lost?Sprite.LAND:Sprite.SOAR);
        field.requestLayout();
        field.invalidate();
    }
    @Override public void onWindowFocusChanged(boolean gained) {
        super.onWindowFocusChanged(gained);
        if (gained) {
            WindowInsetsController c=getWindow().getInsetsController();
            c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            c.hide(WindowInsets.Type.systemBars());
        }
    }
    @Override protected void onResume() {
        super.onResume();
        PetService.playing(true);
        last=SystemClock.uptimeMillis();
        foreground=true;
        field.postOnAnimation(frame);
    }
    @Override protected void onPause() {
        foreground=false;
        field.removeCallbacks(frame);
        if (run.state==FlightRun.RUNNING) { run.state=FlightRun.PAUSED; update(); }
        PetService.playing(false);
        super.onPause();
    }
    private final Runnable frame=new Runnable(){
        public void run() {
            if (!foreground) return;
            long now=SystemClock.uptimeMillis();
            int old=run.state, points=run.score;
            run.advance(Math.min(.08f,(now-last)/1000f));
            last=now;
            if (old!=run.state) update();
            if (points!=run.score) {
                score.setText(String.valueOf(run.score));
                score.setScaleX(1.24f); score.setScaleY(1.24f);
                score.animate().scaleX(1).scaleY(1).setDuration(210).start();
            }
            field.position(now);
            field.invalidate();
            hero.invalidate();
            field.postOnAnimation(this);
        }
    };
    private final class Field extends FrameLayout {
        final Bitmap sky=load("sky"),crystal=load("crystal");
        final Paint brush=new Paint();
        final RectF dest=new RectF();
        float t;
        Field() { super(Flight.this); setWillNotDraw(false); }
        void center(View v,float y) { v.setX((getWidth()-v.getWidth())*.5f); v.setY(y-v.getHeight()*.5f); }
        @Override protected void onMeasure(int widthSpec,int heightSpec) {
            int w=MeasureSpec.getSize(widthSpec),h=MeasureSpec.getSize(heightSpec);
            int size=(int)Math.min(h*.205f,w*.42f);
            hero.getLayoutParams().width=size;
            hero.getLayoutParams().height=size*98/80;
            int width=(int)Math.min(w,h*.76f);
            logo.getLayoutParams().width=width;
            logo.getLayoutParams().height=width*108/630;
            super.onMeasure(widthSpec,heightSpec);
        }
        @Override protected void onLayout(boolean changed,int l,int t,int r,int b) {
            super.onLayout(changed,l,t,r,b);
            position(SystemClock.uptimeMillis());
        }
        @Override protected void onSizeChanged(int w,int h,int oldW,int oldH) {
            super.onSizeChanged(w,h,oldW,oldH);
            requestApplyInsets();
        }
        void position(long now) {
            float h=getHeight(),w=getWidth();
            if (h==0 || hero.getWidth()<=1) return;
            t=now*.001f;
            boolean ready=run.state==FlightRun.READY;
            float p=ready?0:Math.min(1,run.age*3);
            float x=w*(.5f-.24f*p);
            float y=ready?h*(.48f+.015f*(float)Math.sin(t*3)):h*run.y;
            if (run.state==FlightRun.LOST) y=Math.max(h*.052f,Math.min(h*.948f,y));
            float scale=1+(h*.087f/hero.getWidth()-1)*p;
            hero.setScaleX(scale); hero.setScaleY(scale);
            hero.setX(x-hero.getWidth()*.5f); hero.setY(y-hero.getHeight()*.5f);
            hero.tilt=ready?4:run.state==FlightRun.LOST?0:Math.min(28,run.velocity*40);
            center(logo,h*.238f);
            center(record,h*(ready?.795f:.35f));
            center(hint,h*.69f);
            center(score,score.getY()+score.getHeight()*.5f);
        }
        @Override protected void onDraw(Canvas c) {
            int w=getWidth(),h=getHeight();
            dest.set(0,0,w,h);
            brush.setColor(Color.WHITE);
            c.drawBitmap(sky,null,dest,brush);
            for (int i=0;i<28;i++) {
                float x=w*(1-(i*.618f+t*(.024f+i%3*.01f))%1), y=h*(.12f+(i*.381f)%.72f);
                brush.setColor(0xafffffff);
                float r=dp(2)*(1+.6f*(float)Math.sin(i+t*3));
                c.drawRect(x-r,y-1,x+r,y+1,brush); c.drawRect(x-1,y-r,x+1,y+r,brush);
            }
            if (run.state==FlightRun.READY) return;
            brush.setColor(Color.WHITE);
            float width=h*FlightRun.WIDTH;
            for (FlightRun.Gate g:run.gates) {
                float x=w*.26f+g.x*h;
                if (x<-width || x>w+width) continue;
                for (int dir=-1;dir<=1;dir+=2) {
                    float edge=h*(g.mid+dir*g.gap*.5f);
                    c.save();
                    c.translate(x,edge); c.scale(1,dir);
                    dest.set(-width/2,0,width/2,h);
                    c.drawBitmap(crystal,null,dest,brush);
                    c.restore();
                }
            }
            if (run.state!=FlightRun.RUNNING) c.drawColor(0x66302463);
        }
    }
}
