// True costs: what each clean really costs and earns, what a hire really costs, and an expense log tagged for write-offs.
// Rates are editable estimates. Not tax advice: confirm with your tax preparer.
(function(){
  const A = window.SSApp; if (!A) return;
  const {h, head, money, money0, toast, fmtDate, today, isoDay} = A;
  const D = A.D, S = () => A.state();
  const C = () => S().cost;

  // Payroll burden as a share of wages (approximate: FUTA and Wisconsin UI apply only to the first part of each person's yearly wages).
  const burdenPct = () => (C().fica + C().futa + C().sui + C().wc) / 100;
  function jobCost(hm){
    const c = C(), people = Math.max(1, hm.cleaners || 1);
    const labor = (hm.hrs || 0) * c.wage * (1 + burdenPct());
    const miles = c.milesPerJob * c.mile * people;
    const supplies = c.suppliesPerJob;
    const overhead = c.jobsMonth > 0 ? (c.insMonth + c.otherMonth) / c.jobsMonth : 0;
    const total = labor + miles + supplies + overhead;
    return {labor, miles, supplies, overhead, total, profit:(hm.price||0) - total, margin: hm.price ? ((hm.price - total) / hm.price) : 0};
  }

  function num(obj, k, label, step, hint){
    return h('label',{class:'f'}, label, h('input',{type:'number',step:step||'0.01',min:'0',value:String(obj[k]),onchange:e=>{ obj[k] = +e.target.value || 0; A.save(); A.route(); }}), hint ? h('span',{class:'src'},hint) : null);
  }

  function costs(v){
    v.append(head('Money', 'What each clean really costs', 'Price minus pay, payroll taxes, workers’ comp, mileage, supplies and a share of insurance and bills. Change any number to match your real ones.'));
    const rows = S().homes.map(hm => ({hm, c:jobCost(hm)}));
    v.append(h('div',{class:'card'}, h('div',{class:'tablewrap',tabindex:'0',role:'region','aria-label':'Cost per clean'},
      h('table',{class:'t'}, h('thead',null,h('tr',null, ['Home','Price','Labor + taxes','Mileage','Supplies','Overhead share','True cost','Left over'].map(t => h('th',null,t)))),
        h('tbody',null, rows.map(({hm,c}) => h('tr',null, h('td',null,h('b',null,hm.label), h('div',{class:'small muted'},hm.hrs+' hr · '+(hm.cleaners||1)+' cleaner'+((hm.cleaners||1)>1?'s':''))),
          h('td',null,money(hm.price||0)), h('td',null,money(c.labor)), h('td',null,money(c.miles)), h('td',null,money(c.supplies)), h('td',null,money(c.overhead)), h('td',null,h('b',null,money(c.total))),
          h('td',null, h('span',{class:'chip '+(c.margin >= .25 ? 'calm' : c.margin >= .1 ? 'amber' : 'red')}, money(c.profit)+' ('+Math.round(c.margin*100)+'%)'))))))),
      h('p',{class:'small muted'},'Labor is counted even when you clean yourself, because your time has a price. Green means 25% or more left over, amber 10 to 25%, red under 10%.')));
    const low = rows.filter(r => r.c.margin < .15);
    if (low.length) v.append(h('div',{class:'card warn'}, h('b',null,'Price check'), low.map(({hm,c}) => h('p',null, hm.label+': to keep 25% you would charge about '+money0(Math.ceil(c.total/0.75/5)*5)+' per clean (now '+money0(hm.price||0)+').'))));

    const c = C();
    v.append(h('div',{class:'card grid'}, h('h2',null,'Your numbers'),
      h('div',{class:'grid g3'}, num(c,'wage','Pay per hour ($)'), num(c,'milesPerJob','Miles driven per job','1'), num(c,'mile','Mileage rate ($ per mile)','0.005','IRS 2026 business rate: $0.725'),
        num(c,'suppliesPerJob','Supplies per clean ($)'), num(c,'insMonth','Insurance and bond per month ($)','1'), num(c,'otherMonth','Phone, software, other per month ($)','1'),
        num(c,'jobsMonth','Cleans per month','1')),
      h('details',{class:'about'}, h('summary',null,'Payroll tax and workers’ comp rates'), h('div',{class:'grid g2'},
        num(c,'fica','Social Security + Medicare (employer %)','0.01','7.65% of wages'),
        num(c,'futa','Federal unemployment (FUTA %)','0.1','Usually 0.6% on the first $7,000 per worker per year'),
        num(c,'sui','Wisconsin unemployment (%)','0.01','New employers are about 3%. Use the rate on your DWD notice. Applies to the first $14,000 per worker.'),
        num(c,'wc','Workers’ comp (% of wages)','0.1','Ask your agent for a quote for the janitorial class code. Cleaning rates vary.')))));
    v.append(h('p',{class:'src'},'Sources: ', h('a',{href:'https://www.irs.gov/newsroom/irs-sets-2026-business-standard-mileage-rate-at-725-cents-per-mile-up-25-cents',target:'_blank',rel:'noopener'},'IRS 2026 mileage rate'),' · ',
      h('a',{href:'https://www.dwd.wisconsin.gov/uitax/financing/summary/',target:'_blank',rel:'noopener'},'Wisconsin DWD unemployment tax'),' · ',
      h('a',{href:'https://dwd.wisconsin.gov/dwd/publications/wc/wkc-13328-p.htm',target:'_blank',rel:'noopener'},'Wisconsin workers’ comp rules'),'. Estimates only, not tax advice.'));
  }

  // ---------- What a hire really costs ----------
  function hirecost(v){
    v.append(head('Money', 'What a new hire really costs', 'Before you hire, see the full cost per week and per year, and how many extra cleans pay for it.'));
    const c = C(), wk = c.payHrs * c.wage, yr = wk * 52;
    const fica = yr * c.fica/100, futa = Math.min(yr, 7000) * c.futa/100, sui = Math.min(yr, 14000) * c.sui/100, wc = yr * c.wc/100;
    const mileage = c.payHrs > 0 ? (c.payHrs / 3) * 52 * c.milesPerJob * c.mile : 0; // about one job per 3 paid hours
    const total = yr + fica + futa + sui + wc + mileage;
    const avgPrice = S().homes.length ? S().homes.reduce((t,x) => t + (x.price||0), 0) / S().homes.length : 0;
    const avgCost = S().homes.length ? S().homes.reduce((t,x) => t + jobCost(x).total - jobCost(x).labor, 0) / S().homes.length : 0;
    v.append(h('div',{class:'card grid'}, h('div',{class:'grid g2'}, num(c,'wage','Pay per hour ($)'), num(c,'payHrs','Hours per week','1'))));
    v.append(h('div',{class:'grid g3'},
      h('div',{class:'card stat'}, h('b',null,money0(total/52)), h('span',null,'true cost per week')),
      h('div',{class:'card stat'}, h('b',null,money0(total)), h('span',null,'true cost per year')),
      h('div',{class:'card stat good'}, h('b',null, avgPrice > avgCost ? String(Math.ceil((total/52) / Math.max(1, avgPrice - avgCost))) : '—'), h('span',null,'cleans a week at your average price to cover it'))));
    v.append(h('div',{class:'card'}, h('h2',null,'Where it goes (per year)'), h('div',{class:'kv'},
      h('span',null,'Wages ('+c.payHrs+' hr × '+money(c.wage)+' × 52)'), h('span',null,money0(yr)),
      h('span',null,'Social Security and Medicare (your half)'), h('span',null,money0(fica)),
      h('span',null,'Federal unemployment (FUTA)'), h('span',null,money0(futa)),
      h('span',null,'Wisconsin unemployment'), h('span',null,money0(sui)),
      h('span',null,'Workers’ comp (estimate)'), h('span',null,money0(wc)),
      h('span',null,'Mileage between jobs, if you pay it'), h('span',null,money0(mileage)),
      h('span',{class:'tot'},'Total'), h('span',{class:'tot'},money0(total))),
      h('p',{class:'small muted'},'Not counted: a background check, a payroll service (often $40 to $80 a month), uniforms, and your training time. Workers’ comp becomes required the quarter you pay $500 or more in wages.')));
    v.append(h('div',{class:'card soft'}, h('h2',null,'The upside'), h('p',null,'Each hour your new person cleans is an hour you can spend on sales, quotes, the car lot, or rest. If they free up even 10 of your hours a week, put a value on that time too.')));
  }

  // ---------- Expenses and write-offs ----------
  function expenses(v){
    v.append(head('Money', 'Costs as they come in', 'Log a cost the day you pay it. Tag what is a business write-off, and your tax preparer gets a clean list.'));
    const ex = S().exp, ym = today().slice(0,7);
    const f = h('form',{class:'card grid'},
      h('div',{class:'grid g2'}, h('label',{class:'f'},'Date', h('input',{type:'date',name:'date',value:today(),required:true})),
        h('label',{class:'f'},'Category', h('select',{name:'cat'}, D.EXP_CATS.map(c => h('option',null,c))))),
      h('div',{class:'grid g2'}, h('label',{class:'f'},'Amount ($)', h('input',{type:'number',name:'amt',step:'0.01',min:'0',required:true})), h('label',{class:'f'},'Note', h('input',{type:'text',name:'note',maxlength:'120'}))),
      h('label',{class:'checkrow'}, h('input',{type:'checkbox',name:'w',checked:true}), 'Business expense (likely a write-off)'),
      h('button',{class:'btn',type:'submit'},'Add cost'));
    f.addEventListener('submit', e => { e.preventDefault(); const fd = new FormData(f); ex.push({date:fd.get('date'), cat:fd.get('cat'), amt:+fd.get('amt'), note:String(fd.get('note')||''), w:!!fd.get('w')}); A.save(); toast('Saved'); A.route(); });
    v.append(f);
    const month = ex.filter(x => x.date.startsWith(ym)), spent = month.reduce((t,x) => t + x.amt, 0);
    const earned = S().jobs.filter(j => j.status === 'done' && j.date.startsWith(ym)).reduce((t,j) => t + (A.home(j.home).price||0), 0);
    const left = earned - spent, set = Math.max(0, left) * C().setAside/100;
    v.append(h('div',{class:'grid g3'},
      h('div',{class:'card stat good'}, h('b',null,money0(earned)), h('span',null,'earned from finished cleans this month')),
      h('div',{class:'card stat warnc'}, h('b',null,money0(spent)), h('span',null,'costs logged this month')),
      h('div',{class:'card stat'}, h('b',null,money0(set)), h('span',null,'to set aside for taxes ('+C().setAside+'% of what’s left)'))));
    v.append(h('div',{class:'row'}, num(C(),'setAside','Tax set-aside % (ask your preparer)','1')));
    const byCat = {}; month.forEach(x => byCat[x.cat] = (byCat[x.cat]||0) + x.amt);
    const max = Math.max(1, ...Object.values(byCat));
    v.append(h('div',{class:'card'}, h('h2',null,'This month by category'), Object.keys(byCat).length ? Object.entries(byCat).sort((a,b)=>b[1]-a[1]).map(([c,a]) => h('div',{class:'grid',style:'gap:.25rem'}, h('div',{class:'row',style:'justify-content:space-between'}, h('span',null,c), h('b',null,money(a))), h('div',{class:'bar'}, h('i',{style:'width:'+Math.round(100*a/max)+'%'})))) : h('p',{class:'muted'},'Nothing logged this month yet.')));
    const recent = ex.slice().sort((a,b) => b.date.localeCompare(a.date)).slice(0,25);
    v.append(h('div',{class:'card'}, h('h2',null,'Recent'), h('div',{class:'list'}, recent.map(x => h('div',{class:'item'}, h('b',null,money(x.amt)+' · '+x.cat), h('div',{class:'meta'}, h('span',null,fmtDate(x.date)), x.note ? h('span',null,x.note) : null, x.w ? h('span',{class:'chip calm'},'write-off') : h('span',{class:'chip grey'},'personal or unsure'))))),
      h('button',{class:'btn quiet sm',type:'button',onclick:()=>A.download('cleaning-costs-'+isoDay(new Date())+'.csv','text/csv',A.toCsv([['Date','Category','Amount','Write-off','Note'], ...ex.map(x => [x.date,x.cat,x.amt.toFixed(2),x.w?'yes':'no',x.note])]))},'Download for your tax preparer (.csv)')));
    v.append(h('div',{class:'card soft'}, h('h2',null,'Common write-offs for a cleaning business'), h('ul',null,
      h('li',null,'Supplies and equipment: products, vacuums, mops, gloves, uniforms with your logo.'),
      h('li',null,'Driving between jobs: either the IRS mileage rate (72.5¢ a mile in 2026) or actual car costs. Keep a mileage log either way.'),
      h('li',null,'Insurance, bond, workers’ comp, background checks, payroll taxes and wages.'),
      h('li',null,'Phone and software used for the business, advertising, training, bank and card fees.')),
      h('p',{class:'src'},'Not tax advice. Your tax preparer decides what fits your situation. ', h('a',{href:'https://www.irs.gov/businesses/small-businesses-self-employed/deducting-business-expenses',target:'_blank',rel:'noopener'},'IRS: deducting business expenses'))));
  }

  A.register({id:'money', name:'True costs', what:'Real cost and profit per clean, what a hire really costs, and a cost log tagged for write-offs with a CSV for your tax preparer.', tiers:['owner'],
    views:{costs:{t:'True cost per clean', ic:'💵', render:costs}, hirecost:{t:'Cost of a hire', ic:'🧮', render:hirecost}, expenses:{t:'Costs and write-offs', ic:'🧾', render:expenses}}});
  A.ownerHooks.push(v => {
    const ym = today().slice(0,7), earned = S().jobs.filter(j => j.status === 'done' && j.date.startsWith(ym)).reduce((t,j) => t + (A.home(j.home).price||0), 0);
    const spent = S().exp.filter(x => x.date.startsWith(ym)).reduce((t,x) => t + x.amt, 0);
    v.append(h('a',{class:'card',href:'#/expenses',style:'text-decoration:none;color:inherit'}, h('h2',null,'This month so far'), h('div',{class:'kv'}, h('span',null,'Earned from finished cleans'), h('b',null,money0(earned)), h('span',null,'Costs logged'), h('b',null,money0(spent)), h('span',{class:'tot'},'Left over'), h('b',{class:'tot'},money0(earned-spent)))));
  });
  window.SSMoney = {jobCost};
})();
