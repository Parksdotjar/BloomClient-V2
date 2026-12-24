import { Component, createRef, type ReactNode } from "react";
import { XIcon } from "../../launcher-icons";
import { DelightPlayerPreview, type PlayerPreviewProps } from "../DelightPlayerPreview";
import "./client-inspection.css";

type Props = {
  selection?: string;
  label: string;
  player: PlayerPreviewProps;
  close: () => void;
  children: ReactNode;
};

type Snapshot = { player: DOMRect; previous?: HTMLDivElement };

function parts(root: HTMLElement) {
  return Array.from(root.querySelectorAll<HTMLElement>([
    ".locker-detail-copy", ".hat-helmet", ".wing-colors legend", ".wing-color", ".aura-controls", ".wing-reset",
    ".wing-actions button", ".locker-skin-model", ".locker-detail-base > :not(.locker-detail-copy)",
  ].join(",")));
}

// Keep the real form and player interactive. Only the outgoing controls need
// a short-lived, inert copy when React replaces or removes them.
export class ClientInspection extends Component<Props> {
  private root = createRef<HTMLElement>();
  private figure = createRef<HTMLDivElement>();
  private controls = createRef<HTMLDivElement>();
  private animations: Animation[] = [];
  private movement?: Animation;
  private outgoing?: HTMLElement;

  private model() {
    return this.figure.current!.querySelector<HTMLElement>(".ch-inspection-model")!;
  }

  private dismiss = () => {
    if (!this.props.selection) return;
    const gallery = this.root.current?.parentElement;
    if (this.root.current?.contains(document.activeElement)) {
      gallery?.querySelector<HTMLButtonElement>('.locker-art[aria-pressed="true"]')?.focus({ preventScroll: true });
    }
    this.props.close();
  };

  private onKey = (event: KeyboardEvent) => {
    if (!this.props.selection || event.defaultPrevented || event.key !== "Escape") return;
    if (document.querySelector('dialog[open], [aria-modal="true"], [aria-expanded="true"][aria-haspopup], .ch-nav details[open]')) return;
    event.preventDefault();
    this.dismiss();
  };

  private onBlank = (event: MouseEvent) => {
    if (event.button || !(event.target instanceof Element)) return;
    if (event.target.matches(".ch-locker-body, .wardrobe-gallery, .locker-grid, .locker-collection, .ch-inspection")) this.dismiss();
  };

  componentDidMount() {
    document.addEventListener("keydown", this.onKey);
    this.root.current?.closest<HTMLElement>(".ch-locker-body")?.addEventListener("click", this.onBlank);
  }

  getSnapshotBeforeUpdate(previous: Props): Snapshot | null {
    if (!this.props.player.motion || previous.selection === this.props.selection) return null;
    const form = this.controls.current;
    const snapshot: Snapshot = { player: this.model().getBoundingClientRect() };
    if (form && previous.selection) {
      const copy = form.cloneNode(true) as HTMLDivElement;
      copy.inert = true;
      copy.setAttribute("aria-hidden", "true");
      copy.classList.add("ch-inspection-outgoing");
      copy.style.top = form.offsetTop + "px";
      copy.querySelectorAll("[id]").forEach(node => node.removeAttribute("id"));
      // An interrupted entrance must not flash the rows that are still hidden.
      if (this.animations.length) {
        const liveRows = parts(form);
        parts(copy).forEach((row, i) => { row.style.opacity = getComputedStyle(liveRows[i]).opacity; });
      }
      snapshot.previous = copy;
    }
    return snapshot;
  }

  componentDidUpdate(previous: Props, _state: unknown, snapshot: Snapshot | null) {
    if (!this.props.player.motion) this.stop();
    if (!snapshot) return;
    const figure = this.model();
    const open = !!this.props.selection;
    const switching = open && !!previous.selection;
    this.stop(switching);
    if (!switching) {
      // Move between the measured poses without resizing the WebGL buffer
      // for each animation frame. Interruptions start at the visible pose.
      const before = snapshot.player, after = figure.getBoundingClientRect();
      const dy = before.top - after.top + (before.height - after.height) / 2;
      const scale = before.height / Math.max(1, after.height);
      this.movement = figure.animate([
        { transform: "translateY(" + dy + "px) scale(" + scale + ")" }, { transform: "none" },
      ], { duration: 350, delay: open ? 0 : 75, fill: "backwards", easing: "cubic-bezier(.2,.78,.22,1)" });
    }

    const old = snapshot.previous;
    if (old) {
      this.outgoing = old;
      this.root.current!.append(old);
    }
    const before = old ? parts(old) : [];
    const after = this.controls.current ? parts(this.controls.current) : [];
    const changed = (a: HTMLElement, b?: HTMLElement) => !b || a.className !== b.className ||
      a.textContent !== b.textContent || a.querySelector("[aria-checked]")?.getAttribute("aria-checked") !==
      b.querySelector("[aria-checked]")?.getAttribute("aria-checked") ||
      Math.abs(a.getBoundingClientRect().top - b.getBoundingClientRect().top) > 1;
    const still = { opacity: 1, transform: "none" };
    const hidden = { opacity: 0, transform: switching ? "none" : "translateY(12px)" };
    before.forEach((row, index) => {
      if (switching && !changed(row, after[index])) {
        row.style.visibility = "hidden";
        return;
      }
      const start = { ...still, opacity: Number(row.style.opacity || 1) };
      this.animations.push(row.animate(switching ? [start, { opacity: start.opacity * 0.14 }, hidden] : [start, hidden], {
        duration: switching ? 180 : 145, delay: switching ? 0 : (before.length - index - 1) * 15,
        easing: switching ? "linear" : "ease-in", fill: "forwards",
      }));
    });
    after.forEach((row, index) => {
      if (switching && !changed(row, before[index])) return;
      this.animations.push(row.animate(switching ? [hidden, { opacity: 0.14 }, still] : [hidden, still], {
        duration: switching ? 180 : 215, delay: switching ? 0 : 75 + index * 24,
        easing: switching ? "linear" : "cubic-bezier(.2,.72,.2,1)", fill: "backwards",
      }));
    });
    const batch = this.animations;
    void Promise.allSettled(batch.map(animation => animation.finished)).then(() => {
      if (this.animations === batch) this.stop(true);
    });
  }

  componentWillUnmount() {
    document.removeEventListener("keydown", this.onKey);
    this.root.current?.closest<HTMLElement>(".ch-locker-body")?.removeEventListener("click", this.onBlank);
    this.stop();
  }

  private stop(keepMoving = false) {
    if (!keepMoving) {
      this.movement?.cancel();
      this.movement = undefined;
    }
    for (const animation of this.animations) animation.cancel();
    this.animations = [];
    this.outgoing?.remove();
    this.outgoing = undefined;
  }

  render() {
    const { selection, label, player, children } = this.props;
    return <aside className="locker-detail ch-inspection" ref={this.root} aria-label={label}
      data-inspecting={selection ? "true" : "false"}>
      <div ref={this.figure} className="ch-inspection-figure">
        <DelightPlayerPreview {...player} inspectionKey={selection ?? "rest"} equippedStage />
      </div>
      {selection && <>
        <button className="wardrobe-close" type="button" onClick={this.dismiss} title="Close preview" aria-label="Close preview">
          <XIcon size={16}/>
        </button>
        <div ref={this.controls} className="ch-inspection-controls">{children}</div>
      </>}
    </aside>;
  }
}
