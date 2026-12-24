package org.bloomclient.cosmetics;

import net.fabricmc.api.ClientModInitializer;

public final class BloomCosmeticsClient implements ClientModInitializer {
    public static String apiBase() { return BloomCosmeticsRuntime.API_BASE; }
    @Override
    public void onInitializeClient() {
        BloomCosmeticsRuntime.trackLocalPlayer();
        BloomCapeService.get().start();
        DelightWings.get().start();
        DelightWings.hats().start();
        DelightWings.buddies().start();
        DelightWings.auras().start();
        DelightWingLayer.register();
        DelightWingPreview.register();
        BloomPresence.start();
        PartyConnection.start();
        org.bloomclient.cosmetics.emote.BloomEmotes.init();
    }
}
