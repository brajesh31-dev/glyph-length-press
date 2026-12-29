import {test} from "node:test";
import assert from "node:assert/strict";
import {fixtures,limits,initial,analyze,admissible,apply,receipt} from "../site/model.mjs";
const reference=[
  ["",0,0,[]],["ABC",3,3,[[0,1],[1,2],[2,3]]],
  ["e\u0301",2,2,[[0,2]]],["🙂",2,1,[[0,2]]],
  ["🇮🇳",4,2,[[0,4]]],["👩‍💻",5,3,[[0,5]]],["कि",2,2,[[0,2]]],
  ["A\nB",3,3,[[0,1],[1,2],[2,3]]],
  ["A🙂e\u0301",5,4,[[0,1],[1,3],[3,5]]]
];
test("curated explicit independent Unicode counts and spans",()=>{
  assert.equal(typeof Intl.Segmenter,"function");
  for(const [raw,units,scalars,spans] of reference){
    const actual=analyze(raw);assert.equal(actual.units,units);assert.equal(actual.scalars,scalars);
    assert.equal(actual.wellFormed,true);
    assert.equal(actual.hex.length,units);
    assert.deepEqual(actual.spans.map(s=>[s.start,s.end]),spans);
    assert.equal(Array.from(raw).length,scalars);
  }
  assert.deepEqual(analyze("🙂").hex,["D83D","DE42"]);
  assert.deepEqual(analyze("कि").hex,["0915","093F"]);
  for(const raw of ["\ud800","\udc00","A\ud800B"]){
    const r=analyze(raw);assert.equal(r.wellFormed,false);
    assert.equal(r.scalars,null);assert.equal(r.spans,null);
  }
  assert.equal(analyze("A".repeat(25)),null);assert.equal(analyze(null),null);
});
test("bounded synthetic snapshot oracle and explicit changed Apply",()=>{
  const samples=reference.map(x=>x[0]).concat(["ABCDEFGHIJKLM","\ud800"]);
  let n=0;
  for(const limit of limits)for(const line of samples)for(const area of samples){
    const d={limit,line,area};
    const expected=line.length<=limit&&area.length<=limit&&!line.includes("\n")
      &&line!=="\ud800"&&area!=="\ud800";
    assert.equal(admissible(d),expected);
    const r=apply(initial,d),changed=expected&&JSON.stringify(initial)!==JSON.stringify(d);
    assert.equal(r.accepted,expected);assert.equal(r.changed,changed);
    assert.deepEqual(r.next,changed?d:initial);n++;
  }
  assert.equal(n,363);
  assert.equal(admissible({limit:8,line:"A\rB",area:"AB"}),false);
  assert.equal(admissible({limit:8,line:"AB",area:"A\rB"}),false);
  assert.equal(receipt("👩‍💻"),"5 UTF-16 · 3 scalars · 1 clusters");
  assert.equal(fixtures.length,8);
});
