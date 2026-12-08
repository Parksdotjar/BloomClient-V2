package org.bloomclient.cosmetics.emote;

import com.google.gson.*;
import net.fabricmc.loader.api.FabricLoader;
import java.nio.file.*;

public final class EmoteSettings {
    public static boolean autoThirdPerson=true;
    public static boolean multiplayer=true;
    private static JsonObject saved=new JsonObject();
    private static Path path() {return FabricLoader.getInstance().getConfigDir().resolve("bloom-emotes.json");}
    public static void load() {
        try {
            if (Files.exists(path())) {
                saved = JsonParser.parseString(Files.readString(path())).getAsJsonObject();
                autoThirdPerson = !saved.has("autoThirdPerson") || saved.get("autoThirdPerson").getAsBoolean();
                multiplayer = !saved.has("multiplayer") || saved.get("multiplayer").getAsBoolean();
            }
        } catch(Exception ignored) {saved=new JsonObject();autoThirdPerson=true;multiplayer=false;}
    }
    public static void toggleCamera() {
        autoThirdPerson = saveToggle("autoThirdPerson", autoThirdPerson);
    }
    public static void toggleMultiplayer() {
        multiplayer = saveToggle("multiplayer", multiplayer);
        if (!multiplayer) EmoteNetwork.disconnect();
    }
    private static boolean saveToggle(String key, boolean current) {
        saved.addProperty(key, !current);
        Path temp=path().resolveSibling("bloom-emotes.json.tmp");
        try {
            Files.createDirectories(path().getParent());Files.writeString(temp,new GsonBuilder().setPrettyPrinting().create().toJson(saved));
            try {Files.move(temp,path(),StandardCopyOption.ATOMIC_MOVE,StandardCopyOption.REPLACE_EXISTING);}
            catch(AtomicMoveNotSupportedException e){Files.move(temp,path(),StandardCopyOption.REPLACE_EXISTING);}
            return !current;
        } catch(Exception e){saved.addProperty(key,current); return current;}
    }
}
