import { useRef, useState } from "react";
import { ArrowCounterClockwiseIcon, CheckIcon, ImageSquareIcon, LockKeyIcon, StackIcon, TrashIcon } from "../launcher-icons";
import "./pack-details.css";

export type PackBranding = { icon?: string; banner?: string; description?: string };

const webp = "data:image/webp;base64,";
const pictures = {
  icon: { name: "Icon", width: 256, height: 256, bytes: 70 * 1024 },
  banner: { name: "Banner", width: 1440, height: 360, bytes: 230 * 1024 },
};
type Picture = keyof typeof pictures;

export function artwork(value: string | undefined, kind: Picture) {
  if (value?.startsWith(webp) && value.length <= webp.length + 4 * Math.ceil(pictures[kind].bytes / 3))
    return value;
}

// Re-encode only the center crop. Source filenames, metadata and remote URLs stay out of the manifest.
export async function crop(file: File, kind: Picture) {
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 10 * 1024 * 1024) {
    throw new Error("Choose a PNG, JPEG or WebP image up to 10 MB.");
  }
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error("Couldn’t read this image. Choose another file.");
  });
  try {
    const { width, height, bytes } = pictures[kind];
    const ratio = Math.min(bitmap.width / width, bitmap.height / height);
    const w = width * ratio,
      h = height * ratio;
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(Math.min(width, w)));
    canvas.height = Math.max(1, Math.round(Math.min(height, h)));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Couldn’t prepare an image preview.");
    context.imageSmoothingQuality = "high";
    context.drawImage(
      bitmap,
      (bitmap.width - w) / 2,
      (bitmap.height - h) / 2,
      w,
      h,
      0,
      0,
      canvas.width,
      canvas.height,
    );
    for (const quality of [0.9, 0.76, 0.58, 0.4]) {
      const data = canvas.toDataURL("image/webp", quality);
      if (!data.startsWith(webp)) throw new Error("This device couldn’t convert the image to WebP.");
      if ((data.length - webp.length) * 0.75 <= bytes) return data;
    }
    throw new Error("Couldn’t fit this image in the pack. Try a smaller image.");
  } finally {
    bitmap.close();
  }
}

export function PackArtwork({ branding }: { branding?: PackBranding }) {
  const icon = artwork(branding?.icon, "icon");
  const banner = artwork(branding?.banner, "banner");
  if (!icon && !banner && !branding?.description) return null;
  return (
    <div className="gh-public-art">
      {banner && <img className="gh-pack-banner" alt="Pack banner" src={banner} />}
      {(icon || branding?.description) && (
        <div className="gh-public-caption">
          {icon && <img className="gh-pack-avatar" alt="Pack icon" src={icon} />}
          {branding?.description}
        </div>
      )}
    </div>
  );
}

export function PersonalPackIcon({
  icon,
  custom,
  save,
  onError,
}: {
  icon?: string;
  custom?: boolean;
  save: (icon?: string) => Promise<void>;
  onError: (message: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [working, setWorking] = useState(false);

  async function update(file?: File) {
    if (working) return;
    setWorking(true);
    try {
      const value = file ? await crop(file, "icon") : undefined;
      if (input.current) await save(value);
    } catch (reason) {
      if (input.current) onError(reason instanceof Error ? reason.message : String(reason));
    } finally {
      setWorking(false);
    }
  }

  return (
    <div className="gh-personal-icon" aria-busy={working}>
      <div className="gh-personal-preview">
        {icon ? <img src={icon} alt="" /> : <StackIcon size={25} />}
      </div>
      <div>
        <strong>Personal icon <LockKeyIcon size={14} /></strong>
        Private to your profile on this device. Shared packs keep the creator’s icon.
      </div>
      <div className="gh-pack-actions">
        <input
          hidden
          ref={input}
          type="file"
          aria-label="Personal pack icon"
          accept="image/png,image/jpeg,image/webp"
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = "";
            if (file) void update(file);
          }}
        />
        <button type="button" disabled={working} onClick={() => input.current?.click()}>
          <ImageSquareIcon size={15} />
          {working ? "Saving…" : "Choose my own"}
        </button>
        {custom && (
          <button type="button" disabled={working} onClick={() => void update()}>
            <ArrowCounterClockwiseIcon size={15} />
            Reset to creator icon
          </button>
        )}
      </div>
    </div>
  );
}

function ArtworkField({
  kind,
  value,
  change,
}: {
  kind: Picture;
  value?: string;
  change: (file?: File) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const { name, width, height } = pictures[kind];
  return (
    <div className="gh-pack-image-field">
      {kind === "icon" && artwork(value, "icon") && (
        <img className="gh-public-icon-preview" src={value} alt="Public icon preview" />
      )}
      <div>
        <strong>{name}</strong>
        {width} × {height} · Center crop
      </div>
      <input
        type="file"
        hidden
        ref={input}
        accept="image/png,image/jpeg,image/webp"
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = "";
          if (file) change(file);
        }}
      />
      <button type="button" onClick={() => input.current?.click()}>
        <ImageSquareIcon size={15} />
        {value ? "Change" : "Choose"} {kind}
      </button>
      {value && (
        <button
          type="button"
          className="gh-pack-clear"
          title={"Remove " + kind}
          aria-label={"Remove " + kind}
          onClick={() => change()}
        >
          <TrashIcon size={16} />
        </button>
      )}
    </div>
  );
}

export function PackAppearance({
  dirty,
  value,
  change,
  save,
}: {
  dirty: boolean;
  value: PackBranding;
  change: (next?: PackBranding) => void;
  save: (value: PackBranding) => void | Promise<void>;
}) {
  const [working, setWorking] = useState("");
  const [error, setError] = useState("");
  const editor = useRef<HTMLFieldSetElement>(null);
  async function apply(label: string, action: () => Promise<void>) {
    if (working) return;
    setWorking(label);
    setError("");
    try {
      await action();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : String(reason));
    } finally {
      setWorking("");
    }
  }
  return (
    <fieldset ref={editor} disabled={!!working} className="gh-pack-appearance">
      <h3>Pack appearance</h3>
      <p>
        Save your changes here. The icon, banner and description become public when you review and publish
        your next release.
      </p>
      <div className="gh-field">
        <div className="gh-label-line">
          <label htmlFor="gh-description">Description</label>
          <span>{value.description?.length ?? 0} / 320</span>
        </div>
        <textarea
          id="gh-description"
          className="text-input"
          maxLength={320}
          rows={3}
          value={value.description ?? ""}
          placeholder="What makes this pack different?"
          onChange={(event) => change({ ...value, description: event.currentTarget.value })}
        />
      </div>
      {(["icon", "banner"] as const).map((kind) => (
        <ArtworkField
          key={kind}
          kind={kind}
          value={value[kind]}
          change={(file) =>
            void apply("Preparing " + kind + "…", async () => {
              const image = file ? await crop(file, kind) : undefined;
              if (editor.current) change({ ...value, [kind]: image });
            })
          }
        />
      ))}
      <div className="gh-pack-actions">
        {error && <span role="alert">{error}</span>}
        {working && <span role="status">{working}</span>}
        <button
          type="button"
          disabled={!dirty}
          onClick={() => {
            change();
            setError("");
          }}
        >
          Discard
        </button>
        <button
          type="button"
          className="primary"
          disabled={!dirty}
          onClick={() =>
            void apply("Saving…", async () => {
              await save({
                icon: value.icon,
                banner: value.banner,
                description: value.description?.trim() || undefined,
              });
              if (editor.current) change();
            })
          }
        >
          <CheckIcon size={16} />
          Save appearance
        </button>
      </div>
    </fieldset>
  );
}
