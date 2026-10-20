import { createBuild, changeTalent, resetTalents, isComplete, grantedAbilities, encodeBuild, decodeBuild, resolveSpec } from '@hefty-studios/arena-game-data/builds';
import type { Build } from '@hefty-studios/arena-game-data/builds';
import type { GameDataBundle } from '@hefty-studios/arena-game-data';
for (const root of document.querySelectorAll<HTMLElement>('[data-calculator]')) {
  const {bundle:data,routes,base,classId,specId} = JSON.parse(root.querySelector('[data-calculator-data]')!.textContent!) as {bundle:GameDataBundle;routes:Record<string,string>;base:string;classId:number;specId:string};
  const get = <T extends HTMLElement>(selector:string) => root.querySelector<T>(selector)!;
  const notice = get('[data-notice]');
  const message = (value:string) => { notice.textContent=value; };
  let build:Build;
  try { build=createBuild(data,classId,specId); } catch(error) { message(error instanceof Error?error.message:'Calculator unavailable.'); continue; }
  let revision=0;
  const spec=resolveSpec(data,classId,specId);
  const baseline=new Set(spec.baselineAbilities.map(a=>a.id));
  function render() {
    for(const button of root.querySelectorAll<HTMLButtonElement>('[data-talent]')) {
      button.setAttribute('aria-pressed',String(build.rows.find(r=>r.row===button.dataset.row)?.talents.includes(button.dataset.talent!)??false));
    }
    for(const counter of root.querySelectorAll<HTMLElement>('[data-row-count]')) counter.textContent=`${build.rows.find(r=>r.row===counter.dataset.rowCount)?.talents.length??0} selected`;
    get('[data-completeness]').textContent=isComplete(data,build)?'All required choices made. Your build is ready to share.':'Build in progress. You can still share or export it.';
    const grants=get('[data-grants]');grants.replaceChildren();
    const available=grantedAbilities(data,build), ids=new Set(available.map(a=>a.id));
    const modifiers=get('[data-modifiers]');modifiers.replaceChildren();
    for(const ability of available) {
      const selected=ability.tooltipAbilityLinks.filter(l=>l.relationship==='TalentModifier' && l.ability && ids.has(l.ability.id));
      if(!selected.length)continue;
      const details=document.createElement('details'),summary=document.createElement('summary');summary.textContent=`${ability.displayName}: selected talent effects`;details.append(summary);
      const seen=new Set<string>();
      for(const link of selected) {const a=data.abilities.find(a=>a.id===link.ability!.id);if(!a||seen.has(a.id))continue;seen.add(a.id);const p=document.createElement('p'),anchor=document.createElement('a');anchor.href=`${base}abilities/${routes[a.id]}/`;anchor.textContent=a.displayName;p.append(anchor,document.createTextNode(` — ${a.description}`));details.append(p);}
      modifiers.append(details);
    }
    for(const ability of available.filter(a=>!baseline.has(a.id))) {
      const article=document.createElement('article'),link=document.createElement('a'),p=document.createElement('p');
      link.href=`${base}abilities/${routes[ability.id]}/`;link.textContent=ability.displayName;
      p.textContent=ability.description;article.append(link,p);
      const links=ability.tooltipAbilityLinks.filter(l=>l.ability && (l.relationship!=='TalentModifier'||ids.has(l.ability.id)));
      if(ability.tooltip.effects.length||links.length) {
        const details=document.createElement('details'),summary=document.createElement('summary');summary.textContent='Effects and related abilities';details.append(summary);
        for(const effect of ability.tooltip.effects) {const p=document.createElement('p');p.textContent=`${effect.kind}: ${effect.displayName} — ${effect.description}`;details.append(p);}
        const seen=new Set([ability.id]);
        for(const child of links) {if(!child.ability||seen.has(child.ability.id))continue;seen.add(child.ability.id);const a=data.abilities.find(a=>a.id===child.ability!.id);if(!a)continue;const p=document.createElement('p'),l=document.createElement('a');l.href=`${base}abilities/${routes[a.id]}/`;l.textContent=`${child.relationship==='TalentModifier'?'Talent modifier':'Related ability'}: ${a.displayName}`;p.append(l);details.append(p);}
        article.append(details);
      }
      grants.append(article);
    }
    if(!grants.childElementCount) grants.textContent='Choose talents above to see the abilities and passives they grant.';
  }
  function edit(next:{build:Build;changes:string[]}) {
    build=next.build;revision++;render();message(next.changes.join('\n'));
    // Avoid retaining an imported URL that describes the draft before this edit.
    if(location.hash.startsWith('#build=')) history.replaceState(null,'',location.pathname+location.search);
  }
  function attempt(action:()=>void) {try {action();} catch(error) {message(error instanceof Error?error.message:'Unable to update the build.');}}
  root.querySelectorAll<HTMLButtonElement>('[data-talent]').forEach(button=>button.addEventListener('click',()=>attempt(()=>edit(changeTalent(data,build,button.dataset.row!,button.dataset.talent!,button.getAttribute('aria-pressed')==='true')))));
  get('[data-reset]').addEventListener('click',()=>attempt(()=>edit(resetTalents(data,build))));
  async function share(asLink:boolean) {
    try {
      const code=await encodeBuild(data,build);
      const value=asLink?new URL(`${base}specialisations/${spec.specialisation.slug}/#build=${code}`,location.origin).href:code;
      try { await navigator.clipboard.writeText(value);message(asLink?'Share link copied.':'Game code copied.');get('[data-copy-fallback]').hidden=true; }
      catch {get('[data-copy-fallback]').hidden=false;const output=get<HTMLTextAreaElement>('[data-copy-result]');output.value=value;output.focus();output.select();message('Copy the selected text below.');}
    } catch(error) {message(error instanceof Error?error.message:'Unable to share this build.');}
  }
  get('[data-copy-code]').addEventListener('click',()=>void share(false));get('[data-copy-link]').addEventListener('click',()=>void share(true));
  async function importCode(code:string) {
    const started=revision;
    try {
      const imported=await decodeBuild(data,code);
      if(revision!==started) {message('The draft changed while importing. Import again to replace it.');return;}
      const target=resolveSpec(data,imported.classId,imported.specialisation);
      if(imported.classId!==classId||imported.specialisation!==specId) {location.assign(`${base}specialisations/${target.specialisation.slug}/#build=${code.trim()}`);return;}
      build=imported;revision++;render();message('Build imported. Equipment and compatible shortcuts are preserved.');
    } catch(error) {message(error instanceof Error?error.message:'Unable to import this build.');}
  }
  get('[data-import]').addEventListener('click',()=>void importCode(get<HTMLTextAreaElement>('[data-import-code]').value));
  const fromHash=()=>{if(location.hash.startsWith('#build='))void importCode(location.hash.slice(7));};
  root.querySelectorAll<HTMLButtonElement>('button').forEach(button=>button.disabled=false);render();fromHash();window.addEventListener('hashchange',fromHash);
}
