// v9.0 Regression cases for the DEV-LOG IMPORTER parser (dvlParse / dvlMatch in index.html): the game's patch notes / Discord dev-log text
// read into draft changes (unit, field, old -> new, confidence). Usage: node tools/devlog-cases.js  (exit code 1 if any case fails)
// Loads WIKI_ROSTER, ABOUT_AUTO, REMOVE_UNITS and the "Dev-log parser" block straight from index.html. Nothing here touches the app or the cloud.
const fs=require("fs"), path=require("path"); const H=fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8");
const grab=name=>{ const i=H.indexOf("const "+name+"="); if(i<0) throw new Error("missing "+name); const j=H.indexOf("\n",i); return eval("("+H.slice(i+name.length+7,j).replace(/;\s*(?:\/\/.*)?$/,"")+")"); };
const grabBlock=name=>{ const i=H.indexOf("const "+name+"=["); const j=H.indexOf("\n];",i); return eval("("+H.slice(i+name.length+7,j+3).replace(/;\s*$/,"")+")"); };
if(typeof normUnitName!=="function") global.normUnitName=s=>String(s||"").toLowerCase().replace(/[()\[\]]/g,"#").replace(/[^a-z0-9+#]/g,"");
{ const a=H.indexOf("/* ===== v9 Dev-log parser (dvl)"), b=H.indexOf("/* ===== Dev-log parser end ===== */"); if(a<0||b<0) throw new Error("Dev-log parser block not found");
  (0,eval)(H.slice(a,b).replace(/^(const|let) (\w+)=/gm,"global.$2=").replace(/^function (\w+)/gm,"global.$1=function $1")); }
const ROSTER=grabBlock("WIKI_ROSTER"), REMOVED=grab("REMOVE_UNITS"); let ABOUT={}; try{ ABOUT=grab("ABOUT_AUTO"); }catch(e){}
// the pool the app builds (dvlPool): roster units, with removed ones marked, and the character each is based on
const POOL=ROSTER.map(r=>({name:r[0],rar:r[1],removed:REMOVED.includes(r[0]),chars:ABOUT[r[0]]&&ABOUT[r[0]].sub?[String(ABOUT[r[0]].sub).split(" · ")[0]]:[]}));
const P=t=>dvlParse(t,POOL), M=(n,r)=>dvlMatch(n,POOL,r);
const st=(R,unit,stat,f)=>R.rows.some(x=>x.kind==="stat"&&x.unit===unit&&x.stat===stat&&(!f||f(x)));
const near=(a,b,e)=>a!=null&&Math.abs(a-b)<(e||1e-3);
const kinds=(R,k)=>R.rows.filter(x=>x.kind===k);
const CASES=[
 // ===== the owner's real example (v7.8.1): five removals, names written the in-game way =====
 ["Dev-Log Removed unit [UR] DarkBeard, Idealist, Lion Heart, Ozy, TheGrappler",R=>{ const r=kinds(R,"remove"); return r.length===5&&r.map(x=>x.unit).join("|")==="Dark Beard|Idealist [First Mate]|Lion Heart+|Ozy|The Grappler"&&r.every(x=>x.conf>=0.85&&x.rar==="UR")&&!R.unread.length; }],
 ["Dev-Log\nRemoved unit [UR] DarkBeard, Idealist, Lion Heart, Ozy, TheGrappler",R=>kinds(R,"remove").length===5&&kinds(R,"remove").every(x=>x.already)],
 ["**Removed units**\n[UR]\n- DarkBeard\n- Idealist\n- Lion Heart\n- Ozy\n- TheGrappler",R=>kinds(R,"remove").map(x=>x.unit).join("|")==="Dark Beard|Idealist [First Mate]|Lion Heart+|Ozy|The Grappler"],
 ["Removed: Ozy and The Grappler",R=>kinds(R,"remove").map(x=>x.unit).join("|")==="Ozy|The Grappler"],
 // ===== name resolution: the in-game -> app names =====
 ["@match Whitebeard",()=>M("Whitebeard").name==="White Mustache"],
 ["@match Akame",()=>M("Akame").name==="Cursed Katana"],
 ["@match Esdeath",()=>M("Esdeath").name==="Frozen Night Queen"],
 ["@match Shinra",()=>M("Shinra").name==="Firefighter Shun [Grace]"],
 ["@match Bloodqueen",()=>M("Bloodqueen").name==="Blood Queen+"],
 ["@match DragonEye",()=>M("DragonEye").name==="Dragon Eyes [Dual]"],
 ["@match Exorcist Flame",()=>M("Exorcist Flame").name==="Flame Exorcist [Limit]"],
 ["@match Dark☆Star",()=>{ const m=M("Dark☆Star"); return m.name==="Shadow\u2606Star"&&m.alt.includes("Dark\u2606Star"); }],
 ["@match exact name, any case / spacing",()=>M("white mustache").conf===1&&M("WhiteMustache").name==="White Mustache"],
 ["@match one-letter typo",()=>{ const m=M("Frozen Nigth Queen"); return m.name==="Frozen Night Queen"&&m.conf<1&&m.conf>=0.6; }],
 ["@match two typos in a long name",()=>M("Firefightr Shun [Grase]").name==="Firefighter Shun [Grace]"],
 ["@match rarity hint picks the form",()=>M("Grappler","UR").name==="The Grappler"],
 ["@match unknown name -> null",()=>M("Zxqvbnm Warlord")===null],
 // ===== stat changes, many shapes =====
 ["Buffed White Mustache: ATK 20k → 25k",R=>st(R,"White Mustache","atk",x=>x.old===20000&&x.nw===25000&&near(x.pct,25))],
 ["Whitebeard SPA 5 → 4.5",R=>st(R,"White Mustache","spa",x=>x.old===5&&x.nw===4.5&&near(x.pct,-10))],
 ["Ozy +15% damage",R=>st(R,"Ozy","atk",x=>near(x.pct,15))],
 ["Cursed Katana range 30 → 35",R=>st(R,"Cursed Katana","rng",x=>x.old===30&&x.nw===35)],
 ["Cursed Katana: cost $5,000 -> $4,500",R=>st(R,"Cursed Katana","cost",x=>x.old===5000&&x.nw===4500&&near(x.pct,-10))],
 ["Frozen Night Queen: ATK 20k → 25k, SPA 5 → 4.5, range 30 → 35",R=>st(R,"Frozen Night Queen","atk")&&st(R,"Frozen Night Queen","spa")&&st(R,"Frozen Night Queen","rng")&&kinds(R,"stat").length===3],
 ["Nerfed Ozy: damage 20%",R=>st(R,"Ozy","atk",x=>near(x.pct,-20))],
 ["## Nerfs\n- Ozy damage 20%\n- The Grappler range 10%",R=>st(R,"Ozy","atk",x=>near(x.pct,-20))&&st(R,"The Grappler","rng",x=>near(x.pct,-10))],
 ["Buffs:\n• Ozy: damage increased by 30%",R=>st(R,"Ozy","atk",x=>near(x.pct,30))],
 ["Ozy damage reduced by 10%",R=>st(R,"Ozy","atk",x=>near(x.pct,-10))],
 ["Ozy attack speed +20%",R=>st(R,"Ozy","spa",x=>near(x.pct,-20))],
 ["Ozy: placements 3 → 4",R=>st(R,"Ozy","plim",x=>x.nw===4&&x.old===3)],
 ["Ozy: placement limit 2 > 3",R=>st(R,"Ozy","plim",x=>x.nw===3)],
 ["Ozy +1 placement",R=>st(R,"Ozy","plim",x=>x.add===1)],
 ["Ozy now deals double damage",R=>st(R,"Ozy","atk",x=>near(x.pct,100))],
 ["Ozy: ATK and range +10%",R=>st(R,"Ozy","atk",x=>near(x.pct,10))&&st(R,"Ozy","rng",x=>near(x.pct,10))],
 ["Ozy: ATK 25k",R=>st(R,"Ozy","atk",x=>x.nw===25000&&x.old==null&&x.pct==null)],
 ["Ozy: SPA -10%",R=>st(R,"Ozy","spa",x=>near(x.pct,-10))],
 ["Ozy: ATK 1.5M → 2M",R=>st(R,"Ozy","atk",x=>x.old===1.5e6&&x.nw===2e6)],
 // ===== upgrade-specific =====
 ["Ozy\nUpgrade 5: ATK 20k → 25k",R=>st(R,"Ozy","atk",x=>x.up===5&&x.nw===25000)],
 ["Ozy Upgrade 3 ATK +10%",R=>st(R,"Ozy","atk",x=>x.up===3&&near(x.pct,10))],
 ["**Ozy**\n- Upgrade 2: SPA 6 → 5\n- Upgrade 4: range 40 → 45",R=>st(R,"Ozy","spa",x=>x.up===2)&&st(R,"Ozy","rng",x=>x.up===4)],
 // ===== headings carry the unit, typos, noise =====
 ["**White Mustache**\n- ATK +10%\n- range +5%",R=>st(R,"White Mustache","atk",x=>near(x.pct,10))&&st(R,"White Mustache","rng",x=>near(x.pct,5))],
 ["🔥 **Buffed** Ozy: dammage +10% 🔥",R=>st(R,"Ozy","atk",x=>near(x.pct,10))],
 ["ozy rnage 30 -> 35",R=>st(R,"Ozy","rng",x=>x.nw===35)],
 ["> :fire: Ozy: atk +10%",R=>st(R,"Ozy","atk",x=>near(x.pct,10))],
 ["1. Ozy: ATK +10%\n2) The Grappler: SPA -5%",R=>st(R,"Ozy","atk")&&st(R,"The Grappler","spa",x=>near(x.pct,-5))],
 ["[UR] Ozy: ATK +10%",R=>st(R,"Ozy","atk")&&R.rows[0].conf>=0.97],
 ["Grade 9 Fixer ATK +10%",R=>st(R,"Grade 9 Fixer","atk",x=>near(x.pct,10))],
 ["Hoku [100%]: ATK +10%",R=>st(R,"Hoku [100%]","atk",x=>near(x.pct,10))],
 ["Dragon Eyes [Dual]: SPA 6 → 5",R=>st(R,"Dragon Eyes [Dual]","spa",x=>x.nw===5)],
 // ===== uniques / reworks -> the unique draft =====
 ["New unique for Ozy: Deals 3x damage every 5 seconds to all enemies in range",R=>{ const u=kinds(R,"uniq"); return u.length===1&&u[0].unit==="Ozy"&&/3x damage every 5 seconds/.test(u[0].text); }],
 ["Ozy new passive: [Heavenly Decree] stuns enemies for 5s",R=>kinds(R,"uniq").length===1&&/Heavenly Decree/.test(kinds(R,"uniq")[0].text)],
 ["Reworked Ozy: now deals 2x damage to bosses",R=>kinds(R,"uniq").length===1&&!kinds(R,"stat").length],
 ["Reworked Ozy",R=>kinds(R,"flag").length===1&&kinds(R,"flag")[0].verb==="rework"],
 // ===== added units =====
 ["Added: Zxqvbnm Warlord [Secret]",R=>{ const a=kinds(R,"add"); return a.length===1&&!a[0].unit&&a[0].inc&&a[0].rar==="SCR"; }],
 ["New units: Ozy",R=>{ const a=kinds(R,"add"); return a.length===1&&a[0].unit==="Ozy"&&!a[0].inc; }],
 // ===== fixes and noise are notes, not changes =====
 ["Fixed a bug where Ozy's range was 30 instead of 35",R=>!R.rows.length&&R.notes.length===1],
 ["Bug fixes:\n- Ozy no longer freezes the game\n- Shop prices",R=>!R.rows.length&&R.notes.length===2],
 ["Patch notes v1.2\n\nThanks for playing!",R=>!R.rows.length&&R.unread.length===1],
 ["Ozy: ATK +10%, something weird",R=>st(R,"Ozy","atk")&&R.unread.some(u=>/something weird/.test(u.why))],
 ["Zxqvbnm Warlord: ATK +10%",R=>{ const r=kinds(R,"stat")[0]; return r&&!r.unit&&!r.inc; }],
 // ===== a whole Discord post =====
 ["# Update 12 Dev-Log\n**Buffs** :arrow_up:\n- Whitebeard: ATK 20k → 25k, SPA 5 → 4.5\n- Akame +15% damage\n**Nerfs**\n- Esdeath range 30 → 25\n**Removed**\n[Secret] Ozy\nFixed a bug where summons didn't attack",
  R=>st(R,"White Mustache","atk")&&st(R,"White Mustache","spa")&&st(R,"Cursed Katana","atk",x=>near(x.pct,15))&&st(R,"Frozen Night Queen","rng",x=>x.nw===25)&&kinds(R,"remove").length===1&&R.notes.length===1],
];
let fail=0; CASES.forEach(([t,chk])=>{ let ok=false, R=null; try{ R=t.startsWith("@match")?null:P(t); ok=!!chk(R); }catch(e){ console.log("  CRASH "+t+": "+e.stack.split("\n").slice(0,2).join(" ")); }
 if(!ok){ fail++; console.log("FAIL  "+t.replace(/\n/g," ⏎ ")+"\n      "+(R?JSON.stringify({rows:R.rows.map(x=>[x.kind,x.unit,x.stat,x.up,x.old,x.nw,x.pct,x.add,x.conf,x.inc]),unread:R.unread.map(u=>u.why),notes:R.notes.length}).slice(0,600):"")); } });
console.log(`devlog: ${CASES.length-fail}/${CASES.length} cases pass`); if(fail) process.exitCode=1;
