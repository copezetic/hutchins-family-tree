// A small rendering of the same pedigrees used in the explorer. Keys use
// the export's numbering (father 2k, mother 2k+1). A minus selects Christine.
window.filmBranch = (() => {
  const sides = [TREE.ancestors, TREE.spouse.ancestors].map(a => new Map(a.map(p => [p.k,p])));
  // An entry starts when the narrator changes subject, independently of the photograph.
  // Numbers select real pedigree paths. Text identifies a person outside the direct line.
  const cues = {
    // Optional fifth value highlights relatives on a card, including people off the direct line.
    crossing: [
      [0,60,30,"William Muir · Father and son"], [2.85,60,61], [5.4,30], [7.86,61],
      [12.8,4358,4359], [17.4,2], [19.3,3],
      [23.3,7832,"George Soule · Sarah’s Mayflower line"],
      [29.8,7832,"Edward Winslow’s household", "Edward Winslow"], [31.77,7832],
      [38.65,4358,7832,"John Alden and George Soule · Duxbury",null,[4358,7832,2176]],
      [47.4,4358], [48.58,7832], [49.87,2176,"Constant Southworth · Allen’s family"],
      [55.4,4358,7832,"Alden and Soule · Mayflower passengers"],
      [61.3,2,3,"Allen and Sarah · The same court entry",null,[4358,7832,2176]],
      [65.05,7832], [70.3,7832,"John · George’s son","John Soule",["john"]],
      [79.6,7832,"Patience · George’s daughter","Patience Haskell",["patience"]],
      [81,7832,"John · George’s son","John Soule",["john"]],
      [82.99,7832,"Patience · George’s daughter","Patience Haskell",["patience"]],
      [88.91,7836,"Francis Eaton · Bristol carpenter"],
      [100.5,7836,"Edward Winslow · Buyer of the land","Edward Winslow"],
      [102.6,7832,"George Soule · Winslow’s household"], [104.05,7836,"Francis Eaton · Four acres for a calf"],
      [119.78,7836,"Samuel · Francis and Sarah’s son","Samuel Eaton",["samuel"]],
      [122.56,3918], [125.84,7836,7837], [129,3918],
      [134.3,3918,"Bridget Fuller · Benjamin’s apprenticeship","Bridget Fuller"],
      [137.92,3918], [142.8,1958,1959], [146.58,7832], [147.94,1958],
      [149.3,1958,1959,"William Soule and Hannah · Dartmouth"], [151.9,1959],
      [153,3918,"Benjamin Eaton · Likely father of Hannah"], [154.3,7836,"Francis Eaton · A link under research"],
      [157.62,1958,1959], [158.68,979,"Hannah Soule · Daughter of William and Hannah"],
      [160.52,489,488], [163.36,61], [166.05,30],
      [167.65,2,3,"DeWitt’s parents · Both Mayflower lines"], [171,2],
      [172,4358,4359], [174.67,8718,"William Mullins · Priscilla’s father"],
      [176.32,3], [177.27,7832], [178.9,7836,"Francis Eaton · Probable ancestor"],
      [180.78,2,3,"Allen Hutchins and Sarah Snyder",null,[4358,4359,8718,7832,7836]]
    ],
    welcome: [[0, 0, "George and Margaret Hutchins"], [8.53, 2, "Allen with his brother John and sister Leslie"], [14.91, 2, 3, "Allen & Sarah · DeWitt’s parents"], [18.3, -6, "Maurice and his ten siblings"], [23.96, -3, -2, "Carol & Alexander · Christine’s parents"], [29.15, 1, -1], [55.36, 0]],
    names: [[0, 2, 3], [2.2, -3, -2], [4.55, 0], [13, 2, "King Huc · A story about the Hutchins name"], [42, 2, "The Hutchins name · Hugh and Huchin"], [52, 2048], [55.4, 3], [57.5, 48], [65.65, -3], [68.8, -384], [76.1, -2], [88, 0], [94.95, 16384, 16385]],
    alden: [[0, 17], [5.2, 8], [12.86, 4358, 4359], [17.9, 4358], [39.9, 4358, 4359], [43.4, 4358], [49.47, 4358, 4359], [97.77, 2179], [99.23, 4358, "John Alden Jr. · Elizabeth’s brother", "John Alden Jr."], [100.97, 2179], [104.12, 1089], [106.97, 1088, 1089], [109.04, 4353], [114.93, 4353, "William Bradford · Alice’s second husband", "William Bradford"], [116.34, 2176], [147.47, 4358, "David Alden · Elizabeth’s brother", "David Alden"], [149.48, 2176, "Mary Southworth · William’s sister", "Mary Southworth"], [155.21, 2179, 2178], [158.72, 1089, 1088, "Two Pabodie sisters married two Southworth brothers"], [162.35, 1089, "Mary Pabodie · Rebecca’s sister", "Mary Pabodie"], [163.5, 1088, "Edward Southworth · William’s brother", "Edward Southworth"], [164.9, 1089, 1088, "Rebecca & William · DeWitt’s direct line"], [173.44, 544], [178.73, 17], [180.58, 8], [182.58, 4358], [192.66, 4358, "John Alden Jr. · Son of John and Priscilla", "John Alden Jr."], [202.66, 4358, 4359]],
    priscilla: [[0, 2179, "Henry Wadsworth Longfellow · Also descended from Elizabeth Alden", "Longfellow"], [4, 4358, 4359], [8.7, 2179, "Longfellow · The Courtship of Miles Standish", "Longfellow"], [19, 4358, "Miles Standish · John Alden’s friend in the poem", "Miles Standish"], [22, 4358], [32.75, 4359], [39.2, 4358], [41.6, 4359], [48.2, 4358], [52.2, 4358, "Miles Standish · John’s friend in the poem", "Miles Standish"], [54.66, 4358], [61.9, 4358, "Standish · Reported dead in the poem", "Miles Standish"], [65, 4358, 4359], [71, 4358, "Miles Standish · The friend who returns", "Miles Standish"], [78.9, 4358], [83.5, 4359], [92.0, 2179], [94.4, 2179, 2178], [98, 2179, "Elizabeth’s descendants · Longfellow’s family", "Longfellow"], [101.5, 17], [106.2, 8], [109.6, 17], [111, 16], [115.9, 1024, "Thomas Hutchins · Two records, one question"], [118.5, 2048, "Thomas · Hugh’s son in Dorset, baptized 1693", "Thomas · Dorset"], [129.2, 1024]],
    salem: [[0, 1024, "Thomas of Salem · Was he Hugh’s son?"], [18.69, 1024, 1025], [29.74, 1024], [49.79, 1024, 1025], [57.7, 1024], [62.52, 2048, "Thomas buried in Dorset · Identity unknown", "Thomas · Identity unknown"], [72.29, 1024], [77.17, 1024, 1025], [79.37, 512, 513], [81.5, 256]],
    revolution: [[0, 256, 257], [7.35, 128], [19.3, 256, "Asa and Isaac · Brothers of Thomas Hutchins", "Asa & Isaac"], [27.9, 128], [32, 256, 257], [36.9, 128]],
    fields: [[0, 48], [3.97, 3], [6.02, 7], [8.94, 60], [12.22, -3], [14.19, -48], [17.85, -50], [21.24, 0]],
    orchard: [[0, 60], [15, -50, "Francis Ogden · Christine’s 3rd great-grandfather · His two fields lay southeast of the Rose farmhouse"], [33.55, 0]],
    map0: [[0, 0]],
    map1: [[0, -50]],
    map2: [[0, 60], [25.79, 60, "Alonzo Benjamin · Came to William’s aid"], [32.18, 60]],
    map6: [[0, -48], [9.85, -24, -25], [12.6, -50], [15.7, -24, -25], [18.5, 60], [22.8, 1, -1]],
    west: [[0, -25, "Rachel and Anna Ogden · Sisters", "Rachel & Anna"], [11.7, -24, -25], [17.5, -25, "Rachel, Anna’s sister, and John Maritz", "Rachel & John Maritz"], [23, -24, -25], [38.4, -12], [43.7, -24, -25], [50.2, -25, "Rachel Maritz · Anna’s sister", "Rachel Maritz"], [55.1, -24, -25], [58, -13]],
    fritz: [[0, -13], [2.35, -13, -12], [6.6, -12], [10.6, -13], [14.35, -54], [52.4, -55], [61.45, -54, -55], [63.4, -27], [65.85, -26], [69.75, -106, "The Schmitts · John Fritz’s mother’s family"], [79.35, -27, -26], [85.2, -27, "Caroline · Mary Ann’s sister", "Caroline"], [88.45, -13]],
    brooklyn: [[0, -7], [5.9, -15], [15.65, -31], [18.55, -62, "James Brady · Probably Frances’s father"], [35.45, -63, "Catharine · James Brady’s widow"], [42.4, -31, -30], [48.2, -15], [56, -31], [59.8, -30], [64.25, -15, "Catherine Duffy · Also called Winchell"], [69.45, -15, -14], [73.5, -15, "Catherine Duffy · Winchell · Jackson"], [77.82, -15, -14], [81, -7], [89.2, -6]],
    maurice: [[0, -6], [15.64, -6, "Charlotte, Maurice’s sister, and Walter Bloom", "Charlotte & Walter"], [20.11, -6], [29.97, -7], [32.33, -6, -7], [33.94, -6], [68.1, -6, "Maurice with Walter Bloom’s band"], [72.96, -6], [79.57, -6, -7], [84.94, -3], [87.64, -6]],
    luga: [[0, -6], [5.6, -4], [17.7, -2], [20.95, -4], [25.7, -9], [30.75, -9, -8], [45.1, -9], [48.5, -4, "Alexander and his siblings · Wasil, Robert and Nina"], [52.85, -4], [55.97, -4, "Alexander Maksimow · Taken to Weener at five"], [62, -9]],
    weener: [[0, -9], [17.4, -4], [20, -8], [36.35, -4], [41.55, -6, -4], [44.85, -6], [50.15, -4, -9], [55.5, -4, -6]],
    portraits: [[0, -4], [22.99, -4, -8], [25.09, -8], [66.87, -4, -19, "Evdochia Brill · Alexander’s grandmother"], [77.04, -19, -9, "Evdochia and her daughter Zinaida"], [80.05, -19], [88.3, -9, -4], [104.19, -4, "Nina · Alexander’s sister", "Nina"], [109.41, -4, "Robert · Alexander’s brother", "Robert"], [111.97, -4, "Wasil · Alexander’s brother", "Wasil"], [114.55, -9, "Zinaida and her second husband", "Zinaida & Wacław"], [118.5, -9, "Alexander’s half-sister · Genowefa", "Genowefa"], [122.7, -9, "Alexander’s half-brother · Stanley", "Stanley"], [124.91, -9, "Alexander’s half-brother · Jan", "Jan"], [131.42, -9, "Alexander’s half-sister · Helena", "Helena"], [135.44, -9], [153.63, -9, -4], [158.71, -4, "Alexander’s older brother · Wasil", "Wasil"], [161.11, -4, "Alexander’s younger sister · Nina", "Nina"], [165.68, -9, -4], [173.1, -4]],
    camps: [[0, -4], [21.89, -9], [24.3, -9, "Zinaida and her second husband Wacław Stelmasik", "Zinaida & Wacław"], [30.42, -9, -4], [49.34, -5], [54.08, -11], [59.91, -5, -4], [63.32, -4]],
    flight: [[0, -9], [6.3, -4, "Alexander and his brothers · Wasilij and Robert"], [11.25, -4, "Nina · Alexander’s sister", "Nina"], [18, -4], [24.35, -4, "Alexander · Five when deported, eighteen on arrival"], [28.3, -4], [38.55, -9], [49.7, -4], [54.95, -4, -5], [59.2, -2], [61.5, -2, -3], [64.6, -6, -7], [66.65, -2, -3], [69.15, -4, -6]],
    home: [[0, 2, 3], [4.67, 3], [20.6, 3, -3], [27.73, 60], [31.72, -50], [36.0, 60], [42.14, -50], [45.84, 0], [51.45, 1, -1]],
    wedding: [[0,1,-1]],
    dorset: [[0, 2], [18.59, 16384, 16385], [39.29, 8192, 4096], [43.0, 2048], [48.43, 2048, "Thomas · Hugh’s son in Dorset", "Thomas · Dorset"], [52.35, 16, 17, "Clarence’s parents · Two branches of Allen’s family"]],
    pleasant: [[0, 1024, 1025], [3.9, -384, -385], [7, -3], [16.3, -50], [20.75, -3], [28, -384], [64.4, -384, -385], [84.4, -192]],
    border: [[0, -192], [24.75, -96], [37.25, -192], [47.4, 256]],
    ice: [[0, 128, 129], [8.82, 256, 257], [11.77, 128, 129], [37.85, 128], [49.4, 9]],
    watson: [[0, 9], [2.1, 4, "DeWitt “Dee” Hutchins · DeWitt’s grandfather"], [6.45, 36, 37], [31.55, 36], [36.65, 37], [39.5, 36, 37], [51.2, 18], [55, 18, 19], [59.45, 9], [68.1, 3]],
    snyder: [[0, 3], [2.65, 6], [9.77, 48], [11.12, 98], [47.77, 49, 48], [50.66, 48], [52.81, 24], [59.1, 99], [61.87, 48], [75.01, 24], [82.23, 12], [84.97, 6]],
    muir: [[0, 60], [10.12, 30], [13.16, 60, 30], [17.96, 60], [26.39, 60, "William Stewart · Muir’s uncle", "William Stewart"], [28.84, 60, 61], [31.72, 61], [34.67, 61, "Dr. Henry Stephens · Charlotte’s brother", "Dr. Henry Stephens"], [37.37, 60, 30, "William and Charlotte’s son · William David Muir, born 1862"], [40.88, 60], [79.78, 1, -1], [87.32, 60], [91.7, 30], [94.12, -24, -25]],
    anna: [[0, -25], [2.3, -50], [5.45, -24], [7.54, -48], [12.64, -24, -25], [16.56, -24], [32.28, -24, -25], [37.63, -24], [46.25, -24, -25], [49.56, -6], [54.78, -24, -25], [58.45, -25, "Rachel · Anna Ogden’s sister", "Rachel Ogden"]],
    dakota: [[0, -13, -12], [7.8, -24, -25], [10.49, -13, -12], [13, -12], [22.65, -26, -27], [23.98, -53, "Catharine Schmidt Fritz · Elizabeth’s grandmother"], [25.93, -27, "Elizabeth’s uncles · Mary Ann Staebell’s brothers", "Mary Ann’s brothers"], [28.85, -12, "Harry Wintrode’s brothers · South Dakota", "Harry’s brothers"], [35.5, -12, -13]],
    clarence: [[0, -12, -13], [3.45, 8, 9], [15.68, 129], [28.3, 129, 128], [30.54, 64], [31.77, 257, "Priscilla Dana · Dana Hutchins’s grandmother"], [34.11, 64, 32], [36.7, 32], [39.33, 16], [56.1, 16, 17], [59.33, 4358, 4359, "John Alden & Priscilla Mullins · Grace’s ancestors"], [62.43, 8], [65.57, 9], [68.52, 36, 37], [72.17, 9, 8], [79.5, 4, "DeWitt Allen Hutchins · Named for his grandfather"]],
    dee: [[0, 4, "DeWitt Allen “Dee” Hutchins · Born 1918"], [11.28, 4, "Dee Hutchins · U.S. Army"], [16.7, 4], [20.45, -6]],
    twins: [[0, -12, -13], [4.45, -6, "Maurice & Maurine · Twins", "Maurice & Maurine"], [11.95, -6], [16, -12], [19.3, -13], [28.85, -6], [43, -7]],
    hansen: [[0, -4, -5, "Christine’s paternal grandparents"], [4.96, -5], [30.41, -10, -11, "Karl and Martha · Helga’s parents"], [33.43, -10], [65.73, -10, "Karl Hansen · A clue on the card"], [72.57, -10, "Karl Hansen · Likely SS Hamburg steward"], [94.02, -5, "Helga Hansen · Karl’s daughter"], [98.23, -10, "Karl Hansen · Likely match"], [111.0, -10, "Karl · Christine’s great-grandfather"], [117.75, -10], [124.58, -10, "Karl Hansen · Bremen, 1942"], [147.48, -10, "Karl Hansen · Postwar review"], [176.47, -11, "Martha · Helga’s mother"], [198.86, -5, -4, "Helga and Alexander · Varel"], [203.78, -5], [206.69, -4], [211.4, -4, "Jan · Alexander’s half-brother", "Jan"], [214.47, -5, -4, "Helga and Alexander · Christine’s grandparents"], [224.24, -2, -3, "Alexander and Carol · Christine’s parents"], [226.81, -1]],
    malone: [[0, -3, -2], [4.22, 2, 3], [10.64, -4, -5], [13.73, 4, 5], [16.64, 4], [25.58, 4, "Dee and his business partner Duke Elliott"], [43.08, 4], [47.81, 4, 5], [53.46, 5], [54.62, 10, 11], [57.28, 10], [59.18, 11], [61.46, 4, 5], [74.92, 4, "Duke Elliott · Dee’s business partner", "Duke Elliott"], [81.59, 4], [102.08, 4, 5], [105.83, 2], [110.06, 1]],
    marions: [[0, 2], [2.4, 3], [5.8, 6], [11.65, 60, 30], [14.2, 30, 31], [17.9, 15, 14], [22, 7], [31.45, 7, 6], [40.65, 3], [43.35, 60], [45.8, 60, 30], [46.76, 15, 7], [47.78, 3]]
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
    "10": "Edward Hammond", "11": "Margaret Seiferth",
    "12": "William H. Snyder",
    "14": "Harold Bucher",
    "15": "Marion Muir",
    "16": "DeWitt Hutchins · 1847",
    "19": "Margaret Moore",
    "30": "William Muir · son",
    "31": "Anna Yeager",
    "48": "John Nicholas Schneider",
    "49": "Mary Ann Laubacher",
    "60": "William Muir · soldier",
    "61": "Charlotte Stephens",
    "3916": "George Soule · son",
    "979": "Hannah Soule",
    "1959": "Hannah · probably Eaton",
    "2048": "Hugh Hutchins",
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
  // Use the archive's numbered pedigree. Keep a stable three-generation
  // window on each branch, pivoting only for more distant generations.
  const cache = new Map();
  const colors = ['#cedfce','#cbdcd9','#f1d6b3','#e9c4b1'];
  const escapeText = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  function fan(root, tips) {
    const active = new Set(tips.flatMap(line));
    const point = (radius,angle) => [radius*Math.cos(angle),radius*Math.sin(angle)].join(' ');
    const sign = Math.sign(root);
    let svg = '<svg viewBox="-160 -160 320 320" aria-hidden="true" data-root="'+root+'">';
    for (let depth=0;depth<3;depth++) {
      const count=2**depth, r=45+(depth-1)*56, R=r+56;
      for(let j=0;j<count;j++){
        const key=root*count+sign*j;
        // The Varel parents are leads, not an established generation.
        const known=person(key)&&key!==-22&&key!==-23;
        const t=j*2*Math.PI/count-Math.PI/2,u=t+2*Math.PI/count,m=(t+u)/2;
        const selected=tips.includes(key);
        const ink=selected?'#234638':!known?'#eae8df':!depth?'#fffdf7':colors[Math.floor(j*4/count)];
        const shape=depth?'M'+point(r,t)+'L'+point(R,t)+'A'+R+' '+R+' 0 0 1 '+point(R,u)+'L'+point(r,u)+'A'+r+' '+r+' 0 0 0 '+point(r,t)+'Z':'M-45 0a45 45 0 1 0 90 0a45 45 0 1 0 -90 0';
        svg+='<g data-key="'+key+'" class="'+(selected?'focus':active.has(key)?'ancestor':'')+'"><path d="'+shape+'" fill="'+ink+'" stroke="#fffdf7" stroke-width="3"/>';
        if([2048,3918].includes(key) && depth) {
          svg+='<path d="M'+point(r+1,t)+' A'+(r+1)+' '+(r+1)+' 0 0 1 '+point(r+1,u)+'" fill="none" stroke="#a16c3e" stroke-dasharray="6 5" stroke-width="4"/>';
        }
        if(known){
          const angle=m*180/Math.PI;
          const pos=depth?'rotate('+angle+') translate('+(r+28)+' 0) rotate('+(angle>=0&&angle<180?-90:90)+')':'';
          const shortName=name(key).split(' · ')[0].replace(/^(Dr|Rev|Capt)\. /,'');
          const words=shortName.split(' ');
          const lines=words.length>1?[words[0],words.at(-1)]:words;
          // Distinguish names repeated within a single chart.
          const qualifier={60:'1837',30:'1862',3916:'son',7832:'father',1024:'Salem',512:'second',256:'third',4096:'son',8192:'father','-2':'father','-4':'grandfather'}[key];
          if(qualifier)lines.splice(1,1,qualifier);
          const limit=depth?112:78;
          svg+='<g transform="'+pos+'" text-anchor="middle" fill="'+(selected?'#fffef9':'#203b30')+'">';
          lines.forEach((word,i)=>{
            const size=Math.min(depth?21:18,limit/(word.length*.57));
            svg+='<text y="'+(size*.32+(i-(lines.length-1)/2)*20)+'" font-family="Georgia,serif" font-size="'+size+'">'+escapeText(word)+'</text>';
          });
          svg+='</g>';
        }
        svg+='</g>';
      }
    }
    return svg+'</svg>';
  }
  function charts(keys,paired=false) {
    const token=paired+'|'+keys.join(',');
    if(cache.has(token))return cache.get(token);
    const windows=[];
    for(const side of [1,-1]){
      const tips=keys.filter(k=>Math.sign(k)===side);
      for(const key of tips.slice().sort((a,b)=>Math.abs(b)-Math.abs(a))){
        const path=line(key);
        if(!windows.some(w=>path.includes(w.root))) windows.push({root:path.at(-3)||side,tips});
      }
    }
    // A comparison within one side needs both windows. Otherwise retain
    // the other family in the same position as a quiet point of reference.
    if(paired && windows.length===1){
      windows.push({root:-Math.sign(windows[0].root),tips:[]});
      windows.sort((a,b)=>Math.sign(b.root)-Math.sign(a.root));
    }
    const markup=windows.map(({root,tips})=>{
      const path=line(root);
      const split=windows.length===2 && Math.sign(windows[0].root)===Math.sign(windows[1].root);
      const label=split && path[1]? name(path[1]).split(' ')[0]+'’s line':name(Math.sign(root));
      return '<article class="'+(tips.length?'active':'quiet')+'">'+fan(root,tips)+'<b>'+escapeText(label)+'</b></article>';
    }).join('');
    cache.set(token,markup);
    return markup;
  }
  function tree(key,second) {
    return '<div class="fans">'+charts(key?[key,second].filter(Boolean):[2,3,-2,-3])+'</div>';
  }
  const parent = k => Math.sign(k)*(Math.abs(k)>>1);
  function line(k) {
    const keys=[];
    for (;k && person(k);k=parent(k)) keys.unshift(k);
    return keys;
  }
  // Use the same point of reference as the film, even for two people with the same name.
  function relation(k) {
    return name(Math.sign(k))+'’s '+FAMILYAPP.kin(Math.abs(k));
  }
  // Each row is a generation on the large family cards. Keys can also identify
  // a historical spelling, or one of two people with the same name.
  const rows = {
    names:[[2,3],[-3,-2]],
    dorset:[[16384,16385],[8192],[4096],[2048],[]],
    salem:[[1024,1025],[512,513],[256,257],[128]],
    revolution:[[256,257],[128,129],[]],pleasant:[[1024,1025],[-384,-385],[-3]],
    snyder:[[3],[6],[48],[98]],farm:[[98,99],[49,48],[24],[12],[6],[3]],
    clarence:[[256,257],[128,129],[64],[32],[16,17,4358,4359],[8]],
    watson:[[36,37],[18,19],[9,8],[4,5],[2],[1]],
    marions:[[60],[30],[15],[7],[3],[1]],
    luga:[[-8,-9],[-4],[-2],[-1]],
  };
  function accent(id,k,next,note) {
    const figs=document.querySelectorAll('#sPhoto .familyLine');
    figs.forEach((fig,i)=>{
      const row=rows[id==='snyder' && i?'farm':id==='clarence' && i?'watson':id];
      if (!row || (id==='welcome'||id==='names') && i) return;
      fig.classList.add('tracked');
      fig.querySelectorAll('span').forEach((el,j)=>{
        const match=row[j]?.some(n=>n===k || n===next);
        el.classList.toggle('lit',id==='dorset' && note.startsWith('Thomas')?j===4:!!match);
      });
    });
    document.querySelectorAll('#sPhoto .pairShot img').forEach((el,j)=>{
      el.classList.toggle('speaking',!next && k===(j?30:60));
    });
  }
  const canopy=document.createElement('aside');
  canopy.className='canopy fans';
  canopy.setAttribute('aria-hidden','true');
  function backdrop(frame,tips) {
    if(canopy.parentElement!==frame)frame.prepend(canopy);
    canopy.innerHTML=charts(tips,true);
  }
  function show(id,seconds,frame) {
    const slot=document.getElementById('filmLine');
    const track=cues[id];
    if (!track?.length) {slot.hidden=true;return;}
    const index=track.findLastIndex(c=>c[0]<=seconds);
    // Some annotations switch inside a longer person cue.
    const phase=id==='luga'?Number(seconds>=11)+Number(seconds>=55.9):
      id==='alden'?Number(seconds>=162.35):id==='priscilla'?Number(seconds>=118.5):0;
    const stamp=phase+':'+id+':'+index;
    const same=slot.dataset.stamp===stamp && !slot.hidden;
    const figure=frame || document.querySelector('#sPhoto figure.on');
    if (same && (!figure?.classList.contains('familyLine') || canopy.parentElement===figure)) return;
    const [,k,other,detail]=track[Math.max(0,index)];
    const next=typeof other==='number'?other:null;
    const note=typeof other==='string'?other:'';
    const pair=next!==null;
    if (figure?.classList.contains('familyLine')) {
      // The diagram can name collateral relatives. Only direct lines belong on the fans.
      const tips=!k ? (id==='welcome'||id==='names'?[2,3,-2,-3]:[60,-50]) : pair ? [k,next] : [k];
      backdrop(figure,tips);
    }
    if (same) return;
    const map=id.startsWith('map');
    const both=k===1 && next===-1;
    const grandfathers=(k===-4 && next===-6)||(k===-6 && next===-4);
    // Keep the two Alexanders distinct in the chain, but use their surname with a spouse.
    const pairName=n=>n===-2 || n===-4?'Alexander Maksimow':name(n);
    const pairLabel=!pair?'':grandfathers?'Maurice Wintrode & Alexander Maksimow':pairName(k)+' & '+pairName(next);
    const intro=id==='welcome'||id==='names';
    const title=(pair && detail) || note || (both ? (id==='muir'?'Lake Ariel · Pennsylvania':'DeWitt & Christine') :
      !k ? (intro?'The four family names':'The Muir and Ogden families') :
      grandfathers ? 'Christine’s two grandfathers' : pair ? pairLabel :
      Math.abs(k)===1 ? name(k) :
      (k===-2||k===-4?'Alexander Maksimow':name(k))+' · '+relation(k));
    if (id==='crossing') {
      const route=track[index][4] || track[index][5] || [k,next];
      document.querySelectorAll('#sPhoto [data-route]').forEach(el=>{
        el.classList.toggle('speaking',route.some(n=>String(n)===el.dataset.route));
      });
    }
    if (id==='alden') {
      // The spoken list moves from the household to the children, then to the three marriages.
      const member=k===2179?'daughter':k===4358?(pair?'parents':'son'):'';
      document.querySelectorAll('#sPhoto [data-house]').forEach(row=>row.classList.toggle('speaking',row.dataset.house===member));
      const selected=k===2179?['parents']:k===1089 && pair?
        (seconds<162.35?['mary','rebecca']:['rebecca']):
        k===1089 || k===1088?['mary']:['david'];
      document.querySelectorAll('#sPhoto [data-union]').forEach(row=>row.classList.toggle('speaking',selected.includes(row.dataset.union)));
    }
    if (id==='flight'||id==='home') {
      document.querySelectorAll('#sPhoto [data-kin]').forEach(row=>{
        const key=+row.dataset.kin;
        row.classList.toggle('speaking',[k,next].includes(key));
        row.classList.toggle('linked',id==='home' && !pair && Math.sign(k)===Math.sign(key));
      });
    }
    if (id==='luga') {
      const place=document.querySelector('#sText .kick');
      if (place) place.textContent=seconds<11?'Germany · Winter of 1944–45':seconds<55.9?'Luga · 1937–1943':'Weener · 1943';
      document.querySelectorAll('#sPhoto [data-grandfather]').forEach(row=>row.classList.toggle('speaking',+row.dataset.grandfather===k));
    }
    if (id==='priscilla') {
      document.querySelectorAll('#sPhoto [data-parent]').forEach(row=>row.classList.toggle('speaking',+row.dataset.parent===k));
      document.querySelectorAll('#sPhoto .registerPair section').forEach((row,i)=>{
        row.classList.toggle('reading',seconds>=118.5 && k===(i?1024:2048));
      });
    }
    accent(id,k,next,note);
    slot.dataset.stamp=stamp;
    slot.hidden=false;
    slot.dataset.focus=pair?k+','+next:String(k);
    slot.className=(k<0?'christine ':'')+(map?'mapLine':'');
    const label=document.querySelector('#sText .ln');
    if (label && id!=='wedding') label.textContent=title;
    slot.innerHTML=k===0 && id!=="welcome" && id!=="names"?tree(60,-50):tree(k,next);
    const chain=document.createElement('ol');
    const path=line(k), alt=pair?line(next):[];
    let labels=path.map(name);
    if (pair) {
      let n=0;
      while(n<Math.min(path.length,alt.length)&&path[n]===alt[n]) n++;
      labels=path.slice(0,n).map(name);
      if (n===0) labels=['DeWitt & Christine'];
      if (n===path.length||n===alt.length) {
        labels=(path.length>alt.length?path:alt).map(name);
      }
      else {
        if (Math.max(path.length,alt.length)>n+1 && n>0) labels.push('…');
        labels.push(pairLabel);
      }
    }
    if (grandfathers) labels=['Christine',pairLabel];
    if (k===1 && next===-1) labels=['DeWitt & Christine'];
    if (id==='welcome' && index===0) labels=['DeWitt','Hutchins family album'];
    else if (!k) labels=id==='welcome'||id==='names'?['DeWitt · Allen & Sarah','Christine · Alexander & Carol']:['DeWitt … William Muir','Christine … Francis Ogden'];
    if (labels.length>6) labels=[...labels.slice(0,3),'…',...labels.slice(-2)];
    // A collateral relative or a friend branches off the documented line.
    // Avoid presenting them as another parent in the chain.
    const sideName = !pair && detail;
    if (sideName) {
      // Keep the relative who connects the speaker's subject to the family.
      // The fork marker means "connected through", not direct descent.
      if (labels.length>=6) labels=[labels[0],labels[1],'…',labels.at(-1)];
      labels.push(sideName);
    }
    if (map) labels=[title];
    labels.forEach((text,j)=>{
      const li=document.createElement('li');
      li.textContent=text;
      if(j>0 && j<labels.length-1 && text!=='…' && !text.includes('&')){
        li.dataset.brief=text.split(' ')[0];
      }
      if (j>1 && j<labels.length-1) li.className='extra';
      if (sideName && j===labels.length-1) li.classList.add('aside');
      if (pair && (text===name(k) || text===name(next))) li.classList.add('selected');
      chain.appendChild(li);
    });
    slot.appendChild(chain);
    if ([path,alt].some(keys=>keys.includes(3918)) || (id==='crossing' && [1959,3918,7836,7837].some(n=>path.includes(n)||alt.includes(n)))) {
      const warning=document.createElement('small');
      warning.textContent='Eaton line · probable';
      slot.appendChild(warning);
    }
    if ([path,alt].some(keys=>keys.length>11&&keys.includes(1024))) {
      const warning=document.createElement('small');
      warning.textContent='Dorset to Salem · link unconfirmed';
      slot.appendChild(warning);
    }
  }
  return {tree,show,cues};
})();
