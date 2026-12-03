// Trusted hiring for people who work inside clients' homes:
// applicant pipeline, character interview with "listen for" notes, reference script, Wisconsin background check steps
// (CCAP, WORCS, FCRA if you use a screening company, Fair Employment Act limits), paid trial clean, decision record.
(function(){
  const A = window.SSApp; if (!A) return;
  const {h, head, toast, fmtDate, uid, today} = A;
  const S = () => A.state();
  const STAGES = [['applied','Applied'],['interview','Interview'],['refs','References'],['check','Record check'],['trial','Paid trial clean'],['offer','Offer'],['hired','Hired']];
  const stageName = id => (STAGES.find(s => s[0] === id) || [0, id === 'notnow' ? 'Not moving forward' : id])[1];

  const QUESTIONS = [
    {id:'found', q:'Tell me about a time you found money or something valuable that wasn’t yours. What did you do?', listen:'A real, specific story. They returned it or told someone right away.', flag:'“Finders keepers,” jokes about it, or no example at all after a pause.'},
    {id:'broke', q:'Tell me about a time you broke or damaged something at work. What happened next?', listen:'They told someone the same day and owned it plainly.', flag:'Hid it, blamed someone else, or says it has never happened.'},
    {id:'wallet', q:'A client’s wallet is on the counter you need to clean. What do you do?', listen:'Clean around it, don’t touch it, maybe mention it to the client or office.', flag:'“I’d move it to the table.” Moving it is how misunderstandings start.'},
    {id:'coworker', q:'If you saw a coworker pocket something in a client’s home, what would you do?', listen:'Tell the owner, even if it’s uncomfortable.', flag:'“Not my business,” or only “I’d talk to them.”'},
    {id:'boss', q:'What would your last supervisor say you do best, and one thing to work on?', listen:'An honest, specific answer. Compare it with what the reference says.', flag:'No weakness at all, or blames every past boss.'},
    {id:'disagree', q:'Tell me about a time a supervisor wanted something done a way you didn’t like.', listen:'Did it their way, or asked respectfully and then followed the answer.', flag:'Did it their own way without saying so.'},
    {id:'late', q:'Your job is running long and the next client is waiting. What do you do?', listen:'Calls or texts the office right away. Doesn’t quietly skip tasks.', flag:'Rushes and skips, or just shows up late.'},
    {id:'bath', q:'Walk me through how you clean a bathroom.', listen:'Top to bottom, dry then wet, gloves, never mixes bleach and ammonia.', flag:'Mixes chemicals or has no order to the work. Trainable, but note it.'},
    {id:'why', q:'Why cleaning, and why a small business like ours?', listen:'Pride in the work, likes steady clients, wants reliability.', flag:'Only wants cash fast with no interest in the work.'},
    {id:'sched', q:'What days and hours can you work, and do you have reliable transportation to jobs?', listen:'Clear, realistic answers. (Asking about transportation is fine when the job needs driving.)', flag:'Can’t commit to a regular schedule the job needs.'}
  ];
  const AVOID = ['Age or birth year','Marriage, pregnancy, kids or childcare plans','Religion, church, or which holidays they keep','Where they were born, accent, or citizenship beyond “Are you legally able to work in the US?”','Health, disabilities, medicines or past injuries (you may ask if they can do the job’s tasks, like lifting 25 lb, with or without accommodation)','Arrests that did not lead to a conviction (see the Record check tab)','Military discharge type, union membership, or who they vote for','Lie detector tests. These are banned for most private employers by federal law and limited in Wisconsin.'];
  const REF_QS = ['What were the dates they worked for you, and what was their job?','Were they trusted with keys, cash or customers’ homes? How did that go?','How did they handle a mistake or a complaint?','Were they on time and dependable?','Would you hire them again? (Listen for a pause or a careful “we don’t comment”.)','Anything I should know to help them do well here?'];

  function list(v){
    v.append(head('Hiring', 'Hire someone you can trust in clients’ homes', 'One step at a time: interview for character, call real references, check public records, then a paid trial clean beside you.'));
    v.append(h('div',{class:'cols'}, [['Early',['applied','interview']],['Checking',['refs','check']],['Trial and offer',['trial','offer']],['Done',['hired','notnow']]].map(([t,ids]) =>
      h('div',{class:'col'}, h('h3',null,t), S().apps.filter(a => ids.includes(a.stage)).map(a => h('a',{class:'item',href:'#/hire/'+a.id,style:'text-decoration:none;color:inherit'}, h('b',null,a.name), h('div',{class:'meta'}, h('span',{class:'chip '+(a.stage==='hired'?'calm':a.stage==='notnow'?'grey':'')},stageName(a.stage)), h('span',null,'Applied '+fmtDate(a.applied)))))))));
    const f = h('form',{class:'card grid'}, h('h2',null,'Add an applicant'),
      h('div',{class:'grid g2'}, h('label',{class:'f'},'Name', h('input',{type:'text',name:'name',required:true,maxlength:'80'})), h('label',{class:'f'},'How they found you', h('input',{type:'text',name:'source',maxlength:'80',placeholder:'Referral, Facebook, Indeed…'}))),
      h('button',{class:'btn',type:'submit'},'Add'));
    f.addEventListener('submit', e => { e.preventDefault(); const fd = new FormData(f), id = uid(); S().apps.push({id, name:String(fd.get('name')).trim(), source:String(fd.get('source')||''), applied:today(), stage:'applied', notes:'', scores:{}, refs:[], bg:{}}); A.save(); A.go('hire/'+id); });
    v.append(f);
    const post = 'Now hiring: home cleaner (part time, steady daytime hours)\n\nWe are a small, local, family-run cleaning business. Our clients trust us with their homes, so we look for people who are honest, careful and dependable.\n\n• Paid training beside the owner\n• Regular clients and a set schedule\n• Pay: $__ per hour, plus mileage between jobs\n\nWe check references and public court records for every hire, and every new team member starts with a paid trial clean.\n\nTo apply, message us with a little about yourself and your work history.';
    v.append(h('div',{class:'card soft'}, h('h2',null,'Job post you can copy'), h('p',{class:'small'},'Saying up front that you check references and records quietly turns away the wrong people.'), h('div',{class:'out'},post),
      h('div',{class:'row'}, h('button',{class:'btn ghost sm',type:'button',onclick:e=>A.copy(post,e.target)},'Copy'))));
  }

  function detail(v, a){
    v.append(h('a',{href:'#/hire',class:'small'},'‹ All applicants'), head('Applicant', a.name, (a.source ? 'Found you through: '+a.source+' · ' : '')+'Applied '+fmtDate(a.applied)));
    const ix = STAGES.findIndex(s => s[0] === a.stage);
    v.append(h('div',{class:'stage','aria-label':'Hiring steps'}, STAGES.map((s,i) => h('span',{class: s[0]===a.stage ? 'now' : i < ix ? 'on' : ''}, s[1]))));
    const tabs = [['interview','Interview'],['refs','References'],['check','Record check'],['trial','Trial clean'],['decide','Decision']];
    let tab = S().hireTab || 'interview';
    const tb = h('div',{class:'tabs',role:'tablist'}), body = h('div',{class:'grid'});
    const draw = () => { tb.textContent = ''; body.textContent = ''; tabs.forEach(([k,t]) => tb.append(h('button',{type:'button',role:'tab','aria-selected':String(k===tab),onclick:()=>{ tab = S().hireTab = k; A.save(); draw(); }},t))); ({interview, refs, check, trial, decide})[tab](body, a); };
    v.append(tb, body); draw();
  }
  const setStage = (a, st) => { if (STAGES.findIndex(s => s[0] === st) > STAGES.findIndex(s => s[0] === a.stage)) a.stage = st; };

  function interview(b, a){
    b.append(h('div',{class:'card soft'}, h('b',null,'How to use this'), h('p',{class:'small'},'Ask each question, then stay quiet and let them answer. Rate the answer 1 (worry) to 5 (great). Stories about real past events tell you far more than “what would you do” answers.')));
    const card = h('div',{class:'card'});
    QUESTIONS.forEach(q => {
      const sc = (a.scores[q.id] = a.scores[q.id] || {s:0, n:''});
      card.append(h('div',{class:'q'}, h('b',null,q.q), h('div',{class:'listen'},'Listen for: '+q.listen), h('div',{class:'flagq'},'Be careful if: '+q.flag),
        h('div',{class:'seg',role:'group','aria-label':'Score for this answer'}, [1,2,3,4,5].map(n => h('button',{type:'button','aria-pressed':String(sc.s===n),onclick:()=>{ sc.s = n; setStage(a,'interview'); A.save(); A.route(); }},String(n)))),
        h('label',{class:'f'},'Notes', h('input',{type:'text',value:sc.n,maxlength:'200',onchange:e=>{ sc.n = e.target.value; A.save(); }}))));
    });
    b.append(card);
    const done = QUESTIONS.filter(q => a.scores[q.id] && a.scores[q.id].s), avg = done.length ? done.reduce((t,q) => t + a.scores[q.id].s, 0) / done.length : 0;
    const low = done.filter(q => a.scores[q.id].s <= 2 && ['found','broke','wallet','coworker'].includes(q.id));
    b.append(h('div',{class:'card '+(low.length ? 'warn' : 'calm')}, h('b',null, done.length ? 'Average '+avg.toFixed(1)+' of 5 across '+done.length+' questions' : 'No answers scored yet'),
      low.length ? h('p',null,'Low score on an honesty question: '+low.map(q => '“'+q.q.slice(0,48)+'…”').join(', ')+'. Talk it over with the references before moving on.') : null));
    b.append(h('details',{class:'card about'}, h('summary',null,'Questions to avoid (legal in Wisconsin and federally)'), h('div',null, h('ul',null, AVOID.map(x => h('li',null,x))),
      h('p',{class:'src'},'Sources: ', h('a',{href:'https://dwd.wisconsin.gov/er/civil-rights/discrimination-employment/interview-questions',target:'_blank',rel:'noopener'},'Wisconsin DWD: fair hiring and interview questions'),' · ',h('a',{href:'https://www.dol.gov/agencies/whd/polygraph',target:'_blank',rel:'noopener'},'US DOL, Employee Polygraph Protection Act'),'. Not legal advice.'))));
  }

  function refs(b, a){
    b.append(h('div',{class:'card soft'}, h('b',null,'Tips'), h('ul',null, h('li',null,'Ask for past supervisors, not friends or family.'), h('li',null,'Look up the business’s main number yourself rather than calling a cell number the applicant gives.'), h('li',null,'Two good references is the goal.'))));
    b.append(h('div',{class:'card'}, h('h2',null,'What to ask'), h('ol',null, REF_QS.map(q => h('li',null,q)))));
    a.refs.forEach((r,i) => b.append(h('div',{class:'card grid'},
      h('div',{class:'grid g2'}, h('label',{class:'f'},'Who (name and business)', h('input',{type:'text',value:r.who,onchange:e=>{ r.who = e.target.value; A.save(); }})),
        h('label',{class:'f'},'Would they hire again?', h('select',{onchange:e=>{ r.again = e.target.value; A.save(); }}, ['','Yes','Careful answer or no comment','No'].map(x => h('option',{selected:x===r.again},x))))),
      h('label',{class:'f'},'What they said', h('textarea',{rows:'3',onchange:e=>{ r.notes = e.target.value; A.save(); }}, r.notes||'')),
      h('button',{class:'btn quiet sm',type:'button',onclick:()=>{ a.refs.splice(i,1); A.save(); A.route(); }},'Remove'))));
    b.append(h('div',{class:'row'}, h('button',{class:'btn ghost',type:'button',onclick:()=>{ a.refs.push({who:'',again:'',notes:''}); setStage(a,'refs'); A.save(); A.route(); }},'Add a reference call')));
  }

  const CHECKS = [
    {id:'tell', t:'Tell the applicant you check public records and references for every hire.', d:'Good applicants appreciate it. Ask if there is anything they want to explain first.'},
    {id:'ccap', t:'Search Wisconsin court records (CCAP). Free.', d:'Search their full name and birth year. CCAP shows charges, including ones that were dismissed, so read the outcome of each case.', link:['https://wcca.wicourts.gov/','Open CCAP']},
    {id:'worcs', t:'Run a Wisconsin DOJ record check (WORCS). Small fee per name.', d:'Shows Wisconsin arrests and convictions on file with the state.', link:['https://recordcheck.doj.wi.gov/','Open WORCS']},
    {id:'drive', t:'If they will drive for work: check their driving record.', d:'Ask them to bring a copy of their driver record, or order one with their written OK. Ask your insurance agent what they require.', link:['https://wisconsindot.gov/Pages/dmv/license-drvs/rcd-crsh-rpt/records.aspx','WisDOT driver records']},
    {id:'fcra', t:'Using a background-check company instead? Follow the FCRA steps.', d:'1) Give a written notice on its own page that you will get a report. 2) Get their signed OK. 3) If the report may change your mind, first send a “pre-adverse action” notice with a copy of the report and the “Summary of Your Rights”. 4) Wait several business days for them to respond. 5) Then send the final notice.', link:['https://www.ftc.gov/business-guidance/resources/using-consumer-reports-what-employers-need-know','FTC guide for employers']}
  ];
  function check(b, a){
    b.append(h('div',{class:'card warn'}, h('h2',null,'Wisconsin rule on records'), h('p',null,'Wisconsin’s Fair Employment Act says you may not turn someone down because of an arrest or conviction record, unless it is a pending charge or a conviction that is “substantially related” to the job.'),
      h('p',null,'For a job alone in clients’ homes, theft, burglary or fraud convictions are the kind often found substantially related. Look at what the offense was, how long ago, and how it connects to this job, and write your reason down.'),
      h('p',{class:'src'},'Source: Wis. Stat. 111.321, 111.335. ', h('a',{href:'https://dwd.wisconsin.gov/er/civil-rights/discrimination-employment/interview-questions',target:'_blank',rel:'noopener'},'DWD: fair hiring'),'. For a hard call, ask an employment attorney.')));
    a.bg = a.bg || {};
    b.append(h('div',{class:'card'}, h('h2',null,'Steps'), CHECKS.map(c => h('div',{class:'q'},
      h('label',{class:'checkrow'}, h('input',{type:'checkbox',checked:!!a.bg[c.id],onchange:e=>{ a.bg[c.id] = e.target.checked ? today() : ''; setStage(a,'check'); A.save(); A.route(); }}), h('span',null,c.t)),
      h('p',{class:'small muted'},c.d), c.link ? h('a',{href:c.link[0],target:'_blank',rel:'noopener',class:'small'},c.link[1]+' ↗') : null,
      a.bg[c.id] ? h('span',{class:'chip calm'},'Done '+fmtDate(a.bg[c.id])) : null))));
    b.append(h('div',{class:'card'}, h('label',{class:'f'},'What you found and how you weighed it (kept private)', h('textarea',{rows:'4',onchange:e=>{ a.bg.notes = e.target.value; A.save(); }}, a.bg.notes||''))));
  }

  const TRIAL = ['Followed the checklist without being reminded','Thorough: corners, baseboards, under things','Never touched cash, wallets, jewelry or mail','Careful with fragile things and chemicals','Friendly and calm with the client','Finished in about the planned time','Told you about anything broken or odd'];
  function trial(b, a){
    a.trial = a.trial || {};
    b.append(h('div',{class:'card soft'}, h('b',null,'A paid trial clean, beside you'), h('p',{class:'small'},'Book one or two real jobs where they work with you. Pay them for the hours. Trial work is still work under wage law, so it must be paid.')));
    b.append(h('div',{class:'card'}, TRIAL.map((t,i) => h('label',{class:'checkrow'}, h('input',{type:'checkbox',checked:!!a.trial[i],onchange:e=>{ a.trial[i] = e.target.checked; setStage(a,'trial'); A.save(); A.route(); }}), h('span',null,t))),
      h('p',{class:'small muted'}, TRIAL.filter((t,i) => a.trial[i]).length+' of '+TRIAL.length+' seen'),
      h('label',{class:'f'},'Notes', h('textarea',{rows:'3',onchange:e=>{ a.trial.notes = e.target.value; A.save(); }}, a.trial.notes||''))));
  }

  function decide(b, a){
    const sc = QUESTIONS.filter(q => a.scores[q.id] && a.scores[q.id].s), avg = sc.length ? (sc.reduce((t,q) => t + a.scores[q.id].s, 0)/sc.length).toFixed(1) : '—';
    const good = a.refs.filter(r => r.again === 'Yes').length, checks = CHECKS.filter(c => a.bg && a.bg[c.id]).length, tr = TRIAL.filter((t,i) => a.trial && a.trial[i]).length;
    b.append(h('div',{class:'card'}, h('h2',null,'Summary'), h('div',{class:'kv'},
      h('span',null,'Interview average'), h('b',null,avg),
      h('span',null,'References who would hire again'), h('b',null,good+' of '+a.refs.length),
      h('span',null,'Record check steps done'), h('b',null,checks+' of '+CHECKS.length),
      h('span',null,'Trial clean items seen'), h('b',null,tr+' of '+TRIAL.length))));
    b.append(h('div',{class:'card grid'}, h('label',{class:'f'},'Decision notes', h('textarea',{rows:'3',onchange:e=>{ a.notes = e.target.value; A.save(); }}, a.notes||'')),
      h('div',{class:'row'},
        h('button',{class:'btn',type:'button',onclick:()=>{ a.stage = 'offer'; A.save(); A.route(); }},'Make an offer'),
        h('button',{class:'btn ghost',type:'button',onclick:()=>{ a.stage = 'hired'; if (!S().team.some(m => m.app === a.id)) S().team.push({id:uid(), name:a.name, role:'cleaner', start:today(), app:a.id}); A.save(); A.fillSwitchers(); toast(a.name+' added to the team. They’ll be paired for 2 weeks.'); A.route(); }},'Hired: add to the team'),
        h('button',{class:'btn quiet',type:'button',onclick:()=>{ a.stage = 'notnow'; A.save(); A.route(); }},'Not moving forward'))),
      h('p',{class:'small muted'},'If a background-check company report was part of a “no”, send the FCRA notices first (Record check tab). Next: the first-hire paperwork in ', h('a',{href:'#/grow/firsthire'},'Growth guides'),'.'));
  }

  function hire(v){ const a = A.param() && S().apps.find(x => x.id === A.param()); if (a) detail(v, a); else list(v); }
  A.register({id:'hire', name:'Trusted hiring', what:'Applicant steps, character interview with what to listen for, reference script, Wisconsin record checks, paid trial clean and decision record.', tiers:['owner'],
    views:{hire:{t:'Hiring', ic:'🧑‍🤝‍🧑', render:hire}}});
})();
