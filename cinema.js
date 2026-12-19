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
  const ending = { type:'people', opening:true, name:'DeWitt &amp; Christine',
    kick:'Two families, one tree', lines:['Married on 19 August'],
    story:'For the generations who came before us, and those still to come.',
    photos:[], dedication:true };
  if (mode === 'short') return buildDocumentary(list);
  if (mode === 'both') {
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

// The short film has its own readings, visual cues and relationship labels.
// The two family films and the complete history keep the original recordings.
window.buildDocumentary = function (list) {
  const D = window.FAMILY;
  const catalog = new Map([...D.gallery, ...D.history.flatMap(h => h.photos || []),
    ...Object.values(D.stories).flatMap(s => s.photos || [])].map(p => [p.src,p]));
  // Library of Congress, H. M. Caldwell edition, 1909. https://www.loc.gov/item/09016094/
  const book = {
    'era/longfellow-1909-7.jpg':'Title page',
    'era/longfellow-1909-50.jpg':'Priscilla’s question · page 38',
    'era/longfellow-1909-118.jpg':'The Wedding-Day · page 106',
    'era/longfellow-1909-121.jpg':'Standish returns · page 109'
  };
  const lines = {
    ice:['Cyrel Hutchins & Betsey Stearns','Dana Hutchins','Allen Dana Hutchins','DeWitt Hutchins & Grace Southworth','Dr. Clarence Hutchins'],
    muir:['William Muir · the soldier','William Muir · his son','Marion Muir','Marion Bucher','Sarah Snyder','DeWitt'],
    revolution:['Thomas Hutchins & Priscilla Dana','Cyrel Hutchins & Betsey Stearns','From Vermont to northern New York'],
    pleasant:['Allen Hutchins  &  Sarah Snyder','DeWitt'],
    dorset:['George & Alice','Mathew · father','Mathew · son','Hugh','Thomas · baptized 1693'],
    salem:['Thomas & Sarah Southwick','Thomas & Abigail Pierce','Thomas & Priscilla Dana','Cyrel Hutchins'],
    watson:['William Watson & Christina McGaan','Alexander Watson & Margaret Jane Moore','Jeanette Watson & Clarence Hutchins','Dee Hutchins & Barbara Hammond','Allen Hutchins','DeWitt'],
    luga:['Valentin & Zinaida Maksimow','Alexander · Christine’s grandfather','Alexander · Christine’s father','Christine'],
    weener:['Valentin Maksimow','12 July 1900 – 23 April 1945','Weener, East Frisia'],
    flight:['Alexander Maksimow & Helga Hansen','Alexander Maksimow & Carol Wintrode','Christine'],
    home:['William Muir  ·  Francis Ogden','Four generations later','Sarah Snyder  ·  Carol Wintrode','DeWitt  ·  Christine']
  };
  const cards = {
    welcome:{0:['DeWitt · Allen Hutchins & Sarah Snyder','Christine · Carol Wintrode & Alexander Maksimow'],5:['Four names · Two families','Across the Atlantic','Gettysburg · 1863','A wedding · 19 August']},
    names:{0:['Hutchins   ·   Snyder','Wintrode   ·   Maksimow'],4:['Schneider','Tailor','Snyder'],5:['Wenderoth','Winteroth','Winterode','Wintrode'],6:['Maksim','Maksimov   ·   Maksimow']},
    pleasant:{0:['Carol Wintrode','Christine’s mother','Bammental to Pennsylvania']},
    snyder:{0:['Sarah Snyder','Richard Snyder','The Schneiders of Lorraine'],3:['Anton Laubacher','Mary Ann & John Nicholas Schneider','Mathias Snyder','William H. Snyder','Richard Snyder','Sarah Snyder']},
    clarence:{2:lines.ice,4:lines.watson}, marions:{4:lines.muir}
  };
  const pages = {
    'book/introduction.jpg':'Introduction · The Hutchins family book',
    'book/heritage.jpg':'Hutchins Family Heritage · Page v · A family tradition',
    'book/arms.jpg':'Early spellings of Hutchins · Page vi',
    'book/first-settlers.jpg':'The Hutchins family book',
    'era/hastings.jpg':'The Bayeux Tapestry · Hastings, 1066 · Historical context',
    'era/ch-gettysburg-from-the-west-met-dp70706.jpg':'Gettysburg from the West, 1863 · The Metropolitan Museum of Art'
  };
  const scenes = [{type:'title', cover:true, kick:'DeWitt &amp; Christine', title:'Our Family Story',
    sub:'', dwell:10500, photos:[], album:[
      ['photos/yb/allen-hutchins-bucknell-1976.jpg','Allen Hutchins'],
      ['photos/yb/sarah-snyder-severn-1975-candid.jpg','Sarah Snyder'],
      ['photos/31-maurice-wintrode-portrait.jpg','Maurice Wintrode'],
      ['photos/29-mary-ann-staebell-portrait.jpg','Mary Ann Staebell Fritz']
    ]}];
  for (const part of FAMILY_STORY) {
    if (part.id === 'muir') scenes.push({...list.find(s => s.id === 'gettysburg'), steps:[0,1,2,6], stepTitles:{6:'Three places, two weddings'}});
    let label = part.relation;
    const photos = part.shots.map(([second,src],i) => {
      label = part.labels?.[i] || label;
      if (!src && part.id === 'priscilla') return {second,label,records:true};
      if (pages[src]) return {second,label,src,cap:pages[src],scan:src.startsWith('book/')};
      if (!src) return {second,label, lineage:cards[part.id]?.[i] || lines[part.id], cap:'', memorial:part.id==='weener'};
      if (Array.isArray(src)) return {second,label,src:src[0],pair:src,cap:'William David Muir · Father, born 1837, and son, born 1862'};
      if (book[src]) return {second,label,src,book:true,detail:src.endsWith('-50.jpg'),
        cap:book[src]+' · 1909 edition · Library of Congress'};
      const item = catalog.get(src);
      return {second,label,src,cap:item ? FAMILYAPP.credited(item).cap : ''};
    });
    scenes.push({type:'people',chapter:true,branch:part.id,voice:'doc-'+part.id,kick:part.kick,name:part.name,
      lines:[part.relation], story:part.story, photos, feature:true, wedding:part.id==='wedding'});
  }
  return scenes;
};

window.documentaryFigure = function (p, i) {
  const cls = i ? '' : 'on';
  if (p.records) return `<figure class="familyLine registerPair ${cls}">
    <div><section><small>15 November 1693 · Dorset</small><b>Thomas Hutchins</b>Baptized in Broadwindsor</section>
    <section><small>January 1720 · Massachusetts</small><b>Thomas Hutchins</b>Married Sarah Southwick in Salem</section></div>
    <figcaption>Family tradition connects the two men. A record confirming the link has yet to be found.</figcaption></figure>`;
  if (p.lineage) return '<figure class="familyLine '+cls+(p.memorial?' memory':'')+'"><div>'+
    p.lineage.map(line=>'<span>'+line+'</span>').join('')+'</div></figure>';
  if (p.book) return `<figure class="poemPage ${cls}" style="--bg:url('${p.src}')">
    <img src="${p.src}" alt="${p.cap}" onload="this.classList.add('ld')">
    ${p.detail ? '<div class="verseDetail" aria-label="Why don’t you speak for yourself, John?"></div>' : ''}
    <figcaption>${p.cap}</figcaption></figure>`;
  if (p.pair) return '<figure class="pairShot '+cls+'"><div>'+p.pair.map((src,j)=>
    '<img src="'+src+'" alt="William David Muir '+(j?'Jr.':'Sr.')+'">').join('')+'</div><figcaption>'+p.cap+'</figcaption></figure>';
  return `<figure class="${p.scan ? 'heritageScan ' : ''}${cls}" style="--bg:url('${encodeURI(p.src)}')">    ${p.src==='book/heritage.jpg'?'<div class="hucDetail" aria-hidden="true" style="z-index:2"></div>':''}
    <img src="${p.src}" alt="" onload="this.classList.add('ld')"><figcaption>${p.cap}</figcaption></figure>`;
};
