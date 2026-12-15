package org.bloomclient.cosmetics.tweaks;

import net.fabricmc.fabric.api.client.keybinding.v1.KeyBindingHelper;
import net.minecraft.client.MinecraftClient;
import net.minecraft.client.option.KeyBinding;
import net.minecraft.component.DataComponentTypes;
import net.minecraft.entity.EquipmentSlot;
import net.minecraft.item.BlockItem;
import net.minecraft.item.ItemStack;
import net.minecraft.item.Items;
import net.minecraft.registry.tag.BlockTags;
import net.minecraft.screen.slot.SlotActionType;
import net.minecraft.text.Text;
import net.minecraft.util.Hand;
import net.minecraft.util.hit.BlockHitResult;
import org.bloomclient.cosmetics.mixin.client.TweakActions;
import static org.bloomclient.cosmetics.tweaks.Feature.*;
import static org.bloomclient.cosmetics.tweaks.Setting.*;

public final class Assist {
    private static KeyBinding repeat,cycle,wings,rocket;
    private static Object owner,level,target;
    private static boolean running,latched,blocked,right,continuous,using,attacking,wasFlying,warned;
    private static int activeSlot=-1,restoreSlot=-1,restoreSource=-1,delay,armorSource=-1;
    private static final AssistRules.Jump jump=new AssistRules.Jump();
    private static long next, saverNotice;
    public static boolean protectHand(boolean use) {
        if (!on(SAVER,ENABLED) || use && !on(SAVER,SAVE_USE) || !ready(mc())) return false;
        var player=mc().player;
        var held=player.getMainHandStack();
        if (use && held.isEmpty()) held=player.getOffHandStack();
        if (!held.isDamageable() || !AssistRules.protect(remaining(held),get(SAVER,RESERVE))) return false;
        long now=System.nanoTime();
        if (on(SAVER,NOTIFY) && now>=saverNotice) {
            notice("Tool protected · "+remaining(held)+" uses left");
            saverNotice=now+1_500_000_000L;
        }
        return true;
    }
    private static ItemStack before,original,tool,armor;

    static void register(KeyBinding.Category category) {
        repeat=bind("repeat",category);
        cycle=bind("cycle",category);
        wings=bind("wings",category);
        rocket=bind("rocket",category);
    }
    private static KeyBinding bind(String name,KeyBinding.Category category) {
        // Minecraft 26.3 uses SDL scancodes. A literal GLFW -1 is an invalid index there.
        //? if <26.1 {
        int unbound=net.minecraft.client.util.InputUtil.UNKNOWN_KEY.getCode();
        //?} else {
        /*int unbound=com.mojang.blaze3d.platform.InputConstants.UNKNOWN.getValue();
        *///?}
        return KeyBindingHelper.registerKeyBinding(new KeyBinding("key.delight_tweaks."+name,unbound,category));
    }
    private static boolean pressed(KeyBinding key) {
        boolean any=false;
        while (key.wasPressed()) any=true;
        return any;
    }
    private static MinecraftClient mc() { return MinecraftClient.getInstance(); }
    private static boolean on(Feature f,Setting key) { return Preferences.on(f,key); }
    private static int get(Feature f,Setting key) { return Preferences.get(f,key); }
    private static boolean enabled(Feature f) {
        return on(f,ENABLED) && (on(f,SERVERS) || mc().isInSingleplayer());
    }
    private static boolean ready(MinecraftClient client) {
        return DelightTweaks.playing() && client.world!=null && client.interactionManager!=null
            && !client.isPaused() && client.player.isAlive() && !client.player.isSpectator()
            && client.player.currentScreenHandler==client.player.playerScreenHandler
            && client.player.currentScreenHandler.getCursorStack().isEmpty();
    }
    private static void notice(String message) {
        var client=mc();
        client.player.sendMessage(Text.literal(message),true);
    }
    private static ItemStack at(int index) {
        var inventory=mc().player.getInventory();
        return index==36 ? mc().player.getOffHandStack() : inventory.getStack(index);
    }
    private static int selected() { return mc().player.getInventory().getSelectedSlot(); }
    private static int end(Feature f) { return AssistRules.searchEnd(get(f,SEARCH)); }
    private static boolean excluded(Feature f,int i) { return i+1==get(f,SKIP_SLOT); }
    private static int remaining(ItemStack s) { return s.getMaxDamage()-s.getDamage(); }
    private static boolean same(ItemStack a,ItemStack b) { return ItemStack.areItemsAndComponentsEqual(a,b); }
    private static void swap(int menuSlot,int hotbar) {
        var client=mc();
        client.interactionManager.clickSlot(client.player.playerScreenHandler.syncId,menuSlot,hotbar,SlotActionType.SWAP,client.player);
    }
    private static void equip(int index) {
        if (index<9) mc().player.getInventory().setSelectedSlot(index);
        else swap(AssistRules.sourceSlot(index),selected());
    }
    private static void reset() {
        running=latched=right=continuous=warned=false;
        blocked=repeat.isPressed();
        next=0;
        activeSlot=restoreSlot=restoreSource=-1;
        target=original=tool=before=null;
    }
    public static boolean mining() {
        return continuous && ready(mc()) && safeClick(mc().player.getMainHandStack());
    }

    static void before(MinecraftClient client) {
        boolean start=pressed(repeat), change=pressed(cycle), changeArmor=pressed(wings), boost=pressed(rocket);
        if (owner!=client.player || level!=client.world || !ready(client)) {
            if (owner!=client.player || level!=client.world || client.player==null || !client.player.isAlive()) {
                armorSource=-1;
                armor=null;
                wasFlying=false;
            }
            jump.reset(client.options.jumpKey.isPressed());
            owner=client.player;
            level=client.world;
            reset();
            return;
        }
        activeSlot=-1;
        boolean flightEnabled=enabled(FLIGHT);
        if (!flightEnabled) {
            jump.reset(client.options.jumpKey.isPressed());
            armorSource=-1;
            armor=null;
            wasFlying=false;
        }
        if (!enabled(SMART_TOOLS) && !enabled(CLICKER) && !enabled(REFILL) && !flightEnabled) return;
        continuous=false;
        if (flightEnabled && flight(changeArmor,boost)) { activeSlot=-1; return; }
        boolean wasRunning=running;
        if (!repeat.isPressed()) blocked=false;
        if (change && enabled(CLICKER)) {
            int mode=(get(CLICKER,CLICK_MODE)+1)%3;
            Preferences.set(CLICKER,CLICK_MODE,mode);
            Preferences.save();
            right=false;
            notice(CLICK_MODE.display(mode));
        }
        if (enabled(CLICKER) && start && !blocked) latched=!latched;
        running=enabled(CLICKER) && !blocked && (on(CLICKER,ACTIVATION) ? latched : repeat.isPressed());
        if (running!=wasRunning) {
            next=0;
            right=false;
            if (on(CLICKER,NOTIFY)) notice(running ? "Auto Clicker on" : "Auto Clicker off");
        }
        boolean left=running && AssistRules.scheduledButton(get(CLICKER,CLICK_MODE),right)==0;
        boolean manual=client.options.attackKey.isPressed();
        if (enabled(SMART_TOOLS) && !client.player.isUsingItem()) {
            if (manual || left) chooseTool();
            else restore();
        }
        if (!running && !enabled(REFILL) && !enabled(SMART_TOOLS)) return;
        activeSlot=selected();
        before=at(activeSlot).copy();
        using=client.options.useKey.isPressed() || client.player.isUsingItem();
        attacking=manual;
        if (!running || client.player.isUsingItem()) return;
        if (on(CLICKER,FULL_STOP) && client.player.getInventory().getEmptySlot()<0) {
            stop("Inventory full");
            return;
        }
        if (!safeClick(before) && enabled(SMART_TOOLS) && on(SMART_TOOLS,SPARE) && spare(before))
            before=at(activeSlot).copy();
        if (!safeClick(before) || (!left && !safeClick(client.player.getOffHandStack()))) {
            stop("Tool protected");
            return;
        }
        if (!left && before.isEmpty() && client.player.getOffHandStack().isEmpty()) {
            stop("Out of items");
            return;
        }
        long time=System.nanoTime();
        boolean block=client.crosshairTarget instanceof BlockHitResult hit &&
            hit.getType()==net.minecraft.util.hit.HitResult.Type.BLOCK;
        continuous=left && block && on(CLICKER,MINE) && get(CLICKER,CLICK_MODE)==0;
        attacking|=continuous;
        if (manual || client.options.useKey.isPressed() || time<next) return;
        var actions=(TweakActions)(Object)client;
        if (left) {
            attacking=true;
            if (!continuous || !client.interactionManager.isBreakingBlock()) actions.delightAttack();
        } else {
            using=true;
            actions.delightUse();
        }
        next=time+get(CLICKER,left ? LEFT_MS : RIGHT_MS)*1_000_000L;
        right=!right;
    }

    private static boolean safeClick(ItemStack stack) {
        return !on(CLICKER,PROTECT) || !stack.isDamageable() ||
            !AssistRules.protect(remaining(stack),get(CLICKER,RESERVE));
    }
    private static void stop(String reason) {
        running=latched=continuous=false;
        blocked=true;
        if (on(CLICKER,NOTIFY)) notice("Auto Clicker stopped · "+reason);
    }

    static void after(MinecraftClient client) {
        if (activeSlot<0 || !ready(client) || client.player!=owner || selected()!=activeSlot || before.isEmpty()) return;
        var held=at(activeSlot);
        if (before.isDamageable() && (using || attacking) && enabled(SMART_TOOLS) && on(SMART_TOOLS,SPARE)
            && (held.isEmpty() || held.getItem()==before.getItem() && remaining(held)<=get(SMART_TOOLS,RESERVE))) {
            if (spare(before)) return;
            if (running && held.isEmpty()) stop("No spare tool");
        }
        if (!using || !enabled(REFILL) || excluded(REFILL,activeSlot) || !before.isStackable()
            || !held.isEmpty() && !same(held,before)
            || !AssistRules.refill(before.getCount(),held.getCount(),get(REFILL,REFILL_AT))) return;
        boolean allowed=switch (get(REFILL,REFILL_KIND)) {
            case 1 -> before.getItem() instanceof BlockItem;
            case 2 -> before.get(DataComponentTypes.FOOD)!=null;
            case 3 -> before.getItem()==Items.FIREWORK_ROCKET;
            default -> true;
        };
        if (!allowed) return;
        int source=-1, count=held.getCount();
        for (int i=0;i<end(REFILL);i++) {
            var candidate=at(i);
            if (i!=activeSlot && !excluded(REFILL,i) && candidate.getCount()>count && same(candidate,before)) {
                source=i;
                count=candidate.getCount();
            }
        }
        if (source>=0) {
            swap(AssistRules.sourceSlot(source),activeSlot);
            if (on(REFILL,NOTIFY)) notice("Refilled ×"+count);
        }
    }

    private static boolean spare(ItemStack previous) {
        if (excluded(SMART_TOOLS,selected())) return false;
        int best=-1;
        for (int i=0;i<end(SMART_TOOLS);i++) {
            if (i==selected() || excluded(SMART_TOOLS,i) || i==restoreSource || i==restoreSlot) continue;
            var candidate=at(i);
            if (candidate.getItem()==previous.getItem() && remaining(candidate)>get(SMART_TOOLS,RESERVE)
                && (best<0 || remaining(candidate)>remaining(at(best)))) best=i;
        }
        if (best<0) return false;
        swap(AssistRules.sourceSlot(best),selected());
        return true;
    }

    private static void chooseTool() {
        var client=mc();
        if (excluded(SMART_TOOLS,selected())) return;
        var held=at(selected());
        if (held.isDamageable() && on(SMART_TOOLS,SPARE) && remaining(held)<=get(SMART_TOOLS,RESERVE)) spare(held);
        if (!on(SMART_TOOLS,BEST_TOOL) || !(client.crosshairTarget instanceof BlockHitResult hit)
            || hit.getType()!=net.minecraft.util.hit.HitResult.Type.BLOCK) return;
        var pos=hit.getBlockPos();
        if (!pos.equals(target)) { target=pos; delay=get(SMART_TOOLS,TOOL_DELAY); }
        if (delay>0) { delay--; return; }
        var state=client.world.getBlockState(pos);
        boolean leaves=state.isIn(BlockTags.LEAVES) && !on(SMART_TOOLS,LEAVES);
        int best=-1, preference=get(SMART_TOOLS,FAVOR);
        double score=0;
        for (int i=0;i<end(SMART_TOOLS);i++) {
            var stack=at(i);
            if (!stack.isDamageable() || remaining(stack)<=get(SMART_TOOLS,RESERVE) || excluded(SMART_TOOLS,i)) continue;
            boolean enchanted=false;
            if (preference>=2) for (var ench:stack.getEnchantments().getEnchantments()) {
                var id=ench.getKey().orElseThrow().getValue().toString();
                if (id.equals(preference==2 ? "minecraft:silk_touch" : "minecraft:fortune")) enchanted=true;
            }
            double rank=AssistRules.score(stack.getMiningSpeedMultiplier(state),stack.isSuitableFor(state),
                leaves && stack.getItem()==Items.SHEARS,remaining(stack),preference,enchanted);
            if (rank>score || rank>0 && rank==score && i==selected()) { score=rank; best=i; }
        }
        if (best<0 || best==selected()) return;
        if (restoreSlot>=0) {
            restore();
            target=null;
            return;
        }
        if (on(SMART_TOOLS,RETURN_TOOL)) {
            restoreSlot=selected();
            restoreSource=best;
            original=at(restoreSlot).copy();
            tool=at(best).copy();
        }
        equip(best);
    }
    private static void restore() {
        target=null;
        if (restoreSlot<0) return;
        if (restoreSource<9) {
            if (selected()==restoreSource) mc().player.getInventory().setSelectedSlot(restoreSlot);
        } else if (selected()==restoreSlot && (at(restoreSlot).isEmpty() || at(restoreSlot).getItem()==tool.getItem())
            && same(at(restoreSource),original)) {
            swap(AssistRules.sourceSlot(restoreSource),restoreSlot);
        }
        restoreSlot=restoreSource=-1;
    }

    private static boolean flightRocket(ItemStack stack) {
        var data=stack.get(DataComponentTypes.FIREWORKS);
        return stack.getItem()==Items.FIREWORK_ROCKET && data!=null && data.explosions().isEmpty();
    }
    private static boolean flight(boolean changeArmor,boolean boost) {
        var client=mc();
        var player=client.player;
        var chest=player.getEquippedStack(EquipmentSlot.CHEST);
        boolean gliding=player.isGliding();
        boolean auto=jump.press(client.options.jumpKey.isPressed(),player.isOnGround(),
            on(FLIGHT,DOUBLE_JUMP) && !gliding && !player.isUsingItem() && !player.hasVehicle()
            && !player.isTouchingWater() && !player.isClimbing() && !player.getAbilities().allowFlying
            && chest.getItem()!=Items.ELYTRA);
        changeArmor|=auto;
        boolean landed=wasFlying && player.isOnGround();
        if (gliding || landed) wasFlying=gliding;
        boolean low=chest.getItem()==Items.ELYTRA && remaining(chest)<=get(FLIGHT,WING_WARN);
        if (low && !warned && on(FLIGHT,NOTIFY)) notice("Elytra · "+remaining(chest)+" uses left");
        warned=low;
        if (player.isUsingItem()) {
            if (landed) wasFlying=true;
            return false;
        }
        if (changeArmor || landed && on(FLIGHT,LAND) && armorSource>=0 && chest.getItem()==Items.ELYTRA) {
            boolean wearing=chest.getItem()==Items.ELYTRA;
            int found=-1;
            if (wearing && armorSource>=0 && same(armor,at(armorSource))) found=armorSource;
            if (found<0 && changeArmor) for (int i=0;i<end(FLIGHT);i++) {
                var candidate=at(i);
                var wearable=candidate.get(DataComponentTypes.EQUIPPABLE);
                if (wearable!=null && wearable.slot()==EquipmentSlot.CHEST &&
                    (wearing ? candidate.getItem()!=Items.ELYTRA : candidate.getItem()==Items.ELYTRA && remaining(candidate)>1)) {
                    found=i;
                    break;
                }
            }
            if (found<0) { if (changeArmor && !auto) notice("No matching equipment"); return false; }
            int hotbar=found<9 ? found : selected();

            if (!mc().player.playerScreenHandler.getSlot(6).canTakeItems(player)) {
                notice("Chest equipment is locked");
                return false;
            }
            if (!wearing) armor=chest.copy();
            if (found>=9) swap(AssistRules.sourceSlot(found),hotbar);
            swap(6,hotbar);
            if (found>=9) swap(AssistRules.sourceSlot(found),hotbar);
            if (!wearing && player.getEquippedStack(EquipmentSlot.CHEST).getItem()!=Items.ELYTRA) return false;
            armorSource=wearing ? -1 : found;
            if (auto) wasFlying=true;
            return true;
        }
        if (!boost || !gliding && !on(FLIGHT,ROCKETS)) return false;
        boolean off=flightRocket(player.getOffHandStack());
        int source=-1;
        if (!off) {
            for (int i=0;i<end(FLIGHT);i++)
                if (flightRocket(at(i))) {
                    source=i;
                    break;
                }
            if (source<0) { notice("No flight rockets"); return false; }
        }
        int slot=selected();
        if (!off && source!=slot) swap(AssistRules.sourceSlot(source),slot);
        client.interactionManager.interactItem(player,off ? Hand.OFF_HAND : Hand.MAIN_HAND);
        if (!off && source!=slot) swap(AssistRules.sourceSlot(source),slot);
        return true;
    }
}
