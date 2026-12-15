// Synthesized locally from short envelopes. No audio work before interaction.
export function mineSounds() {
  let ctx: AudioContext | undefined;
  let enabled=true;
  const voices=new Set<AudioScheduledSourceNode>();
  function stop(){
    for(const v of voices) v.stop();
    voices.clear();
  }
  function note(frequency:number, seconds:number, volume:number, delay=0, end=frequency, wave:OscillatorType|"noise"="sine"){
    if(!enabled || !ctx || ctx.state==="closed")return;
    const c=ctx, start=c.currentTime+delay;
    const gain=c.createGain();
    gain.gain.setValueAtTime(.0001,start);
    gain.gain.exponentialRampToValueAtTime(volume,start+.006);
    gain.gain.exponentialRampToValueAtTime(.0001,start+seconds);
    gain.connect(c.destination);
    let source:AudioScheduledSourceNode;
    if(wave==="noise"){
      const buf=c.createBuffer(1,Math.ceil(c.sampleRate*seconds),c.sampleRate);
      const channel=buf.getChannelData(0);
      for(let i=0;i<channel.length;i++)channel[i]=Math.random()*2-1;
      const noise=c.createBufferSource();
      noise.buffer=buf;
      const filter=c.createBiquadFilter();
      filter.type="lowpass";
      filter.frequency.setValueAtTime(frequency,start);
      filter.frequency.exponentialRampToValueAtTime(end,start+seconds);
      noise.connect(filter).connect(gain);
      source=noise;
    }else{
      const osc=c.createOscillator();
      osc.type=wave;
      osc.frequency.setValueAtTime(frequency,start);
      osc.frequency.exponentialRampToValueAtTime(end,start+seconds);
      osc.connect(gain);
      source=osc;
    }
    voices.add(source);
    source.onended=()=>{voices.delete(source);gain.disconnect();};
    source.start(start);
    source.stop(start+seconds+.015);
  }
  return {
    enable(value:boolean){
      enabled=value;
      if(!value){stop();return;}
      try{
        ctx??=new AudioContext();
        if(ctx.state==="suspended")void ctx.resume().catch(()=>{});
      }catch{enabled=false;}
    },
    click(){note(550,.08,.038,0,290,"triangle");note(3400,.06,.042,0,900,"noise");},
    warn(){note(225,.15,.07,0,126,"triangle");note(170,.15,.07,.09,96,"triangle");},
    tick(){note(930,.084,.038,0,620);},
    release(tier:number,seconds:number){
      note(182,.18,.11,0,68);
      note(1200,.15,.12,0,280,"noise");
      if(tier>=0)note(340,seconds,.09,0,1700,"noise");
    },
    ratchet(step:number,tier:number){
      const pitch=450+step*22+tier*46;
      note(pitch,.074,.078,0,pitch*.63,"triangle");
      note(3200,.048,.089,0,850,"noise");
      if(step%4===0)note(pitch*1.5,.13,.027);
    },
    land(tier:number){
      note(125,.26,.16,0,38);
      note(950,.23,.13,0,190,"noise");
      if(tier<0){note(220,.43,.05,0,86,"triangle");return;}
      const chord=[392,493.88,587.33,783.99,987.77,1174.66,1568];
      const count=[1,2,3,5,7][tier];
      for(let i=0;i<count;i++){
        note(chord[i],.51,.064,i*.071);
        note(chord[i]*2.01,.19,.015,i*.071);
      }
      if(tier>=3){
        note(196,.76,.075,.04);
        note(chord[count-1]/2,.68,.054,.43);
      }
    },
    finish(){[392,494,587,784,988,784,1175].forEach((f,i)=>note(f,.53,.064,i*.09));},
    dispose(){stop(); if(ctx)void ctx.close().catch(()=>{});ctx=undefined;},
  };
}
