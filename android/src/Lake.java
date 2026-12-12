package mx.com.morphiq.morfi;

import android.app.Activity;
import android.graphics.*;
import android.graphics.drawable.*;
import android.media.*;
import android.os.*;
import android.view.*;
import android.view.inputmethod.*;
import android.widget.*;
import java.io.*;
import java.util.Locale;

public final class Lake extends Activity {
    private static final int INK=0xff1b213d, PAPER=0xfffff8df;
    private FrameLayout stage;
    private LinearLayout dock,chat;
    private TextView speech;
    private EditText input;
    private Sprite pet;
    private Motion motion;
    private ImageView scene,ball;
    private View shadow;
    private int floor,top,unit;
    private boolean active,night;
    private float bx,by,vx,vy;
    private long silence;
    private ToneGenerator tones;
    private int dp(int n) { return Math.round(getResources().getDisplayMetrics().density*n); }
    private GradientDrawable panel(int color) {
        GradientDrawable g=new GradientDrawable();
        g.setColor(color); g.setStroke(dp(2),INK); g.setCornerRadius(dp(10));
        return g;
    }
    private TextView control(String text,String label,int icon,Runnable tap) {
        TextView v=new TextView(this);
        v.setText(text);
        v.setTextColor(INK);
        v.setGravity(Gravity.CENTER);
        v.setTypeface(Typeface.DEFAULT_BOLD);
        v.setTextSize(icon==0?17:11);
        v.setContentDescription(label);
        v.setBackground(panel(PAPER));
        v.setElevation(dp(4));
        if (icon!=0) {
            BitmapDrawable d=(BitmapDrawable)getDrawable(icon);
            d.setFilterBitmap(false);
            d.setBounds(0,0,dp(26),dp(26));
            v.setCompoundDrawables(null,d,null,null);
            v.setCompoundDrawablePadding(dp(3));
            v.setPadding(0,dp(7),0,dp(3));
        }
        v.setOnClickListener(button -> {
            button.setScaleX(.92f); button.setScaleY(.92f);
            button.animate().scaleX(1).scaleY(1).setDuration(170).start();
            tap.run();
            if (tones!=null) tones.startTone(ToneGenerator.TONE_PROP_BEEP,80);
        });
        return v;
    }
    private void topControl(View v,int gravity,int margin) {
        FrameLayout.LayoutParams lp=new FrameLayout.LayoutParams(dp(44),dp(44),Gravity.TOP|gravity);
        lp.setMargins(dp(margin),dp(10),dp(margin),0);
        stage.addView(v,lp);
    }
    private void action(String title,int icon,Runnable tap) {
        LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(0,-1,1);
        lp.setMargins(dp(3),0,dp(3),0);
        dock.addView(control(title,title,icon,tap),lp);
    }
    private LinearLayout row(int height) {
        LinearLayout bar=new LinearLayout(this);
        FrameLayout.LayoutParams lp=new FrameLayout.LayoutParams(
            Math.min(dp(430),getResources().getDisplayMetrics().widthPixels-dp(18)),dp(height),Gravity.BOTTOM|Gravity.CENTER_HORIZONTAL);
        lp.bottomMargin=dp(10);
        stage.addView(bar,lp);
        return bar;
    }
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().setDecorFitsSystemWindows(false);
        FrameLayout root=new FrameLayout(this);
        scene=new ImageView(this);
        scene.setScaleType(ImageView.ScaleType.FIT_XY);
        boolean portrait=getResources().getConfiguration().orientation==android.content.res.Configuration.ORIENTATION_PORTRAIT;
        try (InputStream in=getAssets().open(portrait?"pet/assets/lake-mobile.png":"pet/assets/lake.png")) {
            scene.setImageBitmap(BitmapFactory.decodeStream(in));
        } catch (IOException e) { scene.setBackgroundColor(0xff198bee); }
        root.addView(scene);
        stage=new FrameLayout(this);
        root.addView(stage);
        root.setOnApplyWindowInsetsListener((v,i)->{
            Insets in=i.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
            stage.setPadding(in.left,in.top,in.right,in.bottom);
            int ime=i.getInsets(WindowInsets.Type.ime()).bottom;
            scene.setTranslationY(portrait ? -ime*.54f : 0);
            layoutPet();
            return WindowInsets.CONSUMED;
        });
        pet=new Sprite(this);
        motion=new Motion(pet,1,false,this::finish);
        shadow=new View(this);
        GradientDrawable oval=new GradientDrawable();
        oval.setShape(GradientDrawable.OVAL); oval.setColor(0x5522393e);
        shadow.setBackground(oval);
        stage.addView(shadow,1,1);
        stage.addView(pet,1,1);
        pet.setContentDescription("Toca, arrastra o mantén 3 segundos para abrir el menú de Morfi");
        ball=new ImageView(this);
        ball.setImageResource(R.drawable.ball);
        ball.setVisibility(View.GONE);
        ball.setOnClickListener(v->kick());
        ball.setContentDescription("Lanzar la pelota");
        stage.addView(ball,dp(36),dp(36));
        speech=new TextView(this);
        speech.setTextColor(INK);
        speech.setTypeface(Typeface.DEFAULT_BOLD);
        speech.setTextSize(15);
        speech.setBackground(panel(PAPER));
        speech.setPadding(dp(14),dp(8),dp(14),dp(8));
        stage.addView(speech,-2,-2);
        topControl(control("←","Volver",0,this::finish),Gravity.LEFT,12);
        topControl(control("☾","Día o noche",0,()->{
            night=!night;
            if (night) scene.setColorFilter(0xaa14134f); else scene.clearColorFilter();
            say(night?"¡Buenas noches!":"¡Buenos días!");
        }),Gravity.RIGHT,64);
        ImageView audio=new ImageView(this);
        audio.setPadding(dp(8),dp(8),dp(8),dp(8));
        audio.setBackground(panel(PAPER));
        audio.setImageResource(R.drawable.mute);
        audio.setContentDescription("Sonido");
        audio.setOnClickListener(v->{
            if (tones!=null) { tones.release(); tones=null; }
            else { tones=new ToneGenerator(AudioManager.STREAM_MUSIC,32); tones.startTone(ToneGenerator.TONE_PROP_BEEP,100); }
            audio.setImageResource(tones==null?R.drawable.mute:R.drawable.sound);
        });
        topControl(audio,Gravity.RIGHT,12);
        dock=row(61);
        action("Comer",R.drawable.eat,()->perform(Sprite.EAT,2500,"¡Ñam!"));
        action("Jugar",R.drawable.ball,this::soccer);
        action("Código",R.drawable.code,()->perform(Sprite.CODE,120000,"¡Hola, mundo!"));
        action("Dormir",R.drawable.sleep,()->perform(Sprite.SLEEP,120000,"Zzz…"));
        action("Hablar",R.drawable.chat,this::openChat);
        chat=row(52);
        chat.setVisibility(View.GONE);
        chat.setBackground(panel(PAPER));
        input=new EditText(this);
        input.setSingleLine();
        input.setHint("Dile algo a Morfi…");
        input.setTextColor(INK);
        input.setPadding(dp(10),0,dp(4),0);
        input.setImeOptions(EditorInfo.IME_ACTION_SEND);
        input.setOnEditorActionListener((v,id,event)->{reply();return true;});
        chat.addView(input,new LinearLayout.LayoutParams(0,-1,1));
        chat.addView(control("➜","Enviar",0,this::reply),dp(45),-1);
        chat.addView(control("×","Cerrar",0,this::closeChat),dp(45),-1);
        stage.addOnLayoutChangeListener((v,l,t,r,bot,a,c,d,e)->layoutPet());
        stage.setOnTouchListener((v,event)->{
            if (event.getActionMasked()==MotionEvent.ACTION_DOWN && motion.y==0 && !typing()) {
                if (playing()) kick();
                else motion.walk(event.getX()-stage.getPaddingLeft()-unit/2f);
            }
            return true;
        });
        setContentView(root);
        say("¡Hola!  ♥");
    }
    private boolean typing() { return chat.getVisibility()==View.VISIBLE; }
    private boolean playing() { return ball.getVisibility()==View.VISIBLE; }
    private void layoutPet() {
        int w=stage.getWidth()-stage.getPaddingLeft()-stage.getPaddingRight();
        top=stage.getPaddingTop();
        int h=stage.getHeight()-top-stage.getPaddingBottom();
        if (w<=0 || h<=0) return;
        floor=top+Math.min(h-dp(typing()?66:76),Math.round(h*(typing()?.82f:.74f)));
        int size=Math.max(1,Math.min(dp(206),Math.min(w/2,Math.round((floor-top)*.56f))));
        boolean first=unit==0;
        if (size!=unit) {
            unit=size; motion.unit=size;
            pet.setLayoutParams(new FrameLayout.LayoutParams(size,size*98/80));
            shadow.setLayoutParams(new FrameLayout.LayoutParams(size*5/8,Math.max(1,size/10)));
        }
        motion.bounds(w-unit,floor-top-unit*98/80,typing());
        if (first) motion.x=motion.screenW*.5f;
    }
    private void say(String text) {
        speech.setText(text);
        speech.setVisibility(View.VISIBLE);
        silence=SystemClock.uptimeMillis()+2200;
    }
    private void perform(int action,int duration,String text) {
        if (motion.touching) return;
        ball.setVisibility(View.GONE);
        motion.y=0;
        if ((action==Sprite.CODE || action==Sprite.SLEEP) && pet.action()==action) {
            motion.standUp(); say("¡Listo!");
        } else { motion.play(action,duration); say(text); }
    }
    private void openChat() {
        ball.setVisibility(View.GONE);
        chat.setVisibility(View.VISIBLE);
        dock.setVisibility(View.GONE);
        layoutPet();
        input.requestFocus();
        getSystemService(InputMethodManager.class).showSoftInput(input,InputMethodManager.SHOW_IMPLICIT);
        say("Te leo…");
    }
    private void closeChat() {
        getSystemService(InputMethodManager.class).hideSoftInputFromWindow(input.getWindowToken(),0);
        input.setText("");
        chat.setVisibility(View.GONE);
        dock.setVisibility(View.VISIBLE);
        layoutPet();
    }
    private void reply() {
        String text=input.getText().toString().trim().toLowerCase(Locale.ROOT);
        if (text.isEmpty()) return;
        say(text.contains("hola")?"¡Holaaa!":text.contains("quiero")?"¡Yo también!":
            text.contains("morfi")?"¡Ese soy yo!":text.contains("jugar")?"¡Toca la pelota!":"¡Te escucho!  ♥");
        input.setText("");
    }
    private void soccer() {
        if (playing()) { ball.setVisibility(View.GONE); motion.rest(); return; }
        bx=motion.x<motion.screenW/2f?stage.getWidth()-dp(30):dp(30);
        by=top+dp(84); vx=vy=0;
        motion.y=0;
        ball.setVisibility(View.VISIBLE);
        motion.walk(bx-unit*.5f); say("¡Pásamela!");
    }
    private void kick() {
        vy=-unit*2.8f;
        vx=unit*(bx>stage.getWidth()*.5f?-1.55f:1.55f);
    }
    private void bounce(float dt) {
        if (motion.touching) { ball.setVisibility(View.GONE); return; }
        float radius=dp(18);
        vy+=unit*5.1f*dt;
        bx+=vx*dt; by+=vy*dt;
        if (bx<radius || bx>stage.getWidth()-radius) {
            bx=Math.min(stage.getWidth()-radius,Math.max(radius,bx)); vx*=-.85f;
        }
        if (by<top+radius) { by=top+radius; vy=Math.abs(vy)*.56f; }
        if (by>floor-radius) { by=floor-radius; vy*=-.58f; }
        float gap=bx-pet.getX()-unit*.5f;
        if (Math.abs(gap)<unit*.48f && by>floor-unit*.29f && vy>=0) {
            motion.play(Sprite.KICK,500); kick();
        } else if (pet.action()!=Sprite.KICK && Math.abs(gap)>unit*.38f && pet.action()!=Sprite.WALK) {
            motion.walk(bx-unit*.5f);
        }
        ball.setX(bx-radius); ball.setY(by-radius); ball.setRotation(bx*1.1f);
    }
    private final Runnable frame=new Runnable() {
        public void run() {
            if (!active) return;
            long now=SystemClock.uptimeMillis();
            float dt=motion.advance(now);
            float left=stage.getPaddingLeft()+motion.x;
            pet.setX(left); pet.setY(floor-unit*98/80-motion.y);
            shadow.setX(left+unit*.1875f); shadow.setY(floor-unit*.0875f);
            shadow.setAlpha(1-.6f*motion.y/Math.max(1,motion.screenH));
            if (motion.menu!=null) ball.setVisibility(View.GONE);
            if (playing()) bounce(dt);
            if (now>silence) speech.setVisibility(View.INVISIBLE);
            speech.setX(Math.max(0,Math.min(stage.getWidth()-speech.getWidth(),left+(unit-speech.getWidth())/2f)));
            speech.setY(Math.max(top,pet.getY()-speech.getHeight()-dp(4)));
            stage.postOnAnimation(this);
        }
    };
    @Override protected void onResume() { super.onResume(); motion.active(true); active=true; stage.postOnAnimation(frame); }
    @Override protected void onPause() { active=false; motion.active(false); stage.removeCallbacks(frame); super.onPause(); }
    @Override protected void onDestroy() { motion.close(); if (tones!=null) tones.release(); super.onDestroy(); }
}
