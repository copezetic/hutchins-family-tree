const $ = (s) => document.querySelector(s),
  esc = (s) =>
    String(s ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
function button(label, cmd, on = false) {
  return (
    '<button class="' +
    (on ? "on" : "") +
    '" onclick="' +
    cmd +
    '">' +
    label +
    "</button>"
  );
}
function path(i) {
  let r = [];
  while (i) {
    r.unshift(i);
    i = Math.floor(i / 2);
  }
  return r;
}
function caution(p) {
  if (p.side !== "h") return "";
  const line = path(p.k);
  if (line.includes(3918)) return "Probable Eaton connection";
  if (line.includes(1024) && p.k >= 2048)
    return "Unconfirmed link from Dorset to Salem";
  return "";
}
function kin(i) {
  let n = path(i).length - 1,
    g = a[i].sex === "F" ? "mother" : "father";
  return !n
    ? "Starting person"
    : labels[side] +
        "’s " +
        (n === 1
          ? ""
          : n === 2
            ? "grand"
            : n === 3
              ? "great-grand"
              : n - 2 + "× great-grand") +
        g;
}
function chart() {
  let html = "",
    colors = ["#cedfce", "#cbdcd9", "#f1d6b3", "#e9c4b1"],
    pt = (r, t) => [r * Math.cos(t), r * Math.sin(t)].join(" ");
  // Allocate space to recorded lines instead of drawing 2^depth empty slots.
  const weights = new Map();
  let depth = 0;
  function measure(i, d) {
    if (!a[i]) return 0;
    depth = Math.max(depth, d);
    const father = measure(i * 2, d + 1),
      mother = measure(i * 2 + 1, d + 1);
    const weight = father || mother ? (father || 1) + (mother || 1) : 1;
    weights.set(i, weight);
    return weight;
  }
  measure(root, 0);
  const radius = 106 + 101 * Math.max(depth, 1);
  $("svg").setAttribute(
    "viewBox",
    [-radius, -radius, 2 * radius, 2 * radius].join(" "),
  );
  // Unrecorded lines stay blank, with faint rings to show the full wheel.
  for (let d = depth; d > 0; d--)
    html += `<circle r="${92 + 101 * d}" fill="#efede5" stroke="#fffdf7" stroke-width="3"/>`;
  function branch(i, d, t, u, quadrant) {
    const p = a[i],
      step = u - t,
      m = t + step / 2,
      R = 92 + 101 * d,
      r = R - 101,
      deg = (m * 180) / Math.PI,
      selected = k === i;
    const left = weights.get(i * 2) || 0,
      right = weights.get(i * 2 + 1) || 0;
    if (left || right) {
      const split = t + step * (d < 2 ? 0.5 : (left || 1) / weights.get(i));
      branch(i * 2, d + 1, t, split, d < 2 ? quadrant * 2 : quadrant);
      branch(i * 2 + 1, d + 1, split, u, d < 2 ? quadrant * 2 + 1 : quadrant);
    }
    let shape = d
      ? "M" +
        pt(r, t) +
        " L" +
        pt(R, t) +
        " A" +
        R +
        " " +
        R +
        " 0 0 1 " +
        pt(R, u) +
        " L" +
        pt(r, u) +
        " A" +
        r +
        " " +
        r +
        " 0 0 0 " +
        pt(r, t) +
        " Z"
      : "M-92 0a92 92 0 1 0 184 0a92 92 0 1 0 -184 0";
    let color = !p
      ? "#eae8df"
      : selected
        ? "#234638"
        : !d
          ? "#fffcf3"
          : colors[d === 1 ? quadrant * 2 : quadrant];
    html +=
      "<g " +
      (p
        ? 'role="button" tabindex="0" aria-label="' +
          esc(p.name) +
          '" onclick="pick(' +
          i +
          ")\" onkeydown=\"if(event.key==='Enter')pick(" +
          i +
          ')"'
        : "") +
      ' class="' +
      (selected ? "active" : "") +
      '">' +
      (p ? "<title>" + esc(p.name + " · " + kin(i)) + "</title>" : "") +
      '<path d="' +
      shape +
      '" fill="' +
      color +
      '" stroke="#fffdf7" stroke-width="3"/>';
    if (p) {
      let pos = d
          ? "rotate(" +
            deg +
            ") translate(" +
            (r + 51) +
            " 0) rotate(" +
            (deg > 90 ? 180 : 0) +
            ")"
          : "",
        txt = [
          p.name.split(" ")[0],
          p.surname ||
            (p.name.includes(" ") ? p.name.split(" ").slice(-1)[0] : ""),
          (caution(p) ? "? " : "") + (p.years || ""),
        ];
      const space = d ? Math.max(5, r * step - 4) : 150;
      if (space < 55) {
        txt.pop();
        if (caution(p)) txt[0] = "? " + txt[0];
      }
      if (space < 30)
        txt.splice(0, 2, (caution(p) ? "? " : "") + (txt[1] || txt[0]));
      const size = Math.min(d ? 18 : 20, space / (txt.length * 1.1));
      html +=
        '<g transform="' +
        pos +
        '" text-anchor="middle">' +
        txt
          .map((s, h) => {
            const font = h === 2 ? size * 0.74 : size;
            const width = d ? 87 : 140;
            const fit =
              s.length * font * 0.56 > width
                ? ' textLength="' + width + '" lengthAdjust="spacingAndGlyphs"'
                : "";
            return (
              '<text y="' +
              ((h - (txt.length - 1) / 2) * size * 1.1 + font * 0.34) +
              '" class="' +
              (h === 2 ? "date" : "") +
              '" style="font-size:' +
              font +
              'px"' +
              fit +
              ">" +
              esc(s) +
              "</text>"
            );
          })
          .join("") +
        "</g>";
    }
    html += "</g>";
  }
  branch(root, 0, -Math.PI / 2, Math.PI * 1.5, 0);
  $("svg").innerHTML = html;
  return depth;
}
const yearOf = (a) => {
  const m =
    ((a.born || {}).date || "").match(/\d{4}/) ||
    (a.years || "").match(/^(?:b\.\s*)?(\d{4})/);
  return m ? +(m[1] || m[0]) : null;
};
const TITLE =
  /^(Rev\.?|Reverend|Sergeant|Sgt\.?|Colonel|Col\.?|Deacon|Dea\.?|Capt\.?|Captain|Lt\.?|Lieutenant|Dr\.?)\s+/i;
// a note or picture names its person by first name, surname and birth year; someone known only as "Sarah" is
// named by side and key instead (who: ['h', 2561])
const matches = (a, [first, sur, y]) =>
  a &&
  (typeof sur === "number"
    ? a.side === first && a.k === sur
    : a.name
        .replace(TITLE, "")
        .split(/\s+/)[0]
        .toLowerCase()
        .startsWith(first.toLowerCase()) &&
      a.name.toLowerCase().includes(sur.toLowerCase()) &&
      (y ? Math.abs((yearOf(a) || 0) - y) <= 1 : !yearOf(a)));

const D = FAMILY,
  labels = { h: "DeWitt", c: "Christine" },
  data = { h: {}, c: {} },
  people = [],
  gallery = [],
  chapters = FAMILY_STORY;
const text = (s) => {
  const t = document.createElement("textarea");
  t.innerHTML = String(s ?? "").replace(/<[^>]*>/g, " ");
  return t.value.trim();
};
const fold = (s) =>
  text(s)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
const words = (s) => esc(text(s)).replaceAll("\n", "<br>");
const translations = {
  "club.jpg":
    "Member of the Vareler Turnerbund gymnastics club since 1942. Issued 1 May 1955.",
  "insurance.jpg":
    "Employee insurance. Certificate of the contents of insurance card no. 3. Hansen, Karl, born 8 November 1899 in Rüstringen.",
  "employer.jpg":
    "Employed from 1 July to 15 November 1942. Health insurance fund — Barmer Ersatzkasse, Bremen. Employer — German Labour Front, central administration of communal camps, Bremen. The entry gives no job title.",
  "register.jpg":
    "Membership number 3,058,875. Hansen, Karl. Admitted 1 May 1933. Varel, Weser-Ems. The party register gives no reason for joining.",
  "parish.jpg":
    "Burial fees for the interment of Martha Hansen. One plot with two grave spaces, section J, number 422. Varel, 11 July 1978. This dates the receipt. The identification remains tentative.",
  "burial.jpg":
    "Extract from the cemetery register of the town of Weener. Valentin Maksimow, 44 years old, buried 25 April 1945. Row 3, grave 42, new cemetery. Schökel could not confirm the grave location.",
  "verso.jpg": "Maksimow, Aleksander. Identification number 362 658.",
};
const chapterKeys = chapters.map(
  (c) =>
    new Set(
      c.id === "wedding"
        ? [1, -1]
        : (filmBranch.cues[c.id] || []).flatMap((row) =>
            row.slice(1, 3).filter(Number.isInteger),
          ),
    ),
);
for (const [s, list] of [
  ["h", TREE.ancestors],
  ["c", TREE.spouse.ancestors],
])
  for (const item of list) {
    if (s === "c" && [22, 23].includes(item.k)) continue;
    const p = {
      ...item,
      side: s,
      id: s + item.k,
      images: [],
      notes: [],
      events: [],
      chapters: [],
    };
    data[s][p.k] = p;
    people.push(p);
    const bio = s === "h" ? D.stories[p.k] : null;
    for (const [label, v] of [
      ["Born", p.born],
      ["Married", p.married],
      ["Died", p.died],
      ["Buried", { place: p.buried }],
    ])
      if (v?.date || v?.place) p.events.push([label, v.date, v.place]);
    if (bio?.story) p.notes.push(["Family story", bio.story]);
    if (s === "c")
      for (const source of [D.hansen, D.weener])
        p.notes.push(...(source[p.k] || []));
    for (const n of [...D.notes, ...D.facts])
      if (matches(p, n.who))
        p.notes.push([
          n.story ? "Research note" : "Family detail",
          n.story || n.fact,
        ]);
    p.chapters = chapters.filter((c, i) =>
      chapterKeys[i].has(s === "h" ? p.k : -p.k),
    );
    p.search = fold(
      [p.name, p.years, ...p.events.flat(), ...p.notes.flat()].join(" "),
    );
  }
const byId = Object.fromEntries(people.map((p) => [p.id, p]));
function addImage(v, owners) {
  if (!v.src) return;
  let img = gallery.find((x) => x.src === v.src);
  if (!img) {
    const en = /photos\/(hansen|weener)\//.test(v.src)
      ? translations[v.src.split("/").pop()]
      : null;
    const kind =
      en ||
      /obituary|obit-|advertisement|newspaper|clipping|passport|death notice|service record|draft card|certificate|marriage license|marriage record|census|baptismal record|birth record|wedding announcement/i.test(
        v.cap + " " + v.src,
      )
        ? "Documents"
        : /-stone|grave marker|headstone|gravestone|tombstone/i.test(
              v.src + " " + v.cap,
            )
          ? "Memorials"
          : v.era
            ? "Historical views"
            : "Family photos";
    img = { ...v, kind, en, index: gallery.length, owners: [] };
    gallery.push(img);
  }
  if (v.credit && !img.credit) img.credit = v.credit;
  if (v.cap && img.cap !== v.cap && !img.cap.includes(v.cap))
    img.cap += "\n" + v.cap;
  for (const p of owners)
    if (p && !p.images.includes(img)) {
      p.images.push(img);
      img.owners.push(p);
      p.search += " " + fold([v.cap, v.credit, img.en].join(" "));
    }
}
addImage(
  {
    src: "photos/dewitt-christine-wedding.png",
    cap: "DeWitt and Christine on their wedding day.",
  },
  [data.h[1], data.c[1]],
);
for (const [id, bio] of Object.entries(D.stories))
  for (const v of bio.photos || []) addImage(v, [data.h[id]]);
for (const v of D.gallery)
  addImage(
    v,
    people.filter((p) => matches(p, v.who)),
  );
for (const p of people)
  p.images.sort((a, b) => Number(!!a.era) - Number(!!b.era));
let side = "c",
  a = data.c,
  k = 5,
  root = 1,
  mode = "Tree",
  category = "All",
  route = 0,
  stop = 0,
  scale = 1,
  century = 0,
  album = [],
  current = 0;
const modes = [
  "Tree",
  "People",
  "Gallery",
  "Timeline",
  "Places",
  "Research",
  "Summary",
];
const link = (c) =>
  '<a class="film" href="./?walk=short&amp;chapter=' +
  c.id +
  '">▶ ' +
  words(c.name) +
  "</a>";
const photo = (v) =>
  '<img loading="lazy" src="' +
  esc(v.src) +
  '" alt="' +
  esc(text(v.cap)) +
  '">';
const person = (p, hint = "") =>
  button(
    esc(p.name) +
      "<span>" +
      esc(
        [p.years, labels[p.side], caution(p), hint].filter(Boolean).join(" · "),
      ) +
      "</span>",
    "go('" + p.id + "')",
    p.k === k && side === p.side,
  );
function go(id, center = false) {
  const p = byId[id];
  if (!p) return;
  if (side !== p.side) {
    route = stop = 0;
    side = p.side;
    root = 1;
  }
  a = data[side];
  k = p.k;
  if (center) {
    mode = "Tree";
    root = k;
    $("#q").value = "";
    scale = 1;
  }
  draw(true);
  if (center) window.scrollTo(0, 0);
  else if (innerWidth <= 800) $("#profile").scrollIntoView();
}
function pick(i, center = false) {
  go(side + i, center);
}
function home(s) {
  side = s;
  a = data[s];
  root = 1;
  k = s === "c" ? 5 : 4;
  route = stop = century = 0;
  tab(mode);
}
function tab(m) {
  mode = m;
  scale = 1;
  $("#q").value = "";
  if (m === "Tree" && !path(k).includes(root)) root = 1;
  draw();
  window.scrollTo(0, 0);
}
function view(index, group) {
  album = group === "profile" ? a[k].images : filtered();
  current = album.findIndex((v) => v.index === index);
  const modal = $("dialog");
  if (!modal.open) modal.showModal();
  showPhoto(0);
}
function showPhoto(delta) {
  current = (current + delta + album.length) % album.length;
  const v = album[current];
  $("#zoom").textContent = "Zoom +";
  $("dialog figure").innerHTML =
    '<div class="image">' +
    photo(v) +
    "</div><figcaption>" +
    (current + 1) +
    " / " +
    album.length +
    " · " +
    words(v.cap) +
    "<br>" +
    words(v.credit) +
    (v.en
      ? "<p><strong>English excerpt</strong><br>" + esc(v.en) + "</p>"
      : "") +
    "<nav>" +
    v.owners
      .map((p) =>
        button(
          esc(p.name),
          "this.closest(\'dialog\').close();go('" + p.id + "',true)",
        ),
      )
      .join("") +
    "</nav></figcaption>";
}
$("#zoom").onclick = () =>
  ($("#zoom").textContent = $(".image").classList.toggle("large")
    ? "Fit"
    : "Zoom +");
$("#next").onclick = () => showPhoto(1);
$("#prev").onclick = () => showPhoto(-1);
$("dialog").onkeydown = (e) => {
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    e.preventDefault();
    showPhoto(e.key === "ArrowLeft" ? -1 : 1);
  }
};
function profile() {
  const p = a[k],
    line = path(k)
      .filter((i) => a[i])
      .map((i) =>
        button(esc(a[i].name.split(" ")[0]), "pick(" + i + ",true)", i === k),
      )
      .join(" › ");
  const parents = [2 * k, 2 * k + 1].filter((i) => a[i]),
    mate = k > 1 ? a[k ^ 1] : null;
  const notes = p.notes
    .map(([title, n]) => "<h2>" + words(title) + "</h2><p>" + words(n) + "</p>")
    .join("");
  const shots = p.images.map(
    (v) =>
      '<figure><button onclick="view(' +
      v.index +
      ",'profile')\">" +
      photo(v) +
      "</button><figcaption>" +
      words(v.cap) +
      (v.credit ? "<br>" + words(v.credit) : "") +
      (v.en ? " · English excerpt available" : "") +
      "</figcaption></figure>",
  );
  $("#profile").innerHTML =
    "<small>" +
    esc(
      caution(p) ? caution(p) + " · Possible relationship · " + kin(k) : kin(k),
    ) +
    "</small><h1>" +
    esc(p.name) +
    "</h1>" +
    esc(p.years) +
    "<div id=trail>" +
    line +
    "</div><nav>" +
    button("Center in tree", "pick(k,true)") +
    button("Print profile", "window.print()") +
    "</nav>" +
    (shots.shift() || "") +
    (p.chapters.length
      ? "<h2>In the documentary</h2>" + p.chapters.map(link).join("")
      : "") +
    p.events
      .map(
        ([label, date, place]) =>
          "<p><small>" +
          label +
          "</small><br>" +
          esc([date, place].filter(Boolean).join(" · ")) +
          "</p>",
      )
      .join("") +
    (parents.length
      ? "<h2>Parents</h2><nav>" +
        parents
          .map((i) => button(esc(a[i].name), "pick(" + i + ",true)"))
          .join("") +
        "</nav>"
      : "") +
    (mate && a[Math.floor(k / 2)]
      ? "<p>Other parent of " +
        esc(a[Math.floor(k / 2)].name) +
        "<br>" +
        button(esc(mate.name), "pick(" + mate.k + ",true)") +
        "</p>"
      : "") +
    (p.id === "c11"
      ? "<p>Her parents remain unconfirmed. See Research.</p>"
      : "") +
    notes +
    shots.join("") +
    '<hr><small>Source · Family tree</small><p>Relationships follow the family tree and may change as new records emerge. Select an image for captions and available credits.</p><a href="./?ped=' +
    p.id +
    '">Open full pedigree ↗</a>';
}

const { ROUTES, P, EVENTS } = FAMILYVIS;
let land = "",
  loading;
const project = ([x, y]) => [(x + 128) * 7, (72 - y) * 10];
async function geography() {
  const g = await fetch("geo/ne.json").then((r) => r.json()),
    { scale: s, translate: t } = g.transform;
  const arcs = g.arcs.map((arc) => {
    let x = 0,
      y = 0;
    return arc.map(([u, v]) =>
      project([(x += u) * s[0] + t[0], (y += v) * s[1] + t[1]])
        .map((n) => +n.toFixed(2))
        .join(","),
    );
  });
  function ring(ids) {
    return (
      "M" +
      ids
        .map((i) =>
          i < 0 ? arcs[~i].slice().reverse().join(" ") : arcs[i].join(" "),
        )
        .join(" ") +
      "Z"
    );
  }
  land = g.objects.land50.geometries
    .map((o) =>
      o.type === "Polygon"
        ? o.arcs.map(ring).join("")
        : o.type === "MultiPolygon"
          ? o.arcs.flat().map(ring).join("")
          : "",
    )
    .join("");
  if (mode === "Places" && !$("#q").value) mapView();
}
function mapView() {
  if (!loading)
    loading = geography().catch(() => {
      $("#guide").textContent =
        "Base map unavailable. The route and stops are still accessible.";
    });
  const r = ROUTES[side][route],
    pts = r.stops.map(([name]) => project(P[name])),
    xs = pts.map((p) => p[0]),
    ys = pts.map((p) => p[1]);
  const w = Math.max(
      120,
      Math.max(...xs) - Math.min(...xs) + 90,
      (Math.max(...ys) - Math.min(...ys) + 60) * 2.6,
    ),
    h = w / 2.6;
  const z = $("svg");
  z.setAttribute(
    "viewBox",
    [
      (Math.min(...xs) + Math.max(...xs) - w) / 2,
      (Math.min(...ys) + Math.max(...ys) - h) / 2,
      w,
      h,
    ].join(" "),
  );
  z.setAttribute("aria-label", r.name + " migration route");
  const markers = [];
  z.innerHTML =
    '<path d="' +
    land +
    '" fill="#dadcc4" fill-rule="evenodd" stroke="#8a9d80" stroke-width=".35"/><polyline fill="none" stroke="#984e2c" stroke-dasharray="6 3" vector-effect="non-scaling-stroke" stroke-width="2.5" points="' +
    pts.join(" ") +
    '"/>' +
    pts
      .map(([x, y], i) => {
        const size = w / 57;
        let b = y;
        while (markers.some(([u, v]) => Math.hypot(x - u, b - v) < size * 2.1))
          b += y < h / 2 + Math.min(...ys) ? size * 2.2 : -size * 2.2;
        markers.push([x, b]);
        return (
          '<g role="button" tabindex="0" aria-label="' +
          esc(r.stops[i][0]) +
          '" onclick="chooseStop(' +
          i +
          ")\" onkeydown=\"if(event.key==='Enter')chooseStop(" +
          i +
          ')"><path d="M' +
          x +
          "," +
          y +
          "V" +
          b +
          '" stroke="#19372e" stroke-width="' +
          size / 10 +
          '"/><circle cx="' +
          x +
          '" cy="' +
          b +
          '" r="' +
          size +
          '" fill="' +
          (i === stop ? "#a14a24" : "#194637") +
          '"/><text text-anchor="middle" x="' +
          x +
          '" y="' +
          (b + size * 0.4) +
          '" style="fill:white;font:600 ' +
          size +
          'px system-ui">' +
          (i + 1) +
          "</text></g>"
        );
      })
      .join("");
}
function chooseStop(i) {
  stop = i;
  draw();
}
function filtered() {
  return gallery.filter(
    (v) =>
      v.owners.some((p) => p.side === side) &&
      (category === "All" || v.kind === category),
  );
}
function zoom(factor) {
  const stage = $("#stage"),
    z = $("svg"),
    x = (stage.scrollLeft + stage.clientWidth / 2) / stage.scrollWidth,
    y = (stage.scrollTop + stage.clientHeight / 2) / stage.scrollHeight;
  scale = factor
    ? Math.min(mode === "Tree" ? 12 : 5, Math.max(1, scale * factor))
    : 1;
  z.style.width = z.style.height = scale * 100 + "%";
  stage.scrollLeft = x * stage.scrollWidth - stage.clientWidth / 2;
  stage.scrollTop = y * stage.scrollHeight - stage.clientHeight / 2;
}
function draw(keep = false) {
  let q = fold($("#q").value),
    m = q ? "Search" : mode,
    tree = m === "Tree",
    map = m === "Places",
    list = $("#list"),
    stage = $("#stage"),
    svg = $("svg"),
    guide = "",
    html = "",
    controls = "",
    rows = [],
    offset = list.scrollTop;
  const all = Object.values(a);
  $("#sides").innerHTML = Object.keys(labels)
    .map((s) => button(labels[s], "home('" + s + "')", s === side))
    .join("");
  $("#tabs").innerHTML =
    modes.map((v) => button(v, "tab('" + v + "')", m === v)).join("") +
    '<a href="./?walk=short">▶ Documentary</a><a href="./?walk=both">Complete History</a>';
  document.body.dataset.view = m;
  stage.hidden = !(tree || map);
  if (tree || map)
    controls =
      button("−", "zoom(.75)") +
      button("Fit", "zoom(0)") +
      button("+", "zoom(1.5)");
  if (tree) {
    const depth = chart();
    guide =
      (depth
        ? depth + " generation" + (depth === 1 ? "" : "s") + " back · "
        : "") +
      "Select a name for details. Center a person to explore their branch.";
    svg.setAttribute("aria-label", "Ancestor wheel for " + a[root].name);
    controls +=
      button("Center " + esc(a[k].name.split(" ")[0]), "pick(k,true)") +
      (root !== 1
        ? button("↓ One generation", "pick(Math.floor(root/2),true)") +
          button("Home", "home(side)")
        : "");
  } else if (q || m === "People") {
    const results = (q ? people.filter((v) => v.search.includes(q)) : all).sort(
      (x, y) =>
        Number(fold(y.name).includes(q)) - Number(fold(x.name).includes(q)) ||
        x.name.localeCompare(y.name),
    );
    guide =
      results.length +
      " tree entries · " +
      (q ? "Both families" : labels[side] + "’s family");
    html =
      results.map((p) => person(p)).join("") ||
      "<p>Try a shorter name or place.</p>";
    if (q) controls = button("Clear search", "tab(mode)");
  } else if (m === "Gallery") {
    const set = filtered();
    guide =
      "<nav>" +
      ["All", "Family photos", "Documents", "Memorials", "Historical views"]
        .map((v) => button(v, "category='" + v + "';draw()", category === v))
        .join("") +
      "</nav>";
    html = set
      .map((v) =>
        button(
          photo(v) +
            "<span>" +
            words(v.cap) +
            "</span>" +
            (v.en ? "<em>English excerpt</em>" : ""),
          "view(" + v.index + ")",
        ),
      )
      .join("");
    controls = set.length + " images · " + labels[side] + "’s family";
  } else if (m === "Places") {
    const r = ROUTES[side][route],
      [place] = r.stops[stop],
      term = fold(place.split(",")[0]);
    guide =
      '<label>Family route <select onchange="route=+this.value;scale=1;chooseStop(0)">' +
      ROUTES[side]
        .map(
          (x, i) =>
            '<option value="' +
            i +
            '" ' +
            (route === i ? "selected" : "") +
            ">" +
            esc(x.name) +
            "</option>",
        )
        .join("") +
      "</select></label> · First recorded years across generations";
    mapView();
    let found = all.filter((p) => p.search.includes(term));
    html =
      '<div class="reading"><nav>' +
      r.stops
        .map(([place, year], i) =>
          button(
            i + 1 + ". " + esc(place) + " " + (year || ""),
            "chooseStop(" + i + ")",
            i === stop,
          ),
        )
        .join("") +
      "</nav><h2>" +
      esc(place) +
      "</h2><p>Entries mentioning “" +
      esc(place.split(",")[0]) +
      "” · Namesakes may appear.</p><nav>" +
      found.map((p) => person(p)).join("") +
      "</nav>" +
      chapters
        .filter((c) => fold([c.story,...(c.records||[]).map(r=>[r.kick,r.title,r.copy].join(" "))].join(" ")).includes(term))
        .map(link)
        .join("") +
      "</div>";
  } else if (m === "Timeline") {
    for (const p of all)
      for (const [label, date, place] of p.events) {
        const year = Number(
          date?.match(/\d{4}/)?.[0] || (label === "Born" ? yearOf(p) : 0),
        );
        if (year)
          rows.push([
            year,
            person(p, label + " " + [date, place].filter(Boolean).join(" · ")),
          ]);
      }
    for (const [year, title] of EVENTS[side])
      rows.push([+year, "<p>" + words(title) + "</p>"]);
    rows.sort((x, y) => x[0] - y[0]);
    const centuries = [
      0,
      ...new Set(rows.map(([y]) => Math.floor(y / 100) * 100)),
    ];
    guide =
      "<nav>" +
      centuries
        .map((n) =>
          button(
            n ? n + "s" : "All years",
            "century=" + n + ";draw()",
            century === n,
          ),
        )
        .join("") +
      "</nav>";
    html =
      '<div class="reading">' +
      rows
        .filter(
          ([year]) => !century || (year >= century && year < century + 100),
        )
        .map(
          ([year, entry]) =>
            "<article><b>" + year + "</b>" + entry + "</article>",
        )
        .join("") +
      "</div>";
  } else if (m === "Research") {
    guide = "Both families · Evidence and open questions";
    html =
      '<div class="reading"><small>Unresolved · Varel</small><h2>Who were Martha’s parents?</h2><p>Paul Stiefes and Ida are unverified entries in the family tree. The parish receipt gives no parents. A birth or baptismal record may help identify them.</p>' +
      person(data.c[11]) +
      "<h2>Records with English excerpts</h2>" +
      button(
        "View documents",
        "side='c';a=data.c;k=11;root=1;route=stop=0;category='Documents';tab('Gallery')",
      ) +
      "<h2>Lines under review</h2><p>The connection from Hannah Eaton to Benjamin Eaton remains probable. The proposed link between Dorset and Salem is unconfirmed. A question mark before a date on the chart marks these branches.</p>" +
      person(data.h[3918]) +
      person(data.h[2048]) +
      "<h2>From the family book</h2>" +
      D.book
        .map(
          (b) =>
            "<details><summary>" +
            words(b.title) +
            "</summary><p>" +
            words(b.story) +
            "</p></details>",
        )
        .join("") +
      "<h2>Open questions</h2>" +
      D.open.map((n) => "<p>" + words(n) + "</p>").join("") +
      "<h2>Where sources differ</h2>" +
      D.disagree
        .map(
          ([title, n]) =>
            "<details><summary>" +
            words(title) +
            "</summary><p>" +
            words(n) +
            "</p></details>",
        )
        .join("") +
      "</div>";
  } else if (m === "Summary") {
    guide = "Both families · A history in progress";
    html =
      '<div class="reading"><h1>Our Family Archive</h1>' +
      D.overview
        .map(
          (o) =>
            "<h2>" +
            esc(o.year) +
            " · " +
            words(o.title) +
            "</h2><p>" +
            words(o.say) +
            "</p>",
        )
        .join("") +
      "<h2>Documentary chapters</h2>" +
      chapters
        .map(
          (c) =>
            "<details><summary>" +
            words(c.name) +
            "</summary>" +
            link(c) +
            "<p>" +
            words(c.story) +
            "</p></details>",
        )
        .join("") +
      "</div>";
    controls =
      button("Print summary / Save PDF", "window.print()") +
      button("Print full chapter text", "printAll()");
  }
  $("#guide").innerHTML = guide;
  list.innerHTML = html;
  list.scrollTop = keep ? offset : 0;
  $("footer").innerHTML = controls;
  if (tree || map) zoom(1);
  profile();
  $("#profile").scrollTop = 0;
}
function printAll() {
  const closed = [...document.querySelectorAll("details:not([open])")];
  closed.forEach((x) => (x.open = true));
  window.print();
  closed.forEach((x) => (x.open = false));
}
$("#q").oninput = () => draw();
const requested = new URLSearchParams(location.search).get("person");
if (Object.hasOwn(byId, requested)) {
  const person = byId[requested];
  side = person.side;
  a = data[side];
  k = person.k;
  root = 1;
}
draw();
