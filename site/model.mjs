export const limits=Object.freeze([4,8,12]);
export const initial=Object.freeze({limit:8,line:"AB",area:"AB"});
export const fixtures=Object.freeze([
  ["ASCII","ABC"],["Combining","e\u0301"],["Supplementary","🙂"],["Flag","🇮🇳"],
  ["ZWJ","👩‍💻"],["Devanagari","कि"],["Line break","A\nB"],["Over-limit","ABCDEFGHIJKLM"]
].map(Object.freeze));
export function analyze(raw){
  if(typeof raw!=="string"||raw.length>24)return null;
  const hex=[];let scalars=0,wellFormed=true;
  for(let i=0;i<raw.length;i++){
    const u=raw.charCodeAt(i);hex.push(u.toString(16).toUpperCase().padStart(4,"0"));
    if(u>=0xd800&&u<=0xdbff){
      const after=raw.charCodeAt(i+1);
      if(after>=0xdc00&&after<=0xdfff){
        i++;hex.push(after.toString(16).toUpperCase().padStart(4,"0"));scalars++;
      }else wellFormed=false;
    }else if(u>=0xdc00&&u<=0xdfff)wellFormed=false;
    else scalars++;
  }
  let spans=null;
  if(wellFormed&&typeof Intl.Segmenter==="function"){
    const segmenter=new Intl.Segmenter("und",{granularity:"grapheme"});
    spans=Array.from(segmenter.segment(raw),s=>({start:s.index,end:s.index+s.segment.length}));
  }
  return {units:raw.length,scalars:wellFormed?scalars:null,hex,wellFormed,spans};
}
export function admissible(s){
  if(!s||!limits.includes(s.limit))return false;
  const a=analyze(s.line),b=analyze(s.area);
  return Boolean(a&&b&&a.wellFormed&&b.wellFormed&&a.units<=s.limit&&b.units<=s.limit
    &&!/[\r\n]/.test(s.line)&&!s.area.includes("\r"));
}
export function same(a,b){return a.limit===b.limit&&a.line===b.line&&a.area===b.area;}
export function apply(prior,draft){
  if(!admissible(prior))throw new RangeError("Invalid prior snapshot");
  const accepted=admissible(draft),changed=accepted&&!same(prior,draft);
  return {accepted,changed,next:changed?{...draft}:prior};
}
export function receipt(raw){
  const a=analyze(raw);if(!a)return "Outside study bound";
  return a.units+" UTF-16 · "+(a.scalars??"invalid")+" scalars · "+(a.spans?.length??"unavailable")+" clusters";
}
