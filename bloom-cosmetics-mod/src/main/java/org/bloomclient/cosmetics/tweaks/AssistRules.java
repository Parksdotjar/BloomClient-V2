package org.bloomclient.cosmetics.tweaks;

final class AssistRules {
    static int searchEnd(int mode) { return mode==0 ? 9 : mode==1 ? 36 : 37; }
    static int sourceSlot(int index) { return index==36 ? 45 : menuSlot(index); }

    static final class Jump {
        private boolean held,armed;
        void reset(boolean down) { held=down; armed=false; }
        boolean press(boolean down, boolean ground, boolean allowed) {
            boolean edge=down && !held;
            held=down;
            if (!allowed) { armed=false; return false; }
            if (ground) armed=down;
            if (!edge || ground) return false;
            boolean launch=armed;
            armed=true;
            return launch;
        }
    }

    static boolean protect(int remaining,int reserve) {
        return remaining <= Math.max(2,reserve);
    }
    static int menuSlot(int slot) {
        if (slot<0 || slot>=36) throw new IllegalArgumentException("Inventory slot");
        return slot<9 ? 36+slot : slot;
    }
    static boolean refill(int before,int after,int threshold) {
        return before>after && after<=threshold;
    }
    static int scheduledButton(int mode,boolean alternateRight) {
        return mode==2 ? (alternateRight ? 1 : 0) : mode;
    }
    static double score(float speed,boolean suitable,boolean shears,int remaining,int preference,boolean enchanted) {
        if (shears) return 1e12;
        if (speed<=1 && !suitable) return 0;
        return (suitable ? 1e9 : 0) + (enchanted ? 1e8 : 0)
            + (preference==1 ? remaining*100.0+speed : speed*100000.0+remaining);
    }
}
