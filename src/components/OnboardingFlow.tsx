import { beginMicrosoftLogin, MICROSOFT_VERIFICATION_URL } from "../services/microsoft-login";
import { copyAccountCode } from "../services/clipboard";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { invoke } from "../services/invoke";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { openUrl } from "@tauri-apps/plugin-opener";
import { ArrowRightIcon as ArrowRight,
  ArrowLeftIcon as ArrowLeft,
  MonitorIcon as Monitor,
  MoonIcon as Moon,
  SunIcon as Sun,
  CheckIcon as Check,
  FolderOpenIcon as FolderOpen,
  CopyIcon as Copy,
  ArrowSquareOutIcon as ExternalLink,
  ArrowsOutSimpleIcon as Maximize2,
  MinusIcon as Minus,
  ArrowsClockwiseIcon as RefreshCw,
  XIcon as X } from "../launcher-icons";
import { accentPresets } from "../services/accent-preferences";
import { CustomAccentPicker } from "./CustomAccentPicker";
import { AppearanceThumbnail } from "./AppearanceThumbnail";
import "./onboarding.css";

export type OnboardingProfile = { id: string; name: string };

type SetupChoices = { theme: "oled" | "light" | "system"; accent: string };
const modes = [
  { value: "system", label: "System", Icon: Monitor },
  { value: "oled", label: "Dark", Icon: Moon },
  { value: "light", label: "Light", Icon: Sun },
] as const;
const steps = ["Appearance", "Accent", "Client location", "Minecraft account"];

type Phase = "welcome" | "requesting" | "authorize" | "success" | "error";

function OnboardingTitlebar() {
  return <header className="onboarding-titlebar" data-tauri-drag-region>
    <div className="onboarding-window-controls">
      <button aria-label="Minimize Delight Launcher" onClick={() => void getCurrentWindow().minimize()}><Minus size={16} /></button>
      <button aria-label="Maximize or restore Delight Launcher" onClick={() => void getCurrentWindow().toggleMaximize()}><Maximize2 size={15} /></button>
      <button className="close" aria-label="Close Delight Launcher" onClick={() => void invoke("exit_application")}><X size={17} /></button>
    </div>
  </header>;
}

export function OnboardingSplash() {
  return <div className="onboarding-shell onboarding-splash">
    <OnboardingTitlebar />
    <main className="onboarding-main"><div className="onboarding-brand" aria-label="Starting Delight Launcher"><img src={new URL("delight-logo.png", document.baseURI).href} alt="" /></div></main>
  </div>;
}

type StorageState = { defaultPath: string; path: string | null; existing: boolean; recovery: boolean; revision: string };
type FolderChoice = { path: string; existing: boolean };
const displayPath = (path: string) => path.replace(/^\\\\\?\\UNC\\/i, "\\\\").replace(/^\\\\\?\\/, "");

export function OnboardingFlow({
  initial, onExitPreview, onComplete, recoverStorage,
  onPreviewCosmetics,
}: {
  initial: SetupChoices;
  recoverStorage?: boolean;
  onExitPreview?: () => void;
  onComplete: (profile: OnboardingProfile, choices: SetupChoices) => void;
  onPreviewCosmetics?: () => void;
}) {
  const [step, setStep] = useState(recoverStorage ? 2 : 0);
  const [choices, setChoices] = useState<SetupChoices>(() => ({
    theme: initial.theme, accent: initial.accent,
  }));
  const preview = Boolean(onExitPreview);
  const [storage, setStorage] = useState<StorageState>();
  const [folder, setFolder] = useState<FolderChoice>();
  const [useDefault, setUseDefault] = useState(false);
  const [storageBusy, setStorageBusy] = useState(false);
  const recovery = !preview && Boolean(storage?.recovery);
  const locked = !preview && Boolean(storage?.existing);
  const defaultSelected = !folder && (useDefault || (!recovery && !storage?.path));
  const readLocation = async () => {
    setStorageBusy(true);
    setError("");
    try {
      const next = await invoke<StorageState>("onboarding_storage");
      setStorage(next);
      setFolder(undefined);
      setUseDefault(false);
      if (recoverStorage && !next.recovery) window.location.reload();
    } catch (e) {
      setError(String(e));
    } finally { setStorageBusy(false); }
  };
  useEffect(() => { void readLocation(); }, []);
  const browse = async () => {
    setStorageBusy(true);
    setError("");
    try {
      const selected = await invoke<FolderChoice | null>("choose_onboarding_folder");
      if (selected) { setFolder(selected); setUseDefault(false); }
    } catch (e) { setError(String(e)); }
    finally { setStorageBusy(false); }
  };
  const advance = async () => {
    setError("");
    if (step !== 2 || preview) { setStep(step + 1); return; }
    setStorageBusy(true);
    try {
      const state = storage ?? await invoke<StorageState>("onboarding_storage");
      if (!state.existing) {
        if (state.recovery && !folder && !useDefault) { setStorage(state); return; }
        await invoke("init_onboarding_storage", {path: folder?.path ?? null, revision: state.revision});
        if (state.recovery || folder?.existing) {
          // Reload accounts and instances from the chosen library, never from the stale profile.
          localStorage.removeItem("bloom-profile");
          window.location.reload();
          return;
        }
        setStorage({...state, path: folder?.path ?? null, existing: Boolean(folder)});
        setFolder(undefined);
      }
      setStep(3);
    } catch (e) { setError(String(e)); }
    finally { setStorageBusy(false); }
  };
  const attempt = useRef(0);
  const cancelLogin = useRef<(() => void) | null>(null);
  const [phase, setPhase] = useState<Phase>("welcome");
  const [code, setCode] = useState("");
  const verificationUrl = MICROSOFT_VERIFICATION_URL;
  const [copied, setCopied] = useState(false);
  const [manualCode, setManualCode] = useState(false);
  const [copying, setCopying] = useState(false);
  const [profile, setProfile] = useState<OnboardingProfile | null>(null);
  const [error, setError] = useState("");
  const [localPreview, setLocalPreview] = useState(false);
  const checkLocalPreview = Boolean(onPreviewCosmetics);
  useEffect(() => {
    if (!checkLocalPreview) return;
    let active = true;
    void invoke<{ localPreview?: boolean; items: unknown[] }>("cosmetics_request", {
      method: "GET", path: "/v1/hats/shop", accountId: null, body: null,
    }).then(catalog => {
      if (active) setLocalPreview(catalog.localPreview === true && catalog.items.length > 0);
    }).catch(() => {});
    return () => { active = false; };
  }, [checkLocalPreview]);

  useEffect(() => () => { attempt.current += 1; cancelLogin.current?.(); }, []);

  const begin = async () => {
    const attemptId = ++attempt.current;
    setPhase("requesting");
    setCode("");
    setCopied(false);
    setManualCode(false);
    setCopying(false);
    setProfile(null);
    setError("");
    if (preview) {
      setCode("PREVIEW1");
      setPhase("authorize");
      return;
    }
    try {
      if (attempt.current !== attemptId) return;
      cancelLogin.current?.();
      cancelLogin.current = beginMicrosoftLogin(device => {
        if (attempt.current !== attemptId) return;
        setCode(device.user_code);
        setPhase("authorize");
      }, connected => {
        if (attempt.current !== attemptId) return;
        setProfile(connected);
        setPhase("success");
      }, message => {
        if (attempt.current !== attemptId) return;
        setError(message);
        setPhase("error");
      });
    } catch (reason) {
      if (attempt.current !== attemptId) return;
      setError(String(reason));
      setPhase("error");
    }
  };

  const copyCode = async () => {
    if (!code || copying || copied) return;
    setCopying(true);
    try {
      await copyAccountCode(code);
      setCopied(true);
      setError("");
    } catch { setManualCode(true); setError("Couldn’t copy the code. Enter it manually on the Microsoft sign-in page, or try copying again."); }
    finally { setCopying(false); }
  };

  const openMicrosoft = async () => {
    if (preview) {
      setProfile({ id: "preview", name: "Preview player" });
      setPhase("success");
      return;
    }
    try {
      await openUrl(verificationUrl);
    } catch {
      setError("Delight could not open your browser.");
    }
  };

  return (
    <div className="onboarding-shell setup-wizard" data-mode={choices.theme}
      style={{ "--setup-accent": choices.accent } as CSSProperties}>
      <OnboardingTitlebar />
      <nav className="setup-navigation" aria-label="Setup progress">
        {step > 0 && !(recoverStorage && step === 2) && (step < 3 || phase === "welcome" || phase === "error") && <button className="setup-back" onClick={() => {if (phase === "error") setPhase("welcome"); setStep(step - 1);}}><ArrowLeft size={16} /> Back</button>}
        <div className="setup-progress" role="progressbar" aria-label={steps[step]} aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={step + 1}>
          <i style={{ width: ((step + 1) / steps.length * 100) + "%" }} />
        </div>
        <span className="setup-count">{step + 1} / {steps.length}</span>
      </nav>
      <main className="onboarding-main">
        <section className={`onboarding-flow phase-${phase}`} aria-label={steps[step]}>
          {step < 3 && <div className="onboarding-step setup-choice" key={step}>
            <h1>{["Choose your appearance", "Pick an accent color", recovery ? "Reconnect your library" : "Where should Delight live?"][step]}</h1>
            <p>{["Follow your system appearance or choose a look for Delight.", "Your selection colors highlights and controls across the launcher.", recovery ? "Your saved folder is unavailable. Reconnect the drive or choose a folder below. Your old files stay where they are." : "Choose where Delight stores its launcher data, Minecraft files and new instances."][step]}</p>
            {step === 0 && <div className="setup-modes">{modes.map(({value, label, Icon}) =>
              <button key={value} aria-pressed={choices.theme === value} onClick={() => setChoices({...choices, theme: value})}>
                <AppearanceThumbnail mode={value} />
                <span><Icon size={15}/>{label}{choices.theme === value && <Check size={14}/>}</span>
              </button>)}</div>}
            {step === 1 && <div className="setup-colors">{accentPresets.map(({name,color}) =>
              <button key={name} aria-pressed={choices.accent === color} onClick={() => setChoices({...choices, accent:color})}>
                <i style={{background:color}}>{choices.accent === color && <Check size={18}/>}</i>{name}
              </button>)}
              <CustomAccentPicker rainbow value={choices.accent} onApply={accent => setChoices(current => ({...current, accent}))} />
            </div>}
            {step === 2 && <div className="setup-storage" role="group" aria-label="Client location">
              {recovery && <div className="storage-retry">
                <small>{storage?.path ? displayPath(storage.path) : "The saved location is invalid."}</small>
                <button type="button" className="setup-reset" disabled={storageBusy} onClick={readLocation}>Check again</button>
              </div>}
              <button aria-pressed={defaultSelected} disabled={storageBusy || (locked && Boolean(storage?.path))}
                onClick={() => {setFolder(undefined); setUseDefault(true); setError("");}}>
                <FolderOpen size={20}/><span><strong>Default location</strong><small>{storage?.defaultPath ? displayPath(storage.defaultPath) : "System application data"}</small></span>
              </button>
              <button aria-pressed={Boolean(folder || (!recovery && !useDefault && storage?.path))} disabled={storageBusy || locked}
                onClick={browse}>
                <FolderOpen size={20}/><span><strong>{folder?.existing ? "Reconnect this library" : "Choose a location"}</strong>
                <small>{folder ? displayPath(folder.path) : locked && storage?.path ? displayPath(storage.path) : "Select your old Delight Client folder or a parent for a new one"}</small></span>
              </button>
              {locked && <small>Your existing library keeps its current location.</small>}
              {error && <div className="storage-retry"><small role="alert">{error}</small>
                {!recovery && <button className="setup-reset" onClick={readLocation} disabled={storageBusy}>Check again</button>}
              </div>}
            </div>}
            <button className="onboarding-primary" disabled={step === 2 && (storageBusy || (recovery && !useDefault && !folder))} onClick={advance}>
              {step === 2 && recovery ? "Use this folder" : "Next"} <ArrowRight size={16}/>
            </button>
          </div>}
          {step === 3 && <>
          {phase === "welcome" && <div className="onboarding-step onboarding-welcome">
            <img className="onboarding-step-logo" src={new URL("delight-logo.png", document.baseURI).href} alt="" />
            <h1>Connect your Minecraft account</h1>
            <p>Use the Microsoft account you play Java Edition with.</p>
            <button className="onboarding-primary microsoft" onClick={() => void begin()}>
              <span><img src={new URL("microsoft-logo.svg", document.baseURI).href} alt="" /></span>
              Connect Microsoft
            </button>
            {preview && <button className="setup-reset" onClick={onExitPreview}>Finish without signing in</button>}
            {localPreview && <button className="onboarding-preview" onClick={onPreviewCosmetics}>Preview local cosmetics <ArrowRight size={16}/></button>}
          </div>}

          {phase === "requesting" && <div className="onboarding-step onboarding-requesting">
            <RefreshCw size={25} aria-hidden="true" />
            <h1>Getting your code</h1>
          </div>}

          {phase === "authorize" && <div className="onboarding-step onboarding-authorize">
            <img className="onboarding-step-logo" src={new URL("delight-logo.png", document.baseURI).href} alt="" />
            <h1>Connect Microsoft</h1>
            <div className={`onboarding-code-stack ${copied ? "copied" : manualCode ? "manual" : ""}`}>
              <button className="onboarding-code-card" disabled={copying || copied} onClick={() => void copyCode()} aria-label={`Copy Microsoft code ${code}`}>
                {!copied && <small>{copying ? "Copying" : "Copy this code"}</small>}
                <strong>{code}</strong>
                {!copied && <span><Copy size={17} />{copying ? "Copying" : "Copy code"}</span>}
              </button>
              <div className="onboarding-browser-reveal" inert={!copied && !manualCode} aria-hidden={!copied && !manualCode}>
                <button tabIndex={copied || manualCode ? 0 : -1} onClick={() => void openMicrosoft()}>
                  <span><b>Open Microsoft sign-in</b><small>microsoft.com/link</small></span>
                  <ExternalLink size={19} />
                </button>
              </div>
            </div>
            {error && <p className="onboarding-error" role="alert">{error}</p>}
            <div className="onboarding-waiting"><RefreshCw size={14} aria-hidden="true" /> Waiting for Microsoft</div>
            <button className="setup-reset" onClick={() => { attempt.current += 1; cancelLogin.current?.(); setCode(""); setPhase("welcome"); }}>Cancel sign-in</button>
          </div>}

          {phase === "success" && profile && <div className="onboarding-step onboarding-success">
            <h1>You're connected</h1>
            <p>{profile.name}</p>
            <button className="onboarding-primary" onClick={() => preview ? onExitPreview?.() : onComplete(profile, choices)}>
              Continue to launcher <ArrowRight size={18} />
            </button>
          </div>}

          {phase === "error" && <div className="onboarding-step onboarding-failed">
            <h1>Couldn’t connect</h1>
            <p>{error}</p>
            <button className="onboarding-primary" onClick={() => void begin()}><RefreshCw size={17} /> Try again</button>
          </div>}
          </>}
        </section>
      </main>
      {preview && <footer className="setup-preview-footer"><span>Developer preview · Changes are temporary</span><button onClick={onExitPreview}>Exit preview</button></footer>}
    </div>
  );
}
