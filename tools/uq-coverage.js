// Coverage check for the unique-ability parser (uqParse in index.html).
// Usage: node tools/uq-coverage.js [-v]   (-v lists every clause that is not fully understood)
// Loads PASSIVE_DEFAULTS, UQ_DATA and the "UQ parser" block straight from index.html with small stubs for the rest of the app,
// runs uqParse over every UQ_DATA wiki text plus the test phrasings below, and reports how many clauses were fully understood.
const fs=require("fs"), path=require("path"); const H=fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8");
const grab=name=>{ const i=H.indexOf("const "+name+"="); const j=H.indexOf("\n",i); return eval("("+H.slice(i+name.length+7,j).replace(/;\s*$/,"")+")"); };
global.PASSIVE_DEFAULTS=grab("PASSIVE_DEFAULTS"); try{ global.ABOUT_AUTO=grab("ABOUT_AUTO"); }catch(e){ global.ABOUT_AUTO={}; } /* v8.2 character names (own-name / nickname references) */ global.UQ_DATA=grab("UQ_DATA"); global.WIKI_CAT_LIST=grab("WIKI_CAT_LIST"); global.CATBUFF_DATA=grab("CATBUFF_DATA");
global.state={units:Object.keys(UQ_DATA).map((n,i)=>({id:"u"+i,name:n})),passives:[],passRules:{},categories:WIKI_CAT_LIST.map((n,i)=>({id:"c"+i,name:n,weight:n==="Fury Incarnate"?8:5}))}; // v7.6: the category list (uqCatName); sizes come from CATBUFF_DATA.n
global.normUnitName=s=>String(s||"").toLowerCase().replace(/[()\[\]]/g,"#").replace(/[^a-z0-9+#]/g,"");
global.NOTE_PASSIVES=()=>Object.keys(PASSIVE_DEFAULTS).sort((a,b)=>b.length-a.length);
global.notePassiveName=w=>{ const k=String(w).trim().toLowerCase(); return NOTE_PASSIVES().find(p=>p.toLowerCase()===k)||null; };
global.peCanon=x=>{ const k=String(x||"").trim().toLowerCase(); return Object.keys(PASSIVE_DEFAULTS).find(n=>n.toLowerCase()===k)||null; };
global.peRule=n=>PASSIVE_DEFAULTS[n]||null; global.esc=s=>String(s==null?"":s); global.passiveColor=()=>"#fff"; global.wikiInfoFor=()=>null; global.renownedCats=()=>[];
global.KIT_PN={Horror:"horror",Nullify:"nullify",Despair:"despair",Vulnerable:"vulnerable",Fear:"fear",Drown:"drown",Drowning:"drown",Stun:"stun",Freeze:"stun","Freeze II":"stun",Paralyze:"stun",Slow:"slow"};
{ const a=H.indexOf("/* ===== v7.1 Unique-ability understanding"), b=H.indexOf("/* ===== UQ parser end ===== */");
  (0,eval)(H.slice(a,b).replace(/^(const|let) (\w+)=/gm,"global.$2=").replace(/^function (\w+)/gm,"global.$1=function $1")); }
const PHRASES=[ // the owner's two examples first, then varied phrasings (typos, short forms, x2 / 200% / ?x)
 "When in [Units name] RNG, enemies inflicted with [Status effect] take ?x Their damage ever 3s",
 "deal 100% of the units damage every 6s and apply despair",
 "When in [Moss King [Abyss]] RNG, enemies inflicted with [Burn] take 2x their damage every 3s",
 "Deal 200% dmg ever 5s to all enemies in RNG and apply [Slow]","every 10s deal x2 of this unit's ATK to all enemies in range",
 "Enemies in range take 25% more damage","Slows enemies by 50% for 5 seconds","Buff the ATK of all units in range by 20%",
 "Buff ATK of units in RNG with the [Fighter] category by x2","Increase this unit's damage by 50%","+30% DMG and -10% SPA","Reduce SPA by 20%",
 "On placement, stun all enemies for 3s","Every 3 attacks, deal 3x damage instead","On hit, 25% chance to apply [Freeze]","Instantly kill enemies below 10% HP",
 "Summon a [Shadow Soldier] every 30s","Heal the base by 1x ATK every 20s","Timestop all enemies for 10 seconds [120s CD]","Applies [Vulnerable] and [Fear] to enemies in range",
 "inflict burn and bleed on hit","Gain [Resist] and become immune to stun","Deals 5% of the enemy's max HP every 2 s","Units in range deal 30% more damage",
 "Increases range of allies in range by 15%","When [Moss King] is placed, deal 3x dmg every 4s","Guaranteed [Superpower] when placed with [Uchigo [Mad]++]",
 "deal 150% of units damage every ?s","Rewind enemies in range for 5 seconds [60s Global CD]","Remove stun from units in range every 10s"];
const run=(list,label)=>{ let n=0,full=0,part=0,none=0; const pat={}, bad=[];
 list.forEach(([k,t])=>{ const P=uqParse(t,{name:k}); n+=P.stats.n; full+=P.stats.full; part+=P.stats.part; none+=P.stats.none;
  P.clauses.forEach(C=>{ if(C.ok!=="full"){ bad.push(k+" | "+C.ok+" | "+C.src+"  ==> "+C.rest.join(" ")); C.rest.forEach(w=>{ w=w.toLowerCase(); pat[w]=(pat[w]||0)+1; }); } }); });
 console.log(`${label}: ${n} clauses, fully understood ${full} (${(100*full/Math.max(1,n)).toFixed(1)}%), partly ${part}, not at all ${none}`);
 const top=Object.entries(pat).sort((a,b)=>b[1]-a[1]).slice(0,25); if(top.length) console.log("  most common words left over: "+top.map(([w,c])=>w+" ×"+c).join(", "));
 if(process.argv.includes("-v")) bad.forEach(b=>console.log("  "+b)); };
if(!process.argv.includes("--quiet")){ run(Object.keys(UQ_DATA).map(k=>[k,UQ_DATA[k].w]),"UQ_DATA ("+Object.keys(UQ_DATA).length+" units)");
run(PHRASES.map(t=>["Test unit",t]),"Test phrasings ("+PHRASES.length+")"); }
