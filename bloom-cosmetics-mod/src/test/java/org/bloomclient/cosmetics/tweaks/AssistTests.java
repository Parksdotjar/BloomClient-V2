package org.bloomclient.cosmetics.tweaks;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import javax.sound.sampled.AudioFormat;

final class AssistTests {
    @Test void doubleJumpOnlyOnSecondPress() {
        var jump=new AssistRules.Jump();
        assertFalse(jump.press(true,true,true));
        assertFalse(jump.press(true,false,true));
        assertFalse(jump.press(false,false,true));
        assertTrue(jump.press(true,false,true));
        assertFalse(jump.press(true,false,true));
        jump.reset(true);
        assertFalse(jump.press(true,false,true));
        assertFalse(jump.press(false,true,true));
        assertFalse(jump.press(true,false,true));
        assertFalse(jump.press(false,false,false));
        assertFalse(jump.press(true,false,true));
    }
    @Test void searchAllIncludesOnlyOffhandBeyondMainInventory() {
        assertEquals(9,AssistRules.searchEnd(0));
        assertEquals(36,AssistRules.searchEnd(1));
        assertEquals(37,AssistRules.searchEnd(2));
        assertEquals(45,AssistRules.sourceSlot(36));
        assertThrows(IllegalArgumentException.class,()->AssistRules.sourceSlot(37));
    }
    @Test void searchAcrossCategories() {
        assertArrayEquals(new Feature[]{Feature.FLIGHT},Feature.matches(" ELYtra "));
        assertTrue(java.util.Arrays.asList(Feature.matches("tool")).containsAll(java.util.List.of(Feature.SAVER,Feature.SMART_TOOLS)));
        assertEquals(0,Feature.matches("none-xyz").length);
        assertEquals(Feature.values().length,Feature.matches("").length);
    }
    @Test void inventoryDefaultsAndDistance() {
        assertEquals(100,Setting.BOX_SCALE.initial);
        assertEquals(1,Setting.DOUBLE_JUMP.initial);
        assertEquals(5,UtilityHud.meters(-2.5,64,4.5,0,64,0),.001);
    }
    @Test void leavesAndMining() {
        assertTrue(AssistRules.score(1,false,true,70,0,false)>AssistRules.score(12,true,false,800,0,false));
        assertEquals(0,AssistRules.score(1,false,false,900,0,false));
        assertTrue(AssistRules.score(4,true,false,200,2,true)>AssistRules.score(10,true,false,300,2,false));
        assertTrue(AssistRules.score(6,true,false,300,1,false)>AssistRules.score(10,true,false,100,1,false));
    }
    @Test void noInventorySlotCanPointAtArmorOrCraftingInputs() {
        for(int i=0;i<36;i++) assertEquals(i<9 ? i+36 : i,AssistRules.menuSlot(i));
        assertThrows(IllegalArgumentException.class,()->AssistRules.menuSlot(-1));
        assertThrows(IllegalArgumentException.class,()->AssistRules.menuSlot(36));
    }
    @Test void thresholdOnlyTriggersWhenCountFalls() {
        assertFalse(AssistRules.refill(1,1,1));
        assertFalse(AssistRules.refill(1,2,4));
        assertTrue(AssistRules.refill(1,0,0));
        assertTrue(AssistRules.refill(3,2,2));
    }
    @Test void clickTimingAndReserve() {
        assertEquals(0,AssistRules.scheduledButton(2,false));
        assertEquals(1,AssistRules.scheduledButton(2,true));
        assertEquals(1,AssistRules.scheduledButton(1,false));
        assertTrue(AssistRules.protect(2,0));
        assertTrue(AssistRules.protect(5,5));
        assertFalse(AssistRules.protect(6,5));
    }
    @Test void pickupMotionRetargetsInFlight() {
        var rows=new PickupRows<String>();
        rows.add("diamond",5,0,200,3,String::equals);
        var first=rows.rows.getFirst();
        assertEquals(-1,first.position(0,200));
        double current=first.position(80,200);
        rows.add("dirt",10,80,200,3,String::equals);
        assertEquals(current,first.position(80,200),.00001);
        assertEquals(1,first.position(280,200));
        rows.add("diamond",7,350,200,3,String::equals);
        assertSame(first,rows.rows.getFirst());
        assertEquals(12,first.count);
        assertEquals(0,first.position(550,200));
        assertEquals(.5,first.opacity(1250,200,1000),.001);
        rows.expire(1350,1000,3);
        assertTrue(rows.rows.isEmpty());
    }
    @Test void burstIsBounded() {
        var rows=new PickupRows<String>();
        for(int i=0;i<1000;i++) rows.add("item",1,i,200,4,(a,b)->false);
        assertEquals(4,rows.rows.size());
        assertEquals(999,rows.rows.getFirst().born);
    }
    @Test void customPickupSoundLoadsWithoutSpeakers(@org.junit.jupiter.api.io.TempDir java.nio.file.Path root) throws Exception {
        var folder=java.nio.file.Files.createDirectory(root.resolve("sounds"));
        var file=folder.resolve("pickup.wav");
        var samples=new byte[1600];
        samples[20]=42;
        try (var stream=new javax.sound.sampled.AudioInputStream(new java.io.ByteArrayInputStream(samples),
                new AudioFormat(8000,16,1,true,false),800)) {
            javax.sound.sampled.AudioSystem.write(stream,javax.sound.sampled.AudioFileFormat.Type.WAVE,file.toFile());
        }
        try (var loaded=PickupSound.open(folder,"pickup.wav")) {
            assertArrayEquals(samples,loaded.readAllBytes());
        }
        java.nio.file.Files.copy(file,root.resolve("outside.wav"));
        assertThrows(java.io.IOException.class,()->PickupSound.open(folder,"../outside.wav"));
        java.nio.file.Files.writeString(file,"broken");
        assertThrows(javax.sound.sampled.UnsupportedAudioFileException.class,()->PickupSound.open(folder,"pickup.wav"));
    }

    @Test void onlyShortPcmSounds() {
        var pcm=new AudioFormat(48000,16,2,true,false);
        assertTrue(PickupSound.valid(pcm,48000));
        assertFalse(PickupSound.valid(pcm,144001));
        assertFalse(PickupSound.valid(pcm,-1));
        assertFalse(PickupSound.valid(new AudioFormat(48000,8,1,true,false),100));
    }
}
