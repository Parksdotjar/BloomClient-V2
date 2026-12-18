package org.delight.presentation;

import java.util.List;
import java.util.RandomAccess;
import net.minecraft.class_287;
import net.minecraft.class_765;
import net.minecraft.class_777;
import net.minecraft.class_2350;
import net.minecraft.class_4587;
import net.minecraft.class_4588;
import net.minecraft.class_5611;
import net.minecraft.class_9848;
import net.vulkanmod.interfaces.ExtendedVertexBuilder;
import net.vulkanmod.mixin.matrix.PoseAccessor;
import net.vulkanmod.render.util.MathUtil;
import net.vulkanmod.render.vertex.format.I32_SNorm;
import net.vulkanmod.vulkan.util.ColorUtil;
import org.joml.Matrix4f;
import org.joml.Vector3fc;

/** Uniform-brightness item quads for 1.21.11 with VulkanMod 0.6.8. */
public final class HeldItemQuads {
    private HeldItemQuads() {}

    public static boolean draw(class_4587 stack, class_4588 consumer, List<class_777> quads,
                               int[] tints, int light, int overlay) {
        if (!(quads instanceof RandomAccess) || !(consumer instanceof ExtendedVertexBuilder extended))
            return false;

        ExtendedVertexBuilder direct = null;
        if (consumer.getClass() == class_287.class) {
            if (!extended.canUseFastVertex()) return false;
            direct = extended;
        } else {
            // These private vanilla multi-consumers forward the unpacked normal
            // to each delegate. Keep the original glint/decal handling intact.
            String type = consumer.getClass().getName();
            if (!type.equals("net.minecraft.class_4720$class_4589")
                    && !type.equals("net.minecraft.class_4720$class_6189")) return false;
        }

        var pose = stack.method_23760();
        if (!((Object) pose instanceof PoseAccessor accessor)) return false;
        emit(pose, accessor.trustedNormals(), direct, consumer, quads, tints, light, overlay);
        return true;
    }

    static void emit(class_4587.class_4665 pose, boolean trusted, ExtendedVertexBuilder direct,
                     class_4588 consumer, List<class_777> quads, int[] tints, int light, int overlay) {
        Matrix4f matrix = pose.method_23761();
        class_2350 previousFace = null;
        int normal = 0;
        int previousTint = -1;
        int rgba = -1;
        for (int i = 0, end = quads.size(); i < end; i++) {
            class_777 quad = quads.get(i);
            int tint = quad.comp_3722();
            int argb = tint >= 0 && tint < tints.length ? tints[tint] : -1;
            if (argb != previousTint) {
                rgba = ColorUtil.RGBA.pack(class_9848.method_61327(argb) / 255.0f,
                        class_9848.method_61329(argb) / 255.0f,
                        class_9848.method_61331(argb) / 255.0f,
                        class_9848.method_61320(argb) / 255.0f);
                previousTint = argb;
            }

            class_2350 face = quad.comp_3723();
            if (face != previousFace) {
                Vector3fc axis = face.method_68072();
                normal = MathUtil.packTransformedNorm(pose.method_23762(), trusted, axis.x(), axis.y(), axis.z());
                previousFace = face;
            }
            // ItemRenderer uses a single packed light and brightness of 1 at
            // all four corners. Compute the emission-adjusted value once.
            int lit = class_765.method_62228(light, quad.comp_3726());
            vertex(direct, consumer, matrix, quad.comp_5238(), quad.comp_5242(), rgba, overlay, lit, normal);
            vertex(direct, consumer, matrix, quad.comp_5239(), quad.comp_5243(), rgba, overlay, lit, normal);
            vertex(direct, consumer, matrix, quad.comp_5240(), quad.comp_5244(), rgba, overlay, lit, normal);
            vertex(direct, consumer, matrix, quad.comp_5241(), quad.comp_5245(), rgba, overlay, lit, normal);
        }
    }

    private static void vertex(ExtendedVertexBuilder direct, class_4588 consumer, Matrix4f matrix,
                               Vector3fc position, long uv, int color, int overlay, int light, int normal) {
        float x = position.x(), y = position.y(), z = position.z();
        float tx = MathUtil.transformX(matrix, x, y, z);
        float ty = MathUtil.transformY(matrix, x, y, z);
        float tz = MathUtil.transformZ(matrix, x, y, z);
        float u = class_5611.method_76641(uv), v = class_5611.method_76642(uv);
        if (direct != null) {
            direct.vertex(tx, ty, tz, color, u, v, overlay, light, normal);
        } else {
            consumer.method_23919(tx, ty, tz, color, u, v, overlay, light,
                    I32_SNorm.unpackX(normal), I32_SNorm.unpackY(normal), I32_SNorm.unpackZ(normal));
        }
    }
}
