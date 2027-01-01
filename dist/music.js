// Lo-fi background music, composed and synthesised in the browser: no audio files.
// compose() and spring() are pure and return the notes of one bar; play() turns them into sound.
// There are two tunes: `calm` for every day, and `tet`, a slow spring tune for the New Year view.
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

  // --- The New Year tune: a zither and a bamboo flute over soft chords, in the five notes F G A C D ---
  // Each bar is a list of [step, note, length]; verse and bridge are eight bars each.
  const verse=[
    [[0,72,3],[3,74,1],[4,72,4],[8,69,4],[12,72,4]],[[0,74,4],[4,77,4],[8,74,6],[14,72,2]],
    [[0,69,3],[3,72,1],[4,69,4],[8,67,4],[12,69,4]],[[0,67,10]],
    [[0,72,3],[3,74,1],[4,72,4],[8,69,4],[12,72,4]],[[0,74,4],[4,77,2],[6,79,2],[8,77,4],[12,74,4]],
    [[0,72,3],[3,69,1],[4,67,4],[8,69,2],[10,72,2],[12,67,4]],[[0,65,12]]
  ];
  const bridge=[
    [[0,77,4],[4,79,4],[8,81,6],[14,79,2]],[[0,77,4],[4,74,4],[8,77,8]],
    [[0,74,3],[3,77,1],[4,74,4],[8,72,4],[12,69,4]],[[0,72,10]],
    [[0,77,4],[4,79,2],[6,77,2],[8,74,4],[12,72,4]],[[0,74,4],[4,72,2],[6,69,2],[8,67,8]],
    [[0,69,3],[3,72,1],[4,74,4],[8,72,2],[10,69,2],[12,67,4]],[[0,65,12]]
  ];
  const home=[[41,[57,60,65,67]],[38,[57,60,65,69]],[45,[55,60,64,69]],[36,[55,58,62,65]],[41,[57,60,65,67]],[46,[57,62,65,69]],[43,[58,62,65,70]],[41,[57,60,65,67]]];
  const away=[[46,[57,62,65,69]],[38,[57,60,65,69]],[43,[58,62,65,70]],[36,[55,60,64,67]],[46,[57,62,65,69]],[43,[58,62,65,70]],[36,[55,58,62,65]],[41,[57,60,65,67]]];
  const YEAR=40;
  // Bars 0-3 open, then verse, verse, bridge, verse, and four bars to close.
  function spring(bar){
    const at=bar%YEAR,events=[],part=Math.floor((at-4)/8),k=(at+4)%8,playing=at>=4&&at<36;
    const add=(kind,step,note,length,power)=>events.push({kind,step,note,length,power});
    const [root,chord]=(playing?part===2?away:home:[home[0],home[5],home[6],home[7]].flatMap(c=>[c,c]))[playing?k:at%4*2];
    chord.forEach((n,i)=>add('keys',i*.3,n,14,.62-.06*i));
    add('bass',0,root,8,.75);if(at>=8)add('bass',10,root,5,.45);
    if(playing){
      const tune=(part===2?bridge:verse)[k],flute=part===1||part===2;
      for(const [step,note,length] of tune)add(flute?'flute':'zither',step,note,length,.72);
      // The zither answers under the flute, and the flute holds long notes over the last verse.
      if(flute)for(const [i,step] of [2,6,10,13].entries())add('zither',step,[65,69,72,74][(i+k)%4]-(i%2?12:0),3,.3);
      if(part===3&&k%2===0)add('flute',8,[69,0,72,0,77,0,74,0][k],7,.34)
    }else for(let i=0;i<8;i++)add('zither',i*2,[53,60,65,67,69,72,69,67][(i+at%2*2)%8],4,.42);
    // A run over the strings leads into each new part.
    if(at===3||at%8===3&&at<36)[60,62,65,67,69,72,74,77,79].forEach((n,i)=>add('zither',11.5+i*.42,n,3,.26+.02*i));
    if(at>=4&&at<38){
      add('drum',0,0,1,.6);add('drum',at%2?11:10,0,1,.35);
      add('wood',4,0,1,.5);add('wood',12,0,1,.6);if(at%4===3)add('wood',14,0,1,.35);
      if(at%4===0)add('bell',0,89,10,.4)
    }
    return events
  }
  const tunes={calm:compose,tet:spring};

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
    }else if(kind==='zither'){
      // A plucked string: bright at first, bent up into the note, trembling if it is long.
      const f=pitch(note),ring=.7+time*.9;
      for(const to of [d.dry,d.send]){
        const {osc}=voice(d,'triangle',f,start,ring,(to===d.dry?.15:.06)*power,.004,3600,to);
        osc.detune.setValueAtTime(-45,start);osc.detune.linearRampToValueAtTime(0,start+.07);
        if(length>=4)for(let i=0;i<8;i++)osc.detune.linearRampToValueAtTime(i%2?-16:16,start+.26+i*.09)
      }
      voice(d,'sawtooth',f*2,start,.22,.022*power,.002,4200);voice(d,'sine',f*3,start,.12,.03*power,.002,6000)
    }else if(kind==='flute'){
      const f=pitch(note);
      for(const to of [d.dry,d.send]){
        const {osc}=voice(d,'sine',f,start,time*1.7,(to===d.dry?.11:.05)*power,.07,3000,to);
        osc.detune.setValueAtTime(-22,start);osc.detune.linearRampToValueAtTime(0,start+.12);
        if(length>=4)for(let i=0;i<10;i++)osc.detune.linearRampToValueAtTime(i%2?-9:9,start+.34+i*.1)
      }
      voice(d,'triangle',f*2,start,time,.016*power,.08,3600);hit(d,'bandpass',f*2,start,.14,.03*power)
    }else if(kind==='drum'){
      const {osc}=voice(d,'sine',96,start,.5,.26*power,.006,420);osc.frequency.setValueAtTime(96,start);osc.frequency.exponentialRampToValueAtTime(62,start+.16)
    }else if(kind==='wood'){
      voice(d,'sine',880,start,.07,.07*power,.002,2600);hit(d,'bandpass',2300,start,.04,.05*power)
    }else if(kind==='bell'){
      voice(d,'sine',pitch(note),start,1.9,.03*power,.004,7000,d.send);voice(d,'sine',pitch(note)*2.76,start,.8,.012*power,.004,8000)
    }else if(kind==='kick'){
      const {osc}=voice(d,'sine',105,start,.24,.34*power,.004,900);osc.frequency.setValueAtTime(105,start);osc.frequency.exponentialRampToValueAtTime(44,start+.11)
    }else if(kind==='snare'){
      hit(d,'bandpass',1700,start,.16,.17*power);voice(d,'triangle',185,start,.09,.06*power,.003,900)
    }else hit(d,'highpass',6200,start,.05,.055*power)
  }

  let current=null,tune='calm',bar=0,timer=0,next=0;
  function start(ctx){
    if(current)return;
    const d=current=desk(ctx);
    next=ctx.currentTime+.12;
    d.out.gain.setValueAtTime(0,ctx.currentTime);d.out.gain.linearRampToValueAtTime(LEVEL,ctx.currentTime+2.5);
    const schedule=()=>{
      // After a long stall, carry on from now instead of rushing to catch up.
      if(next<ctx.currentTime-.05)next=ctx.currentTime+.1;
      while(next<ctx.currentTime+1.2){for(const e of tunes[tune](bar))play(d,e,next);bar++;next+=BAR}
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
  // Changes the tune. While music is playing the old one fades out under the new one.
  function change(name){
    if(name===tune)return;
    const ctx=current?.ctx;
    stop();tune=name;bar=0;
    if(ctx)start(ctx)
  }
  return {compose,spring,play,desk,start,stop,change,BAR,SONG,YEAR,LEVEL,get playing(){return !!current},get tune(){return tune}}
})();
