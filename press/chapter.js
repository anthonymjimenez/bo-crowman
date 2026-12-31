// Numbered cues match the expanded manuscript. Only serializable beats enter the queue.
function tea(sunday) {
  return [
    cue('six_ten', 0.77),
    bg(sunday ? 'u18' : 't11'),
    ask(
      opt(label('answer.01'), fx('hand' + g.day, 'hand'), bg('t11'), hold('Hold on', 'hand', 1.9)),
      opt(label('answer.02'), fx('hand' + g.day, 'cup'), bg('u18'), hold('Keep it steady', 'cup', 1.9)),
    ),
  ];
}
const clickBack = () => cmd('clicks', { action: 'Click back twice' });
function visit(who, key, start) {
  return [bg(key), start, share(who)];
}
function arrival(day) {
  return [call('date', day), newDay(day), call('begin', day)];
}
const actions = {
  date(day) {
    g.day = day;
    g.bg = '';
    g.loc = 'row';
    g.x = 1250;
    g.facing = -1;
  },
  begin(day) {
    if (day === 0) add(music('The Round'), move('row', 956, -1));
    if (day === 1)
      add(
        bg('f18'),
        hold('Rock the tray', 'first', 1.25),
        call('process'),
        cmd('proof'),
        move('row', 1590, -1),
      );
    if (day === 2) add(move('row', 3250));
    if (day === 3)
      add(
        bg('u01'),
        hold('Rock the tray', 'develop', 3.5, 'u03'),
        call('process'),
        still('u03', 'Lift frame twelve out', 'developed'),
        music('Frame Twelve'),
        cmd('proof'),
        move('row', 1590),
      );
  },
  process() {
    develop();
    if (g.day === 1 && g.film < 8) g.film = 12;
    if (g.day === 3) {
      g.layout[0] = g.shots.find((p) => p.id === 'march').uid;
      g.layout[6] = g.layout[0];
      g.layout[7] = f().newView;
    }
  },
  delivery(who, n) {
    f()[who] = true;
    g.job += n;
    sound('coins');
    note(n + ' Marks   /   ' + g.job + ' earned today');
    if (!f().met)
      add(
        fx('met'),
        bg('t06'),
        24,
        ask(
          opt(label('answer.03'), call('pose', 0)),
          opt(label('answer.04'), call('pose', 1)),
          opt(label('answer.05'), call('pose', 2)),
        ),
        ...span(26, 30),
      );
  },
  pose(n) {
    sound('camera_shutter', 0.6);
    flash = now + 0.2;
    addPhoto('bo', { pose: n });
    add(still('t06', 'Lower the bag', 'portrait'));
  },
  notice() {
    g.due = 120;
    f().letter = true;
  },
  walk() {
    f().stroll = 0;
    g.facing = -1;
    add(move('stroll', 2930, -1), 84, 85, 86, 87);
  },
  gate() {
    add(
      music(),
      bg('t23'),
      104,
      105,
      106,
      still('t23', 'Wait', 'light', 1.6),
      108,
      110,
      still('t24', 'Watch the taillights', 'car', 1.5),
      ...span(112, 116),
      bg('t25'),
      119,
      120,
      cue('VOX_mags_clicks_far'),
      clickBack(),
      122,
      hold('Follow her voice', 'lobby', 1.5, 't26'),
      bg('t26'),
      124,
      125,
      move('hotel', 174),
    );
  },
  roomShot() {
    add(bg('t26'), camera('room', true), move('hotel', 409));
  },
  leaveHotel() {
    add(
      bg('t38'),
      ...span(150, 153),
      cue('collapse', 0.52),
      still('t39', 'Watch the birds', 'collapse', 2.55),
      bg('t40'),
      155,
      still('t40', 'Wait for the dust', 'dust', 1.5),
      157,
      158,
      still('t40', 'Look at her', 'wait', 1.4),
      ...span(160, 164),
      g.film < 8 ? 'allroll' : 165,
      g.film < 8 && 'busline',
      166,
      167,
      still('t41', 'Go home'),
      arrival(1),
    );
  },
  laundry() {
    add(
      bg('f06'),
      180,
      181,
      182,
      bg('f07'),
      184,
      share('Customer', true, 'hotel'),
      bg('f08'),
      186,
      hold('Pass it down', 'pass', 1, 'f09'),
      bg('f09'),
      'first',
      share('Customer', true, 'next'),
      hold('Pass the next one', 'pass', 0.85),
      189,
      190,
      'pipwage',
      cue('coins'),
      fx('rags'),
    );
  },
  union() {
    add(
      still('f12', 'Go inside'),
      bg('f13'),
      207,
      208,
      209,
      still('f14', 'Hold the flyer'),
      bg('f13'),
      212,
      bg('f15'),
      213,
      214,
      215,
      still('f15', 'Turn back at the door'),
      bg('f13'),
      218,
      219,
      220,
      bg('f16'),
      share('Kit', true, 'hotel'),
      hold('Lay the prints out', 'prints', 0.9),
      222,
      223,
      224,
      225,
      227,
      228,
      229,
      230,
      fx('kit'),
      move('row', 3450, -1),
    );
  },
  offer() {
    f().help = true;
    g.pocket += 10;
    sound('coins');
    note('Ten Marks for the radiator');
  },
  yard() {
    add(
      bg('s01'),
      236,
      237,
      238,
      239,
      still('s01', 'Let him finish the step', 'mop', 1),
      241,
      242,
      bg('s02'),
      244,
      ask(
        opt(label('answer.06'), hold('Carry it to the van', 'carry', 1.65), call('offer'), 248),
        opt(label('answer.07'), 'refund'),
      ),
      fx('yard'),
      move('dye', 79),
    );
  },
  leaveWorks() {
    develop();
    f().works = true;
    add(
      still('s09', 'Take the wet prints off the line', 'dry'),
      bg('s01'),
      has('bat') ? [share('Tomas', true), call('answerTomas')] : ['wait'],
      move('row', 3790, -1),
    );
  },
  answerTomas() {
    if (has('bat') && !f().batShown)
      add(ask(opt(label('answer.08'), call('bat')), opt(label('answer.09'))));
  },
  bat() {
    let p = g.shots.find((p) => p.id === 'bat');
    remember('Tomas', p);
    f().batShown = true;
    add(cmd('talk', { id: 257, print: p.uid }), 'bird');
  },
  night() {
    add(
      still('s09', 'Try the flashlight', 'dark'),
      cue('VOX_phone_clicks_01'),
      bg('s10'),
      260,
      cue('VOX_mags_clicks_near'),
      ask(opt(label('answer.10'), clickBack(), fx('called')), opt(label('answer.11'))),
      'phone',
      fx('night'),
      move('row', 1590, -1),
    );
  },
  batteries() {
    add(
      bg('s11'),
      264,
      265,
      266,
      267,
      268,
      270,
      271,
      bg('s12'),
      hold('Slide the batteries in', 'battery', 1.1, 's13'),
      274,
      fx('battery'),
      move('row', 1290),
    );
  },
  hill() {
    add(
      bg('s14'),
      ask(
        opt(label('answer.12'), fx('route', 'ward'), move('ward', 94)),
        opt(label('answer.13'), fx('route', 'boiler'), move('boiler', 78)),
        opt(
          label('answer.14'),
          cue('bo_climb_pipe'),
          hold('Climb to the ward', 'climb', 1.75),
          fx('route', 'pipe'),
          move('hall', 155),
        ),
      ),
    );
  },
  tower() {
    add(
      bg('s20'),
      cue('VOX_mags_clicks_near'),
      clickBack(),
      283,
      284,
      ask(
        opt(
          label('answer.15'),
          fx('tools', 'light'),
          hold('Keep the light on the last screw', 'beam', 1.6),
        ),
        opt(label('answer.16'), fx('tools', 'screw'), hold('Loosen the bottom one', 'screw', 1.45)),
      ),
      still('s21', 'Look inside'),
      bg('s22'),
      287,
      288,
      hold('Turn the roll over', 'roll', 1.1),
      still('s25', 'Last March', 'lastMarch'),
      bg('s23'),
      292,
      293,
      294,
      295,
      camera('march', true),
      bg('s25'),
      298,
      299,
      hold('Wind it back', 'rewind', 1.2),
      bg('s21'),
      hold('Hide the film in the clock', 'hide', 0.9),
      301,
      bg('s26'),
      303,
      304,
      305,
      306,
      307,
      hold('Reach for your camera', 'strap', 1.4, 's27'),
      still('s28', 'Look up'),
      still('s29', 'Fourteen days', 'jail', 6.7),
      still('s31', 'Sit with her', 'clock', 2),
      314,
      315,
      316,
      317,
      318,
      bg('s32'),
      319,
      320,
      321,
      322,
      323,
      324,
      bg('s31'),
      still('s31', 'Listen to the clock', 'clock', 1.5),
      'back',
      'back2',
      'back3',
      'back4',
      'back5',
      'back6',
      'back7',
      ...span(326, 336),
      ask(opt(label('answer.17')), opt(label('answer.18'), 'tellMags', 'noedit', 'agree', share('Mags'))),
      338,
      camera('now', true),
      bg('s34'),
      cue('VOX_phone_clicks_01'),
      342,
      343,
      344,
      still('s35', 'Walk home'),
      arrival(3),
    );
  },
  print() {
    add(
      music(),
      bg('u04'),
      350,
      cmd('layout'),
      bg('u05'),
      352,
      353,
      354,
      355,
      bg('u06'),
      357,
      358,
      359,
      360,
      361,
      362,
      music('The Press'),
      bg('u07'),
      hold('Stack the copies', 'stack', 2.2),
      fx('bound'),
      cmd('read'),
      call('meeting'),
    );
  },
  meeting() {
    add(
      music(),
      bg('u08'),
      366,
      hold('Raise your letter', 'hands', 0.85, 'u09'),
      368,
      still('u08', 'Lower your hand', 'lower', 1.1),
      370,
      hold('Hand out the first copies', 'pass', 1.2, 'u10'),
      bg('u10'),
      f().lenTrain ? 'earlier' : 372,
      !f().lenTrain && 'clock',
      printed('hooks')
        ? [
            soldTo('Mrs Pell') && g.shown['Mrs Pell'].some((u) => photo(u).id === 'hooks')
              ? 'seenhooks'
              : 373,
            374,
          ]
        : false,
      printed('vats') ? 375 : 'shed',
      376,
      377,
      378,
      ...['Pip', 'Mrs Pell', 'Tomas', 'Dee', 'Seller', 'Len', 'Kit']
        .filter(soldTo)
        .map((who) => 'mem' + who)
        .slice(0, 3),
      ask(
        opt(label('answer.19'), cue('pin_print'), fx('pin'), still('u11', 'Step back')),
        opt(label('answer.20'), 'spareprint', fx('keep')),
      ),
      bg('u10'),
      'stamp',
      call('tally'),
    );
  },
  tally() {
    // Thirty-two readers plus three at the laundry, Pell, Len, Tomas, the seller and Dee's two.
    // Each personal preview earns another reader. A page they remember brings a friend.
    const visitors = ['Ma', 'Pip', 'Mrs Pell', 'Kit', 'Len', 'Seller', 'Tomas', 'Dee'];
    let leads = visitors.filter((w) => g.shown[w]?.length);
    g.sold = Math.min(
      49,
      41 + leads.length + leads.filter(soldTo).length + (f().help ? 1 : 0) + (f().pin ? 1 : 0),
    );
    g.money = 80 + g.sold - 10;
    add(
      cmd('sales'),
      bg('u12'),
      382,
      383,
      hold('Pass a copy through the window', 'pass', 1),
      385,
      still('u12', 'Wait', 'wait', 1.2),
      387,
      ask(opt(label('answer.21'), 'tell', call('oneMore')), opt(label('answer.22'), fx('free'))),
      fx('outside'),
      move('row', 3420, -1),
    );
  },
  oneMore() {
    g.money++;
    g.sold++;
    sound('coins');
  },
  count() {
    add(
      bg('u14'),
      hold('Put the money on the counter', 'coins', 1.5),
      g.money < 120 && g.pocket > 0
        ? ask(
            opt(label('answer.wage').replace('{n}', Math.min(120 - g.money, g.pocket)), call('topUp')),
            opt(label('answer.23')),
          )
        : false,
      call('ma'),
    );
  },
  topUp() {
    const n = Math.min(120 - g.money, g.pocket);
    g.pocket -= n;
    g.money += n;
  },
  ma() {
    f().paid = g.money >= 120;
    add(
      f().paid ? 392 : 394,
      f().keep && 'momprint',
      soldTo('Ma') && 'memMa',
      bg('u15'),
      396,
      bg('u16'),
      397,
      398,
      still('u16', 'Let her look'),
      bg('u17'),
      400,
      401,
      402,
      403,
      tea(true),
      bg('u17'),
      405,
      ask(
        opt(label('answer.24'), fx('bell', 'Yes'), 'ell'),
        opt(label('answer.25'), fx('bell', 'No'), 'another', 'ell'),
        opt(label('answer.26'), fx('bell', 'Call'), 'food'),
      ),
      fx('paidVisit'),
      move('row', 1270),
    );
  },
  glass() {
    add(
      still('u19', 'Look up', 'reflection', 2),
      bg('u20'),
      'read',
      printed('water') ? [412, f().window ? 413 : 'puddle', 414] : ['noPuddle', 'noPuddle2', 'noPuddle3'],
      415,
      416,
      f().paid ? [417, 418] : ['short', 'later', 'short2', 'short3'],
      f().bus ? ['busq', 'busa', 'busb'] : ['own1', 'own2', 'own3'],
      'backbus',
      'backbus2',
      'backbus3',
      419,
      hold('Slip the strap off', 'strapoff', 0.85),
      421,
      camera('mags', true),
      bg('u22'),
      424,
      still('u23', 'Wait for the light', 'pink', 2, 'u24'),
      still('u24', 'Go home'),
      cmd('mail'),
      fx('done'),
      cmd('end'),
    );
  },
};
function doJob(who) {
  if (who === 'Seller')
    run(
      bg('t02'),
      6,
      7,
      8,
      ask(
        opt(label('answer.27'), 'denied', 'nosir'),
        opt(label('answer.28'), still('t02', 'Let him sign', 'rain', 1.25)),
      ),
      12,
      call('delivery', 'Seller', 3),
    );
  if (who === 'Mrs Pell')
    run(bg('t03'), 14, hold('Climb to her window', 'ladder', 1.25, 't04'), 16, call('delivery', who, 2));
  if (who === 'Pip')
    run(bg('t05'), 18, 19, hold('Hold the belt up', 'belt', 0.65), 21, call('delivery', who, 3));
}
function dropAtMa() {
  run(
    music(),
    bg('t09'),
    34,
    still('t10', 'Read the small print'),
    call('notice'),
    bg('t09'),
    36,
    37,
    38,
    tea(false),
    bg('t09'),
    40,
    41,
    bg('t12'),
    43,
    still('t13', 'Pick up Bell’s card', 'card'),
    move('row', 1270),
  );
}
function visitFlat() {
  run(bg('t17'), cue('knock_three'), bg('t18'), 53, 54, fx('flat'), move('flat', 160));
}
function magazine() {
  run(
    bg('t20'),
    still('t20', 'Turn it over'),
    bg('t18'),
    music('Two Cups'),
    ...span(61, 75),
    77,
    78,
    fx('offer'),
  );
}
function takeGear() {
  run(cue('camera_open'), bg('t18'), 80, 81, fx('gear'), call('walk'));
}
function checkRoom() {
  run(still('t14', 'Look around'), move('nest', 755));
}
function approachPell() {
  run(
    bg('f10'),
    hold('Hold your end of the curtain', 'curtain', 1.3),
    193,
    share('Mrs Pell', true, 'hotel'),
    195,
    196,
    197,
    199,
    200,
    201,
    202,
    fx('curtains'),
  );
}
function getCloser() {
  run(
    bg('f03'),
    hold('Wipe the dust off', 'wipe', 1.85, 'f04'),
    share('Ma', true, 'hotel'),
    bg('f05'),
    173,
    174,
    175,
    176,
    'corner',
    fx('wipe'),
  );
}
function closeUp(id) {
  let k = subjects[id][2];
  if (id === 'water' && !f().water)
    run(bg(k), 130, 131, still(k, 'Look at the ceiling'), ...span(133, 139), fx('water'), camera(id));
  else if (id === 'piano' && !f().piano)
    run(bg(k), still(k, 'Play one note'), cue('hotel_piano', 0.36), fx('piano'), camera(id));
  else if (id === 'hooks' && !f().hooks)
    run(bg(k), still(k, 'Lower the camera'), still('s05', 'Look again'), fx('hooks'), camera(id));
  else shoot(id);
}
