package org.bloomclient.cosmetics.tweaks;

import java.nio.file.*;
import java.util.*;
import java.util.concurrent.atomic.AtomicBoolean;
import javax.sound.sampled.*;
import net.fabricmc.loader.api.FabricLoader;
import net.minecraft.client.MinecraftClient;
import net.minecraft.sound.SoundCategory;

final class PickupSound {
    private static Path folder() { return FabricLoader.getInstance().getConfigDir().resolve("delight-pickup-sounds"); }
    private static final AtomicBoolean playing=new AtomicBoolean();
    private static volatile String invalid="";
    private static long next;
    static String label() {
        String name=Preferences.sound();
        if (invalid.equals(name)) return "Invalid WAV · Change";
        return name.length()>19 ? name.substring(0,15)+"…" : name;
    }
    static void openFolder() {
        try {
            var folder=Files.createDirectories(folder());
            //? if <26.1 {
            net.minecraft.util.Util.getOperatingSystem().open(folder.toFile());
            //?} else if >=26.3 {
            /*com.mojang.blaze3d.Blaze3D.openUri(folder.toUri());
            *///?} else {
            /*net.minecraft.util.Util.getPlatform().openFile(folder.toFile());
            *///?}
        } catch (Exception e) { org.slf4j.LoggerFactory.getLogger("Delight Tweaks").warn("Cannot open pickup sounds folder",e); }
    }
    static void cycle() {
        var names=new ArrayList<String>();
        names.add("Vanilla");
        names.add("Soft pop");
        try (var files=Files.list(folder())) {
            files.filter(p->Files.isRegularFile(p,LinkOption.NOFOLLOW_LINKS))
                .map(p->p.getFileName().toString()).filter(n->n.toLowerCase(Locale.ROOT).endsWith(".wav"))
                .sorted().limit(64).forEach(names::add);
        } catch (java.io.IOException ignored) {}
        Preferences.sound(names.get((names.indexOf(Preferences.sound())+1)%names.size()));
        invalid="";
        play(Preferences.get(Feature.PICKUPS,Setting.FEED_VOLUME));
    }

    static void play(int percent) {
        String choice=Preferences.sound();
        if (percent<=0 || choice.equals("Vanilla") || choice.equals(invalid) || System.nanoTime()<next) return;
        var client=MinecraftClient.getInstance();
        float strength=percent/100f;
        if (choice.equals("Soft pop")) {
            //? if <26.1 {
            client.getSoundManager().play(net.minecraft.client.sound.PositionedSoundInstance.ui(
                net.minecraft.sound.SoundEvents.ENTITY_ITEM_PICKUP,1.4f,strength*.35f));
            //?} else {
            /*client.getSoundManager().play(net.minecraft.client.resources.sounds.SimpleSoundInstance.forUI(
                net.minecraft.sounds.SoundEvents.ITEM_PICKUP,1.4f,strength*.35f));
            *///?}
            next=System.nanoTime()+120_000_000L;
            return;
        }
        float volume=strength*client.options.getSoundVolume(SoundCategory.MASTER)*client.options.getSoundVolume(SoundCategory.PLAYERS);
        if (volume<=0 || !playing.compareAndSet(false,true)) return;
        next=System.nanoTime()+120_000_000L;
        Thread.startVirtualThread(()->{
            try {
                try (var sound=open(folder(),choice)) {
                    try (var clip=AudioSystem.getClip()) {
                        clip.open(sound);
                        if (!clip.isControlSupported(FloatControl.Type.MASTER_GAIN)) return;
                        var gain=(FloatControl)clip.getControl(FloatControl.Type.MASTER_GAIN);
                        gain.setValue(Math.clamp((float)(20*Math.log10(volume)),gain.getMinimum(),gain.getMaximum()));
                        clip.start();
                        Thread.sleep(clip.getMicrosecondLength()/1000+30);
                    }
                }
            } catch (Exception e) { invalid=choice; }
            finally { playing.set(false); }
        });
    }
    static AudioInputStream open(Path folder,String choice) throws java.io.IOException, UnsupportedAudioFileException {
        Path file=folder.resolve(choice).normalize();
        if (!folder.equals(file.getParent()) || !choice.toLowerCase(Locale.ROOT).endsWith(".wav")
            || !Files.isRegularFile(file,LinkOption.NOFOLLOW_LINKS) || Files.size(file)>600000)
            throw new java.io.IOException("Select a WAV file in the pickup sounds folder.");
        var sound=AudioSystem.getAudioInputStream(file.toFile());
        if (!valid(sound.getFormat(),sound.getFrameLength())) {
            sound.close();
            throw new java.io.IOException("Use a 16-bit PCM WAV up to three seconds long.");
        }
        return sound;
    }
    static boolean valid(AudioFormat f,long frames) {
        return AudioFormat.Encoding.PCM_SIGNED.equals(f.getEncoding()) && f.getSampleSizeInBits()==16
            && f.getChannels()>=1 && f.getChannels()<=2 && f.getSampleRate()>=8000 && f.getSampleRate()<=48000
            && frames>0 && frames<=f.getSampleRate()*3;
    }
}
