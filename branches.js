// A small rendering of the same pedigrees used in the explorer. Keys use
// the export's numbering (father 2k, mother 2k+1). A minus selects Christine.
window.filmBranch = (() => {
  const sides = [TREE.ancestors, TREE.spouse.ancestors].map(a => new Map(a.map(p => [p.k,p])));
  // An entry starts when the narrator changes subject, independently of the photograph.
  // Numbers select real pedigree paths. Text identifies a person outside the direct line.
  const cues = {
    welcome: [[0, 2, 3], [5.45, -3, -2], [9.55, 2, "Allen with John and Leslie"], [13, -6, "The Wintrode siblings · Maurice’s family"], [19.4, 0]],
    names: [[0, 0], [13, 2, "Hutchins · King Huc is a family legend"], [42, 2, "The Hutchins name · Hugh and Huchin"], [52, 2048], [55.4, 3], [57.5, 48, "John Nicholas Schneider · Sarah’s great-great-grandfather"], [65.65, -3], [68.8, -384], [76.1, -2], [88, 16384, 16385]],
    alden: [[0, 17], [5.2, 8], [10.5, 4358, 4359], [17.9, 4358], [39.9, 4358, 4359], [43.4, 4358], [56.4, 4358, "John Alden Jr. · Son of John and Priscilla"], [66.4, 4358, 4359]],
    priscilla: [[0, 2179, "Henry Wadsworth Longfellow · Also descended from Elizabeth Alden"], [4, 4358, 4359], [8.7, 2179, "Longfellow · The Courtship of Miles Standish"], [19, 4358, "Miles Standish · John Alden’s friend in the poem"], [22, 4358], [32.75, 4359], [39.2, 4358], [41.6, 4359], [48.2, 4358], [61.9, 4358, "Standish · Reported dead in the poem"], [65, 4358, 4359], [71, 4358, "Miles Standish · The friend who returns"], [78.9, 4358], [83.5, 4359], [94.4, 2179, 2178], [98, 2179, "Elizabeth’s descendants · Longfellow’s family"], [101.5, 17], [106.2, 8], [109.6, 17], [111, 16], [115.9, 1024, "Thomas Hutchins · Two records, one question"], [118.5, 2048, "Thomas · Hugh’s son in Dorset, baptized 1693"], [129.2, 1024]],
    salem: [[0, 1024], [15.6, 1024, 1025], [22.6, 1024], [42.3, 1024, 1025], [56.2, 512, 513], [58.65, 256]],
    revolution: [[0, 256, 257], [7.35, 128], [19.3, 256, "Asa and Isaac · Cyrel’s uncles"], [27.9, 128], [32, 256, 257], [36.9, 128]],
    fields: [[0, 48], [3.4, -48], [12, 0]],
    orchard: [[0, 60], [15, -50], [33.55, 0]],
    map0: [[0, 0]],
    map1: [[0, -50]],
    map2: [[0, 60]],
    map6: [[0, -48], [9.85, -24, -25], [12.6, -50], [15.7, -24, -25], [18.5, 60], [22.8, 0]],
    west: [[0, -25, "Rachel and Anna Ogden · Sisters"], [11.7, -24, -25], [17.5, -25, "Rachel, Anna’s sister, and John Maritz"], [23, -24, -25], [38.4, -12], [43.7, -24, -25], [50.2, -25, "Rachel Maritz · Anna’s sister"], [55.1, -24, -25], [58, -13]],
    fritz: [[0, -13], [2.35, -13, -12], [6.6, -12], [10.6, -13], [14.35, -54], [52.4, -55], [61.45, -54, -55], [63.4, -27], [65.85, -26], [69.75, -106, "The Schmitts · John Fritz’s mother’s family"], [79.35, -27, -26], [85.2, -27, "Caroline · Mary Ann’s sister"], [88.45, -13]],
    brooklyn: [[0, -7], [4.65, -15], [15.65, -31], [18.55, -62, "James Brady · Probably Frances’s father"], [35.45, -63, "Catharine · James Brady’s widow"], [42.4, -31, -30], [48.2, -15], [56, -31], [59.8, -30], [64.25, -15, "Catherine Duffy · Also called Winchell"], [69.45, -15, -14], [73.5, -15], [81, -7], [89.2, -6]],
    maurice: [[0, -6], [15, -6, "Charlotte, Maurice’s sister, and Walter Bloom"], [20.1, -6], [28.7, -7], [31.4, -6, -7], [34, -6], [66, -6, "Maurice with Walter Bloom’s band"], [69, -6], [75.4, -6, -7], [81, -3], [83.9, -6]],
    luga: [[0, -6], [5.6, -4], [17.7, -2], [20.95, -4], [25.7, -9], [30.75, -9, -8], [45.1, -9], [48.5, -4, "Alexander and his siblings · Wasil, Robert and Nina"], [52.85, -4], [62, -9]],
    weener: [[0, -9], [17.4, -4], [20, -8], [36.35, -4], [41.55, -6, -4], [44.85, -6], [50.15, -4, -9]],
    camps: [[0, -4], [21.6, -9], [24, -9, "Zinaida and her second husband, Wacław Stelmasik"], [30.35, -9, -4], [38.85, -5], [43.55, -11], [49.65, -5, -4], [53, -4]],
    flight: [[0, -9], [6.3, -4, "Alexander and his brothers · Wasilij and Robert"], [11.25, -4, "Nina · Alexander’s sister"], [18, -4], [38.55, -9], [49.7, -4], [54.95, -4, -5], [59.2, -2], [61.5, -2, -3], [64.6, -6, -7], [66.65, -2, -3], [69.15, -4, -6]],
    home: [[0, 2, 3], [5.65, 3], [8.9, 3, -3], [15, 60], [19.25, -50], [23.45, 60], [29.4, -50], [33.05, 0], [40.55, 1, -1]],
    wedding: [],
    dorset: [[0, 2], [19.4, 16384, 16385], [33.6, 8192, 4096], [37.25, 2048], [40.2, 2048, "Thomas · Son of Hugh, baptized in Dorset"], [47.15, 2]],
    pleasant: [[0, 1024, 1025], [3.9, -384, -385], [7, -3], [16.3, -50], [20.75, -3], [28, -384], [64.4, -384, -385], [84.4, -192]],
    border: [[0, -192], [24.75, -96], [37.25, -192], [47.4, 256]],
    ice: [[0, 128, 129], [37.85, 128], [49.4, 9]],
    watson: [[0, 9], [6.45, 36, 37], [31.55, 36], [36.65, 37], [39.5, 36, 37], [51.2, 18], [55, 18, 19], [59.45, 9], [68.1, 3]],
    snyder: [[0, 3], [2.6, 6], [9.55, 48], [11.1, 98], [46.35, 49, 48], [49.5, 48], [51.65, 24], [58.35, 99], [61.65, 24], [69.15, 12], [71.65, 6]],
    muir: [[0, 60], [7.75, 30], [10.9, 60, 30], [15.5, 60], [23.45, 60, 61], [26.4, 30], [30.15, 60], [69.15, 1, -1], [76.3, 60], [80.5, 60, 30], [82.9, -24, -25]],
    anna: [[0, -25], [2.05, -50], [4.85, -24], [7, -48], [12, -24, -25], [21.55, -6], [24.9, -24, -25], [31.2, -25, "Rachel · Anna Ogden’s sister"]],
    dakota: [[0, -13, -12], [7.8, -24, -25], [13, -12], [22.65, -26, -27], [28.85, -12, "Harry Wintrode’s brothers · South Dakota"], [35.5, -12, -13]],
    clarence: [[0, -12, -13], [4.8, 8, 9], [12.65, 129], [27.15, 128, 129], [29.25, 64], [30.25, 257], [33, 64, 32], [35.3, 32], [37.7, 16], [40.85, 16, 17], [43.35, 8], [45.65, 9], [47.5, 36, 37], [51.75, 9, 8], [61.35, 17], [66.95, 16], [72.7, 4]],
    dee: [[0, 4], [20.45, -6]],
    twins: [[0, -12, -13], [4.45, -6, "Maurice and his twin sister Maurine"], [11.95, -6], [16, -12], [19.3, -13], [28.85, -6], [43, -7]],
    malone: [[0, -2, -3], [4.65, 2, 3], [6.7, -4, -5], [10.5, 4, 5], [13.55, 4], [24.15, 4, "Dee Hutchins and his business partner Duke Elliott"], [40.85, 4], [45.95, 4, 5], [54.3, 4], [65, 4, "Duke Elliott · Dee’s partner in Malone"], [72.1, 4], [89.15, 4, 5], [95.75, 2], [100.1, 1]],
    marions: [[0, 2], [2.4, 3], [5.8, 6], [10.2, 60, 30], [14.2, 30, 31], [17.9, 15, 14], [22, 7], [31.45, 7, 6], [40.65, 3], [43.35, 60], [46, 3]]
  };
  const short = {
    "1": "DeWitt",
    "2": "Allen Hutchins",
    "3": "Sarah Snyder",
    "4": "Dee Hutchins",
    "5": "Barbara Hammond",
    "6": "Richard Snyder",
    "7": "Marion Bucher",
    "8": "Clarence Hutchins",
    "9": "Jeanette Watson",
    "12": "William H. Snyder",
    "14": "Harold Bucher",
    "15": "Marion Muir",
    "16": "DeWitt Hutchins",
    "19": "Margaret Moore",
    "30": "William Muir · son",
    "31": "Anna Yeager",
    "48": "John Nicholas Schneider",
    "49": "Mary Ann Laubacher",
    "60": "William Muir · soldier",
    "61": "Charlotte Stephens",
    "256": "Thomas · third",
    "512": "Thomas · second",
    "1024": "Thomas · Salem",
    "4096": "Mathew · son",
    "8192": "Mathew · father",
    "16384": "George Hutchins",
    "-1": "Christine",
    "-2": "Alexander · father",
    "-3": "Carol Wintrode",
    "-4": "Alexander · grandfather",
    "-6": "Maurice Wintrode",
    "-7": "Muriel Jackson",
    "-9": "Zinaida",
    "-11": "Martha",
    "-12": "Harry Wintrode",
    "-13": "Elizabeth Fritz",
    "-14": "Francis Jackson",
    "-15": "Catherine Duffy",
    "-24": "Edward Wintrode",
    "-25": "Anna Ogden",
    "-26": "John Fritz",
    "-27": "Mary Ann Staebell",
    "-30": "Edward Duffy",
    "-31": "Frances Brady",
    "-50": "Francis Ogden",
    "-54": "Frank Staebell",
    "-63": "Catharine Brady",
    "-192": "Jacob Winteroth",
    "-384": "Johann Caspar Wenderoth",
    "-385": "Anna Margaretha Strep"
};
  function person(k) {
    return sides[+(k<0)].get(Math.abs(k));
  }
  function name(k) {
    return short[k] || person(k)?.name || '';
  }
  const cache = new Map();
  function tree(key,second) {
    const token=key+':'+second;
    if (cache.has(token)) return cache.get(token);
    let base = '', light = '';
    sides.forEach((people,i) => {
      const sign = i ? 1 : -1;
      const tips = (key===0 ? [2,3,-2,-3] : [key,second]).filter(k=>k && i===+(k<0)).map(Math.abs);
      const active = new Set();
      for (const tip of tips) for (let k=tip;k;k>>=1) active.add(k);
      const ink = i ? '#add8de' : '#f2ca80';
      const depth = Math.max(6, Math.floor(Math.log2(Math.max(1,...tips))));
      // Weight each fork by its known descendants in the drawing.
      const widths = new Map();
      function width(k,g) {
        if (g>depth || !people.has(k)) return 0;
        const w = Math.max(1,width(2*k,g+1)+width(2*k+1,g+1));
        widths.set(k,w);
        return w;
      }
      width(1,0);
      function draw(k,g,l,r,x,y) {
        if (!widths.has(k)) return;
        const u=(l+r)/2, h=(g+1)/(depth+1);
        const X=Math.round(400+sign*(16+u*360)*Math.pow(h,.68));
        const Y=Math.round(304-(285-80*u*u)*h);
        const d='M'+x+' '+y+' C'+x+' '+(y-(y-Y)*.6)+' '+X+' '+(Y+(y-Y)*.45)+' '+X+' '+Y;
        const lit=active.has(k);
        const line='<path '+(i===0 && k===2048?'stroke-dasharray="3 4" ':'')+'d="'+d+'" stroke-width="'+(lit?3.5:Math.max(1,5-g*.8))+'"/>';
        const node='<circle cx="'+X+'" cy="'+Y+'" r="'+(lit?(tips.includes(k)?6:3.4):1.8)+'" fill="currentColor"/>';
        if (lit) light+='<g color="'+ink+'">'+line+node+'</g>';
        else base+=line+node;
        const m=l+(r-l)*(widths.get(2*k)||0)/widths.get(k);
        draw(2*k,g+1,l,m,X,Y);
        draw(2*k+1,g+1,m,r,X,Y);
      }
      draw(1,0,0,1,400,304);
    });
    const svg='<svg aria-hidden="true" viewBox="0 0 800 320" fill="none" stroke="currentColor"><g opacity=".38">'+base+'</g>'+light+'<circle cx="400" cy="304" r="6" fill="#fcf2d6"/></svg>';

    cache.set(token,svg);
    return svg;
  }

  const parent = k => Math.sign(k)*(Math.abs(k)>>1);
  function line(k) {
    const keys=[];
    for (;k && person(k);k=parent(k)) keys.unshift(k);
    return keys;
  }
  function relation(k) {
    const path=line(k);
    if (path.length===1) return 'DeWitt & Christine';
    if (path.length===2) return name(path[0])+'’s '+FAMILYAPP.kin(Math.abs(k));
    const root=path[1];
    return name(root).split(' ')[0]+'’s '+FAMILYAPP.kin(Math.abs(k)-(Math.abs(root)-1)*2**(path.length-2));
  }
  function show(id,seconds) {
    const slot=document.getElementById('filmLine');
    const track=cues[id];
    if (!track?.length) {slot.hidden=true;return;}
    const index=track.findLastIndex(c=>c[0]<=seconds);
    const stamp=id+':'+index;
    if (slot.dataset.stamp===stamp && !slot.hidden) return;
    const [,k,other]=track[Math.max(0,index)];
    const next=typeof other==='number'?other:null;
    const note=typeof other==='string'?other:'';
    const pair=next!==null;
    const map=id.startsWith('map');
    const kin=pair||!k?'':relation(k);
    const title=note || (k===1 && next===-1 ? 'Lake Ariel · Pennsylvania' : '') || (k===0?(id==='welcome'||id==='names'?'Allen, Sarah, Carol and Alexander':'The Muir and Ogden families'):
      pair?name(k)+' & '+name(next):(k===-2||k===-4?'Alexander Maksimow':name(k))+' · '+kin);
    slot.dataset.stamp=stamp;
    slot.hidden=false;
    slot.dataset.focus=pair?k+','+next:String(k);
    slot.className=(k<0?'christine ':'')+(map?'mapLine':'');
    const label=document.querySelector('#sText .ln');
    if (label) label.textContent=title;
    slot.innerHTML=k===0 && id!=="welcome" && id!=="names"?tree(60,-50):tree(k,next);
    const chain=document.createElement('ol');
    const path=line(k), alt=pair?line(next):[];
    let labels=path.map(name);
    if (pair) {
      let n=0;
      while(n<Math.min(path.length,alt.length)&&path[n]===alt[n]) n++;
      labels=path.slice(0,n).map(name);
      if (n===0) labels=['DeWitt & Christine'];
      if (n===path.length||n===alt.length) labels=(path.length>alt.length?path:alt).map(name);
      else {
        if (Math.max(path.length,alt.length)>n+1) labels.push('…');
        labels.push(name(k)+' & '+name(next));
      }
    }
    if (k===1 && next===-1) labels=['DeWitt & Christine'];
    if (!k) labels=id==='welcome'||id==='names'?['DeWitt · Allen & Sarah','Christine · Alexander & Carol']:['DeWitt … William Muir','Christine … Francis Ogden'];
    if (labels.length>6) labels=[...labels.slice(0,3),'…',...labels.slice(-2)];
    if (map) labels=[title];
    labels.forEach((text,j)=>{
      const li=document.createElement('li');
      li.textContent=text;
      if (j>1 && j<labels.length-1) li.className='extra';
      chain.appendChild(li);
    });
    slot.appendChild(chain);
    if (k>=1024 && path.includes(1024)) {
      const warning=document.createElement('small');
      warning.textContent='Dorset to Salem · link unconfirmed';
      slot.appendChild(warning);
    }
  }
  return {tree,show};
})();
