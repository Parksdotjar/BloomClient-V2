package org.delight.culling;
import net.caffeinemc.mods.sodium.client.render.chunk.region.RenderRegion;
public interface Epoch { byte[] phaseSync(long gen,RenderRegion region,int pass); }
