// Growth guides: plain walk-throughs for the big steps (first hire, insurance, loans vs cash, space, prices, which rules apply).
// Wisconsin first. Each step can be checked off. Items marked (verify) are our best reading; confirm with the agency named.
(function(){
  const A = window.SSApp; if (!A) return;
  const {h, head} = A;
  const S = () => A.state();
  const L = (href, t) => ({href, t});

  const GUIDES = [
    {id:'firsthire', ic:'🙋', t:'Your first employee (Wisconsin)', lede:'Do these in order and the first paycheck will be clean and legal.', steps:[
      ['Employee or contractor?','If you set the schedule, train them, supply the products and they clean your clients’ homes under your name, they are almost always an employee, not a 1099 contractor. Getting this wrong brings back taxes and penalties.', L('https://www.irs.gov/businesses/small-businesses-self-employed/independent-contractor-self-employed-or-employee','IRS: contractor or employee')],
      ['Get a federal EIN (if you don’t have one)','Free, online, a few minutes.', L('https://www.irs.gov/businesses/small-businesses-self-employed/get-an-employer-identification-number','IRS: get an EIN')],
      ['Register for Wisconsin withholding','So you can hold back and send Wisconsin income tax from paychecks.', L('https://www.revenue.wi.gov/Pages/Withholding/home.aspx','Wisconsin DOR withholding')],
      ['Open a Wisconsin unemployment insurance account','Through DWD. New employers pay about 3% on the first $14,000 of each worker’s wages each year (use the rate DWD sends you).', L('https://www.dwd.wisconsin.gov/uitax/financing/summary/','DWD unemployment tax')],
      ['Get workers’ comp before the first paycheck','Required once you have 3 or more employees, or pay $500 or more in wages in a quarter. Most owners start it on day one so an injury in week one is covered.', L('https://dwd.wisconsin.gov/dwd/publications/wc/wkc-13328-p.htm','DWD: who must carry workers’ comp')],
      ['First-day paperwork','Form I-9 (finish within 3 business days of the start date), federal W-4, and Wisconsin WT-4.', L('https://www.uscis.gov/i-9','USCIS: Form I-9')],
      ['Report the new hire within 20 days','Wisconsin new hire reporting goes to DWD. It is quick and online.', L('https://www.dwd.wisconsin.gov/uinh/','DWD new hire reporting')],
      ['Pay rules to know','Minimum wage is $7.25 an hour (Wisconsin and federal). Overtime is 1.5× after 40 hours in a week. Drive time between clients during the workday is paid work time, so plan it into prices. (verify)', L('https://www.dol.gov/agencies/whd/fact-sheets/22-flsa-hours-worked','US DOL: hours worked, including travel')],
      ['Pick a payroll method','A payroll service files the tax deposits, quarterly reports and W-2s for you. Usually worth it from the first hire.'],
      ['Hand them your house rules on day one','Valuables, keys, breakage, phones. Have them sign it. The Trust plan page has a ready list.', L('#/trust','Open the Trust plan')],
      ['Plan two weeks of paired jobs','They work beside you or a trained partner. The schedule warns you if they’re booked alone.', L('#/schedule','Open the Schedule')]
    ]},
    {id:'insurance', ic:'🛡️', t:'Insurance a cleaning business needs', lede:'What each kind is for, and the questions to ask your agent so there are no surprises later.', steps:[
      ['General liability','Covers damage your work causes to a client’s home or belongings, and injuries to others. Ask: “Does it cover damage to property we are working on?” Some policies leave this out (the “care, custody or control” exclusion).'],
      ['Janitorial bond (employee dishonesty)','Pays the client back if an employee is found to have stolen. Ask: “Does a claim need a conviction, or just proof?” Clients often ask if you’re bonded.'],
      ['Workers’ comp','For your employees’ on-the-job injuries. Required in Wisconsin once you meet the employee or $500-per-quarter wage rule.', L('https://dwd.wisconsin.gov/dwd/publications/wc/wkc-13328-p.htm','DWD workers’ comp rules')],
      ['Car insurance for work driving','Your personal policy may not cover business use. Ask about business use, and “hired and non-owned auto” if employees drive their own cars to jobs.'],
      ['Equipment','Covers vacuums and supplies if stolen from the car or damaged.'],
      ['Get 3 quotes and read the exclusions','Ask each agent for the same coverages and limits so you can compare. Ask about paying yearly for a discount, and bundling with the car lot’s policies.']
    ]},
    {id:'funding', ic:'🏦', t:'Paying for growth: cash, loan or investor', lede:'When you’re thinking about a hire, a van or a location, see the trade-offs side by side.', steps:[
      ['Know your number first','Use Cost of a hire and True cost per clean to see exactly what the step costs per month, and how many cleans pay for it.', L('#/hirecost','Open Cost of a hire')],
      ['Keep a cushion','Aim for about 3 months of payroll and bills set aside before taking on a new monthly cost.'],
      ['Savings (cash)','No interest and no paperwork. The risk is your own money, and it leaves less for emergencies.'],
      ['Business line of credit','Pay interest only on what you use. Good for slow months and uneven cash flow. Open it before you need it.'],
      ['SBA microloan or 7(a) loan','Through local lenders, backed by the SBA. Microloans go up to $50,000. Expect to show a simple plan and your numbers.', L('https://www.sba.gov/funding-programs/loans','SBA loans')],
      ['Home equity','Usually a lower rate, but your house backs the loan. Use only for things that clearly pay back.'],
      ['An investor or partner','No monthly payment, but you give up a share of profit and some control. Put every term in writing with a lawyer.'],
      ['Get free advice','Wisconsin SBDC offers free one-on-one business advising, including loan prep.', L('https://wisconsinsbdc.org/','Wisconsin SBDC')]
    ]},
    {id:'space', ic:'🏢', t:'Working from home vs renting a space', lede:'Most cleaning businesses start from home. Here’s when a space starts to make sense.', steps:[
      ['From home first','Supplies in a garage or closet, team meets at the first job. Lowest cost. Check with your city whether a home business needs a permit.'],
      ['Signs it’s time for a space','Several cleaners picking up supplies daily, laundry for rags and mop heads, no room at home, or you want an office for clients.'],
      ['Renting: questions to ask','Lease length, rent increases, extra fees (taxes, upkeep), who fixes what, and whether you must sign a personal guarantee.'],
      ['Owning: when it fits','Steady cash flow, plans to stay 7 to 10 years, and a down payment that doesn’t empty your cushion. A lender may want 2 years of business history.'],
      ['Update your insurance','A space needs its own property and liability coverage.']
    ]},
    {id:'pricing', ic:'🏷️', t:'Setting and raising prices', lede:'Price from your true cost, not from what the cheapest competitor charges.', steps:[
      ['Start from true cost','Open True cost per clean and aim for 25 to 35% left over after every cost, including your own time.', L('#/costs','Open True cost per clean')],
      ['Flat price per home','Clients like knowing the price. Set it from the hours a home really takes, and charge add-ons (inside fridge, oven, windows) separately.'],
      ['Raise prices once a year','Give 30 days’ notice in a short, warm message: “To keep paying our team well and using quality products, our rate for your home will be $__ starting __. Thank you for trusting us.”'],
      ['Charge for the first deep clean','First visits take longer. Price them separately so your regular rate stays fair.']
    ]},
    {id:'rules', ic:'⚖️', t:'City, county, state, federal: who sets which rules', lede:'Which level of government covers what, so you know who to call.', steps:[
      ['City or village','Home business permits and zoning, and any local business license. Call your city clerk.'],
      ['State of Wisconsin','Business registration, Wisconsin withholding and unemployment tax, workers’ comp, new hire reporting, fair hiring (including arrest and conviction rules). Ask the Department of Revenue whether any of your services are taxable.', L('https://www.revenue.wi.gov/','Wisconsin DOR')],
      ['Federal','EIN and payroll taxes (IRS), minimum wage, overtime and paid travel time (US DOL), Form I-9, product safety labels and data sheets (OSHA), and the FCRA when you use a background-check company.', L('https://www.osha.gov/hazcom','OSHA hazard communication')],
      ['When rules disagree','The stricter rule usually wins for the employer. Write down which rule you followed and why, and ask the agency when unsure.']
    ]}
  ];

  function grow(v){
    const g = GUIDES.find(x => x.id === A.param());
    if (!g){
      v.append(head('Grow', 'Growth guides', 'Plain walk-throughs for the big steps, so you learn it once instead of the hard way.'));
      v.append(h('div',{class:'grid g2'}, GUIDES.map(x => { const d = S().guides[x.id] || {}, n = x.steps.filter((s,i) => d[i]).length;
        return h('a',{class:'tile',href:'#/grow/'+x.id}, h('span',{class:'ic','aria-hidden':'true'},x.ic), h('b',null,x.t), h('span',null,x.lede), h('span',null,n+' of '+x.steps.length+' done')); })));
      v.append(h('p',{class:'src'},'Wisconsin first. Not legal, tax or insurance advice. Items marked (verify) are our best reading; confirm with the agency named.'));
      return;
    }
    const d = (S().guides[g.id] = S().guides[g.id] || {});
    v.append(h('a',{href:'#/grow',class:'small'},'‹ All guides'), head('Grow', g.t, g.lede));
    const n = g.steps.filter((s,i) => d[i]).length;
    v.append(h('div',{class:'bar calm',role:'img','aria-label':n+' of '+g.steps.length+' steps done'}, h('i',{style:'width:'+Math.round(100*n/g.steps.length)+'%'})));
    v.append(h('div',{class:'card'}, g.steps.map(([t,body,link],i) => h('div',{class:'q'},
      h('label',{class:'checkrow'+(d[i]?' done':'')}, h('input',{type:'checkbox',checked:!!d[i],onchange:e=>{ d[i] = e.target.checked; A.save(); A.route(); }}), h('span',null,t)),
      h('p',{class:'small'},body),
      link ? h('a',Object.assign({href:link.href,class:'small'}, link.href.startsWith('#') ? {} : {target:'_blank',rel:'noopener'}), link.t+(link.href.startsWith('#') ? ' ›' : ' ↗')) : null))));
    v.append(h('p',{class:'src'},'Checked on December 3, 2026. Not legal, tax or insurance advice.'));
  }

  A.register({id:'grow', name:'Growth guides', what:'First hire, insurance, cash vs loans vs investors, home vs rented space, pricing, and which level of government covers what.', tiers:['owner'],
    views:{grow:{t:'Growth guides', ic:'🌱', render:grow}}});
})();
