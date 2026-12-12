package mx.com.morphiq.morfi;

public class FlightRunTest {
    public static void main(String[] args) {
        FlightRun game=new FlightRun();
        game.advance(8);
        assert game.state==FlightRun.READY;
        game.tap();
        game.advance(.18f);
        assert game.y<.5f;
        float y=game.y;
        game.state=FlightRun.PAUSED;
        game.advance(9);
        assert game.y==y;
        game.tap();
        // Un recorrido fijo permite revisar el ritmo, el reciclado y la puntuación.
        for (int frame=0;frame<1800 && game.score<12;frame++) {
            for (FlightRun.Gate gate:game.gates) {
                assert gate.mid>=.27f && gate.mid<=.73f;
                assert gate.gap>=.24f;
                gate.mid=.45f;
            }
            if (game.y>.48f && game.velocity>0) game.tap();
            game.advance(1/60f);
            assert game.state==FlightRun.RUNNING;
        }
        assert game.score==12;
        game.advance(2);
        assert game.state==FlightRun.LOST;
        game.tap();
        assert game.score==0 && game.y==.5f && game.state==FlightRun.RUNNING;
        game.gates[0].mid=.73f;
        game.gates[0].x=.08f;
        game.advance(.1f);
        assert game.state==FlightRun.LOST && game.score==0;
        System.out.println("Vuelo verificado");
    }
}
