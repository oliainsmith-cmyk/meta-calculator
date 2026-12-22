// Regression cases for the v7.3 intent lexicon (intentRewrite in index.html), run by `node tools/uq-cases.js` (or on its own).
// U(text) = the Unique passive box (uqParse + uqModel), N(text) = the Changes note (rwCmdParse). Each case: [label, check] -> true when the reading is right.
if(typeof uqParse!=="function"){ process.argv.push("--quiet"); require("./uq-coverage.js"); }
const fs=require("fs"), path=require("path"), H=fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8");
{ const a=H.indexOf("// ===== v6.12 Rework command words"), b=H.indexOf("// Writes the parsed command words"); (0,eval)(H.slice(a,b).replace(/^(const|let) (\w+)=/gm,"global.$2=").replace(/^function (\w+)/gm,"global.$1=function $1")); }
const UNIT={name:"Scissor Blade [Living Blood]"}, near=(a,b,e)=>Math.abs(a-b)<(e||1e-6);
const U=(t,picks)=>{ const P=uqParse(t,UNIT,picks), M=uqModel(P,UNIT); return {P,M,fx:P.fx,has:(k,f)=>P.fx.some(x=>x.t===k&&(!f||f(x))),alts:P.intent,full:P.clauses.every(C=>C.ok==="full")}; };
const N=(t,picks)=>rwCmdParse(t,picks);
const pick=(t,rule,k,mode)=>{ const it=(mode==="note"?N(t).items:U(t).alts).find(i=>i.rule===rule); const o={}; if(it) o[it.key]=k; return o; };
const self=(r,x)=>near(r.M.dmgX,x), noDmg=r=>r.M.dmgX===1, spaFaster=r=>r.M.spaX>1, spaSlower=r=>r.M.spaX<1;
const buffA=(r,p)=>r.has("buff",f=>f.stat==="atk"&&!f.neg&&(p==null||near(f.pct,p)))&&noDmg(r), weak=(r,p)=>r.has("weaken",f=>p==null||near(f.pct,p))&&r.M.feat.prot===1&&noDmg(r);
const vuln=(r,p)=>r.M.kit.vulnerable==="yes"&&r.has("vuln",f=>p==null||near(f.pct,p))&&noDmg(r), prot=(r,p)=>r.has("protect",f=>f.ally&&(p==null||near(f.pct,p)))&&r.M.feat.prot===1;
const stb=(r,nm,x)=>r.has("stboost",f=>f.name===nm&&near(f.x,x,1e-3)), noAlts=r=>!r.alts.length, alt=(r,rule,n)=>r.alts.some(i=>i.rule===rule&&i.alts.length===(n||2)&&i.pick===i.def);
const CASES=[
 // ---- UP verbs, own stats (Unique passive)
 ["increase damage by 50%",()=>self(U("Increase damage by 50%"),1.5)],
 ["raise damage by 50%",()=>self(U("raise damage by 50%"),1.5)],
 ["boost its damage by 50%",()=>self(U("boost its damage by 50%"),1.5)],
 ["buff its damage by 50%",()=>self(U("buff its damage by 50%"),1.5)],
 ["amplify damage by 50%",()=>self(U("amplify damage by 50%"),1.5)&&noAlts(U("amplify damage by 50%"))],
 ["amplifies its damage by 50%",()=>self(U("amplifies its damage by 50%"),1.5)],
 ["amplifying this unit's damage by 25%",()=>self(U("amplifying this unit's damage by 25%"),1.25)],
 ["enhance damage by 20%",()=>self(U("enhance damage by 20%"),1.2)],
 ["empowers its damage by 30%",()=>self(U("empowers its damage by 30%"),1.3)],
 ["strengthen damage by 20%",()=>self(U("strengthen damage by 20%"),1.2)],
 ["magnifies damage by 20%",()=>self(U("magnifies damage by 20%"),1.2)],
 ["heighten damage by 20%",()=>self(U("heighten damage by 20%"),1.2)],
 ["intensified damage by 20%",()=>self(U("intensified damage by 20%"),1.2)],
 ["augment damage by 20%",()=>self(U("augment damage by 20%"),1.2)],
 ["multiply damage by 3",()=>self(U("multiply damage by 3"),3)],
 ["improve damage by 20%",()=>self(U("improve damage by 20%"),1.2)],
 ["upgrade damage by 20%",()=>self(U("upgrade damage by 20%"),1.2)],
 ["supercharge damage by 100%",()=>self(U("supercharge damage by 100%"),2)],
 ["double damage",()=>self(U("Double damage"),2)],
 ["doubles its damage",()=>self(U("doubles its damage"),2)],
 ["triple its damage",()=>self(U("triple its damage"),3)],
 ["quadruple damage",()=>self(U("quadruple damage"),4)],
 ["damage is amplified by 2x",()=>self(U("Damage is amplified by 2x"),2)],
 ["damage is doubled",()=>self(U("damage is doubled"),2)],
 ["enhance range by 25% (self range)",()=>U("enhance range by 25%").has("self",f=>f.stat==="range"&&f.pct===25)],
 // ---- DOWN verbs, own stats
 ["decrease damage by 20%",()=>self(U("decrease damage by 20%"),0.8)],
 ["reduce damage by 20%",()=>self(U("reduce damage by 20%"),0.8)],
 ["lower its damage by 20%",()=>self(U("lower its damage by 20%"),0.8)],
 ["lessen damage by 10%",()=>self(U("lessen damage by 10%"),0.9)],
 ["diminishes damage by 15%",()=>self(U("diminishes damage by 15%"),0.85)],
 ["dampen damage by 30%",()=>self(U("dampen damage by 30%"),0.7)],
 ["dampened damage by 30%",()=>self(U("its damage is dampened by 30%"),0.7)],
 ["weaken its damage by 25%",()=>self(U("weaken its damage by 25%"),0.75)],
 ["soften damage by 10%",()=>self(U("soften damage by 10%"),0.9)],
 ["suppresses damage by 10%",()=>self(U("suppresses damage by 10%"),0.9)],
 ["nerf damage by 30%",()=>self(U("nerf damage by 30%"),0.7)],
 ["cut damage by 30%",()=>self(U("cut damage by 30%"),0.7)],
 ["drop damage by 30%",()=>self(U("drop damage by 30%"),0.7)],
 ["shrink range by 10%",()=>U("shrink range by 10%").has("self",f=>f.stat==="range"&&f.pct===-10)],
 ["halves its damage",()=>self(U("Halves its damage"),0.5)],
 ["damage is halved",()=>self(U("Damage is halved"),0.5)],
 // ---- noun forms
 ["an amplification of 50% to damage",()=>self(U("an amplification of 50% to damage"),1.5)],
 ["a 30% dampening of damage",()=>self(U("a 30% dampening of damage"),0.7)],
 ["+50% boost to damage",()=>self(U("+50% boost to damage"),1.5)],
 ["a 30% damage boost",()=>self(U("gains a 30% damage boost"),1.3)],
 ["damage boost of 50%",()=>self(U("damage boost of 50%"),1.5)&&U("damage boost of 50%").full],
 ["a 20% damage reduction (nerf)",()=>self(U("a 20% damage reduction"),0.8)],
 // ---- magnitudes
 ["by half",()=>self(U("increase damage by half"),1.5)],
 ["by a third",()=>near(U("increase damage by a third").M.dmgX,1.3333,1e-3)],
 ["tenfold (capped at 6x)",()=>U("increase damage tenfold").has("self",f=>f.x===10)],
 ["by 0.5x = by 50%",()=>self(U("increase damage by 0.5x"),1.5)&&self(U("reduce damage by 0.5x"),0.5)],
 ["x2 / 2x",()=>self(U("amplify damage by x2"),2)&&self(U("amplify damage by 2x"),2)],
 ["percent",()=>self(U("amplify damage by 40 percent"),1.4)],
 // ---- hedging and negation
 ["slightly (no number -> ?, flagged)",()=>{ const r=U("slightly increase damage"); return r.has("self",f=>f.unk)&&self(r,1.1)&&r.P.unknown.length>0; }],
 ["greatly amplifies (no number)",()=>{ const r=U("greatly amplifies damage"); return r.has("self",f=>f.unk)&&r.P.unknown.length>0; }],
 ["no longer amplifies damage",()=>{ const r=U("no longer amplifies damage"); return noDmg(r)&&r.has("negated"); }],
 ["damage is not amplified",()=>{ const r=U("damage is not amplified by 50%"); return noDmg(r)&&r.has("negated"); }],
 ["no longer amplifies [Burn]",()=>{ const r=U("no longer amplifies [Burn]"); return noDmg(r)&&r.has("negated")&&noAlts(r); }],
 ["[Burn] is not dampened",()=>{ const r=U("[Burn] is not dampened"); return noDmg(r)&&r.has("negated")&&noAlts(r); }],
 // ---- a status / passive's strength (never the unit's ATK)
 ["amplify [Burn] by 2x",()=>{ const r=U("Amplify [Burn] by 2x"); return stb(r,"Burn",2)&&!r.has("self"); }],
 ["Burn is amplified by 2x",()=>stb(U("Burn is amplified by 2x"),"Burn",2)],
 ["intensify [Poison] by 50%",()=>stb(U("intensify [Poison] by 50%"),"Poison",1.5)],
 ["boost Bleed damage by 30%",()=>stb(U("boost Bleed damage by 30%"),"Bleed",1.3)],
 ["a 50% [Burn] boost",()=>stb(U("a 50% [Burn] boost"),"Burn",1.5)],
 ["doubles [Burn]",()=>stb(U("doubles [Burn]"),"Burn",2)],
 ["dampen Bleed by 50% (weaker, alt stronger)",()=>{ const r=U("dampen Bleed by 50%"); return stb(r,"Bleed",0.5)&&r.M.dmgX<1&&alt(r,"status"); }],
 ["dampen [Burn] pick 'stronger'",()=>{ const t="dampen [Burn] by 20%", r=U(t,pick(t,"status",1)); return stb(r,"Burn",1.2)&&r.M.dmgX>1; }],
 ["dampen [Burn] (no number, flagged)",()=>{ const r=U("dampen [Burn]"); return r.has("stboost",f=>f.name==="Burn"&&f.unk&&f.x<1)&&alt(r,"status"); }],
 // ---- allies (support)
 ["amplify allies' damage by 50%",()=>buffA(U("amplify allies' damage by 50%"),50)],
 ["empower units in range by 20%",()=>buffA(U("empower units in range by 20%"),20)],
 ["allies are boosted by 20%",()=>buffA(U("allies are boosted by 20%"),20)],
 ["strengthen all allies by 15% (map buff)",()=>U("strengthen all allies by 15%").M.kit.ubuff==="yes"],
 ["enhance the damage of units in range by 40%",()=>buffA(U("enhance the damage of units in range by 40%"),40)],
 ["increase allies' attack speed by 10% (lower ally SPA = support)",()=>{ const r=U("increase allies' attack speed by 10%"); return r.has("buff",f=>f.stat==="spa"&&f.neg)&&r.M.feat.buf===1; }],
 // ---- enemies (debuff)
 ["weaken enemies by 20% (deal less, alt take more)",()=>{ const r=U("weaken enemies by 20%"); return weak(r,20)&&alt(r,"enemy"); }],
 ["dampen enemies in range by 20%",()=>weak(U("dampen enemies in range by 20%"),20)],
 ["enemies are weakened by 20%",()=>weak(U("enemies are weakened by 20%"),20)],
 ["suppress enemies (no number)",()=>weak(U("suppress enemies in range"))],
 ["weaken enemies pick 'take more damage'",()=>{ const t="weaken enemies by 20%"; return vuln(U(t,pick(t,"enemy",1)),20); }],
 ["weaken enemy ATK by 25% (stated: no alt)",()=>{ const r=U("weaken enemy ATK by 25%"); return weak(r,25)&&noAlts(r); }],
 ["Lowers enemy ATK by 20% (existing)",()=>weak(U("Lowers enemy ATK by 20%"),20)],
 ["dampen the damage of enemies by 10%",()=>weak(U("dampen the damage of enemies by 10%"),10)],
 // ---- damage taken
 ["amplify damage enemies take by 20%",()=>vuln(U("amplify damage enemies take by 20%"),20)],
 ["increase damage taken by enemies by 30%",()=>vuln(U("increase damage taken by enemies by 30%"),30)],
 ["enemies take amplified damage",()=>vuln(U("enemies take amplified damage"))],
 ["magnify enemy damage taken by 15%",()=>vuln(U("magnify enemy damage taken by 15%"),15)],
 ["dampen damage taken by allies by 20%",()=>prot(U("dampen damage taken by allies by 20%"),20)],
 ["reduce damage allies take by 25%",()=>prot(U("reduce damage allies take by 25%"),25)],
 // ---- SPA semantics
 ["increase SPA by 20% = slower (alt faster)",()=>{ const r=U("increase SPA by 20%"); return spaSlower(r)&&alt(r,"spa"); }],
 ["increase SPA pick 'faster'",()=>{ const t="increase SPA by 20%"; return spaFaster(U(t,pick(t,"spa",1))); }],
 ["amplify SPA by 20% = slower (alt)",()=>{ const r=U("amplify SPA by 20%"); return spaSlower(r)&&alt(r,"spa"); }],
 ["increase attack speed by 20% = faster",()=>{ const r=U("increase attack speed by 20%"); return spaFaster(r)&&noAlts(r); }],
 ["attacks 20% faster",()=>spaFaster(U("attacks 20% faster"))],
 ["20% faster attacks",()=>spaFaster(U("20% faster attacks"))],
 ["attacks 10% slower",()=>spaSlower(U("attacks 10% slower"))],
 ["dampen SPA by 20% = faster",()=>spaFaster(U("dampen SPA by 20%"))],
 ["reduce attack speed by 10% = slower",()=>spaSlower(U("reduce attack speed by 10%"))],
 ["halve SPA = faster",()=>spaFaster(U("halve SPA"))],
 // ---- cost
 ["reduce cost by 20% = buff (economy)",()=>{ const r=U("reduce cost by 20%"); return r.has("self",f=>f.stat==="cost"&&f.pct<0)&&r.M.roles.some(l=>/Economy/.test(l)); }],
 ["lower placement cost by 10%",()=>U("lower placement cost by 10%").has("self",f=>f.stat==="cost"&&f.pct===-10)],
 // ---- conditional vs global
 ["x2 damage to burned enemies (conditional, alt always)",()=>{ const r=U("x2 damage to burned enemies"); return r.has("dmg",f=>f.x===2&&f.cond.some(c=>c.t==="status"&&c.name==="Burn"))&&r.M.dmgX>1&&r.M.dmgX<2&&alt(r,"cond"); }],
 ["x2 damage to burned enemies pick 'always'",()=>{ const t="x2 damage to burned enemies"; return self(U(t,pick(t,"cond",1)),2); }],
 ["+50% damage against bleeding enemies",()=>{ const r=U("+50% damage against bleeding enemies"); return r.M.dmgX>1&&r.M.dmgX<1.5&&alt(r,"cond"); }],
 ["deals 3x damage to enemies with [Burn]",()=>alt(U("deals 3x damage to enemies with [Burn]"),"cond")],
 // ---- who: self vs allies
 ["amplify damage by 50% + allies elsewhere -> alt",()=>{ const t="Amplify damage by 50%. Buff ATK of units in range by 10%", r=U(t); return self(r,1.5)&&alt(r,"who"); }],
 ["... pick 'allies' damage'",()=>{ const t="Amplify damage by 50%. Buff ATK of units in range by 10%", r=U(t,pick(t,"who",1)); return noDmg(r)&&r.P.fx.filter(f=>f.t==="buff").length===2; }],
 ["owner word 'its' -> no alt",()=>noAlts(U("Amplify its damage by 50%. Buff ATK of units in range by 10%"))],
 ["a pick survives a number change",()=>{ const p=pick("increase SPA by 20%","spa",1); return spaFaster(U("increase SPA by 35%",p)); }],
 ["a pick is dropped when the wording changes",()=>{ const p=pick("increase SPA by 20%","spa",1); return spaSlower(U("SPA is increased by 20%",p)); }],
 // ---- the owner's examples still read as before
 ["owner example 1",()=>{ const r=U("When in [Units name] RNG, enemies inflicted with [Status effect] take ?x Their damage ever 3s"); return r.M.pulses.length===1&&r.M.pulses[0].T===3; }],
 ["owner example 2",()=>{ const r=U("deal 100% of the units damage every 6s and apply despair"); return r.M.pulses[0].x===1&&r.M.kit.despair==="yes"&&r.full; }],
 // ---- the Changes note (command words)
 ["note: amplify damage by 600%",()=>N("amplify damage by 600%").atk===600],
 ["note: increase damage by 600% (unchanged)",()=>N("increase damage by 600%").atk===600],
 ["note: +600% DMG / 600% damage increase",()=>N("+600% DMG").atk===600&&N("600% damage increase").atk===600],
 ["note: double damage = +100%",()=>N("double damage").atk===100],
 ["note: triple its damage = +200%",()=>N("triple its damage").atk===200],
 ["note: amplify damage by 2x = +100%",()=>N("amplify damage by 2x").atk===100],
 ["note: nerf / dampen damage by 30%",()=>N("nerf damage by 30%").atk===-30&&N("dampen damage by 30%").atk===-30],
 ["note: an amplification of 50% to damage",()=>N("an amplification of 50% to damage").atk===50],
 ["note: halve SPA = -50%",()=>N("halve SPA").spa===-50],
 ["note: increase attack speed by 20% = SPA -20%",()=>N("increase attack speed by 20%").spa===-20],
 ["note: attacks 20% faster = SPA -20%",()=>N("attacks 20% faster").spa===-20],
 ["note: increase SPA by 20% = +20 (alt -20)",()=>{ const C=N("increase SPA by 20%"); return C.spa===20&&C.items.some(i=>i.rule==="spa"); }],
 ["note: increase SPA pick faster = -20",()=>{ const t="increase SPA by 20%"; return N(t,pick(t,"spa",1,"note")).spa===-20; }],
 ["note: no longer amplifies damage",()=>N("no longer amplifies damage by 50%").atk==null],
 ["note: slightly amplify damage (no number: not applied)",()=>{ const C=N("slightly amplify damage"); return C.atk==null&&C.unk.length===1; }],
 ["note: allies' damage is support, not ATK",()=>{ const C=N("amplify allies' damage by 50%"); return C.atk==null&&C.support.length===1&&/units in range/.test(C.support[0]); }],
 ["note: weaken enemies -> support (alt)",()=>{ const C=N("weaken enemies by 20%"); return C.atk==null&&C.support.length===1&&C.items.some(i=>i.rule==="enemy"); }],
 ["note: amplify [Burn] -> support",()=>{ const C=N("amplify [Burn] by 2x"); return C.atk==null&&/\[Burn\] now deals 2x/.test(C.support[0]); }],
 ["note: placement limit + amplify",()=>{ const C=N("Placement Limit from 3 > 2, amplify damage by 150%"); return C.plim===2&&C.atk===150; }],
 ["note: passive swaps untouched",()=>{ const C=N("passive change from [Strongest] -> [Unstoppable], guaranteed Superpower when placed with Uchigo [Madness]"); return C.atk==null&&!C.support.length&&!C.items.length; }],
 ["note support lines score as the unique (rwUniqParse)",()=>{ const M=rwUniqParse("",UNIT,{note:"weaken enemies by 20%"}); return M.feat.prot===1; }],
];
let fail=0; CASES.forEach(([l,chk])=>{ let ok=false; try{ ok=!!chk(); }catch(e){ console.log("  CRASH "+l+": "+e.message); } if(!ok){ fail++; console.log("FAIL  intent: "+l); } });
console.log(`${CASES.length-fail}/${CASES.length} intent cases pass`); if(fail) process.exitCode=1;
