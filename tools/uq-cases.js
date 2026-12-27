// Regression cases for the unique-ability parser. Usage: node tools/uq-cases.js  (exit code 1 if any case fails)
// Each case: [text, check(P = uqParse result, M = uqModel result) -> true when the reading is right, note].
process.argv.push("--quiet"); require("./uq-coverage.js");
const U={name:"Scissor Blade [Living Blood]"};
const has=(P,t,f)=>P.fx.some(x=>x.t===t&&(!f||f(x))), noRole=(M,k)=>!M.kit[k], full=P=>P.clauses.every(C=>C.ok==="full"), unp=P=>P.unparsed.length>0;
const pulses=M=>M.pulses.length;
const CASES=[
 // the owner's examples and the first 30 phrasings: understood, and the key effect present
 ["When in [Units name] RNG, enemies inflicted with [Status effect] take ?x Their damage ever 3s",(P,M)=>pulses(M)===1&&M.pulses[0].T===3&&P.unknown.length>0&&has(P,"dmg",f=>f.cond.some(c=>c.t==="inRange"&&c.unit==="self")&&f.cond.some(c=>c.t==="status"&&c.unk))],
 // v7.9.1 extra hits on each attack, other wordings
 ["attacks deal an additional 1x damage as [Void]",(P,M)=>Math.abs(M.dmgX-2)<1e-9&&M.apply.includes("Void")],
 ["hits all enemies in range for 1x damage every attack",(P,M)=>Math.abs(M.dmgX-2)<1e-9],
 ["each strike also deals 50% extra damage in the form of [Void]",(P,M)=>M.dmgX>1.4&&M.apply.includes("Void")],
 ["deal 100% of the units damage every 6s and apply despair",(P,M)=>M.pulses[0].x===1&&M.pulses[0].T===6&&M.kit.despair==="yes"&&full(P)],
 ["Deal 200% dmg ever 5s to all enemies in RNG and apply [Slow]",(P,M)=>M.pulses[0].x===2&&M.kit.slow==="yes"&&full(P)],
 ["every 10s deal x2 of this unit's ATK to all enemies in range",(P,M)=>M.pulses[0].x===2&&M.pulses[0].T===10],
 ["Enemies in range take 25% more damage",(P,M)=>M.kit.vulnerable==="yes"],
 ["Slows enemies by 50% for 5 seconds",(P,M)=>M.slowPct===50],
 ["Buff the ATK of all units in range by 20%",(P,M)=>has(P,"buff",f=>f.pct===20)],
 ["Buff ATK of units in RNG with the [Fighter] category by x2",(P,M)=>M.kit.sbuff==="yes"],
 ["Increase this unit's damage by 50%",(P,M)=>Math.abs(M.dmgX-1.5)<1e-9],
 ["+30% DMG and -10% SPA",(P,M)=>Math.abs(M.dmgX-1.3)<1e-9&&M.spaX>1],
 ["Reduce SPA by 20%",(P,M)=>M.spaX>1],
 ["On placement, stun all enemies for 3s",(P,M)=>M.kit.stun==="yes"],
 ["Every 3 attacks, deal 3x damage instead",(P,M)=>M.dmgX>1.6&&M.dmgX<1.7],
 ["On hit, 25% chance to apply [Freeze]",(P,M)=>M.kit.stun==="yes"],
 ["Instantly kill enemies below 10% HP",(P,M)=>has(P,"execute")],
 ["Summon a [Shadow Soldier] every 30s",(P,M)=>has(P,"summon")],
 ["Heal the base by 1x ATK every 20s",(P,M)=>M.kit.heal==="yes"],
 ["Timestop all enemies for 10 seconds [120s CD]",(P,M)=>M.kit.tstop==="yes"],
 ["Applies [Vulnerable] and [Fear] to enemies in range",(P,M)=>M.kit.vulnerable&&M.kit.fear],
 ["inflict burn and bleed on hit",(P,M)=>M.addPass.includes("Burn")&&M.addPass.includes("Bleed")],
 ["Gain [Resist] and become immune to stun",(P,M)=>M.dkit.invuln==="yes"],
 ["Deals 5% of the enemy's max HP every 2 s",(P,M)=>has(P,"dmg",f=>f.of==="hp")],
 ["Units in range deal 30% more damage",(P,M)=>has(P,"buff")&&M.dmgX===1],
 ["Increases range of allies in range by 15%",(P,M)=>M.feat.rbuf===1],
 ["When [Moss King] is placed, deal 3x dmg every 4s",(P,M)=>M.pulses[0].w===0.8],
 ["Guaranteed [Superpower] when placed with [Uchigo [Mad]++]",(P,M)=>has(P,"guar")],
 ["deal 150% of units damage every ?s",(P,M)=>pulses(M)===1&&P.unknown.length>0],
 ["Rewind enemies in range for 5 seconds [60s Global CD]",(P,M)=>M.kit.rewind==="yes"],
 ["Remove stun from units in range every 10s",(P,M)=>M.kit.cleanse==="yes"],
 // tester's 29 failures
 ["Does not apply stun",(P,M)=>noRole(M,"stun")&&!M.addPass.includes("Stun")],
 ["no longer applies [Stun]",(P,M)=>noRole(M,"stun")&&M.remove.includes("Stun")],
 ["does not deal damage every 3s",(P,M)=>!pulses(M)],
 ["-30% dmg",(P,M)=>Math.abs(M.dmgX-0.7)<1e-9],
 ["dmg -30%",(P,M)=>Math.abs(M.dmgX-0.7)<1e-9],
 ["Takes 50% more damage from enemies",(P,M)=>noRole(M,"vulnerable")],
 ["Removes [Burn] passive",(P,M)=>noRole(M,"cleanse")&&M.remove.includes("Burn")],
 ["Loses its [Bleed] passive",(P,M)=>!M.feat.ah&&M.remove.includes("Bleed")],
 ["enemies in range deal 20% less damage",(P,M)=>M.dmgX===1&&!pulses(M)&&M.feat.prot===1],
 ["deals 50% less damage to bosses",(P,M)=>M.dmgX<1&&M.dmgX>0.5],
 ["allies gain 2x SPA",(P,M)=>noRole(M,"sbuff")&&!M.feat.buf],
 ["+5% dmg per kill up to 50%",(P,M)=>M.dmgX>1.25&&M.dmgX<=1.5],
 ["deal 50x damage every 1s",(P,M)=>M.pulseCap&&M.pulseCap<=5],
 ["deal 1000x damage every 1s",(P,M)=>M.pulseCap&&M.pulseCap<=5],
 ["every -3s deal 2x damage",(P,M)=>!pulses(M)&&unp(P)&&!P.fx.some(f=>f.dur)],
 ["evry 3s deal 2x damage",(P,M)=>M.pulses[0]&&M.pulses[0].T===3],
 ["deal 2x damage evrey 4 secs",(P,M)=>M.pulses[0]&&M.pulses[0].T===4],
 ["deal 2x damage evey 5 sec",(P,M)=>M.pulses[0]&&M.pulses[0].T===5],
 ["deal 2x damage every5s",(P,M)=>M.pulses[0]&&M.pulses[0].T===5],
 ["deal 2x damage ervy 6 seconds",(P,M)=>M.pulses[0]&&M.pulses[0].T===6],
 ["SPA increased by 20%",(P,M)=>M.spaX<1&&full(P)],
 ["SPA reduced by 20%",(P,M)=>M.spaX>1&&!has(P,"counter")],
 ["damage increased by 40%",(P,M)=>Math.abs(M.dmgX-1.4)<1e-9],
 ["damage reduced by 40%",(P,M)=>Math.abs(M.dmgX-0.6)<1e-9],
 ["range increased by 25%",(P,M)=>has(P,"self",f=>f.stat==="range")],
 ["Burn now deals 2x damage",(P,M)=>has(P,"stboost",f=>f.name==="Burn"&&f.x===2)],
 ["Deal 10x damage once",(P,M)=>M.kit.nuke==="yes"&&full(P)],
 ["Apply poison for 3s every 3s",(P,M)=>pulses(M)===1&&M.pulses[0].apply.includes("Poison")],
 ["freeze enemies for 2s",(P,M)=>M.kit.stun==="yes"&&M.apply.includes("Freeze")],
 ["30% chance to stun",(P,M)=>M.kit.stun==="yes"],
 ["Lowers enemy ATK by 20%",(P,M)=>M.feat.prot===1&&M.dmgX===1],
 ["Enemies in range take 20% less damage",(P,M)=>noRole(M,"vulnerable")&&unp(P)],
 ["allies in range take 20% less damage",(P,M)=>M.feat.prot===1],
 ["Deal 10k damage every 5s",(P,M)=>M.pulses[0]&&M.pulses[0].flat===10000&&noRole(M,"nuke")],
 ["Deal 1.5k damage every 2s",(P,M)=>M.pulses[0]&&M.pulses[0].flat===1500],
 ["When in [Unit's name] range, deal 2x damage every 3s",(P,M)=>M.pulses[0]&&M.pulses[0].w===1],
];
let fail=0; CASES.forEach(([t,chk])=>{ let ok=false, P, M; try{ P=uqParse(t,U); M=uqModel(P,U); ok=!!chk(P,M); }catch(e){ console.log("  CRASH "+t+": "+e.message); }
 if(!ok){ fail++; console.log("FAIL  "+t+"\n      fx="+JSON.stringify((P&&P.fx||[]).map(f=>[f.t,f.x,f.pct,f.name||f.k||f.stat,f.trig&&f.trig.t])).slice(0,240)+" rest="+JSON.stringify(P&&P.unparsed)+"\n      M="+JSON.stringify(M&&{p:M.pulses,dmgX:M.dmgX,spaX:M.spaX,kit:M.kit,feat:M.feat,rm:M.remove,add:M.addPass}).slice(0,300)); } });
console.log(`${CASES.length-fail}/${CASES.length} cases pass`); process.exitCode=fail?1:0;

require("./intent-cases.js"); // v7.3 intent lexicon cases (amplify / dampen / double / allies / enemies / SPA / ambiguity picks)
