import { Component, createRef, type ReactElement } from "react";
import { panelMotion } from "./ChangedValue";
import { sameData } from "../services/panel-cache";
import "./panel-crossfade.css";

// Take the outgoing picture before React updates the live card. Focus and
// interaction stay on the original elements throughout the crossfade.
type Props = { value?: object | string | number; motion?: () => boolean; children: ReactElement };
export class PartnerPanelTransition extends Component<Props> {
  private host = createRef<HTMLDivElement>();
  private outgoing?: HTMLElement;
  private animations: Animation[] = [];

  getSnapshotBeforeUpdate(previous: Props) {
    if (previous.value === undefined || this.props.value === undefined || previous.value === this.props.value ||
        !(this.props.motion ?? panelMotion)() || sameData(previous.value, this.props.value)) return null;
    const live = this.host.current?.firstElementChild;
    if (!live) return null;
    const copy = live.cloneNode(true) as HTMLElement;
    copy.inert = true;
    copy.setAttribute("aria-hidden", "true");
    for (const el of copy.querySelectorAll("[id]")) el.removeAttribute("id");
    copy.removeAttribute("id");
    copy.classList.add("partner-outgoing");
    return copy;
  }
  componentDidUpdate(_previous: Props, _state: unknown, copy: HTMLElement | null) {
    if (this.props.value === undefined) this.stop();
    const host = this.host.current;
    const live = host?.firstElementChild;
    if (!copy || !host || !live) return;
    this.stop();
    this.outgoing = copy;
    host.append(copy);
    const timing = { duration: 200, easing: "ease-in-out" };
    const outgoing = copy.animate([{ opacity: 1 }, { opacity: 0 }], timing);
    this.animations = [outgoing, live.animate([{ opacity: 0 }, { opacity: 1 }], timing)];
    outgoing.onfinish = () => this.stop();
  }
  componentWillUnmount() { this.stop(); }
  private stop() {
    for (const animation of this.animations) { animation.onfinish = null; animation.cancel(); }
    this.animations = [];
    this.outgoing?.remove();
    this.outgoing = undefined;
  }
  render() { return <div className="partner-transition" ref={this.host}>{this.props.children}</div>; }
}
