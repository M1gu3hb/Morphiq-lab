package mx.com.morphiq.morfi;

final class MazeTest {
    public static void main(String[] args) {
        Balance s=new Balance();
        long t=2000000000L;
        s.orient(0,false);
        s.sample(false,4,7,5,t);
        assert s.axis(false,t)<-.7;
        assert s.axis(false,t+560000000L)==0;
        s.sample(true,0,4,0,t);
        s.sample(true,0,4,0,t+40000000L);
        s.orient(1,false);
        assert s.axis(false,t+40000000L)==0;
        s.sample(false,3,4,7,t);
        assert s.axis(false,t)>.7;
        s.release();
        assert s.axis(false,t)==0;
        s.orient(0,true);
        s.sample(false,1,6,6,t);
        assert s.axis(true,t)==0 && s.axis(false,t)==0;
        for (int i=0;i<10;i++) s.sample(false,-3,9,1,t+=20000000L);
        assert s.axis(false,t)>.6 && s.axis(true,t)>.6;
        for (int i=0;i<20;i++) s.sample(false,5,1,9,t+=20000000L);
        assert s.axis(false,t)<-.6 && s.axis(true,t)<-.6;
        MazeRun m=new MazeRun();
        m.tap(); m.advance(2.7f);
        assert m.score==2;
        m.advance(.65f);
        assert m.score==3;
        m.state=Run.PAUSED;
        float y=m.y;
        m.advance(5);
        assert m.y==y;
        m.tap();
        m.inputX=-1; m.inputY=-.4f;
        m.advance(.3f);
        assert m.x<.4f && m.y<y;
        m.inputX=m.inputY=0;
        m.rows[0].prize=m.rows[0].gap=m.x; m.rows[0].y=m.y-.054f; m.rows[0].type=1; m.rows[0].collected=false;
        m.advance(.03f);
        assert m.shield>4;
        m.rows[0].prize=m.x; m.rows[0].y=m.y-.054f; m.rows[0].type=2; m.rows[0].collected=false;
        m.advance(.03f);
        assert m.ice>4;
        m.shield=m.ice=0;
        m.x=.5f; m.y=.7f;
        m.rows[0].gap=.8f; m.rows[0].y=.63f;
        m.advance(4);
        assert m.state==Run.LOST;
        m.tap();
        assert m.score==0 && m.state==Run.RUNNING;
        System.out.println("Sensores, calibración, pasillos, poderes y reinicio verificados");
    }
}
