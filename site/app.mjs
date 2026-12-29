import {initial,fixtures,analyze,admissible,apply,receipt} from "./model.mjs";
const $=id=>document.getElementById(id);
let applied={...initial},history=[];
const svg=(tag,attrs,content)=>{
  const node=document.createElementNS("http://www.w3.org/2000/svg",tag);
  for(const [k,v] of Object.entries(attrs))node.setAttribute(k,String(v));
  if(content)node.textContent=content;return node;
};
function current(){
  return {limit:Number($("limit").value),line:$("line").value,area:$("area").value};
}
function paint(id,raw,limit){
  const g=$(id),a=analyze(raw);
  g.replaceChildren(svg("rect",{width:504,height:90,fill:"#f5ead6"}));
  if(!a)return;
  for(let i=0;i<a.units;i++){
    const x=8+i*20;
    g.append(svg("rect",{x,y:12,width:18,height:29,fill:"#c8d1c4",stroke:i>=limit?"#a23c2c":"#253b46",
      "stroke-width":i>=limit?2:1,"data-unit":i,"data-hex":a.hex[i]}));
    g.append(svg("text",{x:x+9,y:32,"font-family":"monospace","font-size":7,
      "text-anchor":"middle",fill:"#253b46"},a.hex[i]));
  }
  if(a.spans)for(const [i,span] of a.spans.entries()){
    g.append(svg("rect",{x:8+20*span.start,y:49,width:20*(span.end-span.start)-2,height:24,
      fill:"#ad8751",stroke:"#253b46","data-cluster":i,"data-start":span.start,"data-end":span.end}));
  }
}
function draw(){
  const d=current();
  for(const key of ["line","area"]){
    const input=$(key);
    $(key+"-native").textContent="Native maxlength "+input.maxLength+" · tooLong "+input.validity.tooLong;
    $(key+"-receipt").textContent=receipt(d[key]);paint(key+"-proof",d[key],d.limit);
    $("applied-"+key+"-receipt").textContent=receipt(applied[key]);
    paint("applied-"+key+"-proof",applied[key],applied.limit);
  }
  $("gate").textContent=admissible(d)?"Draft within application limit.":"Draft rejected by application limit or format.";
  $("applied-limit").textContent="Applied maxlength "+applied.limit;
  $("history").textContent=String(history.length);$("undo").disabled=!history.length;
}
function sync(s){
  $("limit").value=String(s.limit);
  for(const key of ["line","area"]){$(key).maxLength=s.limit;$(key).value=s[key];}
}
for(const key of ["line","area"])$(key).addEventListener("input",draw);
$("limit").addEventListener("change",()=>{
  for(const key of ["line","area"])$(key).maxLength=Number($("limit").value);
  draw();$("status").textContent="Native limit changed; existing values retained.";
});
fixtures.forEach(([label,value],i)=>{
  const button=document.createElement("button");button.type="button";button.id="fixture-"+i;
  button.textContent=label;$("fixtures").append(button);
  button.addEventListener("click",()=>{
    $("line").value=value;$("area").value=value;draw();
    $("status").textContent="Synthetic fixture assigned programmatically.";
  });
});
$("form").addEventListener("submit",e=>{
  e.preventDefault();const r=apply(applied,current());
  if(r.changed){history.push({...applied});applied=r.next;}
  draw();$("status").textContent=!r.accepted?"Draft rejected. Applied unchanged.":
    r.changed?"Snapshot applied.":"No applied change.";
});
$("undo").addEventListener("click",()=>{
  if(!history.length)return;applied=history.pop();sync(applied);draw();
  $("status").textContent="Previous snapshot restored.";
});
$("reset").addEventListener("click",()=>{
  applied={...initial};history=[];sync(applied);draw();$("status").textContent="Initial snapshot restored.";
});
sync(initial);draw();
