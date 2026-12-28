// v9 Live ability writer: the suggestion engine (wriSuggest) and the unclear-wording map (wriIssues). Usage: node tools/wri-cases.js (also run by uq-cases.js)
// Loads the parser harness (uq-coverage.js) and the "v9 wri" block straight from index.html. Every suggestion must parse fully.
if(typeof uqParse!=="function"){ process.argv.push("--quiet"); require("./uq-coverage.js"); }
{ const fs=require("fs"), path=require("path"), H=fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8"), a=H.indexOf("/* ===== v9 wri: Live ability writer"), b=H.indexOf("/* ===== v9 wri end ===== */");
  (0,eval)(H.slice(a,b).replace(/^const (\w+)=/gm,"global.$1=").replace(/^function (\w+)/gm,"global.$1=function $1")); }
const U={name:"Gojo"}, fullP=t=>{ const P=uqParse(t,U); return P.stats.n>0&&P.stats.full===P.stats.n; };
const sug=t=>wriSuggest(t,U).map(s=>s.t);
const CASES=[
 ["blast foes around it for 3x every 4 secs",()=>sug("blast foes around it for 3x every 4 secs").some(t=>/^Every 4s deal 3x ATK/.test(t))],
 ["makes allies stronger by 20%",()=>sug("makes allies stronger by 20%").includes("Buff the ATK of all units in range by 20%")],
 ["Gives burn to foes",()=>sug("Gives burn to foes").includes("Applies [Burn] to enemies in range")],
 ["enemies get weaker by 25%",()=>sug("enemies get weaker by 25%").includes("Enemies in range take 25% more damage")],
 ["every 5 seconds heal the bse (typo)",()=>sug("every 5 seconds heal the bse")[0]==="every 5 seconds heal the base"],
 ["every 10s summon a skeleton that fights",()=>sug("every 10s summon a skeleton that fights").includes("Summon [Skeleton] every 10s")],
 ["a cooldown becomes a [Manual] ... (Ns CD)",()=>sug("Unleash a storm of blades dealing 4x to everything nearby, 90s cooldown").includes("[Manual] Deal 4x ATK to all enemies in range (90s CD)")],
 ["a number with no unit, two parts",()=>sug("deal 2x damage every 5, and grants allies 10% speed")[0]==="deal 2x damage every 5s, and reduce the SPA of all units in range by 10%"],
 ["every suggestion parses fully",()=>["blast foes around it for 3x every 4 secs","makes allies stronger by 20%","freeze foes for 3 secs when placed lol","hits 3 times then does 2x","upgrade 5 deals more damage by 30%"].every(t=>sug(t).every(fullP))],
 ["no suggestion for a clause already read",()=>wriIssues("Every 5s deal 2x ATK to all enemies in range",uqParse("Every 5s deal 2x ATK to all enemies in range",U)).length===0],
 ["unread words marked across a full stop",()=>{ const t="Every 5s deal 2x ATK to all enemies in range. blast foes around it for 3x every 4 secs. makes allies stronger by 20%."; const I=wriIssues(t,uqParse(t,U)); return I.length===1&&/^blast/.test(I[0].sent.text)&&/20%\.$/.test(I[0].sent.text); }],
 ["partly read: only the unread word is marked",()=>{ const t="every 10s summon a skeleton that fights"; const I=wriIssues(t,uqParse(t,U)); return I.length===1&&I[0].marks.length===1&&t.slice(I[0].marks[0].a,I[0].marks[0].b)==="fights"; }],
 ["why: a number with no unit",()=>{ const t="deal 2x damage every 5"; const P=uqParse(t,U); const C=P.clauses.find(c=>c.ok!=="full"); return !!C&&wriWhy(C,P).tips.some(x=>/has no unit/.test(x)); }],
 ["snippets all parse fully",()=>WRI_SNIPS.filter(s=>s.k!=="upg").every(s=>{ const P=uqParse(s.t.trim(),U); return P.stats.full===P.stats.n&&(P.fx.length||(P.noStack||[]).length); })],
];
let fail=0; CASES.forEach(([n,chk])=>{ let ok=false; try{ ok=!!chk(); }catch(e){ console.log("  CRASH "+n+": "+e.message); } if(!ok){ fail++; console.log("FAIL  "+n); } });
console.log(`${CASES.length-fail}/${CASES.length} writer cases pass`); if(fail) process.exitCode=1;
