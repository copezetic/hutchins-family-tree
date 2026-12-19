// A small rendering of the same pedigrees used in the explorer. Keys use
// the export's numbering (father 2k, mother 2k+1). A minus selects Christine.
window.filmBranch = (() => {
  const sides = [TREE.ancestors, TREE.spouse.ancestors].map(a => new Map(a.map(p => [p.k,p])));
  const paths = {
    orchard:[60,60,-50,0], muir:[60,60,60,60,15,7,7,3],
    dorset:[2,16384,16384], alden:[17,4358], priscilla:[4358,4358,4358,4358,4358,4358,4358,2179,1024],
    salem:[1024], revolution:[256,128], ice:[128,128,129,8,9],
    watson:[9,36,36,36,18,9], dee:[4,4,4,4,4,4,4,2],
    pleasant:[3,-3,-384], border:[-192,-192,-96,-48,-24], west:[-25,-24,-24,-12,-24],
    fritz:[-13,-54,-54,-54,-54,-26,-27], dakota:[-12,-12,-12,-6,-13,-13],
    brooklyn:[-7,-15,-15,-15,-15,-15,-14,-7], maurice:[-6],
    luga:[-4,-4,-9], weener:[-4,-8,-4], camps:[-4,-9,-11,-4],
    flight:[-4,-4,-9,-4,-2], home:[3,0,0]
  };
  // Short forms distinguish repeated names and identify the names used in the film.
  const short = {1:'DeWitt',2:'Allen Hutchins',3:'Sarah Snyder',4:'Dee Hutchins',7:'Marion Bucher',
    8:'Clarence Hutchins',9:'Jeanette Watson',15:'Marion Muir',16:'DeWitt Hutchins',30:'William Muir · son',
    60:'William Muir · soldier',512:'Thomas · Sarah’s son',1024:'Thomas · Salem',16384:'George · Dorset',
    '-1':'Christine','-2':'Alexander · father','-4':'Alexander · grandfather','-6':'Maurice Wintrode',
    '-7':'Muriel Jackson','-9':'Zinaida','-12':'Harry Wintrode','-13':'Elizabeth Fritz',
    '-14':'Francis Jackson','-15':'Catherine Duffy','-24':'Edward Wintrode','-25':'Anna Ogden',
    '-50':'Francis Ogden','-54':'Frank Staebell','-192':'Jacob Winteroth','-384':'Johann Caspar Wenderoth'};
  const cache = new Map();
  function tree(key) {
    if (cache.has(key)) return cache.get(key);
    let base = '', light = '';
    sides.forEach((people,i) => {
      const sign = i ? 1 : -1;
      const focus = key === 0 ? (i ? 50 : 60) : (i === +(key < 0) ? Math.abs(key) : 0);
      const active = new Set();
      for (let k=focus;k;k>>=1) active.add(k);
      const ink = i ? '#add8de' : '#f2ca80';
      const depth = Math.max(6, Math.floor(Math.log2(focus || 1)));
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
        const node='<circle cx="'+X+'" cy="'+Y+'" r="'+(lit?(focus===k?6:3.4):1.8)+'" fill="currentColor"/>';
        if (lit) light+='<g color="'+ink+'">'+line+node+'</g>';
        else base+=line+node;
        const m=l+(r-l)*(widths.get(2*k)||0)/widths.get(k);
        draw(2*k,g+1,l,m,X,Y);
        draw(2*k+1,g+1,m,r,X,Y);
      }
      draw(1,0,0,1,400,304);
    });
    const svg='<svg aria-hidden="true" viewBox="0 0 800 320" fill="none" stroke="currentColor"><g opacity=".38">'+base+'</g>'+light+'<circle cx="400" cy="304" r="6" fill="#fcf2d6"/></svg>';
    cache.set(key,svg);
    return svg;
  }
  function show(id,index) {
    const slot=document.getElementById('filmLine');
    if (!slot) return;
    const keys=paths[id];
    if (!keys) {slot.hidden=true;return;}
    const key=keys[Math.min(index,keys.length-1)];
    if (slot.dataset.focus===String(key)) return;
    slot.hidden=false;
    slot.dataset.focus=key;
    slot.className=key<0?'christine':'';
    slot.innerHTML=tree(key);
    const people=sides[+(key<0)], line=[];
    for(let k=Math.abs(key);k;k>>=1) {
      if (!people.has(k)) break;
      line.unshift(short[key<0?-k:k] || people.get(k).name);
    }
    const labels=key===0?['DeWitt … William Muir','Christine … Francis Ogden']:line.length>6?[...line.slice(0,3),'…',...line.slice(-2)]:line;
    const chain=document.createElement('ol');
    labels.forEach((name,j)=>{
      const li=document.createElement('li');
      li.textContent=name;
      if (j>1 && j<labels.length-1) li.className='extra';
      chain.appendChild(li);
    });
    slot.appendChild(chain);
    if (key===16384 || key===1024) {
      const note=document.createElement('small');
      note.textContent='Dorset to Salem · link unconfirmed';
      slot.appendChild(note);
    }
  }
  return {tree,show};
})();
