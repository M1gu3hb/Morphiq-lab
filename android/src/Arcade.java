package mx.com.morphiq.morfi;


import android.content.*;
import android.graphics.*;
import android.graphics.drawable.GradientDrawable;
import android.os.*;
import android.view.*;
import android.widget.*;
import java.io.*;

final class Arcade {
    private final Context context;
    private final Run run;
    private final MazeRun maze;
    private final boolean overlay;
    private final SharedPreferences records;
    private final Tilt tilt;
    private final TextView power;
    final Field field;
    private Sprite hero;
    private TextView pause,score,hint,record;
    private ImageView logo;
    private long last,ended;
    private boolean foreground;
    private int best;
    private int dp(int n) { return Math.round(context.getResources().getDisplayMetrics().density*n); }
    private Bitmap load(String file) {
        try(InputStream in=context.getAssets().open("pet/assets/"+file+".png")) {
            return BitmapFactory.decodeStream(in);
        } catch (IOException e) { throw new IllegalStateException(e); }
    }
    private TextView label(String title,int size,boolean glass) {
        TextView view=new TextView(context);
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
    Arcade(Context ctx,boolean labyrinth,boolean floating,Runnable exit) {
        context=ctx;
        overlay=floating;
        maze=labyrinth?new MazeRun():null;
        run=labyrinth?maze:new FlightRun();
        records=ctx.getSharedPreferences(labyrinth?"Maze":"Flight",0);
        best=records.getInt("best",0);
        field=new Field();
        tilt=new Tilt(field);
        power=label("",13,true);
        power.setVisibility(View.GONE);
        hero=new Sprite(context);
        hero.controlled=true;
        hero.play(Sprite.SOAR);
        field.addView(hero,1,1);
        logo=new ImageView(context);
        logo.setImageBitmap(load(labyrinth?"maze":"flight"));
        field.addView(logo,1,1);
        score=label("",19,true);
        hint=label("",16,true);
        record=label("",15,true);
        TextView back=label("×",25,true);
        back.setContentDescription("Salir del juego");
        back.setOnClickListener(v->exit.run());
        pause=label("II",20,true);
        pause.setContentDescription("Pausar juego");
        pause.setOnClickListener(v->{ run.state=Run.PAUSED; update(); });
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

        update();
    }
    private void tap() {
        if (SystemClock.uptimeMillis()-ended<380) return;
        boolean resume=run.state!=Run.RUNNING;
        run.tap();
        if (maze!=null && resume) tilt.maze(true);
        if (resume) { last=SystemClock.uptimeMillis(); update(); }
    }
    private void update() {
        boolean live=run.state==Run.RUNNING;
        boolean lost=run.state==Run.LOST;
        boolean ready=run.state==Run.READY;
        if (lost && run.score>best) {
            best=run.score;
            records.edit().putInt("best",best).apply();
        }
        if (!live && maze!=null) { field.drag=false; tilt.maze(false); }
        if (lost) ended=SystemClock.uptimeMillis();
        pause.setVisibility(live?View.VISIBLE:View.GONE);
        score.setVisibility(ready?View.GONE:View.VISIBLE);
        score.setText(String.valueOf(run.score));
        hint.setVisibility(live?View.GONE:View.VISIBLE);
        hint.setText(ready?(maze==null?"Toca para volar":"Toca para calibrar y jugar"):lost?"Volver a jugar":"Continuar");
        record.setText(ready?(maze==null?"Récord  "+best:"Inclina o desliza · Evita el fondo"):lost?"Fin  ·  Récord  "+best:"En pausa");
        record.setVisibility(live?View.GONE:View.VISIBLE);
        logo.setVisibility(ready?View.VISIBLE:View.GONE);
        hero.play(lost?Sprite.LAND:Sprite.SOAR);
        field.requestLayout();
        field.invalidate();
    }
    void resume() {
        if (foreground) return;
        foreground=true;
        last=SystemClock.uptimeMillis();
        field.postOnAnimation(frame);
    }
    void stop() {
        foreground=false;
        field.removeCallbacks(frame);
        if (run.state==Run.RUNNING) { run.state=Run.PAUSED; update(); }
        tilt.maze(false);
    }
    private final Runnable frame=new Runnable(){
        public void run() {
            if (!foreground) return;
            long now=SystemClock.uptimeMillis();
            int old=run.state, points=run.score;
            if (maze!=null) {
                maze.inputX=field.drag?field.dx:tilt.axis(false);
                maze.inputY=field.drag?field.dy:tilt.axis(true);
            }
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
    final class Field extends FrameLayout {
        final Bitmap sky=overlay?null:load("sky"),crystal=load("crystal");
        final Paint brush=new Paint();
        final RectF dest=new RectF();
        float t;
        boolean drag;
        float dx,dy,startX,startY;
        Field() { super(context); setWillNotDraw(false); setMotionEventSplittingEnabled(false); }
        @Override public boolean onTouchEvent(MotionEvent e) {
            if (maze==null || run.state!=Run.RUNNING) return super.onTouchEvent(e);
            switch(e.getActionMasked()) {
                case MotionEvent.ACTION_DOWN: startX=e.getX(); startY=e.getY(); dx=dy=0; drag=true; break;
                case MotionEvent.ACTION_MOVE:
                    dx=(e.getX()-startX)/dp(54); dy=(e.getY()-startY)/dp(54); break;
                default: drag=false;
            }
            return true;
        }
        @Override protected void onDetachedFromWindow() {
            stop();
            super.onDetachedFromWindow();
        }
        @Override protected void onWindowVisibilityChanged(int visibility) {
            super.onWindowVisibilityChanged(visibility);
            if (overlay && visibility!=VISIBLE) stop();
            else if (overlay && isAttachedToWindow()) resume();
        }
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
            if (maze!=null && h>0) maze.aspect((float)w/h);
            if (oldW>0 && run.state==Run.RUNNING) { run.state=Run.PAUSED; update(); }
            requestApplyInsets();
        }
        void position(long now) {
            float h=getHeight(),w=getWidth();
            if (h==0 || hero.getWidth()<=1) return;
            t=now*.001f;
            boolean ready=run.state==Run.READY;
            float p=ready?0:Math.min(1,run.age*(maze==null?3:1.65f));
            if (maze!=null) p=p*p*(3-2*p);
            float x=w*(.5f-.24f*p);
            float y=ready?h*(.48f+.015f*(float)Math.sin(t*3)):h*run.y;
            if (run.state==Run.LOST) y=Math.max(h*.052f,Math.min(h*.948f,y));
            float scale=1+(h*.087f/hero.getWidth()-1)*p;
            if (maze!=null) {
                x=w*(.5f+(maze.x-.5f)*p);
                y=h*(.48f+(maze.y-.48f)*p);
                scale=1+(Math.min(w*.164f,h*.094f)/hero.getWidth()-1)*p;
                String text=maze.shield>0?"Escudo  "+(int)Math.ceil(maze.shield):maze.ice>0?"Hielo  "+(int)Math.ceil(maze.ice):"";
                if (!text.contentEquals(power.getText())) power.setText(text);
                power.setVisibility(text.isEmpty() || run.state!=Run.RUNNING?GONE:VISIBLE);
                center(power,h*.89f);
            }
            hero.setScaleX(scale); hero.setScaleY(scale);
            hero.setX(x-hero.getWidth()*.5f); hero.setY(y-hero.getHeight()*.5f);
            hero.tilt=ready?4:run.state==Run.LOST?0:maze!=null?maze.vx*19:Math.min(28,run.velocity*40);
            center(logo,h*.238f);
            center(record,h*(ready?.82f:.35f));
            center(hint,h*.69f);
            center(score,score.getY()+score.getHeight()*.5f);
        }
        @Override protected void onDraw(Canvas c) {
            int w=getWidth(),h=getHeight();
            dest.set(0,0,w,h);
            brush.setColor(Color.WHITE);
            if (overlay) c.drawColor(run.state==Run.RUNNING?0x140b1336:0x500c173b);
            else c.drawBitmap(sky,null,dest,brush);
            for (int i=0;i<(overlay?0:28);i++) {
                float x=w*(1-(i*.618f+t*(.024f+i%3*.01f))%1), y=h*(.12f+(i*.381f)%.72f);
                brush.setColor(0xafffffff);
                float r=dp(2)*(1+.6f*(float)Math.sin(i+t*3));
                c.drawRect(x-r,y-1,x+r,y+1,brush); c.drawRect(x-1,y-r,x+1,y+r,brush);
            }
            if (run.state==Run.READY) return;
            brush.setColor(Color.WHITE);
            if (maze!=null) { drawMaze(c,w,h); return; }
            float width=h*FlightRun.WIDTH;
            for (FlightRun.Gate g:((FlightRun)run).gates) {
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
            if (run.state!=Run.RUNNING) c.drawColor(0x66302463);
        }

        private void rail(Canvas c,float x,float y,float right,float bottom,boolean ice) {
            brush.setColor(0xff191139);
            c.drawRoundRect(x-2,y-2,right+2,bottom+2,4,4,brush);
            brush.setColor(ice?0xff107fae:0xff6536bc);
            c.drawRoundRect(x,y,right,bottom,3,3,brush);
            brush.setColor(ice?0xffadffff:0xffecadff);
            c.drawRect(x+1,y+1,right-1,y+Math.min(dp(4),bottom-y),brush);
            brush.setColor(0xff39edff);
            for(float px=x+dp(6);px<right-dp(4);px+=dp(16))
                c.drawRect(px,bottom-dp(5),px+dp(3),bottom-dp(2),brush);
        }
        private void drawMaze(Canvas c,float w,float h) {
            float d=MazeRun.THICK*h/2;
            for(MazeRun.Row r:maze.rows) {
                if (r.y<-.15f || r.y>1.04f) continue;
                float y=r.y*h;
                rail(c,(r.post-.018f)*w,y,(r.post+.018f)*w,y+h*MazeRun.BRANCH,maze.ice>0);
                rail(c,0,y-d,w*(r.gap-MazeRun.HALF),y+d,maze.ice>0);
                rail(c,w*(r.gap+MazeRun.HALF),y-d,w,y+d,maze.ice>0);
                if (r.collected) continue;
                float x=r.prize*w,cy=y+h*.054f,sz=Math.min(w*.036f,h*.022f);
                c.save();
                c.translate(x,cy);
                c.rotate(45);
                brush.setColor(0xff201841);
                c.drawRoundRect(-sz-2,-sz-2,sz+2,sz+2,4,4,brush);
                brush.setColor(r.type==1?0xff31ffc4:r.type==2?0xff64d6ff:0xffffc939);
                c.drawRoundRect(-sz,-sz,sz,sz,3,3,brush);
                c.rotate(-45);
                brush.setColor(0xff252048);
                brush.setTextSize(sz*1.4f); brush.setTextAlign(Paint.Align.CENTER);
                brush.setFakeBoldText(true);
                c.drawText(r.type==1?"S":r.type==2?"❄":"+",0,sz*.46f,brush);
                c.restore();
            }
            if (maze.shield>0) {
                brush.setColor(0x6631ffc4);
                c.drawCircle(w*maze.x,h*maze.y,Math.min(w*.12f,h*.068f),brush);
            }
            brush.setColor(0xbbff386d);
            c.drawRect(0,h-dp(5),w,h,brush);
        }
    }
}
