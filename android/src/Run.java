package mx.com.morphiq.morfi;

abstract class Run {
    static final int READY=0, RUNNING=1, PAUSED=2, LOST=3;
    float x=.5f,y=.5f,velocity,age;
    int score,state=READY;
    abstract void tap();
    abstract void advance(float dt);
}
