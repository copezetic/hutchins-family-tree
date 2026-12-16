// One time base for scene changes, maps, tree animation, captions and pauses.
// Only film visuals opt in. The explorer and chapter browser use native timers.
window.FilmClock = function () {
  let frozen = null, offset = 0, id = 0;
  const tasks = new Map();
  const now = () => (frozen ?? performance.now()) - offset;
  function schedule(fn, delay = 0) {
    tasks.set(++id, { fn, due: now() + delay });
    return id;
  }
  const cancel = key => tasks.delete(key);
  return {
    now, setTimeout: schedule, clearTimeout: cancel,
    requestAnimationFrame: fn => schedule(fn), cancelAnimationFrame: cancel,
    pause(hold) {
      if (hold && frozen == null) frozen = performance.now();
      if (!hold && frozen != null) { offset += performance.now() - frozen; frozen = null; }
    },
    frame() {
      const time = now();
      for (const [key, task] of [...tasks]) {
        if (time >= task.due && tasks.delete(key)) task.fn(time);
      }
    }
  };
};

// Reuse the archive's captions and credits for contextual illustrations.
// Images describe a place or period, never an unidentified person's likeness.
window.familyCut = function (mode, list) {
  const D = window.FAMILY, V = window.FAMILYNARR;
  const archive = [...D.gallery, ...D.book.flatMap(b => b.photos || []), ...D.history.flatMap(h => h.photos || [])];
  const photo = src => {
    const item = archive.find(x => x.src === src);
    return item ? { ...FAMILYAPP.credited(item), at: null } : { src, cap: '' };
  };
  const era = file => photo('era/' + file + '.jpg');
  const overview = title => {
    const part = D.overview.find(o => o.title === title);
    return { type:'people', chapter:true, name:title, kick:part.year, lines:[],
      story:part.say, voice:V.key('i', title), photos:[photo(part.img)] };
  };
  const ending = { type:'people', opening:true, name:'DeWitt &amp; Christine',
    kick:'Two families, one tree', lines:['Married on 19 August'],
    story:'For the generations who came before us, and those still to come.',
    photos:[], dedication:true };
  if (mode === 'short') {
    const scene = key => list.find(s => s.voice === key);
    const hook = overview('Gettysburg');
    hook.kick = 'Our Family Story · July 1863';
    hook.photos.push(era('gettysburg-wheatfield'), era('hanover-junction-1863'));
    hook.photos[1].at = 'Francis Ogden';
    hook.photos[2].at = 'Edward Wintrode';
    hook.opening = true;
    list = [hook, overview('Broadwindsor, Dorset'), overview('The Mayflower'),
      scene('h-the-cooper-who-stayed'), scene('h-speak-for-yourself-john'),
      scene('h-dorset-to-salem'), scene('c-the-palatines'), scene('h-a-farmers-war'),
      scene('h-north-to-the-canadian-line'), scene('h-lanarkshire-to-lower-canada'),
      scene('c-alsace-and-bavaria-to-the-prairie'), scene('c-the-adams-county-border-country'),
      list.find(s => s.id === 'gettysburg'), scene('h-coal-over-the-mountain'),
      scene('c-west-by-rail'), scene('c-dakota'), scene('c-the-irish-of-brooklyn'),
      scene('c-luga'), overview('The war'),
      scene('p-maurice-charles-wintrode-muriel-frances-jackson'),
      scene('p-dewitt-allen-hutchins-barbara-hammond-hutchins'),
      scene('c-the-dp-years'), scene('c-paterson'), ending];
  } else if (mode === 'both') {
    // Both histories use the same seven Gettysburg steps.
    list = list.filter(s => s.id !== 'gettysburg' || s.side === 'c');
    list[list.length - 1] = ending;
  }
  return list.map(s => {
    if (s.type !== 'people' || s.opening) return s;
    const key = s.voice;
    if (/^p-the-.*-line$/.test(key)) {
      // Keep the whole gallery available on the person cards.
      return { ...s, photos:s.photos.filter((_,i,a) => i === 0 || i === Math.floor(a.length/2)) };
    }
    if (s.photos.length > 1) return s;
    const contexts = [
      [/^p-(george-hutchins|mathew-hutchins|hugh-hutchins)/, ['broadwindsor']],
      [/^p-thomas-hutchins/, ['ch-salem-1770s','salem']],
      [/staebell|casper|philipps|pierre-schmitt/, ['stundwiller-village','stundwiller-st-georg','alsace']],
      [/noullet|mumpert|aschbacher|georges-fritz/, ['alsace','wissembourg-merian-1644','altenstadt-st-ulrich']],
      [/winebrenner|eschbach|daniel-polly/, ['ch-adams-county-1858','littlestown-st-johns-lutheran']],
      [/jackson|duffy|brady/, ['brooklyn-gold-street-1890','brooklyn-fulton-ferry-1896']],
      [/nathaniel-southworth/, ['little-compton-commons','mansfield-first-church']],
      [/constant-southworth/, ['mansfield-first-church','little-compton-commons']],
      [/francis-southworth/, ['ch-bangor-1876','mansfield-first-church']],
      [/mullins|francis-eaton|winslows-man/, ['mayflower','ch-plymouth-in-1622-86858']],
      [/soule|holloway/, ['ch-plymouth-in-1622-86858','duxbury-standish-grave-nypl']],
      [/robert-hinsdale/, ['ch-bloody-brook-monument','medfield-peak-house-1930']],
      [/kuleshowa/, ['ch-luga-line-1941']],
      [/dana-hutchins-olive/, ['fortcovington']],
      [/hinsdale|hooker|wilson/, ['ch-hooker-and-company-frederic-edwin-church','ch-plymouth-in-1622-86858']],
      [/southwick/, ['ch-salem-1770s']]
    ];
    const match = contexts.find(([test]) => test.test(key));
    if (!match) return s;
    const extras = match[1].map(era).filter(p => p.cap && !s.photos.some(x => x.src === p.src))
      .map(p => ({ ...p, cap:'Historical context · ' + p.cap }));
    if (extras.length > 1 && list.indexOf(s) % 2) extras.reverse();
    return { ...s, photos:[...s.photos,...extras] };
  });
};
