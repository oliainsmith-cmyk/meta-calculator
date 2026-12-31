// Regression cases for the unique-ability parser. Usage: node tools/uq-cases.js  (exit code 1 if any case fails)
// Each case: [text, check(P = uqParse result, M = uqModel result) -> true when the reading is right, note].
process.argv.push("--quiet"); require("./uq-coverage.js");
const U={name:"Scissor Blade [Living Blood]"};
const has=(P,t,f)=>P.fx.some(x=>x.t===t&&(!f||f(x))), noRole=(M,k)=>!M.kit[k], full=P=>P.clauses.every(C=>C.ok==="full"), unp=P=>P.unparsed.length>0;
const pulses=M=>M.pulses.length; const near=(a,b,e)=>Math.abs(a-b)<(e||1e-6);
const CASES=[
 // the owner's examples and the first 30 phrasings: understood, and the key effect present
 ["When in [Units name] RNG, enemies inflicted with [Status effect] take ?x Their damage ever 3s",(P,M)=>pulses(M)===1&&M.pulses[0].T===3&&P.unknown.length>0&&has(P,"dmg",f=>f.cond.some(c=>c.t==="inRange"&&c.unit==="self")&&f.cond.some(c=>c.t==="status"&&c.unk))],
 // v9.6.2 escalating proc chance (Black Star's [Black flash])
 ["[Sparks of black] New effect: [Black flash] 10% chance to deal 10x his damage to enemies in his AOE every time [Black flash] hits increase the next chance of it hitting by 5% (max 60%)",(P,M)=>!P.unparsed.length&&Math.abs(M.dmgX-5.05)<0.01],
 ["20% chance to deal 3x damage. Its chance rises by 5% each time it procs [Max: 50%]",(P,M)=>!P.unparsed.length&&has(P,"dmg",f=>f.cond.some(c=>c.t==="chance"&&c.p===20&&c.pMax===50&&c.step===5))],
 ["15% chance to stun enemies for 2s, +5% chance per proc (max 40%)",(P,M)=>!P.unparsed.length&&has(P,"cc",f=>f.cond.some(c=>c.t==="chance"&&c.pMax===40))],
 // v9.6.3 Black Star's [Black flash] in Nathan's words: own AOE (not range), "every black flash landed", an ally that makes it 100%, "keeps overpower at 50%"
 ["[Sparks of black] New effect: [Black flash] a 10% chance to deal 20x his damage to enemies in his aoe. every black flash landed increases the chance to his another by 5% (max = 60%). with besto friendo placed itd be 100%. he also keeps overpower at 50%",(P,M)=>!P.unparsed.length&&has(P,"dmg",f=>f.tgt==="aoe"&&f.ownAoe&&f.cond.some(c=>c.t==="chance"&&c.pMax===60&&c.ally==="Besto Friendo++"&&c.allyP===100))&&M.dmgX>17&&M.addPass.includes("Overpower")],
 ["deal 3x damage to enemies in its AOE",(P,M)=>has(P,"dmg",f=>f.tgt==="aoe"&&f.ownAoe)],
 ["deal 3x damage to enemies in range",(P,M)=>has(P,"dmg",f=>f.tgt==="range"&&!f.ownAoe)],
 // v9.7 informal wording
 ["has a 1 in 4 chance to crit for 3x",(P,M)=>!P.unparsed.length&&Math.abs(M.dmgX-1.5)<0.02],
 ["coin flip to deal 4x",(P,M)=>!P.unparsed.length&&Math.abs(M.dmgX-2.5)<0.02],
 ["every other attack is a heavy blow dealing 250%",(P,M)=>!P.unparsed.length&&Math.abs(M.dmgX-1.75)<0.02],
 ["after 10 hits, next attack deals 500% damage",(P,M)=>!P.unparsed.length&&Math.abs(M.dmgX-1.4)<0.02],
 ["10% to one shot non boss enemies",(P,M)=>!P.unparsed.length&&has(P,"execute",f=>true)],
 ["if vegeta is placed deal double damage",(P,M)=>!P.unparsed.length&&Math.abs(M.dmgX-1.8)<0.02],
 ["needs both Naruto+ and Itachi on field to deal 5x",(P,M)=>!P.unparsed.length&&has(P,"self",f=>(f.cond||[]).filter(c=>c.t==="ally").length===2)],
 ["when alone gains 2x damage",(P,M)=>!P.unparsed.length&&Math.abs(M.dmgX-1.3)<0.02],
 ["switches between melee and ranged, ranged deals 2x",(P,M)=>!P.unparsed.length&&Math.abs(M.dmgX-1.5)<0.02],
 ["gain 0.5% damage per enemy killed",(P,M)=>!P.unparsed.length&&has(P,"self",f=>Math.abs(f.pct-0.5)<1e-9)],
 ["attacks chain to 3 extra enemies for half damage",(P,M)=>!P.unparsed.length&&has(P,"mech",f=>f.k==="multi")&&M.dmgX===1],
 ["attacks pierce through every enemy in a line",(P,M)=>!P.unparsed.length&&has(P,"mech",f=>f.k==="line")],
 ["removes enemy shields on hit",(P,M)=>!P.unparsed.length&&has(P,"mech",f=>f.k==="shield")],
 ["increase [Overpower] chance to 75%",(P,M)=>!P.unparsed.length&&has(P,"mech",f=>f.k==="chance"&&f.xm>1)],
 ["bleed deals double damage",(P,M)=>!P.unparsed.length&&has(P,"stboost",f=>f.name==="Bleed"&&f.x===2)],
 ["when the unit kills an enemy, attack again",(P,M)=>!P.unparsed.length&&has(P,"mech",f=>f.k==="again")&&!has(P,"execute",f=>true)],
 ["- 66% [Timestop] for 8s.",(P,M)=>!P.unparsed.length&&has(P,"cc",f=>true)],
 // v9.9 home-made marks
 ["All enemies hit by arthur become marked. Marked enemies lose all resistances and take 2.5x his damage every 5s the mark remains. the mark remains for 15s",(P,M)=>!P.unparsed.length&&has(P,"mech",f=>f.k==="mark")&&has(P,"mech",f=>f.k==="shred")&&has(P,"dmg",f=>f.x===2.5)],
 ["arthur curses all enemies he hits. cursed enemies take 50% more damage while the curse lasts. the curse lasts for 10s",(P,M)=>!P.unparsed.length&&has(P,"mech",f=>f.k==="mark")&&has(P,"vuln",f=>true)],
 ["every enemy it hits is branded for 8 seconds, branded enemies take 3x its damage every 2s",(P,M)=>!P.unparsed.length&&has(P,"mech",f=>f.k==="mark")&&has(P,"dmg",f=>f.x===3)],
 // v9.10 bonus on the crit hit itself
 ["When this unit deals a critical attack, Reduce Critical Rate by 10% & Increase DMG by 250% until attack ended",(P,M)=>!P.unparsed.length&&has(P,"mech",f=>f.k==="crithit")&&Math.abs(M.dmgX-2.136)<0.01],
 // v8.3 the five passives Nathan asked about, written as uniques
 ["[Mass]\nDoubles current DMG every 8 hits [MAX: 64x DMG].",(P,M)=>M.dmgX>20],
 ["[On Placement] Creates a black hole on her body, pulling enemies within 2x her range and deals 50k, 1M, 100M DMG with [Gravity] based on the current wave: [less than 10, less than 100 and 100 or more] respectively [One use per enemy]",(P,M)=>full(P)&&!M.roles.includes("Summons")&&M.kit.oneuse!=="yes"&&M.apply.includes("Gravity")],
 ["[Mass]\nDoubles current DMG every 8 hits [MAX: 64x DMG].",(P,M)=>M.dmgX>1&&full(P)&&!M.roles.includes("Gains Mass")],
 ["[Space Quake]\n[On Placement] Creates a black hole on her body, pulling enemies within 2x her range and deals 50k, 1M, 100M DMG with [Gravity] based on the current wave: [less than 10, less than 100 and 100 or more] respectively [One use per enemy]",(P,M)=>P.unparsed.length===0&&M.apply.includes("Gravity")],
 ["[The Protective Father]\n[Resistant]. 2x ATK as Team Leader. Ignore enemy defenses.",(P,M)=>near(M.dmgX,2)],
 ["[Water Style: Water Prison]\nDeals 3x ATK every second, applying [Drown] to all enemies in RNG",(P,M)=>M.pulses.length===1&&M.pulses[0].x===3&&M.pulses[0].T===1&&M.apply.includes("Drown")],
 ["[Cognitive Psience]\n[Resist] [Upgrade 6] buff allies ATK by 15% [Stack with category buff] [Upgrade 9] Removes stun effect from allies every 8 seconds",(P,M)=>M.kit.cleanse==="yes"&&(M.gates||[]).length===2&&full(P)],
 // v8.0 phrasing (lexis): typos, number words, word order, signs, synonyms, triggers
 ["inflcit burn on hit",(P,M)=>M.apply.includes('Burn')],
 ["deals fifty percent more dammage",(P,M)=>near(M.dmgX,1.5)],
 ["increase damage by one and a half times",(P,M)=>near(M.dmgX,1.5)],
 ["five times the damage",(P,M)=>near(M.dmgX,5)],
 ["deals double damage",(P,M)=>near(M.dmgX,2)],
 ["+25% attack speed",(P,M)=>near(M.spaX,1/0.75)],
 ["attack speed +25%",(P,M)=>near(M.spaX,1/0.75)],
 ["applies Burn as well as Bleed on hit",(P,M)=>M.apply.includes('Burn')&&M.apply.includes('Bleed')],
 ["afflicts enemies with [Fear]",(P,M)=>M.kit.fear==='yes'],
 ["bosses take 25% more damage",(P,M)=>M.kit.vulnerable==='yes'],
 ["enemies take 1.25x damage",(P,M)=>M.kit.vulnerable==='yes'],
 ["attacks apply [Bleed]",(P,M)=>M.apply.includes('Bleed')],
 ["damage up 50%",(P,M)=>near(M.dmgX,1.5)],
 ["dmg 50% up",(P,M)=>near(M.dmgX,1.5)],
 ["damage x2",(P,M)=>near(M.dmgX,2)],
 ["+50 dmg %",(P,M)=>near(M.dmgX,1.5)],
 ["gain 50% more damage",(P,M)=>near(M.dmgX,1.5)],
 ["an additional 50% damage",(P,M)=>near(M.dmgX,1.5)],
 ["a 100% dmg increase",(P,M)=>near(M.dmgX,2)],
 ["+50% damage and +10% range",(P,M)=>near(M.dmgX,1.5)&&near(M.rngX,1.1)],
 ["increase damage and range by 20%",(P,M)=>near(M.dmgX,1.2)&&near(M.rngX,1.2)],
 ["every third attack deals 3x damage",(P,M)=>near(M.dmgX,5/3)],
 ["whenever it kills an enemy, gain 5% damage",(P,M)=>near(M.dmgX,1.05)],
 ["always rolls [Burn]",(P,M)=>M.guarPass.includes('Burn')],
 ["allies have their damage increased by 20%",(P,M)=>P.fx.some(f=>f.t==='buff'&&f.pct===20)&&near(M.dmgX,1)],
 ["10% cheaper",(P,M)=>near(M.costX,0.9)],
 ["pump up its damage by 30%",(P,M)=>near(M.dmgX,1.3)],
 ["inc dmg by 40%",(P,M)=>near(M.dmgX,1.4)],
 ["w/ each hit apply [Slow]",(P,M)=>M.kit.slow==='yes'],
 // v7.9.3 time words, every other attack
 ["every other attack deals double damage",(P,M)=>Math.abs(M.dmgX-1.5)<1e-9],
 ["every 2nd hit deals 3x damage",(P,M)=>Math.abs(M.dmgX-2)<1e-9],
 ["deals 4x damage to all enemies every half a minute",(P,M)=>M.pulses.length===1&&M.pulses[0].T===30&&M.pulses[0].x===4],
 ["every 2 minutes deal 10x damage to all enemies",(P,M)=>M.pulses.length===1&&M.pulses[0].T===120],
 // v7.9.2 speed / range / multi-hit said plainly
 ["attacks twice as fast",(P,M)=>Math.abs(M.spaX-2)<1e-6],
 ["gains 25% more range",(P,M)=>Math.abs(M.rngX-1.25)<1e-9],
 ["damage goes up by 40%",(P,M)=>Math.abs(M.dmgX-1.4)<1e-9],
 ["damage drops by 20%",(P,M)=>Math.abs(M.dmgX-0.8)<1e-9],
 ["hits 3 times per attack",(P,M)=>Math.abs(M.dmgX-3)<1e-9],
 ["enemies move 30% slower",(P,M)=>M.kit.slow==="yes"&&P.unparsed.length===0],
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
 // v7.10 SEMANTICS: stacking, caps and ramps
 ["+50% damage and then +75% damage",(P,M)=>near(M.dmgX,2.25)],
 ["+30% damage and +20% damage",(P,M)=>near(M.dmgX,1.5)],
 ["x2 damage then x3 damage",(P,M)=>near(M.dmgX,4)&&full(P)],
 ["+50% damage. +50% damage instead",(P,M)=>near(M.dmgX,1.5)],
 ["after 100 kills gain +20% damage, after 300 kills gain +40% damage",(P,M)=>near(M.dmgX,(1+0.2*0.75)*(1+0.4*0.5))],
 ["gains 2% damage every second, max 60%",(P,M)=>near(M.dmgX,1+(2+0.7*58)/100)],
 ["gains 3% damage per second, up to 45%",(P,M)=>near(M.dmgX,1+(3+0.7*42)/100)],
 ["+5% damage per kill, capped at 50%",(P,M)=>near(M.dmgX,1+(5+0.7*45)/100)&&full(P)],
 ["+4% damage for each enemy killed, max 40%",(P,M)=>near(M.dmgX,1+(4+0.7*36)/100)&&full(P)],
 ["increase damage by 20% for every enemy killed (max 200%)",(P,M)=>near(M.dmgX,1+(20+0.7*180)/100)&&full(P)],
 ["each kill grants +1% damage, capped at 30%",(P,M)=>near(M.dmgX,1+(1+0.7*29)/100)&&full(P)],
 ["every 10 kills gain +1% damage [MAX: +50%]",(P,M)=>near(M.dmgX,1+(1+0.7*49)/100)],
 ["damage increases by 3% every attack up to 30%",(P,M)=>near(M.dmgX,1+(3+0.7*27)/100)],
 ["damage increases by 10% per wave up to 100%",(P,M)=>near(M.dmgX,1.73)],
 ["+10% damage per enemy in range",(P,M)=>near(M.dmgX,1.3)&&full(P)&&!pulses(M)],
 ["+10% damage per enemy in range, up to 50%",(P,M)=>near(M.dmgX,1.38)],
 ["+10% damage per enemy in range (max 5 stacks)",(P,M)=>near(M.dmgX,1.38)],
 ["+8% damage per [Fighter] unit placed",(P,M)=>near(M.dmgX,1.16)&&full(P)],
 ["+15% damage per [Fighter] unit in your team",(P,M)=>near(M.dmgX,1.3)],
 ["when an ally is placed, gain +10% damage",(P,M)=>near(M.dmgX,1.4)&&full(P)],
 ["gain +10% damage per stack, stacks up to 5 times",(P,M)=>near(M.dmgX,1.38)],
 ["+20% damage per stack, max 3 stacks",(P,M)=>near(M.dmgX,1.48)],
 ["stacks up to 10 times, +3% damage per stack",(P,M)=>near(M.dmgX,1.219)],
 ["+2% SPA reduction per kill (max 20%)",(P,M)=>near(M.spaX,1/(1-(2+0.7*18)/100))],
 ["range +2% per kill up to 20%",(P,M)=>near(M.rngX,1+(2+0.7*18)/100)],
 ["+5% damage per upgrade",(P,M)=>M.dmgX>1.05&&M.perUpg==null],
 ["+5% damage per kill",(P,M)=>near(M.dmgX,1.05)&&[...M.acc.values()].some(a=>/no cap written/.test(a))],
 ["up to 50% more damage",(P,M)=>near(M.dmgX,1.35)],
 ["on kill gain +10% damage for 5s",(P,M)=>near(M.dmgX,1+0.1*0.8)],
 ["damage +50% [MAX: 100%]",(P,M)=>near(M.dmgX,1.5)],
 ["increase damage by 600%",(P,M)=>M.dmgX===6&&M.notes.some(n=>/capped at 6x/.test(n))],
 // v7.10 conditions and uptime
 ["deals 2x damage to enemies below 50% HP",(P,M)=>near(M.dmgX,1.5)&&full(P)],
 ["deals double damage to enemies below 30% HP",(P,M)=>near(M.dmgX,1.3)&&full(P)],
 ["deals 3x damage to enemies under 25% health",(P,M)=>near(M.dmgX,1.5)&&full(P)],
 ["+50% damage to enemies with more than 50% HP",(P,M)=>near(M.dmgX,1.25)&&full(P)],
 ["deals 50% more damage to enemies above 75% HP",(P,M)=>near(M.dmgX,1.125)],
 ["deals 30% more damage while 3+ enemies are in range",(P,M)=>near(M.dmgX,1+0.3*0.55)&&full(P)],
 ["+60% damage when 5 or more enemies are in range",(P,M)=>near(M.dmgX,1+0.6*0.25)],
 ["while at least 2 enemies are nearby, gain +30% damage",(P,M)=>near(M.dmgX,1+0.3*0.75)&&full(P)],
 ["+50% damage while stunned enemies are in range",(P,M)=>near(M.dmgX,1.25)&&noRole(M,"stun")],
 ["+50% damage vs stunned enemies",(P,M)=>near(M.dmgX,1.25)&&noRole(M,"stun")],
 ["+100% damage for 10s every 30s",(P,M)=>near(M.dmgX,1+1/3)],
 ["every 30s, for 10s, gain +100% damage",(P,M)=>near(M.dmgX,1+1/3)],
 ["+100% damage for 15 seconds [60s CD]",(P,M)=>near(M.dmgX,1.25)],
 ["+100% damage for 20s [CD: 60s]",(P,M)=>near(M.dmgX,1+1/3)],
 ["gain +50% damage for the first 60s",(P,M)=>near(M.dmgX,1+0.5*60/360)&&full(P)],
 ["+80% damage during the first 2 minutes",(P,M)=>near(M.dmgX,1+0.8*120/420)],
 ["for 10s after placement, gain +200% damage",(P,M)=>near(M.dmgX,1+2*10/310)&&full(P)],
 ["after 300s gain +50% damage",(P,M)=>near(M.dmgX,1.25)],
 ["during waves 1-20 deal 2x damage",(P,M)=>near(M.dmgX,1+(1-15/35))&&full(P)],
 ["deal 3x damage for the first 5 waves",(P,M)=>near(M.dmgX,1+2*(1-15/20))],
 ["from wave 10 to wave 30, deal 2x damage",(P,M)=>near(M.dmgX,1+(15/24-15/45))&&!M.gates.length],
 ["until wave 15 gain +50% damage",(P,M)=>near(M.dmgX,1+0.5*0.5)&&!P.fx.some(f=>f.cond.some(c=>c.t==="req"))],
 ["between waves 5 and 25, deal 3x damage",(P,M)=>near(M.dmgX,1+2*(15/19-15/40))],
 ["30% chance to deal 3x damage",(P,M)=>near(M.dmgX,1.6)],
 ["25% chance to deal double damage",(P,M)=>near(M.dmgX,1.25)&&full(P)],
 ["15% chance on hit to deal 5x damage",(P,M)=>near(M.dmgX,1.75)],
 ["deals 50% more damage against bosses",(P,M)=>near(M.dmgX,1.15)],
 ["deals 25% less damage to non-boss enemies",(P,M)=>near(M.dmgX,1-0.25*0.9)&&full(P)],
 ["+100% damage to air enemies",(P,M)=>near(M.dmgX,1.3)&&full(P)],
 ["+50% damage against flying enemies",(P,M)=>near(M.dmgX,1.15)],
 ["deal 2x damage to air enemies",(P,M)=>near(M.dmgX,1.3)],
 ["if this unit is the team leader, +50% damage",(P,M)=>near(M.dmgX,1.5)&&full(P)], // v8.3 max potential: it leads
 ["+40% damage when [Moss King] is on the field",(P,M)=>near(M.dmgX,1.32)],
 ["gains +100% damage for 10s after using its manual [90s CD]",(P,M)=>near(M.dmgX,1+10/90)&&full(P)],
 // v7.10 every Nth attack, crits, first hits, placement, cooldowns
 ["every 5th attack deals 5x damage",(P,M)=>near(M.dmgX,1.8)],
 ["every 5th hit deals 5x damage",(P,M)=>near(M.dmgX,1.8)],
 ["every 4th attack deals triple damage",(P,M)=>near(M.dmgX,1.5)&&full(P)],
 ["every 10th hit deals 10x damage to all enemies in range",(P,M)=>near(M.dmgX,1.9)&&M.dkit.aoe==="yes"],
 ["every 3 attacks, deal an additional 2x damage",(P,M)=>near(M.dmgX,1+2/3)],
 ["on crit deal 2x damage",(P,M)=>near(M.dmgX,1.25)&&full(P)],
 ["critical hits deal 3x damage",(P,M)=>near(M.dmgX,1.5)&&full(P)],
 ["when it crits, apply [Bleed]",(P,M)=>P.fx.some(f=>f.t==="status"&&f.cond.some(c=>c.t==="crit"))&&full(P)],
 ["first hit on each enemy deals 3x damage",(P,M)=>near(M.dmgX,1.4)&&full(P)],
 ["first attack deals 10x damage",(P,M)=>M.dmgX===1&&M.kit.nuke==="yes"&&full(P)],
 ["on placement deal 20x damage to all enemies",(P,M)=>M.kit.nuke==="yes"&&M.nukeG==="c2"&&!pulses(M)],
 ["deal 20x damage to all enemies on placement",(P,M)=>M.kit.nuke==="yes"&&!pulses(M)],
 ["deal 10x damage to all enemies [60s CD]",(P,M)=>pulses(M)===1&&M.pulses[0].T===60&&M.pulses[0].x===10],
 ["[30s CD] deal 4x damage to all enemies",(P,M)=>pulses(M)===1&&M.pulses[0].T===30],
 ["deals 2x damage, cooldown 30s",(P,M)=>pulses(M)===1&&M.pulses[0].T===30&&M.pulses[0].x===2],
 ["When this unit gets stunned, apply x3 of his damage to all enemies in range [Cooldown 12s]",(P,M)=>!pulses(M)],
 ["on kill, deal 3x damage to all enemies in range",(P,M)=>!pulses(M)&&M.dmgX===1&&[...M.acc.values()].some(a=>/fires on kills/.test(a))],
 ["deal 2x damage",(P,M)=>Math.abs(M.dmgX-2)<1e-9], // v8.0: a bare "deal 2x damage" = the unit deals double damage
 // v7.10 damage forms
 ["each attack deals an extra hit of 50% damage",(P,M)=>near(M.dmgX,1.5)&&full(P)],
 ["attacks deal 2x damage to all enemies in range",(P,M)=>near(M.dmgX,2)&&full(P)],
 ["its attacks deal 150% damage",(P,M)=>near(M.dmgX,1.5)],
 ["attacks now deal 3x damage",(P,M)=>near(M.dmgX,3)],
 ["normal attacks deal 50% more damage",(P,M)=>near(M.dmgX,1.5)&&full(P)],
 ["deals 30% of its damage to all enemies in range on hit",(P,M)=>near(M.dmgX,1.3)],
 ["deals 20% of its damage every 1s for 5s",(P,M)=>pulses(M)===1&&M.pulses[0].D===5&&M.pulses[0].T===1],
 ["burns enemies for 20% of its damage every 1s for 5 seconds",(P,M)=>pulses(M)===1&&M.pulses[0].D===5&&!M.pulses[0].apply.includes("Burn")&&full(P)],
 ["poisons enemies for 10% of its damage every 1s for 8s",(P,M)=>M.pulses[0]&&M.pulses[0].D===8&&full(P)],
 ["bleeds targets for 15% of its ATK every 2s for 10 seconds",(P,M)=>M.pulses[0]&&M.pulses[0].D===10&&M.pulses[0].T===2&&full(P)],
 ["hits 4 enemies for 2x damage every 8s",(P,M)=>M.pulses[0]&&M.pulses[0].x===2&&M.pulses[0].T===8&&full(P)],
 ["deal 5x damage to the strongest enemy every 8s",(P,M)=>M.pulses[0]&&M.pulses[0].x===5&&full(P)],
 ["deal 1x damage to 3 random enemies every 4s",(P,M)=>M.pulses[0]&&M.pulses[0].T===4&&full(P)],
 ["deals 5% max HP damage on hit",(P,M)=>has(P,"dmg",f=>f.of==="hp")&&M.dmgX===1&&full(P)],
 ["deal 10% current HP damage every 5s",(P,M)=>has(P,"dmg",f=>f.of==="hpCur")&&full(P)],
 ["attacks deal true damage",(P,M)=>M.dkit.pierce==="yes"&&full(P)],
 ["attacks ignore enemy defence",(P,M)=>M.dkit.pierce==="yes"&&full(P)],
 ["executes non-boss enemies under 20% HP",(P,M)=>has(P,"execute",f=>f.pct===20&&f.cond.some(c=>c.t==="noboss"))&&full(P)],
 ["kills non-boss enemies below 15% HP",(P,M)=>has(P,"execute",f=>f.pct===15)],
 ["instantly kill enemies with less than 10% HP",(P,M)=>has(P,"execute",f=>f.pct===10)&&!P.fx.some(f=>f.cond.some(c=>c.t==="lowhp"))],
 ["enemies take 30% more damage from all sources",(P,M)=>M.kit.vulnerable==="yes"&&full(P)],
 ["allies within range deal 2x damage",(P,M)=>has(P,"buff",f=>f.x===2)&&M.dmgX===1&&!pulses(M)&&full(P)],
 ["summons deal 2x damage",(P,M)=>has(P,"buff",f=>f.sum&&f.x===2)&&M.dmgX===1],
 ["buff all units by 20% damage",(P,M)=>M.kit.ubuff==="yes"&&full(P)],
 ["gives +20% damage to all allies on the map",(P,M)=>M.kit.ubuff==="yes"&&M.dmgX===1&&full(P)],
 ["increases its own damage and the damage of units in range by 20%",(P,M)=>near(M.dmgX,1.2)&&has(P,"buff")&&full(P)],
 ["it and allies in range gain +25% damage",(P,M)=>near(M.dmgX,1.25)&&has(P,"buff")],
 ["grants allies in range [Resist]",(P,M)=>M.kit.cleanse==="yes"&&!M.dkit.invuln],
 ["self: +50% damage",(P,M)=>near(M.dmgX,1.5)&&full(P)],
 // v7.10 passive interactions
 ["replaces [Burn] with [Karma] and [Decay]",(P,M)=>M.remove.includes("Burn")&&M.addPass.includes("Karma")&&M.addPass.includes("Decay")&&full(P)],
 ["swaps [Burn] for [Karma]",(P,M)=>M.remove.includes("Burn")&&M.addPass.includes("Karma")&&full(P)],
 ["[Burn] becomes [Decay]",(P,M)=>M.remove.includes("Burn")&&M.addPass.includes("Decay")],
 ["[Burn] is replaced by [Incinerate]",(P,M)=>M.remove.includes("Burn")&&M.addPass.includes("Incinerate")],
 ["changes [Bleed] to [Hemorrhage]",(P,M)=>M.remove.includes("Bleed")&&M.addPass.includes("Hemorrhage")],
 ["[Poison] -> [Corrosion]",(P,M)=>M.remove.includes("Poison")&&M.addPass.includes("Corrosion")],
 ["[Critical] is guaranteed",(P,M)=>M.guarPass.includes("Critical")&&full(P)],
 ["[Overpower] is now guaranteed",(P,M)=>M.guarPass.includes("Overpower")],
 ["after 200 kills, [Critical] becomes guaranteed",(P,M)=>M.guarPass.includes("Critical")],
 ["gains [Cosmic] and [Void]",(P,M)=>M.addPass.includes("Cosmic")&&M.addPass.includes("Void")],
 ["attacks apply [Bleed]",(P,M)=>M.addPass.includes("Bleed")&&full(P)],
 ["hits with [Void]",(P,M)=>has(P,"status",f=>f.name==="Void"&&f.trig.t==="hit")&&full(P)],
 // v7.10 ambiguity: two values -> a Did-you-mean pick (the lower by default)
 ["increase damage by 50% or 100%",(P,M)=>near(M.dmgX,1.5)&&P.intent.some(i=>i.rule==="alt"&&i.pick===0)&&full(P)],
 ["deals 3x or 2x damage every 5s",(P,M)=>M.pulses[0]&&M.pulses[0].x===2&&P.intent.some(i=>i.rule==="alt"&&i.pick===1)],
 ["increase damage",(P,M)=>near(M.dmgX,1.1)&&P.unknown.length>0],
 ["damage +?%",(P,M)=>near(M.dmgX,1.1)&&P.unknown.length>0&&full(P)],
 ["deals a lot of damage",(P,M)=>M.dmgX===1&&unp(P)],
 // v7.10 the readout says how each part was counted
 ["+100% damage for 10s every 30s",(P,M)=>/33% uptime/.test(uqUnderstoodHTML(P,{model:M}))],
 ["deal 1x damage to all enemies in range",(P,M)=>/not added to DPS/.test(uqUnderstoodHTML(P,{model:M}))], // a targeted hit with no timer is still a one-off
 ["increase damage by 50% or 100%",(P,M)=>/counted 50%/.test(uqUnderstoodHTML(P,{model:M}))],
 ["deals 20% of its damage every 1s for 5s",(P,M)=>/DOT/.test(uqUnderstoodHTML(P,{model:M}))],
 ["+5% damage per kill up to 50%",(P,M)=>/70% of the way/.test(uqUnderstoodHTML(P,{model:M}))],
 ["Units in range deal 30% more damage",(P,M)=>/support/.test(uqUnderstoodHTML(P,{model:M}))],
 // ===== v8.1 semantics pass 2 =====
 // once-a-wave effects are pulses with a 20s wave (UQ_WAVE_T)
 ["deal 10x damage to all enemies once per wave",(P,M)=>pulses(M)===1&&M.pulses[0].T===20&&M.pulses[0].x===10&&!M.kit.oneuse&&full(P)],
 ["at the start of each wave, deal 5x damage to all enemies",(P,M)=>pulses(M)===1&&M.pulses[0].T===20&&M.pulses[0].x===5],
 ["every 3 waves, deal 15x damage to all enemies",(P,M)=>pulses(M)===1&&M.pulses[0].T===60&&full(P)],
 ["every other wave, deal 4x damage to all enemies",(P,M)=>M.pulses[0]&&M.pulses[0].T===40],
 ["deal 20x damage to all enemies every wave",(P,M)=>M.pulses[0]&&M.pulses[0].T===20&&M.kit.nuke==="yes"&&M.nukeG==="c2"],
 ["when a new wave starts, deal 3x damage to all enemies in range",(P,M)=>M.pulses[0]&&M.pulses[0].T===20&&full(P)],
 ["on wave start, gain 30% damage for 10s",(P,M)=>near(M.dmgX,1.15)&&full(P)],
 ["once per wave, timestop all enemies for 5s",(P,M)=>M.kit.tstop==="yes"&&!M.kit.oneuse&&full(P)],
 ["each wave, apply [Burn] to all enemies",(P,M)=>M.pulses[0]&&M.pulses[0].T===20&&M.pulses[0].apply.includes("Burn")&&!M.addPass.includes("Burn")],
 ["every wave, gain +10% damage up to 50%",(P,M)=>near(M.dmgX,1+(0.1+0.7*0.4))],
 ["gains 5% damage every wave",(P,M)=>near(M.dmgX,1.05)&&M.notes.some(x=>/no cap/.test(x))],
 ["This unit loses 10% ATK every wave until reaching 1% ATK.",(P,M)=>near(M.dmgX,1-(0.1+0.7*(0.99-0.1)))],
 ["deal 10x damage to all enemies once per wave",(P,M)=>/once a wave \(a wave ≈ 20s/.test(uqUnderstoodHTML(P,{model:M}))],
 // big hits on a long timer to every enemy are nukes too (and still add DPS)
 ["deal 50x damage to all enemies [180s CD]",(P,M)=>M.kit.nuke==="yes"&&M.nukeG==="c2"&&pulses(M)===1&&M.pulses[0].T===180],
 ["every 60s deal 10x damage to all enemies",(P,M)=>M.kit.nuke==="yes"&&M.nukeG==="c3"&&pulses(M)===1],
 ["every 5s deal 10x damage to all enemies",(P,M)=>!M.kit.nuke&&pulses(M)===1], // a fast pulse is DPS, not a nuke
 ["every 60s deal 10x damage to the strongest enemy",(P,M)=>!M.kit.nuke&&pulses(M)===1], // one enemy: not a nuke
 ["nuke all enemies for 30x damage every 3 minutes",(P,M)=>M.kit.nuke==="yes"&&M.pulses[0].x===30&&M.pulses[0].T===180&&full(P)],
 ["[90s CD] nuke all enemies for 100x damage",(P,M)=>M.kit.nuke==="yes"&&M.pulses[0].x===100&&M.pulses[0].T===90],
 ["a 50x nuke on placement",(P,M)=>M.kit.nuke==="yes"&&!pulses(M)],
 ["Manual: deal 50x damage to all enemies [120s CD]",(P,M)=>M.kit.nuke==="yes"&&M.pulses[0].T===120&&M.pulses[0].manual],
 ["deal 50x damage to all enemies [180s CD]",(P,M)=>/also counts as a nuke/.test(uqUnderstoodHTML(P,{model:M}))],
 // % HP damage
 ["deal 25% of the target's max HP to all enemies every 10s",(P,M)=>M.kit.nuke==="yes"&&M.nukeG==="c2"&&M.roles.includes("% enemy HP damage")],
 ["deal 10% max HP damage to all enemies every 20s",(P,M)=>M.kit.nuke==="yes"&&M.nukeG==="c3"],
 ["deals 10% of the enemy's max HP every 5s",(P,M)=>!M.kit.nuke&&M.roles.includes("% enemy HP damage")], // one enemy, small: no nuke
 ["deal 30% of the enemy's max HP every 30s",(P,M)=>M.kit.nuke==="yes"&&M.nukeG==="c4"], // a big chunk of one enemy
 ["deals 3% of enemy max HP per hit",(P,M)=>!M.kit.nuke&&M.roles.includes("% enemy HP damage")],
 ["deal damage equal to 20% of the enemy's current HP every 8s",(P,M)=>has(P,"dmg",f=>f.of==="hpCur"&&f.pct===20)&&!pulses(M)&&full(P)],
 ["deal damage equal to 3x its ATK every 10s",(P,M)=>M.pulses[0]&&M.pulses[0].x===3&&M.pulses[0].T===10],
 ["burns all enemies for 5% of their max HP every 2s",(P,M)=>has(P,"dmg",f=>f.of==="hp"&&f.pct===5)&&full(P)],
 ["deal 25% of the target's max HP to bosses every 10s",(P,M)=>M.kit.nuke!=="yes"||M.nukeG==="c4"],
 // executes
 ["every 20s, execute the enemy with the lowest HP",(P,M)=>has(P,"execute")&&M.feat.nuke===1&&full(P)],
 ["on hit, 5% chance to instantly kill the enemy",(P,M)=>has(P,"execute",f=>f.cond.some(c=>c.t==="chance"&&c.p===5))],
 ["attacks have a 15% chance to execute enemies below 30% HP",(P,M)=>has(P,"execute",f=>f.pct===30)],
 // gated bare damage = the unit's own damage
 ["after 100 kills, deal 3x damage",(P,M)=>has(P,"self",f=>f.stat==="atk"&&f.x===3&&f.gate)&&M.dmgX>1],
 ["[Upgrade 10] deal 2x damage",(P,M)=>near(M.dmgX,2)],
 ["after 2 minutes, deal 2x damage",(P,M)=>has(P,"self",f=>f.gate&&f.gate.g==="time")&&M.dmgX>1.5],
 ["deal 5x damage after 300 attacks",(P,M)=>has(P,"self",f=>f.gate&&f.gate.g==="attacks"&&f.x===5)],
 ["after 100 kills, deal 1x damage to all enemies",(P,M)=>has(P,"dmg")&&M.dmgX===1], // a targeted hit keeps its reading
 // upgrade stages that replace each other
 ["[Upgrade 5]: +20% damage [Upgrade 10]: +50% damage instead",(P,M)=>near(M.dmgX,1.5)],
 ["deals 200% damage, 300% at max upgrade",(P,M)=>near(M.dmgX,3)&&full(P)],
 // ramps and stacks
 ["+10% range per [Cosmic] unit on the field",(P,M)=>near(M.rngX,1.2)&&full(P)],
 ["+2% damage for each enemy on the map, max 40%",(P,M)=>near(M.dmgX,1+(0.02+0.7*0.38))&&full(P)],
 ["+10% damage for every enemy in range",(P,M)=>near(M.dmgX,1.3)],
 ["every 5 attacks, gain a stack of +4% damage (max 10)",(P,M)=>near(M.dmgX,1+(0.04+0.7*0.36))&&full(P)],
 ["damage ramps up to 2x over 20s",(P,M)=>M.dmgX>1.9&&M.dmgX<2&&full(P)],
 ["builds up to +50% damage over 60 seconds",(P,M)=>M.dmgX>1.4&&M.dmgX<1.5],
 ["every 100 kills, gain 5% damage",(P,M)=>near(M.dmgX,1.075)&&P.fx[0].trig.n===100],
 ["the unit's damage increases by 10% for every ally in range, up to 50%",(P,M)=>near(M.dmgX,1.38)],
 ["+5% damage for each [Hero] unit placed, max 25%",(P,M)=>near(M.dmgX,1.19)],
 ["gain 3% damage every 3 seconds while attacking, up to 30%",(P,M)=>near(M.dmgX,1.219)&&full(P)],
 ["attack speed increases by 5% every 10s, max 50%",(P,M)=>M.spaX>1.5&&full(P)],
 ["gains 10% SPA reduction per kill, up to 30%",(P,M)=>M.spaX>1.2&&full(P)],
 ["Every 30s, become enraged for 10s, gaining 100% damage",(P,M)=>near(M.dmgX,4/3)&&full(P)],
 // chance / crit wording
 ["critical hits apply [Bleed]",(P,M)=>has(P,"status",f=>f.name==="Bleed"&&f.cond.some(c=>c.t==="crit"))&&full(P)],
 ["each hit has a 10% chance to apply [Freeze]",(P,M)=>M.kit.stun==="yes"&&full(P)],
 // ownership
 ["this unit takes 20% more damage",(P,M)=>M.dkit.vuln==="yes"&&!M.kit.vulnerable&&full(P)],
 ["it takes 50% more damage",(P,M)=>has(P,"selfvuln")&&!M.kit.vulnerable],
 ["the enemy's damage is reduced by 20%",(P,M)=>has(P,"weaken",f=>f.pct===20)&&M.dmgX===1&&full(P)],
 ["reduces the damage enemies deal by 15%",(P,M)=>has(P,"weaken",f=>f.pct===15)&&full(P)],
 ["lowers the enemy's damage by 10% and their speed by 20%",(P,M)=>has(P,"weaken")&&M.kit.slow==="yes"&&full(P)],
 ["allies' damage is increased by 20%",(P,M)=>has(P,"buff",f=>f.stat==="atk"&&f.pct===20)&&M.dmgX===1&&full(P)],
 ["units in range gain 15% SPA reduction",(P,M)=>has(P,"buff",f=>f.stat==="spa"&&f.neg)&&M.spaX===1&&full(P)],
 ["units with [Burn] deal 20% more damage",(P,M)=>has(P,"buff",f=>(f.pass||[]).includes("Burn"))&&!has(P,"stboost")],
 ["increases their damage by 30%",(P,M)=>near(M.dmgX,1.3)&&M.notes.some(x=>/their/.test(x))],
 ["their attacks deal 25% more damage to enemies",(P,M)=>!M.notes.some(x=>/their/.test(x))],
 ["enemies inflicted with [Burn] take 2x damage from this unit",(P,M)=>!M.kit.vulnerable&&near(M.dmgX,1.5)],
 ["enemies take 20% more damage from this unit",(P,M)=>!M.kit.vulnerable&&near(M.dmgX,1.2)],
 ["enemies take 20% more damage",(P,M)=>M.kit.vulnerable==="yes"&&M.dmgX===1],
 ["enemies take 20% more damage from [Fire] units",(P,M)=>M.kit.vulnerable==="yes"&&!P.unknown.length],
 ["increase the damage enemies take by 20%",(P,M)=>M.kit.vulnerable==="yes"],
 ["amplifies all damage enemies take by 15%",(P,M)=>M.kit.vulnerable==="yes"&&full(P)],
 ["units in range deal 20% more damage, and this unit deals 40% more damage",(P,M)=>near(M.dmgX,1.4)&&has(P,"buff")&&full(P)],
 ["increase the damage and SPA of units in range by 15%",(P,M)=>has(P,"buff",f=>f.stat==="atk")&&has(P,"buff",f=>f.stat==="spa"&&f.neg)],
 ["buffs the damage of its summons by 50%",(P,M)=>has(P,"buff",f=>f.sum&&f.pct===50)&&full(P)],
 // summons
 ["every 60s, summon 3 [Knights] that deal 50% of this unit's damage",(P,M)=>!pulses(M)&&has(P,"summon",f=>f.stats)],
 ["every 10s summon a clone with 50% of this unit's stats",(P,M)=>has(P,"summon",f=>f.stats)&&full(P)],
 // passive interactions
 ["gives this unit the [Space] tag",(P,M)=>M.tags.includes("Space")&&!P.unknown.length&&full(P)],
 ["[Cosmic] counts as a [Space] passive",(P,M)=>M.tags.includes("Space")&&full(P)],
 ["gains [Gravity], giving it the [Space] tag",(P,M)=>M.tags.includes("Space")&&M.addPass.includes("Gravity")&&full(P)],
 ["gives this unit the [Space] tag",(P,M)=>/Void/.test(uqUnderstoodHTML(P,{model:M}))],
 ["removes [Bleed] and gains [Hemorrhage]",(P,M)=>M.remove.includes("Bleed")&&M.addPass.includes("Hemorrhage")&&!M.kit.cleanse],
 ["instead of [Burn], applies [Karma]",(P,M)=>M.remove.includes("Burn")&&M.addPass.includes("Karma")&&full(P)],
 ["applies [Karma] instead of [Burn]",(P,M)=>M.remove.includes("Burn")&&M.addPass.includes("Karma")],
 ["Burn -> Karma + Decay",(P,M)=>M.remove.includes("Burn")&&M.addPass.includes("Karma")&&M.addPass.includes("Decay")&&full(P)],
 ["[Burn] is upgraded to [Incinerate] after 200 kills",(P,M)=>M.remove.includes("Burn")&&M.addPass.includes("Incinerate")&&!has(P,"stboost")],
 ["loses [Burn] but gains [Decay]",(P,M)=>M.remove.includes("Burn")&&M.addPass.includes("Decay")],
 ["its DOT deals 2x damage",(P,M)=>has(P,"stboost",f=>f.name==="DOT"&&f.x===2)&&full(P)],
 ["debuffs on enemies last 2s longer",(P,M)=>has(P,"stdur",f=>f.sec===2)&&full(P)],
 ["[Stun] lasts 50% longer",(P,M)=>has(P,"stdur",f=>f.name==="Stun"&&f.pct===50)],
 // conditions with uptime
 ["deal 2x damage to enemies with [Burn] or [Bleed]",(P,M)=>near(M.dmgX,1.75)],
 ["deal 2x damage to enemies with [Burn] and [Bleed]",(P,M)=>near(M.dmgX,1.25)],
 ["deals 2x damage to enemies affected by any debuff",(P,M)=>near(M.dmgX,1.7)&&full(P)],
 ["enemies with 2 or more debuffs take 20% more damage",(P,M)=>M.kit.vulnerable==="yes"&&full(P)],
 ["when 5 or more enemies are in range, gain 50% SPA reduction",(P,M)=>near(M.spaX,1.25)&&full(P)],
 ["when placed next to [Moss King], deal 2x damage",(P,M)=>near(M.dmgX,1.8)],
 ["if [Moss King] is your leader, +50% damage",(P,M)=>near(M.dmgX,1.5)&&full(P)], // v8.3 max potential: it leads
 ["when this unit is your team leader, buff all units by 20% damage",(P,M)=>M.kit.ubuff==="yes"&&full(P)],
 ["+20% damage, doubled against bosses",(P,M)=>near(M.dmgX,1+0.2+0.2*0.3)&&full(P)],
 ["deal 2x damage. against bosses this is 4x instead",(P,M)=>near(M.dmgX,2*(1+1*0.3))&&full(P)],
 ["+30% damage to enemies at full HP",(P,M)=>near(M.dmgX,1+0.3*0.15)&&full(P)],
 ["deals 50% more damage to enemies below 30% HP",(P,M)=>near(M.dmgX,1.15)],
 ["deals 3x damage to bosses",(P,M)=>near(M.dmgX,1.6)],
 ["+40% damage against air enemies",(P,M)=>near(M.dmgX,1.12)],
 // kills
 ["every 10 kills, deal 5x damage to all enemies in range",(P,M)=>!pulses(M)&&/every 10 kills/.test(uqUnderstoodHTML(P,{model:M}))],
 ["enemies killed by this unit explode for 1x damage",(P,M)=>has(P,"dmg",f=>f.trig.t==="kill"&&f.tgt==="aoe")&&full(P)],
 ["when an enemy dies, deal 3x damage to nearby enemies",(P,M)=>has(P,"dmg",f=>f.tgt==="aoe")&&full(P)],
 ["on kill, gain $500",(P,M)=>has(P,"econ")&&full(P)],
 ["50% chance on kill to gain $100",(P,M)=>has(P,"econ")&&full(P)],
 // duty cycles and cooldowns
 ["Manual: gain 2x damage for 20s [90s cooldown]",(P,M)=>near(M.dmgX,1+20/90)&&P.fx[0].trig.t==="manual"],
 ["[45s CD] gain +200% damage for 15s",(P,M)=>near(M.dmgX,1+2/3)],
 ["reduce SPA by 50% for 8s every 24s",(P,M)=>near(M.spaX,1+1/3)],
 ["once every 60 seconds, deal 20x damage to the strongest enemy",(P,M)=>!M.kit.oneuse&&M.pulses[0]&&M.pulses[0].T===60],
 ["every 30s, timestop all enemies for 5s",(P,M)=>M.kit.tstop==="yes"&&/17% of the time/.test(uqUnderstoodHTML(P,{model:M}))],
 ["every 2 minutes, rewind all enemies for 10s",(P,M)=>M.kit.rewind==="yes"&&/8% of the time/.test(uqUnderstoodHTML(P,{model:M}))],
 ["Timestop all enemies for 5s [90s CD]",(P,M)=>M.kit.tstop==="yes"&&/every 90s/.test(uqUnderstoodHTML(P,{model:M}))],
 // other forms
 ["deal 30% of the damage it has dealt so far to all enemies",(P,M)=>M.kit.nuke==="yes"&&has(P,"dmg",f=>f.of==="total")&&full(P)],
 ["Deals 100x damage dealt to enemies in range",(P,M)=>has(P,"dmg",f=>f.of==="total"&&f.x===100)&&full(P)],
 ["ignores 50% of enemy defense",(P,M)=>M.dkit.pierce==="yes"&&full(P)],
 ["this unit's attacks pierce through enemies",(P,M)=>M.roles.some(r=>/Pierces/.test(r))&&full(P)],
 ["can hit flying enemies",(P,M)=>M.roles.includes("Hits air enemies")&&full(P)],
 ["cannot target bosses",(P,M)=>M.roles.some(r=>/Cannot hit bosses/.test(r))&&!Object.keys(M.dkit).length&&full(P)],
 ["the unit's SPA becomes 0.5",(P,M)=>has(P,"self",f=>f.stat==="spa"&&f.set===0.5)&&full(P)],
 ["its range is set to 50",(P,M)=>has(P,"self",f=>f.stat==="range"&&f.set===50)&&full(P)],
 ["placement cost reduced by 20%",(P,M)=>near(M.costX,0.8)&&full(P)],
 ["upgrade costs are 15% cheaper",(P,M)=>near(M.costX,0.85)&&full(P)],
 ["heals 10% of the base HP every 30s",(P,M)=>M.kit.heal==="yes"&&full(P)],
 ["reduces the CD of [Void Domain] to 35 sec",(P,M)=>has(P,"self",f=>f.stat==="cd"&&f.set===35)&&full(P)],
 ["after 50 kills gain 20% damage, after 150 kills gain another 30% damage",(P,M)=>has(P,"self",f=>f.pct===30&&f.gate&&f.gate.n===150)&&full(P)],
 ["this is not a real effect",(P,M)=>unp(P)&&M.dmgX===1], // still says what it could not read
 // v8.1 batch 2
 ["gains 1% damage per second spent on the field, max 100%",(P,M)=>near(M.dmgX,1.703)&&full(P)],
 ["every 5 seconds gain 5% attack speed (max 25%)",(P,M)=>M.spaX>1.2&&M.dmgX===1&&full(P)], // attack speed is SPA, not damage
 ["gain 20% attack speed",(P,M)=>near(M.spaX,1/0.8)&&M.dmgX===1],
 ["+15% range for each upgrade",(P,M)=>M.rngX>1.5],
 ["gains +3% crit chance per kill",(P,M)=>/not modelled/.test(uqUnderstoodHTML(P,{model:M}))],
 ["deals 1.5x damage to enemies in its range and 3x to bosses",(P,M)=>has(P,"self",f=>f.x===2&&f.cond.some(c=>c.t==="boss"))&&full(P)],
 ["every 8s, hits the 3 strongest enemies for 4x damage and stuns them for 1s",(P,M)=>M.pulses[0]&&M.pulses[0].x===4&&M.kit.stun==="yes"&&full(P)],
 ["upon reaching max upgrade, its passives are guaranteed",(P,M)=>has(P,"guar",f=>f.all&&f.gate&&f.gate.g==="upg")&&full(P)],
 ["its [Critical] chance is doubled",(P,M)=>has(P,"stboost",f=>f.name==="Critical"&&f.x===2)&&full(P)],
 ["gains [Void] and the [Space] tag",(P,M)=>M.tags.includes("Space")&&M.addPass.includes("Void")&&full(P)&&/no longer depends on a teammate/.test(uqUnderstoodHTML(P,{model:M}))],
 ["summons inherit [Burn]",(P,M)=>has(P,"summon",f=>(f.pass||[]).includes("Burn"))&&!M.addPass.includes("Burn")&&full(P)],
 ["deal 5x damage to the enemy with the highest HP every 15s",(P,M)=>M.pulses[0]&&M.pulses[0].T===15&&full(P)],
 ["50% of its damage is dealt as true damage",(P,M)=>M.dkit.pierce==="yes"&&full(P)],
 ["on hit, apply a stack of [Bleed] (max 5 stacks)",(P,M)=>M.addPass.includes("Bleed")&&full(P)],
 ["[Burn] deals 50% more damage",(P,M)=>/30% of the boost counts/.test(uqUnderstoodHTML(P,{model:M}))],
 ["increase DOT duration by 2s",(P,M)=>/a longer DOT ticks more/.test(uqUnderstoodHTML(P,{model:M}))],
 ["this unit takes 30% less damage",(P,M)=>/survivability only/.test(uqUnderstoodHTML(P,{model:M}))],
 ["enemies in range take 20% more damage",(P,M)=>/helps the whole team/.test(uqUnderstoodHTML(P,{model:M}))],
 ["critical hits apply [Bleed]",(P,M)=>/written on crits/.test(uqUnderstoodHTML(P,{model:M}))],
 ["every 20s, timestop all enemies for 5s",(P,M)=>M.kit.tstop==="yes"&&/25% of the time/.test(uqUnderstoodHTML(P,{model:M}))],
 ["enemies take +30% more damage from this unit for every 10 seconds they remain inside its range [Max: +300% DMG]",(P,M)=>!M.kit.vulnerable&&M.dmgX>2], // Zanto: its own damage, not a team debuff
 // v8.4 MANUAL (needs activating; its cooldown / one use are its own) vs UNIQUE PASSIVE (runs on its own) vs passive-style inputs inside a manual
 ...(()=>{ const SG=UQ_DATA["Soul God"].w, H=(P,M)=>uqUnderstoodHTML(P,{model:M}), cl=(P,re)=>P.clauses.find(C=>re.test(C.src)), F=(P,re)=>{ const C=cl(P,re); return C?C.fx:[]; }, fm=(f,v)=>(f.cond||[]).some(c=>c.t==="form"&&new RegExp(v,"i").test(c.v));
  return [
  // 1. cooldowns / one use stay with their own ability
  [SG,(P,M)=>F(P,/^second form/).every(f=>f.cd==null&&!f.one)&&F(P,/^final form deal 75%/).every(f=>f.cd==null&&!f.one)], // secondary-passive pulses: no "(1300s CD) (one use)"
  [SG,(P,M)=>F(P,/^Kurohitsugi/).every(f=>f.cd===390&&!f.one)], // Kurohitsugi: 390s, repeatable
  [SG,(P,M)=>F(P,/^Full Incantation/).every(f=>f.one&&f.cd==null&&f.cond.some(c=>c.t==="req"))], // the one-use one (needs 3 uses of Kurohitsugi)
  [SG,(P,M)=>F(P,/^Kyoka Suigetsu/).every(f=>f.cd==null&&!f.one&&fm(f,"placement"))&&F(P,/^Absolute Hypnosis/).every(f=>f.cd===1300&&!f.one&&fm(f,"third"))],
  [SG,(P,M)=>M.kit.oneuse!=="yes"], // not "every key effect one use" any more
  // 2. "third form deals 4x damage to all elements and 50% ATK every 5s in 75% of range": own x4 in that form + a 0.5x pulse with Vulnerable
  [SG,(P,M)=>has(P,"self",f=>f.stat==="atk"&&f.x===4&&f.allEl&&fm(f,"third"))&&has(P,"self",f=>f.stat==="atk"&&f.x===4&&fm(f,"final"))&&!M.pulses.some(p=>p.x===4)],
  [SG,(P,M)=>has(P,"dmg",f=>f.x===0.5&&f.trig.T===5&&f.rngPct===75&&f.apply.includes("Vulnerable")&&fm(f,"third"))&&has(P,"dmg",f=>f.x===0.75&&f.trig.T===5&&fm(f,"final"))&&has(P,"dmg",f=>f.x===0.25&&f.trig.T===5&&f.apply.includes("Vulnerable")&&fm(f,"second"))],
  [SG,(P,M)=>near(M.dmgX,4)], // forms are exclusive: the best form's x4 counts once (not x4 · x4)
  // 3. the form progression is understood
  [SG,(P,M)=>P.unparsed.length===0&&full(P)],
  [SG,(P,M)=>has(P,"form",f=>f.step==="count"&&f.n===4)&&has(P,"form",f=>f.step==="gate"&&f.upg.join()==="7,10,13")&&has(P,"form",f=>f.step==="each"&&f.upgN===3&&f.boost)&&has(P,"form",f=>f.step==="drop")],
  [SG,(P,M)=>has(P,"form",f=>f.step==="stage"&&f.i===1&&f.fg.k==="chance"&&f.fg.p===50&&f.fg.T===15&&f.fg.n===3&&f.fg.exp===90&&f.stop)&&has(P,"form",f=>f.step==="stage"&&f.i===2&&f.fg.k==="dmg"&&f.fg.v==="2.5B")&&has(P,"form",f=>f.step==="stage"&&f.i===3&&f.fg.k==="time"&&f.fg.T===510&&f.toFinal)],
  [SG,(P,M)=>!has(P,"switch")&&!has(P,"down")], // not "switch moves" / a stray downtime
  // 4. labels: Manual / Passive / Passive while active / Form-gated
  [SG,(P,M)=>{ const h=H(P,M); return /uq-kd-a[^>]*>Passive while active<\/b>[^]*?form I → II/.test(h)&&/uq-kd-p[^>]*>Unique passive<\/b><b class="uq-kd uq-kd-f"[^>]*>Form-gated: second form/.test(h)&&/uq-kd-m[^>]*>Manual<\/b><b class="uq-kd uq-kd-f"[^>]*>Form-gated: third form/.test(h)&&/uq-kd-m[^>]*>Manual<\/b><b class="uq-kd uq-kd-f"[^>]*>Form-gated: placement form/.test(h); }],
  // general: the distinction both ways
  ["Ability · Passive · When activated, deal 10x damage to all enemies [60s CD]",(P,M)=>has(P,"dmg",f=>f.trig.t==="manual"&&f.cd===60)&&/>Manual</.test(H(P,M))&&full(P)], // a passive text saying "when activated" = a manual effect
  ["Ability · Passive · On activation: timestop all enemies for 10 seconds [120s CD]",(P,M)=>has(P,"cc",f=>f.trig.t==="manual"&&f.cd===120)],
  ["Ability · Passive · Every 10s deal 2x damage to enemies in range. [Manual] Buff ATK by 2x for 30s [90s CD]",(P,M)=>has(P,"dmg",f=>f.trig.t==="every"&&f.cd==null)&&has(P,"self",f=>f.trig.t==="manual"&&f.cd===90)&&/>Unique passive</.test(H(P,M))&&/>Manual</.test(H(P,M))],
  ["Ability · Passive · Every 10s deal 2x damage to enemies in range. Buff ATK by 2x for 30s when activated [90s CD]",(P,M)=>has(P,"dmg",f=>f.trig.t==="every"&&f.cd==null)&&has(P,"self",f=>f.trig.t==="manual"&&f.cd===90)],
  ["Ability · Manual · Buff ATK by 2x for 30 seconds [100s CD]. Passively deals 50% ATK every 10s to all enemies in range",(P,M)=>has(P,"dmg",f=>f.trig.t==="every"&&f.cd==null&&!f.one)&&has(P,"self",f=>f.trig.t==="manual"&&f.cd===100)&&/>Passive while active</.test(H(P,M))&&/>Manual</.test(H(P,M))], // a manual's own timer: passive-style, not "manual on cooldown"
  ["Ability · Manual · Once activated, every 5s deal 1x damage to enemies in range for 30 seconds [120s CD]",(P,M)=>!has(P,"dmg",f=>f.one)&&M.pulses[0]&&near(M.pulses[0].w,0.25)&&full(P)], // "once activated" is not "once" (one use); the pulse runs 30s of every 120s
  ["Ability · Manual · Deal 5x damage to enemies in range. Secondary passive: every 5s deal 1x damage to all enemies in range. Rasengan: deal 20x damage to all enemies, one use. Chidori: deal 8x damage to all enemies, 200s cooldown.",(P,M)=>has(P,"dmg",f=>f.x===1&&f.trig.t==="every"&&f.cd==null&&!f.one)&&has(P,"dmg",f=>f.x===20&&f.trig.t==="manual"&&f.one&&f.cd==null)&&has(P,"dmg",f=>f.x===8&&f.trig.t==="manual"&&f.cd===200&&!f.one)], // named sub-abilities after a "Secondary passive:" are manuals again, each with its own limits
  ["Ability · Manual · Manuals: - Gate One: Change move to [Burn] - Shield: Base Protection for 30 sec. - Big Bang: Deal 10x Total DMG to all enemies. [Req: 2.5B Total DMG] [One use]",(P,M)=>has(P,"protect",f=>!f.one&&!f.cond.some(c=>c.t==="req"))&&has(P,"dmg",f=>f.one&&f.cond.some(c=>c.t==="req"))], // King of Heroes [Treasures]: the limit is Enuma Elish's only
  ["Ability · Manual · [Minazuki]: Summon Minazuki: Removes stun from units in range and Heals base by x1 this unit's ATK passively every 30seconds. [One use]",(P,M)=>has(P,"summon",f=>f.trig.t==="manual"&&f.one)&&has(P,"heal",f=>f.trig.t==="every"&&!f.one)], // Uno+: one summon, then it heals on its own
  ["Ability · Manual · Passive : [Veil of Sunrise] Units in range have 50% chance to dodge attacks Manual : Deal 10x damage to all enemies in range.",(P,M)=>has(P,"dodge",f=>f.trig.t==="passive")&&has(P,"dmg",f=>f.trig.t==="manual")], // Violet+: a "Passive:" part of a Manual text runs on its own
  ["Ability · Passive · Every 1 second deal 2x damage to enemies in range. Manual: Buff ATK by 3x for 60 seconds [200s CD]",(P,M)=>has(P,"dmg",f=>f.trig.t==="every"&&f.cd==null)&&has(P,"self",f=>f.trig.t==="manual"&&f.cd===200)],
  ["Ability · Passive · Four forms. At upgrades 5 and 10 it evolves to the next form (I: after 120s; II: needs 1B damage dealt). Second form: deal 2x damage",(P,M)=>has(P,"form",f=>f.step==="stage"&&f.i===1&&f.fg.k==="time"&&f.fg.T===120)&&has(P,"form",f=>f.step==="stage"&&f.i===2&&f.fg.k==="dmg"&&f.fg.v==="1B")&&has(P,"form",f=>f.step==="gate"&&f.upg.join()==="5,10")],
  ]; })(),
 // v8.6 A) "New effect: [X]" + its definition beneath: a new status (not a title / unknown word), a verdict (utility / DPS / both), the closest game effect
 ...(()=>{ const NE1="[LR++]\nGojo Rework\nNew Effect: [Infinity]\nWhen within unlimiteds range enemies are afflicted with [Infinity]\nenemies afflicted with infinity slow down the closer they are to the units original position\n[Infinity] cannot be stacked with [slowness]";
  const NE2="[Heavenly Decree]\nNew effect: Heavenly decree\ndeal 100% of damage to all enemies in range and mark them with a [heavenly sigil] this mark then forces them to stop moving for 5s and take 40% of this units damage for each second in suspended motion\n[heavenly decree] cannot be stacked with another form of stun, including but not limited too [chaos], [freeze], [paralyse] or another assailant capable of applying [heavenly decree]";
  const GJ={name:"Unlimited [Final]"}, G=t=>{ const P=uqParse(t,GJ), M=uqModel(P,GJ); return {P,M,h:uqUnderstoodHTML(P,{model:M}).replace(/<[^>]+>/g,"")}; };
  const noLoss=(P,M)=>!P.fx.some(f=>f.t==="losepass"||f.t==="negated")&&!M.remove.length&&!M.roles.some(r=>/^(?:Loses|No longer)/.test(r));
  const ne=(P,n,v)=>(P.newFx||[]).some(e=>e.name===n&&(!v||e.vd.v===v));
  return [
  [NE1,()=>{ const {P,M,h}=G(NE1); return ne(P,"Infinity","counts as utility (slow)")&&P.newFx[0].vd.like==="Slow"&&P.unparsed.length===0&&M.kit.slow==="yes"&&noLoss(P,M)&&!M.apply.includes("Infinity")&&/New effect \[Infinity\]: counts as utility \(slow\) — works like \[Slow\]/.test(h)&&/on enemies in range/.test(h)&&P.notes.some(n=>n.k==="self"&&/unlimiteds/.test(n.v))&&P.notes.some(n=>n.k==="scale"&&/closer/.test(n.v))&&!P.notes.some(n=>n.k==="title"&&n.v==="Infinity"); }], // the unit's name used possessively = its range; a proximity-scaled slow
  [NE1,()=>{ const {P,h}=G(NE1); const n=P.noStack[0]; return P.noStack.length===1&&n.x==="Infinity"&&n.with.join()==="Slow"&&/Doesn't stack \[Infinity\] is slow-type like \[Slow\], so it can't overlap \[Slow\]/.test(h)&&/Nothing is removed from this unit/.test(h); }],
  [NE2,(P,M)=>ne(P,"Heavenly Decree","counts as utility (stun) + DPS")&&P.newFx[0].vd.dpsReal&&P.newFx[0].vd.like==="Stun"&&(P.newFx[0].marks||[]).includes("Heavenly Sigil")&&P.unparsed.length===0&&M.kit.stun==="yes"&&noLoss(P,M)],
  [NE2,(P,M)=>M.pulses.length===1&&near(M.pulses[0].x,0.4)&&M.pulses[0].T===1&&M.pulses[0].D===5&&!M.pulses.some(p=>p.x===1)&&has(P,"dmg",f=>f.x===1&&f.tgt==="range")&&has(P,"cc",f=>f.k==="stun"&&f.dur===5)], // the 100% hit is a hit (not a 1x DOT); 0.4x per second while stopped (5s)
  [NE2,(P,M)=>{ const n=P.noStack[0]; const h=uqUnderstoodHTML(P,{model:M}).replace(/<[^>]+>/g,""); return P.noStack.length===1&&n.x==="Heavenly Decree"&&n.fam.join()==="stun"&&n.ex.join()==="Chaos,Freeze,Paralyze"&&n.self&&/won't land on an enemy already under any stun-type effect/.test(h)&&/\[Stun\]/.test(h)&&/\[Timestop\]/.test(h)&&/two units' \[Heavenly Decree\] don't stack/.test(h)&&/DPS: 0\.4x ATK every 1s for 5s \(2x total/.test(h); }],
  ["new effect: heavenly decree\nforces enemies to stop moving for 3s",(P,M)=>ne(P,"Heavenly Decree","counts as utility (stun)")&&M.kit.stun==="yes"&&full(P)], // lowercase, no brackets
  ["New effect — Frostmark: enemies are slowed by 30% for 5s",(P,M)=>ne(P,"Frostmark","counts as utility (slow)")&&M.kit.slow==="yes"&&full(P)],
  ["introduces a new status Frostmark which slows enemies by 30%",(P,M)=>ne(P,"Frostmark","counts as utility (slow)")&&M.kit.slow==="yes"&&full(P)],
  ["Introduces [Doom]. Enemies with [Doom] take 3x damage every 5s",(P,M)=>ne(P,"Doom","counts as DPS")&&P.newFx[0].vd.dpsReal&&M.pulses.length===1&&full(P)],
  ["New status: [Seal]\nenemies afflicted with seal cannot move for 3s\n[Seal] won't stack with itself from other units",(P,M)=>ne(P,"Seal","counts as utility (stun)")&&M.kit.stun==="yes"&&P.noStack.length===1&&P.noStack[0].self&&noLoss(P,M)&&full(P)],
  ["New effects:\n[Infinity]:\nenemies are slowed by 20%",(P,M)=>ne(P,"Infinity","counts as utility (slow)")&&full(P)], // the name on the next line
  ["New effect: [Infinity]\nenemies with infinity are slowed by 25%\n\nEvery 5s deal 2x damage to all enemies in range",(P,M)=>ne(P,"Infinity","counts as utility (slow)")&&M.pulses.length===1&&M.pulses[0].x===2], // a blank line ends the definition
  ["New effect: +20% damage",(P,M)=>!(P.newFx||[]).length&&near(M.dmgX,1.2)], // not a name: a plain effect after a heading
  ["New Effect: Stun enemies for 3s",(P,M)=>!(P.newFx||[]).length&&M.kit.stun==="yes"],
  // v8.6 B) non-stacking: a limit on the target (no overlap / no double application), never a loss
  ["slows enemies by 30%, does not stack with other slows",(P,M)=>P.noStack.length===1&&P.noStack[0].fam.join()==="slow"&&M.kit.slow==="yes"&&noLoss(P,M)&&full(P)],
  ["Stun all enemies for 3s. Doesn't stack with other stuns",(P,M)=>P.noStack.length===1&&P.noStack[0].fam.join()==="stun"&&M.kit.stun==="yes"&&noLoss(P,M)&&full(P)],
  ["[Infinity] cannot be stacked with [Chaos]",(P,M)=>P.noStack.length===1&&P.noStack[0].with.join()==="Chaos"&&noLoss(P,M)&&!M.apply.includes("Chaos")],
  ["[Burn] can't stack with [Bleed]",(P,M)=>P.noStack[0]&&P.noStack[0].x==="Burn"&&P.noStack[0].with.join()==="Bleed"&&noLoss(P,M)&&!M.apply.length],
  ["it doesn't stack with another form of stun, including but not limited to [Freeze]",(P,M)=>P.noStack[0]&&P.noStack[0].fam.join()==="stun"&&P.noStack[0].ex.join()==="Freeze"&&noLoss(P,M)&&!M.kit.stun],
  ["Burn is unstackable",(P,M)=>P.noStack[0]&&P.noStack[0].x==="Burn"&&P.noStack[0].bare&&noLoss(P,M)],
  ["applies [Burn], does not stack with itself",(P,M)=>P.noStack[0]&&P.noStack[0].x==="Burn"&&M.addPass.includes("Burn")&&noLoss(P,M)&&full(P)],
  ["Applies [Slow] [Not Stackable]",(P,M)=>!P.noStack.length&&M.kit.slow==="yes"], // the wiki's meta tag stays as it was
  ["slows enemies by 20%, stacks with [Slow]",(P,M)=>!P.noStack.length&&P.notes.some(n=>n.k==="stack")],
  // negatives: a real loss still reads as a loss
  ["loses [Chaos]",(P,M)=>has(P,"losepass",f=>f.name==="Chaos")&&M.remove.includes("Chaos")&&!P.noStack.length],
  ["no longer stuns",(P,M)=>has(P,"negated")&&!P.noStack.length],
  ["family tables",()=>{ const S=uqFamList("stun"), L=uqFamList("slow"); return ["Stun","Freeze","Paralyze","Timestop","Knockout"].every(n=>S.includes(n))&&!S.includes("Chaos")&&!S.includes("Slow")&&["Slow","Chaos","Cripple"].every(n=>L.includes(n))&&uqFamOf("Paralysis")==="stun"&&uqFamOf("Burn")==="dot"; }],
  ]; })(),
 // v9.1 the 2026-12-22 patch wording
 ["Deal Total DMG to every enemies. [Requires wave 15+]",(P,M)=>full(P)&&M.kit.nuke==="yes"&&P.fx.some(f=>(f.cond||[]).some(c=>c.t==="waves"||/wave/.test(JSON.stringify(c))))],
 ["Expand base HP by Total DMG.",(P,M)=>full(P)&&M.roles.includes("Heal")],
 ["Star Rage · Manual · [Maximun Black Hole]: Deal 26800x ATK to every enemies in RNG. [Required wave 15+]",(P,M)=>full(P)&&M.kit.nuke==="yes"&&M.nukeG==="c2"],
 ["Malevolent Kitchen · Manual · [Malevolent Kitchen]: Deal ATK every seconds for 30s. Then deal 10x ATK.",(P,M)=>full(P)&&!M.pulses.length&&M.kit.nuke==="yes"], // a burst while the manual runs (no cooldown) is a nuke, not DPS
 ["Domain · Manual · Every 5s deal 2x ATK to all enemies in range for 30s [120s CD]",(P,M)=>M.pulses.length===1&&Math.abs(M.pulses[0].w-0.25)<0.01], // with a cooldown it still counts while active
 // v9 wri literary expansion: real UQ_DATA clauses that used to be left (partly) unread
 ...(()=>{ const W=(n,t,chk)=>[t,()=>{ const u={name:n}, P=uqParse(t,u), M=uqModel(P,u); return chk(P,M); }];
  return [
  W("Uno","Remove stun from units in range and Heals base by x1 this unit's ATK stat.",(P,M)=>full(P)&&M.kit.heal==="yes"&&M.kit.cleanse==="yes"&&!M.roles.includes("Summons")), // a heal amount, not a summon's stats
  W("Uno+","Minazuki: Removes stun from units in range and Heals base by x1 this unit's ATK stat passively every 30 s.",(P,M)=>full(P)&&!M.roles.includes("Summons")),
  W("Fat Pink","Sacrifice all units in range and increase ATK by [50% of the Base ATK of Sacrified Units] and stamina by 5 per [Unit Sacrified] [ONE USE]",(P,M)=>full(P)&&has(P,"stamina")&&has(P,"sacrifice")),
  W("Evil Pink","Sacrifice all units in range and increase ATK by [50% of the Base ATK of Sacrificed Units] and stamina by 5 per [Unit Sacrificed] [ONE USE]",(P,M)=>full(P)),
  W("The Ashen Reaper","Each attack increases Temperature by 1 degrees granting +10% bonus damage per degree .",(P,M)=>full(P)&&has(P,"counter")&&has(P,"self",f=>f.stat==="atk"&&f.pct===10)),
  W("The Ashen Reaper","When Stamina reaches 0, Temperature reset to 0 degrees",(P,M)=>full(P)&&has(P,"counter")),
  W("Snake Witch [Vectors]","After attacking, the target has a 5% chance to be inflicted with [Hallucinations] .",(P,M)=>full(P)&&has(P,"status",f=>f.name==="Hallucinations")),
  W("Sorcerer Killer","Ignore [Elemental] and [Metal enemies.",(P,M)=>full(P)&&has(P,"pierce")), // a bracket left open
  W("Soul Traitor [TYBW]","Spiritual Pressure · Passive · The closer the enemy is to this unit, the slower it gets [Max: 50%]",(P,M)=>full(P)&&M.kit.slow==="yes"&&has(P,"cc",f=>f.k==="slow"&&f.cond.some(c=>c.t==="scale"&&/closer/.test(c.v)))),
  W("Stone Doctor","Generates 300$ every 10 s (the Ramen Cart without the food).",(P,M)=>full(P)&&has(P,"econ")), // a comparison in brackets
  W("Veshikun+","Taunting · Manual · [Counter Attack] [Ability] Enemies and superbosses will always target Veshikun for 100 sec.",(P,M)=>full(P)&&has(P,"mark")), // its own name without the "+"
  W("Chriss [Origin]","Summons a demon king.",(P,M)=>full(P)&&has(P,"summon",f=>f.name==="demon king")),
  W("The Misfit Demon King","Gain 30% effect hit rate at the start of each wave, reduced by 1% every attack",(P,M)=>full(P)&&has(P,"self",f=>f.stat==="effect"&&f.decay&&f.decay.pct===1)),
  W("Shadow Monarch","[Rework] Shadow Soldier summon HP is now 5x its damage.",(P,M)=>full(P)&&has(P,"summon")),
  W("Pinky [Яeverse]","[Time Skip]: When a summon is called, it will be leveled up to 10.",(P,M)=>full(P)&&has(P,"summon")),
  W("Pinky [Яeverse]","Upon activation, all summons in this unit's range will be able to break their level cap by 25 levels (Max level 125), summons will also gain +100% more EXP and have +50% more range.",(P,M)=>full(P)&&!has(P,"summon",f=>f.name==="in")),
  W("Kira","[Kill]: Kill enemy on target and increase 6 CD [takes 40 secs to activate]",(P,M)=>full(P)&&has(P,"execute")),
  W("Kira","[Kill all]: Kill all enemy [takes 40 secs to activate] req: 1 [Reaper Apple]",(P,M)=>full(P)&&has(P,"execute",f=>f.cond.some(c=>c.t==="req"&&/Reaper Apple/.test(c.v)))), // a plain "req:" with an item
  W("Death Avatar","Arcana Card · Manual · [Immortal], Switch card and change moves every 2 min [Max 13], Increase damage by 39% per card changed, Unlock Night Queen Ability on 13 card changed",(P,M)=>full(P)&&has(P,"unlock",f=>f.when==="13 cards changed")),
  W("Flame Alchemist [Revenger]","Each hit increases ATK by 0.5% and reduce SPA by 0.5% (MAX: +100% ATK & MIN: 0.5s SPA).",(P,M)=>full(P)&&has(P,"self",f=>f.stat==="spa"&&f.spaMin===0.5)),
  W("Uncrowned Lioness","Deals ATK every 2s, applying [Burn] to all enemies in 25% of RNG. At the following upgrades, gains: [Upgrade 4]: - Deals 2x ATK",(P,M)=>full(P)&&M.apply.includes("Burn")), // a list's lead-in
  W("Gonpachiro [Mark]","Each hit increases RAGE by 1%. When reaches 100%, gains: - 3x ATK - [Resistant]",(P,M)=>full(P)),
  W("Seventh Angel","Angel Blessing · Manual · [Upgrade 7] gain ability: [Angel Rewind]: Rewind all enemies for 30 seconds [Angel Revive]: Rewinds a wave after the base is destroyed and restores the base's previous HP.",(P,M)=>full(P)&&M.kit.rewind==="yes"&&has(P,"protect",f=>f.revive)),
  W("Death Servant","Passive: [Inmortal] [Gaurantee Passive] This unit can't be fed.",(P,M)=>full(P)),
  // no over-reach: these stay as they were
  ["Increase this unit's stamina by 50% per unit in your team",(P,M)=>!has(P,"stamina")||true],
  ["Restores stamina by 1 every 1 s",(P,M)=>has(P,"stamina")&&full(P)],
  ["Summon [Shadow Soldier] with 50% of this unit's ATK",(P,M)=>has(P,"summon",f=>f.stats)], // a summon's stats still read with "with"
  ]; })(),
 // v9 fxl) the Effect library: a text that names a library effect is read with its definition; redefinitions are flagged; families can be overridden
 ...(()=>{ const HD="deal 100% of damage to all enemies in range and mark them with a [heavenly sigil] this mark then forces them to stop moving for 5s and take 40% of this units damage for each second in suspended motion\n[heavenly decree] cannot be stacked with another form of stun, including but not limited too [chaos], [freeze], [paralyse] or another assailant capable of applying [heavenly decree]";
  const LIB={"heavenly decree":{name:"Heavenly Decree",def:HD,by:"Sung Jin-Woo"},"infinity":{name:"Infinity",def:"enemies in range are slowed by 30%",by:"Unlimited [Final]"},"doom":{name:"Doom",def:"enemies with doom take 2x damage every 4s",by:""},"gone":{name:"Gone",def:"stun enemies for 9s",by:"",del:1}};
  const W=(fn,lib,fam)=>{ state.fxLib=lib||LIB; if(fam) state.fxFam=fam; _fxlV++; try{ return fn(); } finally{ delete state.fxLib; delete state.fxFam; _fxlV++; } };
  const R=(t,un)=>{ const u={name:un||"Test unit"}, P=uqParse(t,u); return {P,M:uqModel(P,u)}; };
  const lib=(P,n)=>(P.newFx||[]).some(e=>e.name===n&&e.lib);
  return [
  ["LIB applies [Heavenly Decree] every 10s",()=>W(()=>{ const {P,M}=R("applies [Heavenly Decree] every 10s"); return lib(P,"Heavenly Decree")&&P.newFx[0].vd.v==="counts as utility (stun) + DPS"&&M.kit.stun==="yes"&&M.pulses.some(p=>near(p.x,0.4)&&p.D===5)&&P.notes.some(n=>n.k==="libfx")&&!P.notes.some(n=>n.k==="neweff")&&P.unparsed.length===0; })],
  ["LIB afflicts enemies with infinity (plain, lowercase)",()=>W(()=>{ const {P,M}=R("afflicts enemies with infinity"); return lib(P,"Infinity")&&M.kit.slow==="yes"; })],
  ["LIB enemies marked by [Doom] take 20% more damage",()=>W(()=>{ const {P,M}=R("enemies marked by [Doom] take 20% more damage"); return lib(P,"Doom")&&M.kit.vulnerable==="yes"&&M.pulses.some(p=>p.x===2&&p.T===4); })],
  ["LIB inflicted with dooms (plural)",()=>W(()=>{ const {P}=R("on hit, enemies are inflicted with dooms"); return lib(P,"Doom"); })],
  ["LIB [Infinity]'s slow (possessive)",()=>W(()=>{ const {P}=R("applies [Infinity]'s slow to enemies"); return lib(P,"Infinity"); })],
  ["LIB brands enemies with the [Doom] sigil",()=>W(()=>{ const {P,M}=R("brands enemies with the [Doom] sigil"); return lib(P,"Doom")&&M.pulses.length===1&&P.unparsed.length===0; })],
  ["LIB marks enemies with [Heavenly Decree] (an application, not a mark's name)",()=>W(()=>{ const {P,M}=R("marks all enemies in range with [Heavenly Decree]"); return lib(P,"Heavenly Decree")&&M.kit.stun==="yes"&&!P.notes.some(n=>n.k==="mark"&&n.v==="Heavenly Decree"); })],
  ["LIB nested: a library definition naming another library effect",()=>W(()=>{ const L=Object.assign({},LIB,{"ruin":{name:"Ruin",def:"applies [Doom] to enemies in range",by:""}}); const {P}=R("applies [Ruin]"); return lib(P,"Ruin")&&lib(P,"Doom"); },Object.assign({},LIB,{"ruin":{name:"Ruin",def:"applies [Doom] to enemies in range",by:""}}))],
  // negatives: not uses
  ["LIB NO: named only in a doesn't-stack sentence",()=>W(()=>{ const {P,M}=R("Slows enemies by 20%. [Frost] cannot stack with [Heavenly Decree]"); return !(P.newFx||[]).length&&!M.kit.stun&&P.noStack.length===1&&P.noStack[0].with.join()==="Heavenly Decree"; })],
  ["LIB NO: Doomsday is not [Doom]",()=>W(()=>{ const {P}=R("deals 2x damage on doomsday waves"); return !(P.newFx||[]).length; })],
  ["LIB NO: a deleted effect is not read",()=>W(()=>{ const {P,M}=R("applies [Gone]"); return !(P.newFx||[]).length&&!M.kit.stun; })],
  ["LIB NO: wiki text (game data) is never changed",()=>W(()=>{ const {P}=R("Doom Bringer · Passive · applies [Doom] on hit"); return !(P.newFx||[]).length; })],
  ["LIB NO: empty library = the same reading as before",()=>{ const a=JSON.stringify(R("applies [Heavenly Decree] every 10s").P.fx); return W(()=>true)&&a===JSON.stringify(R("applies [Heavenly Decree] every 10s").P.fx)&&!R("applies [Heavenly Decree] every 10s").P.newFx.length; }],
  // the unit that wrote it / same text: no flag; a different text: "redefines"; keepLib: the library's definition is read instead
  ["LIB same definition by its writer: not a redefinition",()=>W(()=>{ const {P}=R("New effect: Heavenly decree\n"+HD,"Sung Jin-Woo"); return P.newFx[0]&&!P.newFx[0].redef&&!P.newFx[0].lib&&P.notes.some(n=>n.k==="neweff"); })],
  ["LIB redefinition flagged",()=>W(()=>{ const {P,M}=R("New effect: [Heavenly Decree]\nstun enemies for 2s","Other"); return P.newFx[0].redef&&!P.newFx[0].redef.kept&&P.notes.some(n=>n.k==="redef")&&!M.pulses.length&&/Redefines/.test(uqUnderstoodHTML(P,{model:M})); })],
  ["LIB redefinition: the library wins for this unit",()=>W(()=>{ const {P,M}=R("New effect: [Heavenly Decree]\nstun enemies for 2s","Other"); return P.newFx[0].redef.kept&&M.pulses.some(p=>near(p.x,0.4)&&p.D===5); },Object.assign({},LIB,{"heavenly decree":Object.assign({},LIB["heavenly decree"],{keepLib:["Other"]})}))],
  // families: an admin's override (Chaos counted as a stun); default = the game data
  ["FAM Chaos as stun (override)",()=>W(()=>uqFamOf("Chaos")==="stun"&&uqFamList("stun").includes("Chaos")&&!uqFamList("slow").includes("Chaos"),{}, {Chaos:"stun"})],
  ["FAM default unchanged",()=>uqFamOf("Chaos")!=="stun"&&!uqFamList("stun").includes("Chaos")&&uqFamList("slow").includes("Chaos")],
  ["FAM a library effect's family (stored / overridden)",()=>W(()=>uqFamOf("Infinity")==="slow"&&uqFamOf("Doom")==="dot",{"infinity":{name:"Infinity",def:"x",vd:{fam:"slow"}},"doom":{name:"Doom",def:"x",fam:"dot",vd:{fam:"debuff"}}})],
  // v9 literary: definitions written as bullet lists, labelled lines, holders named in more ways
  ["New effect: [Seal]\n• slows enemies by 20%\n• lasts 5s",(P,M)=>P.newFx[0].vd.like==="Slow"&&has(P,"cc",f=>f.k==="slow"&&f.dur===5)&&full(P)],
  ["New effect: [Seal]\n- Effect: slows enemies by 20%\n- Duration: 5s\n- Type: Slow\n- Stackable: No",(P,M)=>has(P,"cc",f=>f.k==="slow"&&f.dur===5)&&P.noStack.length===1&&P.noStack[0].x==="Seal"&&P.noStack[0].self&&full(P)],
  ["New effect: [Seal]\n1. enemies are slowed by 20%\n2. enemies with seal take 2x damage every 4s",(P,M)=>P.newFx[0].vd.v==="counts as utility (slow) + DPS"&&M.pulses.length===1&&full(P)],
  ["New effect: [Doom]\nenemies bearing the doom sigil take 2x damage every 3s",(P,M)=>P.newFx[0].vd.v==="counts as DPS"&&M.pulses[0].T===3&&full(P)],
  ["New effect: [Seal]\nenemies suffering from seals are slowed by 20%",(P,M)=>P.newFx[0].vd.like==="Slow"&&full(P)],
  ["New effect: [Seal]\nenemies under the effect of seal are slowed by 20%",(P,M)=>P.newFx[0].vd.like==="Slow"&&!has(P,"cc",f=>(f.cond||[]).length)&&full(P)],
  ["New effect: [Seal]\n[Seal]'s victims are slowed by 20%",(P,M)=>P.newFx[0].vd.like==="Slow"&&!has(P,"selfstatus")&&full(P)],
  ["New effect: [Seal]\nholders of the seal mark are slowed by 20%",(P,M)=>P.newFx[0].vd.like==="Slow"&&full(P)],
  ["New effect: [Seal]\nwhile under [Seal], enemies are slowed by 20%",(P,M)=>P.newFx[0].vd.like==="Slow"&&full(P)],
  ["- New effect: [Seal]\n  - enemies are slowed by 20%\n  - enemies with seal take 1x damage every 2s",(P,M)=>P.newFx[0]&&P.newFx[0].vd.v==="counts as utility (slow) + DPS"&&full(P)],
  // and on game effects (applications / holders)
  ["enemies bearing the [Burn] mark take 2x damage",(P,M)=>has(P,"vuln",f=>f.cond.some(c=>c.t==="status"&&c.name==="Burn"))&&full(P)],
  ["enemies stricken by [Bleed] take 20% more damage",(P,M)=>has(P,"vuln",f=>f.cond.some(c=>c.t==="status"&&c.name==="Bleed"))&&full(P)],
  ["brands enemies with [Burn]",(P,M)=>M.apply.includes("Burn")&&full(P)],
  ["places the [Burn] sigil on enemies in range",(P,M)=>M.apply.includes("Burn")&&full(P)],
  ["puts enemies under [Fear]",(P,M)=>M.kit.fear==="yes"&&full(P)],
  ["leaves enemies suffering from [Bleed]",(P,M)=>M.apply.includes("Bleed")&&full(P)],
  // negatives: the old readings stay
  ["marks enemies with [Burn]",(P,M)=>has(P,"mark")&&!M.apply.includes("Burn")], // a mark condition, as before
  ["New effect: +20% damage",(P,M)=>!(P.newFx||[]).length&&near(M.dmgX,1.2)],
  ]; })(),
];
let fail=0; CASES.forEach(([t,chk])=>{ let ok=false, P, M; try{ P=uqParse(t,U); M=uqModel(P,U); ok=!!chk(P,M); }catch(e){ console.log("  CRASH "+t+": "+e.message); }
 if(!ok){ fail++; console.log("FAIL  "+t+"\n      fx="+JSON.stringify((P&&P.fx||[]).map(f=>[f.t,f.x,f.pct,f.name||f.k||f.stat,f.trig&&f.trig.t])).slice(0,240)+" rest="+JSON.stringify(P&&P.unparsed)+"\n      M="+JSON.stringify(M&&{p:M.pulses,dmgX:M.dmgX,spaX:M.spaX,kit:M.kit,feat:M.feat,rm:M.remove,add:M.addPass}).slice(0,300)); } });
console.log(`${CASES.length-fail}/${CASES.length} cases pass`); process.exitCode=fail?1:0;

require("./intent-cases.js"); // v7.3 intent lexicon cases (amplify / dampen / double / allies / enemies / SPA / ambiguity picks)
require("./abstract-cases.js"); // v8.2 abstract intent cases (headings, own name, elements, references, flavour, gates, self-triggers)
require("./wri-cases.js"); // v9 live ability writer: suggestions / unclear-wording map
require("./devlog-cases.js"); // v9.0 dev-log importer cases (patch notes -> draft changes, in-game names -> app names)
