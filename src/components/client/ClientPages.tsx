import { useLayoutEffect, useRef, type ReactNode } from "react";
import { ArrowLeftIcon, GameControllerIcon, PlayIcon, StackIcon, TimerIcon } from "../../launcher-icons";
import { GamesPage } from "../Games";
import { Mine, Ore, OrefallLogo } from "../OrefallArt";
import "./client-pages.css";

type Navigation = { home: () => void };

export function ClientBar({ home, children }: Navigation & { children?: ReactNode }) {
  return <div className="ch-page-bar">
    <button className="ch-back" onClick={home}><ArrowLeftIcon size={16}/>Back to Play</button>
    {children}
  </div>;
}

export type ClientGameProps = { player?: string; playing: boolean; select: (open: boolean) => void };

export function ClientGames({ home, ...game }: Navigation & ClientGameProps) {
  const start = useRef<HTMLButtonElement>(null);
  const previous = useRef(game.playing);
  useLayoutEffect(() => {
    if (previous.current && !game.playing) start.current?.focus({ preventScroll: true });
    previous.current = game.playing;
  }, [game.playing]);
  return <section className="cl-page cx-games" aria-label="Games">
    <ClientBar home={home}>
      {game.playing && <nav className="ch-sections" aria-label="Game library">
        <button onClick={() => game.select(false)}><StackIcon size={16}/>All games</button>
        <button aria-current="page" onClick={() => game.select(true)}><Ore tier={4} size={16}/>Orefall</button>
      </nav>}
    </ClientBar>
    {game.playing
      ? <div className="cx-arcade cx-enter"><GamesPage {...game}/></div>
      : <div className="cl-scroll cx-games-scroll">
        <div className="cx-feature cx-enter">
          <header className="cl-heading"><h1>Games</h1></header>
          <article className="cl-panel cx-game">
            <div className="games-cover" aria-hidden="true"><Mine cover/><OrefallLogo/></div>
            <div className="cx-game-info">
              <div className="cx-game-title"><img src="/orefall/diamond_pickaxe.png" alt="" width="36" height="36"/>
                <div><h2>Orefall</h2><span>Minecraft trivia</span></div>
              </div>
              <p>Find an answer before the timer runs out. Rarer answers take you deeper into the mine.</p>
              <div className="cx-game-rules">
                <span><GameControllerIcon size={17}/>7 questions</span>
                <span><TimerIcon size={17}/>25 seconds each</span>
              </div>
              <button ref={start} className="cl-button cl-primary" onClick={() => game.select(true)}><PlayIcon size={16}/>Play Orefall</button>
            </div>
          </article>
        </div>
      </div>}
  </section>;
}

export function ClientExtensions({ home, children }: Navigation & { children: ReactNode }) {
  return <div className="cl-page cx-extension">
    <ClientBar home={home}/>
    <div className="cl-scroll">{children}</div>
  </div>;
}
