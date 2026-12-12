package mx.com.morphiq.morfi;

import android.content.*;
import android.graphics.*;
import android.hardware.display.*;
import android.media.*;
import android.media.projection.*;
import android.os.*;
import java.nio.ByteBuffer;
import java.util.function.Consumer;

// La sesión se inicia exclusivamente desde Ajustes con el consentimiento de Android.
// Sin superficie entre menús. Solo se conserva el recorte visible hasta cerrar el menú.
final class Backdrop {
    private final Handler main=new Handler(Looper.getMainLooper());
    private final HandlerThread thread=new HandlerThread("MorfiGlass");
    private final Handler worker;
    private final int dpi;
    private volatile boolean closed;
    private MediaProjection projection;
    private VirtualDisplay display;
    private ImageReader reader;
    private Consumer<Bitmap> callback;
    private final Runnable timeout=()->complete(null);

    Backdrop(Context c,Intent result,Runnable end) {
        dpi=c.getResources().getDisplayMetrics().densityDpi;
        projection=c.getSystemService(MediaProjectionManager.class)
            .getMediaProjection(android.app.Activity.RESULT_OK,result);
        if (projection==null) throw new IllegalStateException();
        projection.registerCallback(new MediaProjection.Callback() {
            @Override public void onStop() { if (!closed) end.run(); }
        },main);
        thread.start();
        worker=new Handler(thread.getLooper());
    }
    void request(Rect screen,Rect area,Consumer<Bitmap> done) {
        worker.post(()->capture(screen,area,done));
    }
    private void capture(Rect screen,Rect area,Consumer<Bitmap> done) {
        if (closed) return;
        complete(null);
        callback=done;
        int w=screen.width()/2,h=screen.height()/2;
        try {
            reader=ImageReader.newInstance(w,h,PixelFormat.RGBA_8888,2);
            reader.setOnImageAvailableListener(r->{
                if (reader!=r) return;
                Bitmap crop=null;
                try (Image image=r.acquireLatestImage()) {
                    if (image==null) return;
                    Image.Plane plane=image.getPlanes()[0];
                    ByteBuffer source=plane.getBuffer();
                    int left=area.left/2, top=area.top/2;
                    int cw=Math.min(area.width()/2,w-left), ch=Math.min(area.height()/2,h-top);
                    if (left>=0 && top>=0 && cw>0 && ch>0 && plane.getPixelStride()==4) {
                        ByteBuffer part=ByteBuffer.allocateDirect(cw*ch*4);
                        for (int y=0;y<ch;y++) {
                            int start=(top+y)*plane.getRowStride()+left*4;
                            source.clear();
                            source.position(start).limit(start+cw*4);
                            part.put(source);
                        }
                        part.flip();
                        crop=Bitmap.createBitmap(cw,ch,Bitmap.Config.ARGB_8888);
                        crop.copyPixelsFromBuffer(part);
                    }
                } catch (RuntimeException ignored) {}
                complete(crop);
            },worker);
            if (display==null) {
                display=projection.createVirtualDisplay("Cristal de Morfi",w,h,dpi/2,
                    DisplayManager.VIRTUAL_DISPLAY_FLAG_AUTO_MIRROR,reader.getSurface(),null,worker);
                if (display==null) throw new IllegalStateException();
            } else {
                display.resize(w,h,dpi/2);
                display.setSurface(reader.getSurface());
            }
            worker.postDelayed(timeout,1100);
        } catch (RuntimeException e) { complete(null); }
    }
    void cancel() { worker.post(()->complete(null)); }
    private void complete(Bitmap bitmap) {
        worker.removeCallbacks(timeout);
        if (reader!=null) {
            if (display!=null) try { display.setSurface(null); } catch (RuntimeException ignored) {}
            reader.close();
            reader=null;
        }
        Consumer<Bitmap> cb=callback;
        callback=null;
        if (cb!=null) main.post(()->{ if (!closed) cb.accept(bitmap); });
    }
    void close() {
        closed=true;
        worker.post(()->{
            complete(null);
            if (display!=null) display.release();
            projection.stop();
            thread.quitSafely();
        });
    }
}
