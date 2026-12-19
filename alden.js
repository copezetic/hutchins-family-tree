// Additional records for the tree panel. Collateral families stay outside the numbered pedigree.
window.aldenRecords = (() => {
  const links = {
    alden: ['American Ancestors · John Alden', 'https://mayflower.americanancestors.org/john-alden-biography'],
    cattle: ['Pilgrim Hall · The Alden household', 'https://www.pilgrimhall.org/john-alden-2/'],
    dorking: ['Dorking Museum · Hearth and Home', 'https://dorkingmuseum.org.uk/hearth-and-home/'],
    site: ['Alden Kindred · The first homesite', 'https://alden.org/alden-first-site/history/'],
    finds: ['Objects from the dig', 'https://alden.org/alden-first-site/archaeology/'],
    passage: ['Southworth Genealogy · Passage account', 'https://www.seekingmyroots.com/members/files/G006371.pdf#page=13'],
    will: ['Constant’s will', 'https://www.seekingmyroots.com/members/files/G006371.pdf#page=36'],
    mary: ['Southworth Genealogy · Edward and Mary', 'https://www.seekingmyroots.com/members/files/G006371.pdf#page=42'],
    marriages: ['Southworths of New England · Two sisters', 'https://cdm16998.contentdm.oclc.org/digital/api/collection/p16998coll15/id/250524/download#page=21'],
    salem: ['Salem Witch Trials · Case 6', 'https://salem.lib.virginia.edu/n6.html'],
    marker: ['Duxbury · Memorial inscription', 'https://www.hmdb.org/m.asp?m=159950'],
    town: ['Duxbury · Preservation minutes', 'https://www.town.duxbury.ma.us/sites/g/files/vyhlif10506/f/minutes/11.14.2024_meeting_minutes_posted.pdf#page=3'],
    heirs: ['Webber · Southworth Genealogy', 'https://archive.org/details/southworthgeneal00slsn']
  };
  const entries = [
    [[8718,4359], 'Four houses on West Street', 'In 1612 William Mullins bought a row of four rental houses in Dorking, Surrey. Several businesses shared the property. Customers came in at street level, and people lived upstairs. William sold the row in 1619, the year before he and his daughter Priscilla sailed.', ['dorking']],
    [[4358,4359,2179], 'Four names in the cattle division', 'A list from Plymouth in 1627 gives a glimpse of the family before the move to Duxbury. John Howland’s group included John and Priscilla Alden and two children, Elizabeth and young John. The records suggest a marriage around 1623. The exact date is unknown.', ['cattle','alden']],
    [[4358,4359,2179], 'The home beside the water', 'The Aldens’ first home stood on a grant of about 100 acres. In 1960, beside today’s school playing fields, Roland Robbins and Russell Edwards investigated its foundations. The building measured about 38 by 10½ feet, with a deep stone-lined cellar at the west end. Glass, pottery and metal objects survived. Some metal finds may relate to John’s work as a cooper. The house you can visit today was built later.', ['site','finds']],
    [[4353,2176,1088], 'Eleven weeks of meals', 'Alice Carpenter Southworth arrived in 1623 aboard the Anne and married Governor William Bradford. Her son Constant followed about five years later, aged roughly fourteen. A family history quotes a 1628 account under the name “Constant Sother”. It lists twenty shillings for passage and eleven weeks of food. His ship and sailing dates remain unknown.', ['passage']],
    [[4358,4359,2176,2178,2179,1088,1089,544,17], 'Three marriages in Duxbury’s families', 'John Alden and Priscilla Mullins had a son David and a daughter Elizabeth. Elizabeth married William Pabodie. Their daughters Mary and Rebecca married two brothers. The brothers and their sister Mary were children of Constant Southworth and Elizabeth Collier.', ['alden','will','mary','marriages'], true],
    [[1089,1088,544,272], 'From Little Compton to Mansfield', 'The Nathaniel Southworth who married Mary Torrey was born on 31 October 1692 to William Southworth and Rebecca Pabodie. Their branch continues through Nathaniel’s son Constant, born in 1730. An alternative pedigree naming Thomas Southworth and Sarah Alden as Nathaniel’s parents lacks supporting evidence for this connection.', ['heirs']],
    [[4358,4359,2179,2178], 'Elizabeth’s husband in the estate papers', 'On 13 June 1688, William Pabodie was among those who acknowledged receiving their shares of John Alden’s estate. The release was made in favor of Elizabeth’s brother Jonathan.', ['alden']],
    [[4358,4359,2179], 'John Jr. at Salem', 'The accused man was Elizabeth’s brother, Captain John Alden Jr. Their father had died in 1687. The Salem archive preserves a warrant dated 31 May 1692, an account of the examination, the order committing him to jail in Boston and his 31 December promise to appear in court.', ['salem']],
    [[4358,4359], 'The memorial stones', 'In 1930 the Alden Kindred installed memorials near their son Jonathan’s grave in the Myles Standish Burying Ground. John and Priscilla’s precise burial places are unknown. Duxbury considered replacement of John’s worn stone in 2024. A later preservation update reports that it was replaced and the old marker moved to the Alden Center for Living History.', ['marker','town']]
  ];
  const unions = `<ul class="aldenUnions">
    <li data-union="david"><b>David Alden</b><i> &amp; </i>Mary Southworth</li>
    <li data-union="mary"><b>Mary Pabodie</b><i> &amp; </i>Edward Southworth</li>
    <li data-union="rebecca"><b>Rebecca Pabodie</b><i> &amp; </i>William Southworth</li>
  </ul>`;
  const path = 'Rebecca and William → Nathaniel Southworth → … → Grace Southworth → Clarence Hutchins → … → DeWitt';
  function panel(side,k) {
    if (side!=='h') return '';
    const rows=entries.filter(([keys])=>keys.includes(+k));
    if (!rows.length) return '';
    return '<section class="aldenNotes"><h3>Family records</h3>'+rows.map(([,title,body,refs,marriages])=>
      `<details><summary>${title}</summary><p>${body}</p>${marriages ? unions+'<p>'+path+'</p><p>Constant’s will names Mary Alden. Published accounts disagree on whether her brother Edward married Mary Pabodie in 1669 or 1671.</p>' : ''}
      ${refs.map(key=>`<a href="${links[key][1]}" target="_blank" rel="noopener noreferrer">${links[key][0]} ↗</a>`).join('')}</details>`).join('')+'</section>';
  }
  return {unions,panel};
})();
