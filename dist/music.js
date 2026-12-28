// Lo-fi background music, composed and synthesised in the browser: no audio files.
// compose() is pure and returns the notes of one bar; play() turns them into sound.
const music=(()=>{
  const BPM=72,STEP=60/BPM/4,BAR=STEP*16,SONG=32,LEVEL=.72;
  // [bass note, chord voicing] in MIDI numbers, two bars of harmony per line.
  const calm=[
    [41,[57,60,64,67]],[40,[55,59,62,64]],[38,[57,60,64,65]],[36,[55,59,62,64]],
    [41,[57,60,64,67]],[45,[55,60,64,67]],[38,[53,57,60,64]],[43,[53,57,59,64]]
  ];
  const dreamy=[
    [45,[55,60,64,71]],[41,[57,60,64,67]],[36,[55,59,62,64]],[43,[57,59,62,65]],
    [45,[55,60,64,71]],[38,[57,60,64,65]],[41,[57,60,64,67]],[43,[53,57,60,62]]
  ];
  const scale=[64,67,69,72,74,76,79,81];
  const rhythms=[[0,3,6,10],[2,6,8,14],[0,6,11],[4,7,10],[0,2,6,12]];
  const noise=n=>{const v=Math.sin(n*91.7+3.1)*43758.5453;return v-Math.floor(v)};
  function compose(bar){
    const at=bar%SONG,round=Math.floor(bar/SONG),events=[];
    const [root,chord]=(at>=16&&at<24?dreamy:calm)[at%8];
    const add=(kind,step,note,length,power)=>events.push({kind,step,note,length,power});
    // Rolled chords, with a soft answer in the second half of most bars.
    chord.forEach((n,i)=>add('keys',i*.22,n,13,.75-.06*i));
    if(at%4!==3)chord.slice(1).forEach((n,i)=>add('keys',10+i*.15,n,5,.4));
    add('bass',0,root,7,.9);
    if(at>=4){add('bass',at%2?10:8,at%4===2?root+7:root,5,.65);if(at%4===3)add('bass',14,root+(root>41?-2:2),2,.5)}
    if(at>=8&&at<30){
      add('kick',0,0,1,.9);add('kick',at%2?7:10,0,1,.6);
      add('snare',4,0,1,.6);add('snare',12,0,1,.7);
      for(let s=0;s<16;s+=2)add('hat',s,0,1,s%4?.5:.28);
      if(at%8===7)add('snare',15,0,1,.3)
    }
    // Phrases last two bars and repeat as A A B A, so the tune can be remembered.
    const phrase=Math.floor(at/2)%4,playing=at>=6&&at<28&&!(at>=14&&at<16);
    if(playing){
      const seed=(phrase===2?50:0)+(at>=16?9:0)+round*17+at%2*5;
      const steps=rhythms[Math.floor(noise(seed)*rhythms.length)];
      let place=2+Math.floor(noise(seed+1)*4);
      steps.forEach((step,i)=>{
        if(i)place=Math.max(0,Math.min(scale.length-1,place+[-2,-1,-1,1,1,2][Math.floor(noise(seed+i*3.7)*6)]));
        let note=scale[place];
        // Land on the harmony when a phrase begins or ends.
        if(!i||i===steps.length-1)note=scale.reduce((best,n)=>chord.some(c=>c%12===n%12)&&Math.abs(n-note)<Math.abs(best-note)?n:best,scale.find(n=>chord.some(c=>c%12===n%12))??note);
        add('lead',step,note,i===steps.length-1?6:3,.55+.2*noise(seed+i))
      })
    }
    return events
  }

  const pitch=n=>440*2**((n-69)/12);
  function whiteNoise(ctx,seconds,shape){
    const buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*seconds),ctx.sampleRate),data=buffer.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=shape(i/data.length,i);
    return buffer
  }
  // One mixing desk per session: warm low-pass, room reverb, gentle echo and tape crackle.
  function desk(ctx){
    const out=ctx.createGain(),tone=ctx.createBiquadFilter(),glue=ctx.createDynamicsCompressor();
    const dry=ctx.createGain(),room=ctx.createConvolver(),wet=ctx.createGain(),echo=ctx.createDelay(1),again=ctx.createGain(),send=ctx.createGain();
    out.gain.value=0;tone.type='lowpass';tone.frequency.value=4600;
    glue.threshold.value=-20;glue.ratio.value=3;
    room.buffer=whiteNoise(ctx,2.2,f=>(Math.random()*2-1)*(1-f)**3.2);wet.gain.value=.3;
    echo.delayTime.value=STEP*3;again.gain.value=.33;send.gain.value=.4;
    dry.connect(tone);dry.connect(room);room.connect(wet).connect(tone);
    send.connect(echo);echo.connect(again).connect(echo);echo.connect(dry);
    tone.connect(glue).connect(out).connect(ctx.destination);
    const hiss=whiteNoise(ctx,.25,()=>Math.random()*2-1);
    const crackle=ctx.createBufferSource(),dust=ctx.createGain();
    crackle.buffer=whiteNoise(ctx,7,()=>(Math.random()-.5)*.012+(Math.random()<.00012?(Math.random()-.5)*.9:0));
    crackle.loop=true;dust.gain.value=.11;crackle.connect(dust).connect(tone);crackle.start();
    return {ctx,out,dry,send,hiss,close(){crackle.stop();again.disconnect();out.disconnect()}}
  }
  function voice(d,type,freq,start,length,peak,attack,cut,to=d.dry){
    const {ctx}=d,osc=ctx.createOscillator(),amp=ctx.createGain(),filter=ctx.createBiquadFilter();
    osc.type=type;osc.frequency.value=freq;filter.type='lowpass';filter.frequency.value=cut;
    amp.gain.setValueAtTime(.0001,start);amp.gain.linearRampToValueAtTime(peak,start+attack);
    amp.gain.exponentialRampToValueAtTime(.0001,start+attack+length);
    osc.connect(filter).connect(amp).connect(to);osc.start(start);osc.stop(start+attack+length+.05);
    return {osc,amp}
  }
  function hit(d,type,freq,start,length,peak){
    const {ctx}=d,src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),amp=ctx.createGain();
    src.buffer=d.hiss;filter.type=type;filter.frequency.value=freq;
    amp.gain.setValueAtTime(peak,start);amp.gain.exponentialRampToValueAtTime(.0001,start+length);
    src.connect(filter).connect(amp).connect(d.dry);src.start(start);src.stop(start+length+.02)
  }
  function play(d,{kind,step,note,length,power},barStart){
    // Off-beat sixteenths fall slightly late, like a relaxed drummer.
    const start=barStart+(step+(Math.floor(step)%2?.22:0))*STEP,time=length*STEP;
    if(kind==='keys'){
      const f=pitch(note),{osc}=voice(d,'sine',f,start,time*1.5,.105*power,.012,2400);
      osc.detune.value=(note%3-1)*4;
      voice(d,'triangle',f*1.002,start,time,.05*power,.02,1100);
      voice(d,'sine',f*4,start,.35,.012*power,.004,5000)
    }else if(kind==='bass'){
      voice(d,'sine',pitch(note),start,time*1.2,.26*power,.02,500);voice(d,'triangle',pitch(note),start,time,.07*power,.02,320)
    }else if(kind==='lead'){
      for(const to of [d.dry,d.send]){
        const {osc}=voice(d,'triangle',pitch(note),start,time*1.6,.085*power,.03,2100,to);
        osc.detune.setValueAtTime(-14,start);osc.detune.linearRampToValueAtTime(0,start+.09)
      }
    }else if(kind==='kick'){
      const {osc}=voice(d,'sine',105,start,.24,.34*power,.004,900);osc.frequency.setValueAtTime(105,start);osc.frequency.exponentialRampToValueAtTime(44,start+.11)
    }else if(kind==='snare'){
      hit(d,'bandpass',1700,start,.16,.17*power);voice(d,'triangle',185,start,.09,.06*power,.003,900)
    }else hit(d,'highpass',6200,start,.05,.055*power)
  }

  let current=null,bar=0,timer=0,next=0;
  function start(ctx){
    if(current)return;
    const d=current=desk(ctx);
    next=ctx.currentTime+.12;
    d.out.gain.setValueAtTime(0,ctx.currentTime);d.out.gain.linearRampToValueAtTime(LEVEL,ctx.currentTime+2.5);
    const schedule=()=>{
      // After a long stall, carry on from now instead of rushing to catch up.
      if(next<ctx.currentTime-.05)next=ctx.currentTime+.1;
      while(next<ctx.currentTime+1.2){for(const e of compose(bar))play(d,e,next);bar++;next+=BAR}
    };
    schedule();timer=setInterval(schedule,250)
  }
  function stop(){
    if(!current)return;
    const d=current,now=d.ctx.currentTime;current=null;clearInterval(timer);
    // Resume from the bar that was playing, not from the ones already queued.
    if(next-now>BAR)bar=Math.max(0,bar-1);
    d.out.gain.cancelScheduledValues(now);d.out.gain.setTargetAtTime(0,now,.18);
    setTimeout(()=>d.close(),1200)
  }
  return {compose,play,desk,start,stop,BAR,SONG,LEVEL,get playing(){return !!current}}
})();
