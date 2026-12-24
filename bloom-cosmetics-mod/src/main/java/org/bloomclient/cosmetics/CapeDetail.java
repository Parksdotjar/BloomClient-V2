package org.bloomclient.cosmetics;

import java.nio.ByteBuffer;
import java.util.List;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.Semaphore;
import java.util.concurrent.atomic.AtomicLong;
import net.minecraft.client.MinecraftClient;
import net.minecraft.client.texture.NativeImage;
import net.minecraft.util.Identifier;
import org.lwjgl.stb.STBImage;
import org.lwjgl.system.MemoryUtil;
//? if <26.4 {
import net.minecraft.client.texture.NativeImageBackedTexture;
//?} else {
/*import com.mojang.blaze3d.systems.RenderSystem;
*///?}

/** Per-revision streaming, requested only by vanilla's visible cape layer. */
public final class CapeDetail {
    private static final ConcurrentHashMap<Identifier,CapeDetail> ACTIVE = new ConcurrentHashMap<>();
    private static final Semaphore WORK = new Semaphore(2);
    private static final AtomicLong IDS = new AtomicLong();
    private final String key = Long.toString(IDS.incrementAndGet());
    private final int maxWidth, count, bytes;
    private final String hash;
    private final double fps;
    private final boolean loop;
    private final long start;
    private final AtomicLong allocated;
    private volatile String url;
    private long lastVisible, nearUntil, retry, nextFrame, firstVisible;
    private int width, resident;
    private boolean busy, closed;
    private Identifier texture;
    private ByteBuffer displayed;
    private CapeDetailTrack track;

    CapeDetail(String url, String hash, int bytes, int width, int count, double fps, boolean loop,
               long start, AtomicLong allocated, List<Identifier> fallback) {
        this.url=url; this.hash=hash; this.bytes=bytes; this.maxWidth=width; this.count=count;
        this.fps=fps; this.loop=loop; this.start=start; this.allocated=allocated;
        for (var id:fallback) ACTIVE.put(id,this);
    }

    void renew(String next) {
        if (next != null && BloomCapeService.safeAssetUrl(next)) url=next;
    }

    public static Identifier select(Identifier fallback, double distanceSquared) {
        var detail=ACTIVE.get(fallback);
        return detail==null ? null : detail.request(distanceSquared);
    }

    private synchronized Identifier request(double distanceSquared) {
        if (closed) return null;
        long now=System.nanoTime();
        int target=CapeDetailTrack.widthAt(distanceSquared,width,maxWidth);
        if (target==0) return null;
        if (now-lastVisible>500_000_000L || lastVisible==0) firstVisible=now;
        lastVisible=now;
        if (target==maxWidth) nearUntil=now+450_000_000L;
        if (now<nearUntil) target=maxWidth;
        if (busy || now<retry || now<nextFrame || now-firstVisible<150_000_000L) return texture;
        int index=(int)Math.max(0,(now-start)*fps/1e9);
        index=loop?index%count:Math.min(count-1,index);
        if (track!=null && width==target && displayed==track.frame(index)) return texture;
        if (!WORK.tryAcquire()) return texture;
        int packed=CapeDetailTrack.packedBytes(target);
        // Reserve retained bytes. Worker permits separately bound transient decoding and uploads.
        int desired=bytes+packed;
        int extra=Math.max(0,desired-resident);
        if (allocated.addAndGet(extra)>128L*1024*1024) {
            allocated.addAndGet(-extra);WORK.release();retry=now+500_000_000L;return texture;
        }
        resident+=extra;
        busy=true;
        nextFrame=now+(long)(1e9/Math.min(fps,target>320?15:12));
        final int requested=target, frame=index;
        CompletableFuture<CapeDetailTrack> ready;
        try {
            ready=track!=null?CompletableFuture.completedFuture(track):CapeHttp.get(
                BloomCosmeticsRuntime.get(url,"application/octet-stream",20),bytes)
                .thenApplyAsync(response->{
                    byte[] body=response.body();
                    if(response.statusCode()!=200 || body.length!=bytes || !BloomCapeService.sha256(body,hash))
                        throw new IllegalArgumentException("Unavailable cape detail");
                    return new CapeDetailTrack(body,maxWidth,count);
                });
        } catch (RuntimeException failure) {
            finish(failure);return texture;
        }
        ready.thenApplyAsync(data->{
            synchronized(this) {
                if(closed || System.nanoTime()-lastVisible>750_000_000L) return null;
                track=data;
            }
            return decode(data.frame(frame),requested);
        }).whenComplete((image,error)->MinecraftClient.getInstance().execute(()->{
            synchronized(this) {
                try {
                    if (error!=null || image==null || closed || System.nanoTime()-lastVisible>750_000_000L) {
                        if(image!=null) image.close();
                        finish(error);return;
                    }
                    if(texture==null || width!=requested) {
                        releaseTexture();
                        texture=BloomCosmeticsRuntime.registerTexture("cape-detail",key,"live","Delight cape detail",image).getNow(null);
                        if(texture==null)throw new IllegalStateException("Texture registration deferred");
                        width=requested;
                    } else upload(image);
                    displayed=track.frame(frame);
                    allocated.addAndGet(desired-resident);resident=desired;
                    finish(null);
                } catch(Throwable failure) {finish(failure);}
            }
        }));
        return texture;
    }

    private void upload(NativeImage image) {
        var handle=MinecraftClient.getInstance().getTextureManager().getTexture(texture);
        //? if <26.4 {
        if (!(handle instanceof NativeImageBackedTexture dynamic)) {
            image.close();throw new IllegalStateException("Missing live cape texture");
        }
        //? if <26.1 {
        dynamic.setImage(image);
        //?} else {
        /*dynamic.setPixels(image);
        *///?}
        dynamic.upload();
        //?} else {
        /*try(image) {
            image.writeToGpuTexture(RenderSystem.getDevice().createCommandEncoder(), handle.textureView().texture());
        }
        *///?}
    }

    NativeImage decode(ByteBuffer encoded, int target) {
        ByteBuffer source=MemoryUtil.memAlloc(encoded.remaining());
        try {
            source.put(encoded.duplicate()).flip();
            int[] w={0},h={0},components={0};
            if(!STBImage.stbi_info_from_memory(source,w,h,components) || w[0]!=maxWidth || h[0]!=maxWidth*8/5)
                throw new IllegalArgumentException("Invalid detail dimensions");
            ByteBuffer rgba=STBImage.stbi_load_from_memory(source,w,h,components,4);
            if(rgba==null)throw new IllegalArgumentException("Invalid detail pixels");
            try{return pack(rgba,target);} finally {STBImage.stbi_image_free(rgba);}
        } finally {MemoryUtil.memFree(source);}
    }

    // Only the used 22 x 17 UV area. Never allocate an 8192 x 4096 texture.
    private NativeImage pack(ByteBuffer pixels,int target) {
        int scale=target/10, stride=22*scale;
        NativeImage result=new NativeImage(stride,17*scale,false);
        try {
            //? if >=26.2 {
            /*ByteBuffer out=result.getPixelBytes().order(pixels.order());
            *///?}
            for(int y=0;y<17*scale;y++){
                int row=Math.max(0,y-scale)*maxWidth/target*maxWidth;
                //? if >=26.2 {
                /*if(target==maxWidth && y>=scale) {
                    int offset=y*stride*4;
                    out.put(offset+scale*4,pixels,row*4,target*4);
                    out.put(offset+12*scale*4,pixels,row*4,target*4);
                    for(int x=0;x<scale;x++){
                        out.putInt(offset+4*x,pixels.getInt(row*4));
                        out.putInt(offset+4*(11*scale+x),pixels.getInt((row+target-1)*4));
                    }
                    continue;
                }
                *///?}
                for(int x=0;x<stride;x++){
                    int u=x<scale?0:x>=12*scale?x-12*scale:Math.min(target-1,x-scale);
                    int source=(row+u*maxWidth/target)*4;
                    //? if <26.2 {
                    result.setColorArgb(x,y,(pixels.get(source+3)<<24)|((pixels.get(source)&255)<<16)|
                        ((pixels.get(source+1)&255)<<8)|(pixels.get(source+2)&255));
                    //?} else {
                    /*out.putInt((y*stride+x)*4,pixels.getInt(source));
                    *///?}
                }
            }
            return result;
        } catch(Throwable error){result.close();throw error;}
    }

    private void finish(Throwable failure) {
        WORK.release();busy=false;
        if(failure!=null) retry=System.nanoTime()+15_000_000_000L;
        if(closed || failure!=null || System.nanoTime()-lastVisible>750_000_000L) release();
    }

    private void releaseTexture(){
        if(texture!=null)BloomCapeService.releaseDetail(texture);
        texture=null;width=0;displayed=null;
    }
    private void release(){
        releaseTexture();track=null;allocated.addAndGet(-resident);resident=0;
    }
    synchronized void expire(long now){
        if(!busy && resident>0 && now-lastVisible>2_000_000_000L)release();
    }
    synchronized void close(List<Identifier> frames){
        closed=true;
        for(var id:frames)ACTIVE.remove(id,this);
        if(!busy)release();
    }
}
