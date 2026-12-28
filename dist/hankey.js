// Standard two-set (Dubeolsik) keystrokes, in Unicode syllable order.
const hanKey=(()=>{
  const initial='r R s e E f a q Q t T d w W c z x v g'.split(' ');
  const vowel='k o i O j p u P h hk ho hl y n nj np nl b m ml l'.split(' ');
  const final=['',...'r R rt s sw sg e f fr fa fq ft fx fv fg a q qt t T d w c z x v g'.split(' ')];
  const jamo=new Map();
  [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'].forEach((j,i)=>jamo.set(j,initial[i]));
  vowel.forEach((v,i)=>jamo.set(String.fromCharCode(0x314f+i),v));
  [...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'].forEach((j,i)=>jamo.set(j,final[i+1]));
  const letters=new Map([...jamo].map(([j,key])=>[key,j]));
  function encode(text){
    return Array.from(text.normalize('NFC'),ch=>{
      const n=ch.codePointAt(0)-0xac00;
      if(n<0||n>=11172)return jamo.get(ch)??ch;
      return initial[Math.floor(n/588)]+vowel[Math.floor(n/28)%21]+final[n%28]
    }).join('')
  }
  function decode(text){
    const keys=Array.from(text,ch=>/[A-Z]/.test(ch)&&!('QWERTOP'.includes(ch))?ch.toLowerCase():ch);
    let out='',i=0;
    const isVowel=k=>vowel.includes(k);
    while(i<keys.length){
      const first=keys[i++],head=initial.indexOf(first);
      if(head<0||!isVowel(keys[i])){
        let single=first;
        if(letters.has(single+keys[i])&&(isVowel(first)||!isVowel(keys[i+1])))single+=keys[i++];
        out+=letters.get(single)??single;continue;
      }
      let middle=keys[i++],tail='';
      if(isVowel(middle+keys[i]))middle+=keys[i++];
      if(final.includes(keys[i])&&!isVowel(keys[i+1])){
        tail=keys[i++];
        if(final.includes(tail+keys[i])&&!isVowel(keys[i+1]))tail+=keys[i++]
      }
      out+=String.fromCharCode(0xac00+(21*head+vowel.indexOf(middle))*28+final.indexOf(tail))
    }
    return out
  }
  return {encode,decode}
})();
