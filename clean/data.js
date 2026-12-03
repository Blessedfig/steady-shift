// Steady Shift Clean: sample data and fixed lists. Every name and address here is made up.
// Dates in SEED are offsets from today (d:0 = today), so the try-it version always looks current.
window.APP_DATA = {
  TIMEZONE: 'America/Chicago',
  TIERS: [
    {id:'cleaner', name:'Cleaner'},
    {id:'lead',    name:'Team lead'},
    {id:'owner',   name:'Owner'}
  ],
  MODULES: {},
  FREQ: {weekly:'Every week', biweekly:'Every 2 weeks', monthly:'Every 4 weeks', once:'One time'},
  DAYS: ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],
  // Room and task presets the owner can start a home's checklist from.
  ROOMS: {
    'Kitchen': ['Counters and backsplash wiped','Sink and faucet scrubbed and shined','Stovetop and knobs cleaned','Outside of fridge, microwave and dishwasher wiped','Table and chairs wiped','Floor swept and mopped','Trash emptied, new bag in'],
    'Bathroom': ['Toilet inside, outside and base','Tub or shower scrubbed','Sink, counter and faucet','Mirror streak free','Towels straightened or replaced','Floor mopped','Trash emptied'],
    'Bedroom': ['Dust surfaces (leave papers and valuables where they are)','Make bed or change sheets if asked','Vacuum floor and under edges','Mirrors and glass'],
    'Living room': ['Dust surfaces, frames and electronics','Cushions fluffed and straightened','Vacuum floor and rugs','Glass and door handles'],
    'Entry and halls': ['Shoes and mats straightened','Floor vacuumed and mopped','Light switches and handles wiped'],
    'Laundry': ['Washer and dryer tops wiped','Lint trap cleared','Floor swept'],
    'Last walk-through': ['Lights off the way you found them','Windows and doors locked','Thermostat the way you found it','Key back or lockbox closed']
  },
  EXP_CATS: ['Cleaning supplies','Equipment (vacuums, mops)','Mileage and gas','Vehicle','Insurance: liability','Insurance: bond','Workers comp','Payroll','Payroll taxes','Background checks','Phone and software','Advertising','Training','Licenses and fees','Bank and card fees','Other'],
  SEED: {
    team: [
      {id:'t1', name:'You (owner)', role:'owner', phone:'', start:-900},
      {id:'t2', name:'Jordan (sample new hire)', role:'cleaner', phone:'', start:-10, newbie:true}
    ],
    homes: [
      {id:'h1', label:'Lakeview Dr home', area:'East side', freq:'weekly', day:1, time:'09:00', hrs:2.5, price:120, cleaners:1,
        entry:'Lockbox on back door. Code is given by the office on the day.', pets:'One friendly dog. Keep the gate closed.',
        valuables:'Client keeps cash and a wallet on the kitchen desk. Clean around them. Do not move them.',
        likes:'Unscented products in the bedroom. Shoes off inside.', avoid:'Do not wipe the piano keys.',
        rooms:['Kitchen','Bathroom','Bathroom','Bedroom','Living room','Last walk-through'], extra:[]},
      {id:'h2', label:'Maple St home', area:'Downtown', freq:'biweekly', day:3, time:'13:00', hrs:3, price:150, cleaners:1,
        entry:'Client is home and lets you in.', pets:'Two cats. Do not let them outside.',
        valuables:'Jewelry on the bathroom counter most weeks. Leave it in place and wipe around it.',
        likes:'Sheets changed every visit (clean set in hall closet).', avoid:'No bleach anywhere.',
        rooms:['Kitchen','Bathroom','Bedroom','Bedroom','Living room','Laundry','Last walk-through'], extra:['Change sheets in main bedroom']},
      {id:'h3', label:'Rib Mountain cabin (rental turnover)', area:'Rib Mountain', freq:'monthly', day:5, time:'10:00', hrs:4, price:210, cleaners:2,
        entry:'Garage keypad. Code is given by the office on the day.', pets:'None.',
        valuables:'Guests sometimes leave items. Put anything found in the labeled bin by the door and note it.',
        likes:'Restock toilet paper and dish soap from the supply closet.', avoid:'',
        rooms:['Entry and halls','Kitchen','Bathroom','Bedroom','Bedroom','Living room','Last walk-through'], extra:['Restock supplies','Start a load of towels']}
    ],
    jobs: [
      {id:'j1', home:'h1', d:0, time:'09:00', who:['t1','t2']},
      {id:'j2', home:'h2', d:0, time:'13:00', who:['t1']},
      {id:'j3', home:'h3', d:2, time:'10:00', who:['t1','t2']},
      {id:'j4', home:'h1', d:7, time:'09:00', who:['t2','t1']},
      {id:'j5', home:'h2', d:-5, time:'13:00', who:['t1'], status:'done', note:'All rooms done. Client asked for the oven next time.'}
    ],
    keys: [
      {id:'k1', home:'h1', kind:'Lockbox code', holder:'office', changed:-60, note:'Client changes the code when asked.'},
      {id:'k2', home:'h2', kind:'Spare key', holder:'t1', changed:-200, note:'Key tag shows a number only, never the address.'},
      {id:'k3', home:'h3', kind:'Garage keypad code', holder:'office', changed:-30, note:''}
    ],
    apps: [
      {id:'a1', name:'Sample applicant A', applied:-6, stage:'interview', source:'Referral from a client', notes:'Cleaned for a hotel 2 years. Has own car.', scores:{}, refs:[], bg:{}},
      {id:'a2', name:'Sample applicant B', applied:-2, stage:'applied', source:'Facebook post', notes:'', scores:{}, refs:[], bg:{}}
    ],
    exp: [
      {d:-2, cat:'Cleaning supplies', amt:86.40, note:'Restock (sample)', w:true},
      {d:-1, cat:'Insurance: liability', amt:74.00, note:'Monthly (sample)', w:true},
      {d:0, cat:'Mileage and gas', amt:52.10, note:'(sample)', w:true},
      {d:-12, cat:'Phone and software', amt:35.00, note:'(sample)', w:true}
    ],
    cost: {wage:17, payHrs:25, fica:7.65, futa:0.6, sui:3.05, wc:4.0, mile:0.725, milesPerJob:12, suppliesPerJob:5, insMonth:120, otherMonth:60, jobsMonth:40, setAside:25},
    asks: [
      {id:'q1', who:'t2', t:-1, q:'The client at Lakeview left a note asking us to clean inside the fridge. Do we do that?', a:'Yes, as an add-on. Tell them it is $25 and I will add it to the bill. Write it in the visit note.'}
    ],
    ourway: [
      {t:'Arriving', steps:['Park on the street, not the driveway, unless the client says otherwise.','Knock even if you have a key or code. Say "Hi, it is (name) from the cleaning team."','Tap Arrived in the app so the time is saved.']},
      {t:'Money, wallets and jewelry', steps:['Never move cash, wallets, cards, jewelry, pills or mail. Clean around them.','If something is in the way, ask the client or the office. Do not pick it up.','If you find money or jewelry somewhere odd (under a cushion, in the vacuum), leave it in plain sight on the nearest counter and write it in the visit note right away.']},
      {t:'Products and safety', steps:['Never mix bleach with ammonia or with acids (vinegar, toilet bowl cleaner).','Gloves on for bathrooms and chemicals. Open a window when you use strong cleaners.','Read the label first. The safety sheets for every product we use are in the supply bag.']},
      {t:'Top to bottom, dry to wet', steps:['Dust high things first, then counters, then floors last.','Dry work (dusting, vacuuming) before wet work (wiping, mopping).','Work around the room in one direction so nothing is missed.']},
      {t:'Before you leave', steps:['Do the Last walk-through list.','Tap Finish and answer the three trust questions honestly. "Something to report" is never a bad thing.','Return the key or close the lockbox, and lock the door.']}
    ]
  }
};
