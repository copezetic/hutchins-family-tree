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
  const lines = {
    ice:['Thomas Hutchins & Priscilla Dana','Cyrel Hutchins & Betsey Stearns','Dana Hutchins','Allen Dana Hutchins','DeWitt Allen Hutchins & Grace Southworth','Dr. Clarence Hutchins'],
    muir:['William Muir · the soldier','William Muir · his son','Marion Muir','Marion Bucher','Sarah Snyder','DeWitt'],
    revolution:['Thomas Hutchins & Priscilla Dana','Cyrel Hutchins & Betsey Stearns','From Vermont to northern New York'],
    pleasant:['Allen Hutchins  &  Sarah Snyder','DeWitt'],
    dorset:['George & Alice','Mathew · father','Mathew · son','Hugh','Thomas · baptized 1693'],
    salem:['Thomas & Sarah Southwick','Thomas & Abigail Pierce','Thomas & Priscilla Dana','Cyrel Hutchins'],
    watson:['William Watson & Christina McGaan','Alexander Watson & Margaret Jane Moore','Jeanette Watson & Clarence Hutchins','DeWitt “Dee” Hutchins & Barbara Hammond','Allen Hutchins','DeWitt'],
    luga:['Valentin & Zinaida Maksimow','Alexander · Christine’s grandfather','Alexander · Christine’s father','Christine'],
    weener:['Valentin Maksimow','12 July 1900 – 23 April 1945','Weener, East Frisia','Burial register · Row 3, grave 42','Present location unconfirmed'],
  };
  const cards = {
    border:{
      3:['Jacob Winteroth · Germany Township','Johann Adam Winterode','Samuel Wintrode','Edward Wintrode']
    },
    brooklyn:{5:['Frances Brady & Edward Duffy','Catherine Duffy','Muriel Jackson']},
    watson:{5:lines.watson},
    welcome:{5:['Four names · Two families','Across the Atlantic','Gettysburg · 1863','A wedding · 19 August']},
    names:{0:['Hutchins   ·   Snyder','Wintrode   ·   Maksimow'],4:['Schneider','Tailor','Snyder'],5:['Wenderoth','Winteroth','Winterode','Wintrode'],6:['Maksim','Maksimov   ·   Maksimow']},
    pleasant:{0:['Hutchins · Massachusetts','Wenderoth · Bammental to Pennsylvania','Carol Wintrode · Christine’s mother']},
    snyder:{0:['Sarah Snyder','Richard Snyder','The Schneiders of Lorraine','The Laubachers of Lorraine'],3:['Anton Laubacher & Margaret Greiner','Mary Ann & John Nicholas Schneider','Mathias Snyder','William H. Snyder','Richard Snyder','Sarah Snyder'],5:['William Snyder & Esther Doolittle','Richard Snyder','Sarah Snyder','DeWitt']},
    clarence:{3:lines.ice,5:lines.watson}, marions:{6:lines.muir}
  };
  // Source photographs and licensing links in era/film-photo-credits.txt.
  const captions = {
    'era/bristol.jpg':'Bristol in 1673 · James Millerd, later edition · Public domain',
    'era/shore.jpg':'Powder Point, Duxbury · Postcard, c. 1910 · Public domain',
    'era/crossing.jpg':'The Mayflower at Sea · Tichnor Bros. postcard, c. 1930–45 · Public domain',
    'era/compact.jpg':'The signing of the Mayflower Compact · Percy Moran · Historical illustration',
    'era/winslow.jpg':'Edward Winslow · Portrait, 1651 · Public domain',
    'era/potter.jpg':'Cows in a Meadow near a Farm · Paulus Potter · A Dutch scene from the same century',
    'photos/fag/george-soule-stone.jpg':'George Soule memorial · Duxbury, Massachusetts · Walt Perro, Find a Grave',
    'photos/fag/benjamin-eaton-1628-stone.jpg':'Benjamin Eaton · Hillcrest Cemetery, Plympton, Massachusetts · Tedd Lodi, Find a Grave',

    'photos/38-george-and-margaret-hutchins.jpg':'George and Margaret Hutchins · Family photograph',
    'photos/03-family-company-event.jpg':'Hutchins family collection · Do you recognize anyone?',
    'era/kronborg.jpg':'Kronborg today · Helsingør, Denmark · The setting of a family legend · Dennis G. Jarvis · CC BY-SA 2.0',
    'era/blackdown-road.jpg':'Blackdown · Broadwindsor parish, Dorset · Derek Harper · CC BY-SA 2.0',
    'era/blackdown-dorset.jpg':'The countryside around Blackdown · Broadwindsor, Dorset · Rupert Fleetingly · CC BY-SA 2.0',
    'era/longfellow-house.jpg':'Longfellow’s home · Cambridge, Massachusetts · c. 1882 · National Park Service · Public domain',
    'era/standish-monument.jpg':'Myles Standish Monument · Duxbury, Massachusetts · Pete Forsyth · Public domain',
    'era/duxbury-alden.jpg':'Alden House · Duxbury, Massachusetts · Pete Forsyth · Public domain',
    'era/longfellow-study.jpg':'Longfellow in his study · Cambridge, Massachusetts · 1875–82 · George K. Warren · National Park Service · Public domain',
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
      if (typeof src === 'string' && src.startsWith('@')) return {second,label,diagram:src.slice(1),crossing:part.id==='crossing'};
      if (!src && part.id === 'flight') return {second,label,diagram:'christine'};
      if (!src && part.id === 'home') return {second,label,diagram:'gettysburgLines'};
      if (!src && part.id === 'priscilla') return {second,label,records:true};
      if (captions[src]) return {second,label,src,cap:captions[src]};
      if (!src) return {second,label, lineage:part.plates?.[i] || cards[part.id]?.[i] || lines[part.id], cap:'', memorial:part.id==='weener'};
      if (Array.isArray(src)) return {second,label,src:src[0],pair:src,cap:'William David Muir · Father, born 1837, and son, born 1862'};
      const item = catalog.get(src);
      return {second,label,src,cap:item ? FAMILYAPP.credited(item).cap : ''};
    });
    // A musical pause has its own tree card. Leave all original photographs in place.
    for (const record of part.records || []) photos.push({record});
    scenes.push({type:'people',chapter:true,branch:part.id,voice:'doc-'+part.id,kick:part.kick,name:part.name,
      lines:[part.relation], story:part.story, photos, feature:true, wedding:part.id==='wedding'});
  }
  return scenes;
};

window.documentaryFigure = function (p, i, photos) {
  // Leave enough time to recognize each face when siblings are named in sequence.
  const brief = photos?.[i+1]?.second - p.second < 5;
  const cls = i ? (brief ? 'brief' : '') : 'on';
  if (p.record) {
    const {kick,title,copy} = p.record;
    return '<figure class="familyLine evidence"><div><small>'+kick+'</small><strong>'+title+'</strong><p>'+copy+'</p></div></figure>';
  }
  if (p.diagram) {
    const cards = {
      allenSarah: `<small>DeWitt’s parents</small>
        <p><b data-route="2">Allen Hutchins</b></p><em>Son of Dee and Barbara</em>
        <p><b data-route="3">Sarah Snyder</b></p><em>Daughter of Richard and Marion</em>`,
      bothCouples: `<small>Christine’s parents</small>
        <p><b data-route="-3">Carol Wintrode</b> &amp; <b data-route="-2">Alexander Maksimow</b></p>
        <em>DeWitt’s parents</em>
        <p><b data-route="2">Allen Hutchins</b> &amp; <b data-route="3">Sarah Snyder</b></p>`,
      spring: `<small>Spring 1945</small>
        <p data-grandfather="-6">Maurice Wintrode<br><em>Released from captivity, bound for America</em></p>
        <p data-grandfather="-4">Alexander Maksimow<br><em>Eleven more years in Germany with his mother</em></p>`,
      twoGrandfathers: `<small>DeWitt’s grandfather · New York</small>
        <p><b data-route="4">Dee Hutchins · 1918</b></p>
        <em>Five years later</em>
        <small>Christine’s grandfather · South Dakota</small>
        <p><b data-route="-6">Maurice Wintrode · 1923</b></p>`,
      twoHomes: `<small>Parker, South Dakota</small><p>Maurice Wintrode</p>
        <em>His future wife</em>
        <small>Brooklyn, New York</small><p><b data-route="-7">Muriel Jackson</b></p>`,
      prairie: `<small>South Dakota</small><strong>Harry and Elizabeth</strong>
        <p>The Wintrode family</p>`,
      households: `<small>Christine’s family · Pennsylvania</small>
        <p><b data-route="-192">Jacob Winteroth · 1779</b></p>
        <em>Four years earlier</em>
        <small>DeWitt’s family · New Hampshire</small>
        <p><b data-route="256">Thomas Hutchins · 1775</b></p>`,
      ogdens: `<small>The groom</small>
        <strong><b data-route="-24">Edward Wintrode</b></strong>
        <p>Son of <b data-route="-48">Samuel Wintrode</b></p>
        <em>The bride</em><strong><b data-route="-25">Anna Ogden</b></strong>
        <p>Daughter of Francis Ogden and Eliza Polly</p>`,
      newYork: `<small>DeWitt’s father</small><p>Allen Hutchins · The Watson line</p>
        <em>DeWitt’s mother</em><p><b data-route="3">Sarah Snyder · The Snyder line</b></p>`,
      dorsetBurial: `<small>Broadwindsor · Dorset</small>
        <strong>A burial in 1749</strong>
        <p>The register names Thomas Hutchins but gives no age.</p>
        <em>Was he the boy baptized here in 1693?</em>`,
      muirBride: `<small>Marion Bucher’s family</small>
        <p><b data-route="60">William Muir · The soldier</b></p>
        <em>His son and daughter-in-law</em>
        <p><b data-route="30">William Muir</b> &amp; <b data-route="31">Anna Yeager</b></p>
        <em>Their daughter</em><strong>Marion Muir</strong>`,
      twoWilliams: `<small>Sarah’s family · Pennsylvania</small><strong>The two Williams</strong>
        <p><b data-route="60">William Muir · The soldier</b></p>
        <p><b data-route="61">Charlotte Stephens · His wife</b></p>
        <em>Their son</em><p><b data-route="30">William Muir · Born 1862</b></p>`,
      court: `<small>4 June 1645 · Plymouth Colony</small><strong>Three of the six trustees</strong>
        <p><b data-route="4358">John Alden · Allen’s family</b></p>
        <p><b data-route="7832">George Soule · Sarah’s family</b></p>
        <p><b data-route="2176">Constant Southworth · Allen’s family</b></p>
        <em>Plymouth Colony Records · Vol. 2, p. 88</em>`,
      patience: `<small>Duxbury · 1677</small><strong>George Soule’s will</strong>
        <p><b data-route="john">John Soule · His son</b></p>
        <em>11 August · George thanks John for his care</em>
        <p><b data-route="patience">Patience Haskell · His daughter</b></p>
        <em>20 September · A condition to protect her land</em>`,
      sons: `<small>Plymouth · Two half brothers</small><strong>Francis Eaton’s sons</strong>
        <p><b data-route="samuel">Samuel · Crossed on the Mayflower</b></p><em>His mother was Sarah</em>
        <p><b data-route="3918">Benjamin · Born in Plymouth</b></p><em>His mother was Christian Penn</em>`,
      school: `<small>Plymouth · February 1636</small><strong><b data-route="3918">Benjamin Eaton</b></strong>
        <p>Seven years old</p><p>Fourteen years with Bridget Fuller</p><em>Plymouth Colony Records · Vol. 1, pp. 36–37</em>`,
      daughters: `<small>Dartmouth · Massachusetts</small><strong>The two Hannahs</strong>
        <p><b data-route="1958">William Soule</b> &amp; <b data-route="1959">Hannah</b></p>
        <em>Probably Hannah Eaton, daughter of Benjamin</em>
        <p>Their daughter</p><strong><b data-route="979">Hannah Soule</b></strong>`,
      steps: `<small>From Massachusetts to Pennsylvania</small><strong>The Stephens family</strong>
        <p><b data-route="489">Elsie Holloway</b> &amp; Eliphalet Stephens</p>
        <p>Holloway Stephens</p><p>Holloway Judson Stephens</p>
        <p><b data-route="61">Charlotte Stephens</b></p>`,
      passengers: `<small>The Mayflower · 1620</small><strong>Both sides of DeWitt’s family</strong>
        <p><b data-route="2">Allen Hutchins</b></p>
        <em><b data-route="4358">John Alden</b> · <b data-route="4359">Priscilla Mullins</b> · <b data-route="8718">William Mullins</b></em>
        <p><b data-route="3">Sarah Snyder</b></p>
        <em><b data-route="7832">George Soule</b> · <b data-route="7836">Francis Eaton (probable)</b></em>`,
      gettysburgLines: `<small>Gettysburg · July 2, 1863</small>
        <p class="kinPair"><b data-kin="60">William Muir</b><b data-kin="-50">Francis Ogden</b></p>
        <em>Four generations later</em>
        <p class="kinPair"><b data-kin="3">Sarah Snyder</b><b data-kin="-3">Carol Wintrode</b></p>
        <p class="kinPair"><b data-kin="1">DeWitt</b><b data-kin="-1">Christine</b></p>`,
      christine: `<small>Christine’s grandparents</small>
        <p><b data-kin="-4">Alexander Maksimow</b> &amp; <b data-kin="-5">Helga Hansen</b></p>
        <p><b data-kin="-6">Maurice Wintrode</b> &amp; <b data-kin="-7">Muriel Jackson</b></p>
        <small>Her parents</small><p><b data-kin="-2">Alexander Maksimow</b> &amp; <b data-kin="-3">Carol Wintrode</b></p>
        <strong>Christine</strong>`,
      grandfathers: `<small>Germany · Winter of 1944–45</small><strong>Christine’s two grandfathers</strong>
        <p data-grandfather="-6">Maurice Wintrode<br><em>A prisoner of war</em></p>
        <p data-grandfather="-4">Alexander Maksimow<br><em>A boy of seven living in a railway car</em></p>`,
      gettysburg: `<small>Gettysburg · May 1864</small><strong>Anna Ogden &amp; Edward Wintrode</strong>
        <em>Christine’s great-great-grandparents</em>`,
      parents: `<small>Two branches of the family</small><strong>Clarence Hutchins</strong>
        <p data-parent="17">Grace Southworth · His mother<br><em>Back to John and Priscilla</em></p>
        <p data-parent="16">DeWitt Hutchins · His father<br><em>Back to Salem</em></p>`,
      clarence: `<small>Allen’s grandfather</small><strong>Clarence Hutchins</strong>
        <p>His father · DeWitt Hutchins</p><p>His mother · Grace Southworth</p>`,
      foundation: `<small>Duxbury · Excavated in 1960</small><strong>The first Alden home</strong>
        <svg role="img" aria-label="Approximate footprint, 38 feet by 10½ feet. Cellar at the west end." viewBox="0 0 450 181">
        <path stroke="#c7ac78" fill="none" d="M14 27V15h380v12M409 38h9v105h-9"/>
        <rect x="14" y="38" width="380" height="105" stroke="#f2d290" fill="#efd1900c" stroke-width="3"/>
        <path d="M32 90h65m-14-12 14 12-14 12" stroke="#f2d290" fill="none" transform="translate(129 0) scale(-1 1)"/>
        <g fill="#f8eacc" font-size="18" text-anchor="middle"><text x="204" y="21" stroke="#172232" stroke-width="9" paint-order="stroke">38 ft</text>
        <text transform="translate(440 91) rotate(90)">10½ ft</text><text x="212" y="97">Stone-lined cellar</text><text x="39" y="169">West</text></g></svg>
        <em>Approximate footprint · Alden Kindred of America</em>`,
      household: `<small>Plymouth · 1627</small><strong>One household</strong><p data-house="parents">John Alden &amp; Priscilla Mullins</p><p><b data-house="daughter">Elizabeth</b> &amp; <b data-house="son">John Jr.</b></p><em>Division of cattle · John Howland’s company</em>`,
      passage: `<small>Constant Southworth · 1628</small><strong>A boy of about fourteen</strong><p>Passage · 20 shillings</p><p>Meals · 11 weeks</p><em>Recorded as “Constant Sother”</em>`,
      marriages: `<small>Duxbury · Two families</small><strong>Three marriages</strong><em data-union="parents">Elizabeth Alden &amp; William Pabodie were the parents of Mary and Rebecca.</em>
        ${aldenRecords.unions}<small>Rebecca &amp; William → DeWitt’s line</small>`
    };
    return `<figure class="familyLine aldenScene ${cls}"><div class="${p.crossing?'crossing':''}">${cards[p.diagram]}</div></figure>`;
  }
  if (p.records) return `<figure class="familyLine registerPair ${cls}">
    <div><section><small>15 November 1693 · Dorset</small><b>Thomas Hutchins</b>Baptized in Broadwindsor</section>
    <section><small>January 1720 · Massachusetts</small><b>Thomas Hutchins</b>Married Sarah Southwick in Salem</section></div>
    <figcaption>Family tradition connects the two men. A record confirming the link has yet to be found.</figcaption></figure>`;
  if (p.lineage) return '<figure data-plate="'+i+'" class="familyLine '+cls+(p.memorial?' memory':'')+'"><div>'+
    p.lineage.map(line=>'<span>'+line+'</span>').join('')+'</div></figure>';
  if (p.pair) return '<figure class="pairShot '+cls+'"><div>'+p.pair.map((src,j)=>
    '<img src="'+src+'" alt="William David Muir '+(j?'Jr.':'Sr.')+'">').join('')+'</div><figcaption>'+p.cap+'</figcaption></figure>';
  return `<figure class="${cls}" style="--bg:url('${encodeURI(p.src)}')">
    <img src="${p.src}" alt="" onload="this.classList.add('ld')"><figcaption>${p.cap}</figcaption></figure>`;
};
