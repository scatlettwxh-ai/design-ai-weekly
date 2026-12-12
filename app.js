/* Design × AI Weekly（Every 风格的副本，结构见 ANALYSIS.md）：只读 data.json，按 hash 路由渲染。
   路由：#/  #/week/<id>  #/read/<条目>  #/library[/time/<YYYY-MM>]  #/library/topics[/<主题>]  #/sources */
(() => {
  const app = document.getElementById('app');
  let D, lang = 'en', byId = {}, weekOf = {}, conceptOf = {};
  try { lang = localStorage.getItem('digest-lang') || 'en'; } catch {}

  const UI = {
    'nav.week': ['周报', 'Weekly Digest'], 'nav.library': ['文库', 'Library'], 'nav.map': ['思维导图', 'Mind map'], mapSoon: ['还没画', 'Soon'], mapIntro: ['每个主题一张大图：核心原则、几条分原则、一个贯穿始终的例子，每条都挂着出处。挑一个主题进去。', 'One big picture per topic: the core principle, the principles under it, one running example, and the sources behind each. Pick a topic to open its map.'], mapOpen: ['打开地图', 'Open map'], mapAll: ['全部主题', 'All topics'], mapTopics: ['主题', 'Topics'], mapCollapse: ['收起主题列表', 'Hide topics'], mapExpand: ['展开主题列表', 'Show topics'], mapNone: ['这个主题的思维导图还没画。', 'This topic doesn’t have a mind map yet.'], latestIssue: ['最新一期', 'Latest issue'],
    libSub: ['{n} 篇，来自 {w} 期。', '{n} pieces from {w} weekly issues.'], ago0: ['本周', 'This week'], ago1: ['上周', 'Last week'], agoN: ['{n} 周前', '{n} weeks ago'], fTime: ['月份', 'Month'], vList: ['按时间', 'By time'], vMap: ['按主题', 'By topic'], fSource: ['来源', 'Source'], other: ['其他', 'Other'], clear: ['清除筛选', 'Clear filters'], noMatch: ['没有符合筛选的文章。', 'No pieces match these filters.'], 'nav.sources': ['信息来源', 'Sources'], 'foot.sources': ['来源列表', 'Source list'],
    browseArticles: ['浏览方式', 'Browse articles'], filterArticles: ['筛选文章', 'Filter articles'], allSources: ['全部来源', 'All sources'], allFormats: ['全部体裁', 'All formats'], allMonths: ['全部月份', 'All months'],
    publishedArchive: ['按原文日期归档', 'Originally published'], collectionIssue: ['{month}精选', '{month} collection'],
    search: ['搜索文章', 'Search articles'], none: ['没有找到', 'Nothing found'], ofN: ['前 {a} 条，共 {n} 条', 'Showing {a} of {n}'], loading: ['正在加载…', 'Loading…'],
    pieces: ['篇', 'pieces'], min: ['分钟', 'min'], undated: ['原文未标日期', 'Undated'],
    said: ['这篇讲了什么', 'What it says'], points: ['要点', 'Key points'], use: ['对你有什么用', 'How this helps you as a designer'], try: ['可以试试', 'One thing to try'],
    outline: ['原文是怎么展开的', 'How the piece unfolds'], limits: ['依据与局限', 'Basis and limits'],
    open: ['读完整拆解', 'Read the breakdown'], orig: ['原文', 'Original'],
    related: ['和它有关的几篇', 'Related pieces'], back: ['返回', 'Back to'], topic: ['主题', 'Topic'], source: ['来源', 'Source'],
    published: ['发布', 'Published'], collected: ['收录', 'Added'], length: ['原文长度', 'Length'], format: ['体裁', 'Format'],
    archiveTitle: ['往期', 'All weeks'], topicsTitle: ['按主题看', 'By topic'], graphTitle: ['知识地图', 'Knowledge map'], sourcesTitle: ['来源池', 'Sources'],
    archiveSub: ['{w} 周，{n} 篇。点一周进去看这周的全部文章。', '{w} weeks, {n} pieces. Open a week to read it.'],
    topicsSub: ['每篇只放在它最主要的那个主题下。', 'Each piece sits under its one main topic.'],
    graphSub: ['每个框是一个主题，每篇文章只放在它最主要的主题里。点一篇，会连出和它有关的文章，右边写着为什么有关。', 'Each box is a topic, and each piece sits in its main topic. Click a piece to draw lines to the pieces it relates to; the panel says why.'], noMain: ['还没有文章以它为主', 'No piece has this as its main topic yet'], noLinks: ['还没有和它关联的文章', 'No linked pieces yet'], mostLinked: ['关联最多的几篇', 'Most connected pieces'],
    sourcesSub: ['{n} 个来源。在池子里不代表每期都读。', '{n} sources. Being listed does not mean every issue reads them.'],
    all: ['全部', 'All'], relOnly: ['只看文章关系', 'Piece links only'], reset: ['复位', 'Reset'],
    lgTopic: ['主题', 'Topic'], lgPiece: ['文章', 'Piece'], lgRel: ['文章之间的关系', 'Link between pieces'],
    pickNode: ['点左边任意一篇文章，这里会显示它讲了什么、和哪几篇有关。悬停可以先预览连线。', 'Click any piece to see what it says and which pieces it connects to. Hover to preview the lines.'],
    tmNone: ['还没有', 'Nothing yet'], ovOpen: ['思维导图', 'Mind Map'], ovNote: ['整理者的归纳：每条都标了出自哪几篇，点圆点在右边看原文摘要。没有证据的写在最后的“空白”里。', 'An editor’s synthesis. Every point names the pieces it comes from; click one to read it on the right. What has no evidence is listed under Gaps.'], ovGaps: ['空白：还没有证据的地方', 'Gaps: what has no evidence yet'], ovExpand: ['全部展开', 'Expand all'], ovCollapse: ['全部收起', 'Collapse all'], ovRead: ['读这一篇', 'Read this piece'], ovContrast: ['对立', 'Contrast'], ovUse: ['对你有什么用', 'How it helps you'], ovClose: ['关闭', 'Close'], nPieces: ['{n} 篇', '{n} pieces'], 'group.with': ['用 AI 工作', 'Working with AI'], 'group.products': ['设计 AI 产品', 'Designing AI products'], 'group.agents': ['自己带 agent', 'Running your own agents'], inTopic: ['主要讲这个主题的', 'Mainly about this'], researchNote: ['这些论文来自一次专题研究，每篇只讲它自己的结果。', 'These papers come from one research project. Each entry covers only that paper’s own results.'], alsoIn: ['顺带谈到这个主题的', 'Also touch on it'], ungrouped: ['新收进来、还没分组的', 'New, not grouped yet'], sideBySide: ['并排看时值得注意的', 'Worth noticing side by side'], evidence: ['证据有多硬', 'How solid the evidence is'], groupingNote: ['这一页的分组是整理时加的，原文没有；每条只转述那一篇。', 'The grouping on this page was added here, not by the authors. Each line restates that one piece only.'], ask: ['可以拿来问自己', 'A question to ask yourself'],
    coverage: ['本周查了哪些来源', 'Sources checked this week'], leads: ['没入选的线索', 'Leads that did not make it'],
    week: ['第 {n} 周', 'Week {n}'],
    loadFail: ['内容没有加载出来，刷新再试一次。', 'Content failed to load. Reload to try again.'],
    palettes: ['主题配色', 'Colors by topic'],
    figures: ['图式库', 'Figure styles'], figuresSub: ['文章右侧的图一共有这些画法。每种配了一篇真实文章做样例，图里的字和数字都来自那篇文章。', 'Every way a piece’s figure can be drawn. Each one is shown with a real piece; all words and numbers come from that piece.'], 'foot.figures': ['图式库', 'Figure styles'],
    paletteSets: ['切换整套配色', 'Compare palette sets'],
    paletteInContext: ['用这套配色预览首页', 'Preview this set on the homepage'],
    lightMode: ['浅色模式', 'Light mode'],
    useLightMode: ['切换到浅色模式', 'Switch to light mode'],
    useDarkMode: ['切换到深色模式', 'Switch to dark mode'],
  };
  const FORMAT = { guide: ['官方指南', 'Guide'], article: ['文章', 'Article'], paper: ['论文', 'Paper'], research: ['研究报告', 'Research'], podcast: ['播客', 'Podcast'], video: ['视频', 'Video'], thread: ['X 帖子', 'X thread'] };
  const REL = { '互补': ['互补', 'Complements'], '分歧': ['分歧', 'Disagrees'], '同一案例': ['同一案例', 'Same case'] };
  const STATUS = { '读过正文': ['读过正文', 'Read in full'], '只看过入口': ['只看过入口', 'Listing only'], '还没核实': ['还没核实', 'Not checked yet'] };
  const ALIAS = { dive: 'dive-rhiannon', lenny: 'lenny-josh' };
  const TOPIC_PALETTES = {
    intent: 'ash',
    prototype: 'ink',
    system: 'graphite',
    specialty: 'petrol',
    control: 'forest',
    research: 'slate',
    writing: 'rose',
    video: 'burgundy',
    review: 'forest',
    context: 'ash',
    adoption: 'petrol',
  };
  const PALETTE_SETS = {
    mineral: ['深色矿物', 'Dark Minerals'],
    charcoal: ['炭黑彩线', 'Charcoal & Color'],
    ink: ['版画色墨', 'Print Inks'],
    fog: ['雾色纸张', 'Tinted Paper'],
    signal: ['夜色信号', 'Night Signals'],
    enamel: ['彩釉', 'Matte Enamel'],
    pigment: ['灰彩', 'Muted Pigments'],
    duotone: ['双色套印', 'Duotone Print'],
  };
  function paletteSet(id) {
    return Object.hasOwn(PALETTE_SETS, id) ? id : 'charcoal';
  }

  const i = lang === 'en' ? 1 : 0;
  const idx = () => (lang === 'en' ? 1 : 0);
  const t = (k, v = {}) => (UI[k] || [k, k])[idx()].replace(/\{(\w+)\}/g, (_, n) => v[n]);
  const T = o => (o == null ? '' : typeof o === 'string' ? o : o[lang] || o.zh || '');
  const pair = (m, k) => (m[k] || [k, k])[idx()];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const E = o => esc(T(o));
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = (s, year) => { if (!s) return t('undated'); const [y, m, d] = s.split('-').map(Number); return lang === 'en' ? `${MON[m - 1]} ${d}${year ? ', ' + y : ''}` : `${year ? y + ' 年 ' : ''}${m} 月 ${d} 日`; };
  const range = w => w.start === w.end ? day(w.end) : `${day(w.start)} – ${day(w.end)}`;
  const wn = w => w.id.slice(-2);
  // 研究合集（一份论文研究）也挂在 weekOf 里，但它不是周报：标签写研究名，不写 W49
  const isR = w => w?.kind === 'research';
  const wl = w => isR(w) ? T(w.short) : 'W' + w.id.slice(-2);
  const who = e => [e.source, e.author].filter(Boolean).filter((v, n, a) => a.indexOf(v) === n && !(n && a[0].includes(v))).join(' / ');


  /* ---------- 条目 ---------- */
  const tag = id => conceptOf[id] ? `<a class="tag" href="#/library/topics/${id}">${E(conceptOf[id].name)}</a>` : '';
  const secBody = s => `${s.time ? `<a class="time" href="${esc(s.time.url)}" target="_blank" rel="noopener">▶ ${esc(s.time.label)}</a>` : ''}${(s.body || []).map(p => `<p>${E(p)}</p>`).join('')}${s.image ? `<figure><img src="${esc(s.image.src)}" alt="${E(s.image.alt)}" loading="lazy">${s.image.caption ? `<figcaption>${E(s.image.caption)}</figcaption>` : ''}</figure>` : ''}${s.links ? `<div class="links">${s.links.map(l => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${E(l.label)} ↗</a>`).join('')}</div>` : ''}`;
  /* ---------- Every 式的头版 ---------- */
  // 每个标题挑一个大写字母换成花体（Every 的签名做法）；中文标题不处理
  function swash(o) {
    const txt = T(o); if (lang !== 'en') return esc(txt);
    const m = [...txt.matchAll(/(?<=\s)[A-Z](?=[a-z]{3,})/g)]; if (!m.length) return esc(txt);
    const k = m[Math.min(m.length - 1, 1 + (txt.length % Math.max(1, m.length - 1)))].index;
    return esc(txt.slice(0, k)) + `<span class="hand">${txt[k]}</span>` + esc(txt.slice(k + 1));
  }
  let ART = new Set();
  const art = e => ART.has(e.id) ? `<a class="art" href="#/read/${e.id}" aria-hidden="true" tabindex="-1"><img src="art/${e.id}.jpg" alt="" loading="lazy"></a>` : '';
  /* ===== 图式库 =====
     条目的 figure 字段只有四类数据（steps / compare / stats / bars），但每类有几种画法。
     用哪一种：条目写了 figure.style 就用它；没写就在这类数据能用的画法里轮流分配，相邻的文章不会长得一样。
     首页的小图（mini）只留标题级的短字，长说明放进悬停提示；单篇页会在图下面把说明完整列出来，内容不丢。
     全部画法见 #/figures。新增画法：在 FIG_STYLES 登记名字，在 figCandidates 里说明哪类数据能用，在 FIG_DRAW 里写怎么画。 */
  const FIG_STYLES = {
    lanes: ['泳道：谁做哪一步', 'Lanes: who does which step'], route: ['路线：一站一站', 'Route: stop by stop'],
    ladder: ['时间线', 'Timeline'], tiles: ['编号卡', 'Numbered tiles'],
    cards: ['并排卡片', 'Side-by-side cards'], spine: ['左右对照', 'Face-off'], table: ['对照表', 'Table'],
    hero: ['一个大数字', 'Hero number'], numbers: ['数字墙', 'Number tiles'],
    gap: ['差距图', 'Gap chart'], bars: ['条形图', 'Bars'],
  };
  const whoKey = it => it.who ? (it.who.en || it.who.zh || '') : '';
  function figCandidates(f) {
    if (f.type === 'steps') {
      const actors = new Set(f.items.map(whoKey).filter(Boolean));
      const noted = f.items.some(it => T(it.text));
      // 泳道（lanes）只有站名、看不出每步在做什么，不再自动分配；画法还留着，条目写 style: lanes 才会用
      if (actors.size) return ['ladder', 'tiles'];
      return ['tiles', 'ladder'];   // 横向“路线”在图位里太空，不再自动分配
    }
    if (f.type === 'compare') return f.columns.length === 2 ? ['cards', 'spine'] : ['cards', 'table'];
    if (f.type === 'stats') return ['hero', 'numbers'];
    if (f.type === 'bars') return f.groups.every(g => g.bars.length === 2) ? ['gap', 'bars'] : ['bars'];
    return [];
  }
  let FIG_STYLE = null;
  function styleOf(e) {
    if (!FIG_STYLE) {
      FIG_STYLE = {}; const turn = {}, usedInWeek = {};
      for (const x of D.entries) {
        if (!x.figure) continue;
        const c = figCandidates(x.figure), k = c.join(), used = (usedInWeek[x.week] ||= new Set());
        let pick = c.includes(x.figure.style) ? x.figure.style : null;
        if (!pick) {
          // 轮流分配；同一期里已经用过的画法先跳过，一期里尽量每张图都不一样
          for (let n = 0; n < c.length && !pick; n++) { const s = c[(turn[k] = (turn[k] ?? -1) + 1) % c.length]; if (!used.has(s) || n === c.length - 1) pick = s; }
        }
        used.add(pick); FIG_STYLE[x.id] = pick;
      }
    }
    return FIG_STYLE[e.id];
  }
  const tip = o => T(o) ? ` title="${E(o)}"` : '';
  const num = i => String(i + 1).padStart(2, '0');
  // 单篇页里，图下面把每一步的说明完整列出来
  const figNotes = items => items.some(it => T(it.text)) ? `<ol class="fnotes" role="list">${items.map((it, i) => `<li><span aria-hidden="true">${num(i)}</span><div><b>${E(it.label)}</b>${it.who ? ` <em>${E(it.who)}</em>` : ''}${T(it.text) ? `<p>${E(it.text)}</p>` : ''}</div></li>`).join('')}</ol>` : `<ol class="fnotes labels-only" role="list">${items.map((it, i) => `<li><span aria-hidden="true">${num(i)}</span><div><b>${E(it.label)}</b></div></li>`).join('')}</ol>`;

  const FIG_DRAW = {
    lanes({ items }) {
      const actors = [...new Set(items.map(whoKey))], n = items.length, L = actors.length;
      const lane = it => actors.indexOf(whoKey(it));
      const pts = items.map((it, i) => `${((i + .5) / n * 100).toFixed(2)},${((lane(it) + .5) / L * 100).toFixed(2)}`).join(' ');
      return `<div class="flanes" style="--n:${n};--l:${L}">
        <div class="flanes-names" aria-hidden="true">${actors.map(a => `<span>${E(items.find(it => whoKey(it) === a).who)}</span>`).join('')}</div>
        <div class="flanes-plot" aria-hidden="true">
          ${actors.map((a, k) => `<div class="flane" style="grid-row:${k + 1}"></div>`).join('')}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${pts}" vector-effect="non-scaling-stroke"/></svg>
          ${items.map((it, i) => `<i class="fdot l${lane(it)}" style="grid-column:${i + 1};grid-row:${lane(it) + 1}">${i + 1}</i>`).join('')}
        </div>
        <ol class="flanes-labels" role="list">${items.map(it => `<li${tip(it.text)}><span class="sr">${E(it.who)}: </span>${E(it.label)}</li>`).join('')}</ol>
      </div>${figNotes(items)}`;
    },
    route({ items }) {
      return `<ol class="froute" role="list" style="--n:${items.length}">${items.map((it, i) => `<li class="${i % 2 ? 'down' : 'up'}"${tip(it.text)}><i class="fdot" aria-hidden="true">${i + 1}</i><span>${E(it.label)}</span></li>`).join('')}</ol>${figNotes(items)}`;
    },
    ladder({ items }) {
      return `<ol class="fladder" role="list">${items.map((it, i) => `<li${tip(it.text)}><i class="fdot" aria-hidden="true">${i + 1}</i><div><b>${E(it.label)}</b>${it.who ? `<em>${E(it.who)}</em>` : ''}${T(it.text) ? `<p>${E(it.text)}</p>` : ''}</div></li>`).join('')}</ol>`;
    },
    tiles({ items }) {
      return `<ol class="ftiles" role="list">${items.map((it, i) => `<li${tip(it.text)}><span class="fnum" aria-hidden="true">${num(i)}</span><b>${E(it.label)}</b>${it.who ? `<em>${E(it.who)}</em>` : ''}${T(it.text) ? `<p>${E(it.text)}</p>` : ''}</li>`).join('')}</ol>`;
    },
    cards({ columns, rows }) {
      return `<div class="fcards" style="--n:${columns.length}">${columns.map((c, k) => `<section class="c${k}"><h4>${E(c)}</h4><dl>${rows.map(r => `<div><dt>${E(r.label)}</dt><dd>${E(r.cells[k])}</dd></div>`).join('')}</dl></section>`).join('')}</div>`;
    },
    spine({ columns, rows }) {
      return `<div class="fspine" role="table"><div class="fspine-head" role="row"><b role="columnheader">${E(columns[0])}</b><span></span><b role="columnheader">${E(columns[1])}</b></div>${rows.map(r => `<div role="row"><p role="cell">${E(r.cells[0])}</p><span role="rowheader">${E(r.label)}</span><p role="cell">${E(r.cells[1])}</p></div>`).join('')}</div>`;
    },
    table({ columns, rows }) {
      return `<table class="fcmp"><thead><tr><td></td>${columns.map(c => `<th scope="col">${E(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr><th scope="row">${E(r.label)}</th>${r.cells.map(c => `<td>${E(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    },
    hero({ items }) {
      const [a, ...rest] = items;
      return `<div class="fhero"><div class="fhero-main"><b>${esc(a.value)}</b><span>${E(a.label)}</span></div>${rest.length ? `<div class="fhero-rest">${rest.map(it => `<div><b>${esc(it.value)}</b><span>${E(it.label)}</span></div>`).join('')}</div>` : ''}</div>`;
    },
    numbers({ items }) {
      return `<div class="fnumbers">${items.map(it => `<div><b>${esc(it.value)}</b><span>${E(it.label)}</span></div>`).join('')}</div>`;
    },
    gap({ unit, groups }) {
      const vals = groups.flatMap(g => g.bars.map(b => b.value)), mn = Math.min(...vals), mx = Math.max(...vals);
      const step = unit === '%' ? 10 : Math.pow(10, Math.max(0, Math.floor(Math.log10(mx || 1)) - 0));
      let lo = Math.max(0, Math.floor(mn / step) * step - step), hi = Math.ceil(mx / step) * step; if (unit === '%') hi = Math.min(100, hi); if (hi <= lo) hi = lo + step;
      const pos = v => ((v - lo) / (hi - lo) * 100).toFixed(2), u = unit || '';
      const names = groups[0].bars.map(b => b.label);
      return `<div class="fgap">
        <div class="fgap-legend">${names.map((nm, k) => `<span class="s${k}">${E(nm)}</span>`).join('')}</div>
        ${groups.map(g => { const [a, b] = g.bars, l = Math.min(a.value, b.value), r = Math.max(a.value, b.value);
          return `<div class="fgap-row">${g.label ? `<p>${E(g.label)}</p>` : ''}<div class="fgap-track" aria-hidden="true"><span class="fgap-link" style="left:${pos(l)}%;width:${(pos(r) - pos(l)).toFixed(2)}%"></span><i class="s0" style="left:${pos(a.value)}%"></i><i class="s1" style="left:${pos(b.value)}%"></i></div><div class="fgap-vals"><b class="s0">${esc(a.value + u)}</b><b class="s1">${esc(b.value + u)}</b></div></div>`; }).join('')}
        <div class="fgap-axis" aria-hidden="true"><span>${esc(lo + u)}</span><span>${esc((lo + hi) / 2 + u)}</span><span>${esc(hi + u)}</span></div>
      </div>`;
    },
    bars: f => figureBars(f),
  };

  function figureBars({ unit, groups }) {
    const percent = unit === '%';
    const max = percent ? 100 : Math.max(1, ...groups.flatMap(g => g.bars.map(b => b.value)));
    return `<div class="fbars">
      ${percent ? '<div class="faxis" aria-hidden="true"><span>0%</span><span>50%</span><span>100%</span></div>' : ''}
      <div class="fbar-groups">${groups.map(g => `<div class="fgroup">
        ${g.label ? `<p>${E(g.label)}</p>` : ''}
        ${g.bars.map(b => `<div class="fbar">
          <span>${E(b.label)}</span>
          <span class="ftrack" aria-hidden="true"><span style="width:${(b.value / max * 100).toFixed(2)}%"></span></span>
          <b>${esc(String(b.value) + (unit || ''))}</b>
        </div>`).join('')}
      </div>`).join('')}</div>
    </div>`;
  }

  // 全站只有一套主题色：每个主题一个色相（topic-icons.js），图标、首页分析图、主题地图都从这里取色。
  // 亮度和饱和度统一，只换色相；图表的底色和线条由配色方案从这个颜色混出来
  const hueOf = id => (window.TOPIC_ICONS?.[id] || {}).hue;
  const colorOf = id => (window.TOPIC_ICONS?.[id] || {}).color;
  const topicInk = id => { const h = hueOf(id), tc = colorOf(id); return h == null ? '' : `--topic-hue:${h};--tc:${tc}`; };
  const figIcon = id => { const ic = window.TOPIC_ICONS?.[id]; return ic ? `<span class="ficon" style="--h:${ic.hue}"><svg viewBox="0 0 24 24" aria-hidden="true">${ic.svg}</svg></span>` : ''; };
  function figure(e, preview = false, force) {
    const f = e.figure; if (!f) return '';
    const style = force || styleOf(e), body = (FIG_DRAW[style] || FIG_DRAW.table)(f);
    const content = preview ? `<div class="fig-preview-body" tabindex="0" role="region" aria-label="${E(f.title)}">${body}</div>` : body;
    const palette = TOPIC_PALETTES[e.topic] || 'graphite';
    return `<figure class="fig fig-${f.type} fs-${style}${preview ? ' mini' : ''}" data-figure-palette="${palette}" style="${topicInk(e.topic)}"><figcaption>${E(f.title)}</figcaption>${content}</figure>`;
  }
  // 图式库页面：每种画法配一篇真实文章做样例
  function vFigures() {
    const using = {}; D.entries.forEach(e => { if (e.figure) (using[styleOf(e)] ||= []).push(e); });
    const groups = [['steps', ['lanes', 'route', 'ladder', 'tiles']], ['compare', ['cards', 'spine', 'table']], ['stats', ['hero', 'numbers']], ['bars', ['gap', 'bars']]];
    return `<section class="view figlib">
      <header class="question"><h1>${t('figures')}</h1><p class="figlib-sub">${t('figuresSub')}</p></header>
      <div class="front figlib-grid">${groups.flatMap(([, ids]) => ids).map(id => {
        const list = using[id] || [], e = list[0] || D.entries.find(x => x.figure && figCandidates(x.figure).includes(id));
        return e ? `<section><h2>${FIG_STYLES[id][idx()]}<small>${list.length} ${t('pieces')} · <code>${id}</code></small></h2><div class="card-visual">${figure(e, true, id)}</div><a class="figlib-src" href="#/read/${e.id}">${E(e.title)}</a></section>` : '';
      }).join('')}</div>
    </section>`;
  }
  const cardVisual = e => `<div class="card-visual">${e.figure ? figure(e, true) : art(e)}</div>`;
  function vPalettes(selected) {
    const samples = D.concepts.map(c => D.entries.find(e => e.topic === c.id && e.figure)).filter(Boolean);
    return `<section class="view palette-page">
      <header class="question palette-heading">
        <h1>${t('palettes')}</h1>
        <a href="?palette=${selected}#/">${t('paletteInContext')} →</a>
      </header>
      <nav class="palette-sets" aria-label="${t('paletteSets')}">
        ${Object.entries(PALETTE_SETS).map(([id, name]) => `<a href="#/palettes/${id}"${id === selected ? ' aria-current="page"' : ''}>${name[idx()]}</a>`).join('')}
      </nav>
      <nav class="palette-options" aria-label="${t('palettes')}">
        ${D.concepts.map(c => `<a href="#/library/topics/${c.id}" class="palette-option" data-figure-palette="${TOPIC_PALETTES[c.id] || 'graphite'}">
          <span class="palette-swatch" aria-hidden="true"></span>
          <span>${E(c.name)}</span>
        </a>`).join('')}
      </nav>
      <div class="front palette-examples">
        ${samples.map(e => `<section><h2>${E(conceptOf[e.topic].name)}</h2>${cardVisual(e)}</section>`).join('')}
      </div>
    </section>`;
  }
  const kicker = e => `<p class="kick">${[e.date ? day(e.date, 1) : '', conceptOf[e.topic] ? `<a href="#/library/topics/${e.topic}">${E(conceptOf[e.topic].name)}</a>` : ''].filter(Boolean).join('<span>in</span>')}</p>`;
  const byline = e => `<p class="by">${esc(who(e))}</p>`;
  const first = o => { const x = T(o), m = x.match(/^.*?[.。!?！？](?=\s|$|[^\d])/); return m && m[0].length > 40 ? m[0] : x; };
  function articleRow(e, inWeek = false) {
    const heading = inWeek ? 'h2' : 'h3';
    const description = inWeek ? T(e.gist) : first(e.gist);
    return `<article class="article-row"${inWeek ? ` id="${esc(e.id)}"` : ''}>
      <div>
        ${inWeek ? kicker(e) : ''}
        <${heading} class="article-row-title"><a href="#/read/${e.id}">${swash(e.title)}</a></${heading}>
        <p class="dek">${esc(description)}</p>
        ${byline(e)}
      </div>
      ${cardVisual(e)}
    </article>`;
  }

  /* ---------- 视图 ---------- */
  function vWeek(id) {
    const n = D.weeks.findIndex(w => w.id === id), w = D.weeks[n];
    if (!w) return vLibrary('map');
    const collection = D.concepts.find(c => c.collection?.week === id);
    const es = w.entryIds.map(x => byId[x]);
    const ordered = [...es.filter(e => e.tier === 'pick'), ...es.filter(e => e.tier !== 'pick')];
    const isLatest = n === 0;
    const bands = isLatest ? [...D.concepts].map(c => ({ c, es: D.entries.filter(e => e.topic === c.id && !isR(weekOf[e.week])).sort((a, b) => b.week.localeCompare(a.week)) })).filter(x => x.es.length >= 4).sort((a, b) => b.es.length - a.es.length).slice(0, 4) : [];
    return `<div class="view front">
      <section class="question"><p class="over">${t('week', { n: wn(w) })} · ${range(w)}${collection ? ` · <a href="#/library/topics/${collection.id}">${E(collection.collection.label)} · ${E(collection.name)}</a>` : ''}</p><h1>${swash(w.question)}</h1></section>
      <section class="fp">
        ${ordered.map(e => articleRow(e, true)).join('')}
      </section>
      ${bands.map(x => `<section class="band"><header><h2 class="sect"><a href="#/library/topics/${x.c.id}">${E(x.c.name)}<span>→</span></a></h2><p>${E(x.c.description)}</p></header>${x.es.slice(0, 4).map(e => articleRow(e)).join('')}</section>`).join('')}
      ${w.leads && w.leads.length ? `<section class="band"><header><h2 class="sect">${t('leads')}</h2></header>${w.leads.map(l => `<a class="src" href="${esc(l.url)}" target="_blank" rel="noopener"><b>${E(l.title)}<small>${esc(l.source || '')}</small></b><p>${E(l.note)}</p><span>↗</span></a>`).join('')}</section>` : ''}
    </div>`;
  }

  function relationsOf(id) { return D.relations.filter(r => r.from === id || r.to === id).map(r => ({ ...r, other: byId[r.from === id ? r.to : r.from] })).filter(r => r.other); }
  const relRow = r => `<div class="rel"><span class="mono">${pair(REL, r.type)}</span><div><a href="#/read/${r.other.id}">${E(r.other.title)}</a><p>${E(r.reason)}</p></div></div>`;

  function vRead(id) {
    const e = byId[ALIAS[id] || id];
    if (!e) return vLibrary('map');
    const w = weekOf[e.week], rels = relationsOf(e.id), dek = first(e.gist), restGist = T(e.gist).slice(dek.length).trim();
    return `<div class="view article">
      <header class="ahead">
        <p class="pub"><a href="#/library/topics/${e.topic}">${E(conceptOf[e.topic].name)}</a><span>${isR(w) ? `<a href="#/week/${w.id}">${E(w.short)}</a>` : t('week', { n: wn(w) })}</span></p>
        <h1>${swash(e.title)}</h1>
        <p class="dek">${esc(dek)}</p>
        ${byline(e)}
        <div class="ameta"><span>${[e.date ? day(e.date, 1) : '', pair(FORMAT, e.format), e.minutes ? `${e.minutes} ${t('min')}` : ''].filter(Boolean).join(' · ')}</span><a class="btn" href="${esc(e.original)}" target="_blank" rel="noopener">${t('orig')} ↗</a></div>
        ${e.originalTitle ? `<p class="orig">${esc(e.originalTitle)}</p>` : ''}
      </header>
      ${figure(e)}
      <div class="prose">
        ${restGist ? `<p>${esc(restGist)}</p>` : ''}
        <div class="use"><p class="ul">${t('use')}</p><p>${E(e.use)}</p>${e.try ? `<p class="ul">${t('try')}</p><p>${E(e.try)}</p>` : ''}</div>
        <h2>${t('points')}</h2>
        <ul class="points">${e.points.map(p => `<li>${E(p)}</li>`).join('')}</ul>
        ${e.sections.map((x, j) => `<section id="s${j}"><h2>${E(x.title)}</h2><p class="sum">${E(x.summary)}</p>${secBody(x)}</section>`).join('')}
        <p class="limits"><b>${t('limits')}.</b> ${E(e.limits)}</p>
        ${rels.length ? `<h2 class="sect">${t('related')}</h2>${rels.map(r => `<div class="rel"><span class="kick">${pair(REL, r.type)}</span><a href="#/read/${r.other.id}">${swash(r.other.title)}</a><p>${E(r.reason)}</p></div>`).join('')}` : ''}
      </div>
    </div>`;
  }

  /* ---------- Library：按时间 / 按主题。筛选（来源、体裁）写在网址里：#/library/...?source=Figma&format=podcast ---------- */
  let fSource = null, fFormat = null;
  const SRC = { 'Luke Wroblewski': 'LukeW', 'Anthropic Research': 'Anthropic', 'Lenny’s Podcast': "Lenny's Podcast" };
  const srcKey = e => { const k = e.source.split(' / ')[0].trim(); return SRC[k] || k; };
  let bigSources = [];
  const srcOf = e => (bigSources.includes(srcKey(e)) ? srcKey(e) : '*');
  const qs = (src = fSource, fmt = fFormat) => { const p = []; if (src) p.push('source=' + encodeURIComponent(src)); if (fmt) p.push('format=' + fmt); return p.length ? '?' + p.join('&') : ''; };
  const month = k => { const [y, m] = k.split('-').map(Number); return lang === 'en' ? `${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m - 1]} ${y}` : `${y} 年 ${m} 月`; };
  const publishedMonth = e => e.date?.slice(0, 7);
  /* 主题地图：横向是这个主题的几个阶段，纵向（有的主题才有）是个人/团队；每篇文章一个圆点，只出现一次。
     数据在主题摘要里（content/topic-summaries.json）：每组是一个阶段，每篇的 short 是地图上的短名，row 是行。 */
  const TM_COLORS = ['#8eacc4', '#9dc7ad', '#d5a7b5', '#c9b8e0', '#e0c59a', '#86c2c5'];
  function topicMap(c) {
    const S = c.summary; if (!S || !S.groups?.length || !S.groups.every(g => g.id)) return '';
    const M = { flow: S.flow !== false, rows: S.rows?.length ? S.rows : [{ id: 'all', name: '' }], stages: S.groups.map(g => ({ id: g.id, name: g.name, q: g.q })), place: {} };
    S.groups.forEach(g => g.items.forEach(it => { if (byId[it.id]) M.place[it.id] = { stage: g.id, row: it.row || M.rows[0].id, name: it.short || byId[it.id].title }; }));
    const es = D.entries.filter(e => e.topic === c.id && M.place[e.id]).sort((a, b) => b.week.localeCompare(a.week));
    if (es.length < 3) return '';
    const n = s => es.filter(e => M.place[e.id].stage === s).length, peak = Math.max(1, ...M.stages.map(s => n(s.id)));
    const labeled = M.rows.length > 1, span = M.rows.length + 1;
    const chip = e => `<a class="tm-chip" href="#/read/${e.id}"><i></i><span>${E(M.place[e.id].name)}</span><span class="tm-tip"><b>${E(e.title)}</b><em>${esc(first(e.gist))}</em></span></a>`;
    const cell = (s, r) => { const body = es.filter(e => M.place[e.id].stage === s.id && M.place[e.id].row === r.id).map(chip).join(''); return `<div class="tm-cell${body ? '' : ' none'}"${labeled ? ` data-row="${E(r.name)}"` : ''}>${body || `<span class="tm-nothing">${t('tmNone')}</span>`}</div>`; };

    const PER = 5, cols = Math.min(PER, M.stages.length), lines = [];
    for (let k = 0; k < M.stages.length; k += PER) lines.push(M.stages.slice(k, k + PER).map((s, j) => [s, k + j]));
    return `<div class="tm-lines">${lines.map(line => `<div class="tm${labeled ? '' : ' norows'}${M.flow ? '' : ' noflow'}" style="--n:${cols}">
      ${labeled ? `<div class="tm-rows" style="grid-row:span ${span}"><span></span>${M.rows.map(r => `<b>${E(r.name)}</b>`).join('')}</div>` : ''}
      ${line.map(([s, k]) => `<section class="tm-col" style="--h:${hueOf(c.id) ?? 250};--tc:${colorOf(c.id) || '#8A8A8A'};--c:${hueOf(c.id) == null ? TM_COLORS[k % TM_COLORS.length] : `oklch(.8 .08 ${hueOf(c.id)})`};grid-row:span ${span}"><header><span class="tm-num">${String(k + 1).padStart(2, '0')}</span><h3>${E(s.name)}</h3><p>${E(s.q)}</p><div class="tm-count"><b>${n(s.id)}</b><span style="--w:${Math.round(n(s.id) / peak * 100)}%"></span></div></header>${M.rows.map(r => cell(s, r)).join('')}</section>`).join('')}
    </div>`).join('')}</div>`;
  }

  /* 主题总图：Scarlett 确认过骨架的“整理者的归纳”（content/topic-overviews.json）。
     全屏一棵树：主题 → 几条原则（点开）→ 每条下面的分支 → 出处；点出处在右边半屏看这一篇的摘要，树不动。 */
  function vOverview(c) {
    const O = c.overview, ic = (window.TOPIC_ICONS || {})[c.id] || {}, short = {};
    (c.summary?.groups || []).forEach(g => g.items.forEach(it => { short[it.id] = it.short; }));
    const chip = id => byId[id] ? `<button type="button" class="ov-chip" data-ov-open="${id}"><i></i>${E(short[id] || byId[id].title)}</button>` : '';
    const n = p => new Set(p.branches.flatMap(b => b.ids)).size;
    const branch = b => `<li class="ov-b${b.kind === 'contrast' ? ' contrast' : ''}">${b.kind === 'contrast' ? `<span class="ov-tag">${t('ovContrast')}</span>` : ''}<p>${E(b.text)}</p>${b.ids?.length ? `<div class="ov-chips">${b.ids.map(chip).join('')}</div>` : ''}</li>`;
    const node = (num, title, meta, items, cls = '') => `<li class="ov-p${cls}" data-ov-p><button type="button" class="ov-pn" data-ov-toggle aria-expanded="false"><span class="ov-num">${num}</span><b>${title}</b>${meta ? `<small>${meta}</small>` : '<small></small>'}<span class="ov-caret" aria-hidden="true"></span></button><ul class="ov-bs">${items}</ul></li>`;
    return `<div class="view ov" style="--tc:${ic.color || '#8A8A8A'}">
      <header class="ov-head"><a class="ov-back" href="#/library/topics/${c.id}">← ${E(c.name)}</a><h1>${E(c.name)}</h1><p class="ov-note">${t('ovNote')}</p><button type="button" class="ov-all" data-ov-all>${t('ovExpand')}</button></header>
      <div class="ov-tree">
        <div class="ov-root"><span class="ov-ico">${ic.svg ? `<svg viewBox="0 0 24 24" aria-hidden="true">${ic.svg}</svg>` : ''}</span><b>${E(c.name)}</b><small>${t('nPieces', { n: D.entries.filter(e => e.topic === c.id).length })}</small></div>
        <ol class="ov-ps">
          ${O.principles.map((p, k) => node(String(k + 1).padStart(2, '0'), E(p.title), t('nPieces', { n: n(p) }), p.branches.map(branch).join(''))).join('')}
          ${O.gaps?.length ? node('?', t('ovGaps'), '', O.gaps.map(branch).join(''), ' ov-gap') : ''}
        </ol>
      </div>
      <aside class="ov-panel" hidden aria-live="polite"></aside>
    </div>`;
  }
  function ovPanel(id) {
    const e = byId[id]; if (!e) return '';
    return `<button type="button" class="ov-close" data-ov-close aria-label="${t('ovClose')}">×</button>
      <p class="kick">${esc(who(e))}${e.date ? ` · ${day(e.date, 1)}` : ''}</p>
      <h2>${E(e.title)}</h2>
      <p class="dek">${E(e.gist)}</p>
      ${T(e.use) ? `<div class="ov-use"><p class="ul">${t('ovUse')}</p><p>${E(e.use)}</p></div>` : ''}
      <a class="btn" href="#/read/${e.id}">${t('ovRead')} →</a>`;
  }
  function closeOv() {
    const ov = app.querySelector('.ov'); if (!ov) return;
    ov.classList.remove('has-panel'); const pane = ov.querySelector('.ov-panel'); pane.hidden = true; pane.innerHTML = '';
    ov.querySelectorAll('.ov-chip.on').forEach(x => x.classList.remove('on'));
  }

  /* 思维导图页：左边是可以收起的主题导航（按三大类），右边是这个主题的知识地图（dist/maps/<主题>.html，嵌在 iframe 里）。 */
  /* 思维导图首页：按三大类排主题卡片，点有地图的卡片进画布；没画的灰着标“还没画” */
  function vMapIndex() {
    const ICO = window.TOPIC_ICONS || {};
    const card = x => { const ic = ICO[x.id] || {}, n = D.entries.filter(e => e.topic === x.id).length;
      const inner = `<span class="mc-ico">${ic.svg ? `<svg viewBox="0 0 24 24" aria-hidden="true">${ic.svg}</svg>` : ''}</span><b>${E(x.name)}</b><p>${E(x.description)}</p><span class="mc-foot"><small>${t('nPieces', { n })}</small>${x.map ? '' : `<small class="soon">${t('mapSoon')}</small>`   /* 整张卡片可点，不再每张都写“Open map →” */}</span>`;
      return x.map ? `<a class="mcard" href="#/map/${x.id}" style="--tc:${ic.color || '#8A8A8A'}">${inner}</a>` : `<div class="mcard off" style="--tc:${ic.color || '#8A8A8A'}">${inner}</div>`; };
    const groups = ['with', 'products', 'agents'].map(g => { const xs = D.concepts.filter(x => (x.group || 'with') === g); return xs.length ? `<section class="mgroup"><h2>${t('group.' + g)}</h2><div class="mcards">${xs.map(card).join('')}</div></section>` : ''; }).join('');
    return `<div class="view mindex"><header class="mi-head"><h1>${t('nav.map')}</h1></header>${groups}</div>`;
  }

  function vMindMap(c) {
    const ICO = window.TOPIC_ICONS || {};
    const cnt = id => D.entries.filter(e => e.topic === id).length;
    const item = x => { const ic = ICO[x.id] || {}, on = x === c;
      const inner = `<span class="mm-ico" style="--tc:${ic.color || '#8A8A8A'}">${ic.svg ? `<svg viewBox="0 0 24 24" aria-hidden="true">${ic.svg}</svg>` : ''}</span><span class="mm-name">${E(x.name)}</span>${x.map ? `<small>${cnt(x.id)}</small>` : `<small class="soon">${t('mapSoon')}</small>`}`;
      return x.map ? `<a class="mm-item${on ? ' on' : ''}" href="#/map/${x.id}"${on ? ' aria-current="page"' : ''}>${inner}</a>` : `<span class="mm-item off">${inner}</span>`; };
    const groups = ['with', 'products', 'agents'].map(g => { const xs = D.concepts.filter(x => (x.group || 'with') === g); return xs.length ? `<section><h2>${t('group.' + g)}</h2>${xs.map(item).join('')}</section>` : ''; }).join('');
    const src = c?.map ? `${lang === 'en' ? c.map.replace(/\.html$/, '.en.html') : c.map}?embed=1` : '';
    const ic = ICO[c?.id] || {};
    // 顶上一行只有这个主题的名字，不能点（2026-12-11 去掉了弹出的主题列表：换主题就回 All topics）
    return `<div class="view mmap">
      <header class="mm-head">
        <a class="mm-back" href="#/map" aria-label="${t('mapAll')}" title="${t('mapAll')}"><span aria-hidden="true"></span>${t('mapAll')}</a><span class="mm-sep" aria-hidden="true">/</span>
        <h1 class="mm-title"><span class="mm-ico" style="--tc:${ic.color || '#8A8A8A'}">${ic.svg ? `<svg viewBox="0 0 24 24" aria-hidden="true">${ic.svg}</svg>` : ''}</span><b>${E(c?.name)}</b></h1>
      </header>
      <div class="mm-stage">${src ? `<iframe class="mm-frame" src="${src}" title="${E(c.name)}"></iframe>` : `<p class="empty">${t('mapNone')}</p>`}</div>
    </div>`;
  }

  function vLibrary(view, sel) {
    const count = k => { const m = {}; D.entries.forEach(e => { const v = k(e); m[v] = (m[v] || 0) + 1; }); return m; };
    const sc = count(srcKey); bigSources = Object.keys(sc).filter(k => sc[k] >= 2).sort((a, b) => sc[b] - sc[a]);
    const fc = count(e => e.format), sources = bigSources.map(k => [k, k]);
    if (D.entries.some(e => srcOf(e) === '*')) sources.push(['*', t('other')]);
    const formats = Object.keys(fc).sort((a, b) => fc[b] - fc[a]).map(k => [k, pair(FORMAT, k)]);
    const list = D.entries.filter(e => (!fSource || srcOf(e) === fSource) && (!fFormat || e.format === fFormat)).sort((a, b) => b.week.localeCompare(a.week) || String(b.date).localeCompare(String(a.date)));
    const any = fSource || fFormat, byTopic = view === 'map';
    const select = (kind, label, all, options, selected) => `<label class="filter-select">
      <span>${t(label)}</span><select data-article-filter="${kind}">
        <option value="">${t(all)}</option>
        ${options.map(([value, name]) => `<option value="${esc(value)}"${value === selected ? ' selected' : ''}>${esc(name)}</option>`).join('')}
      </select></label>`;
    const row = (e, meta, text) => `<div class="lrow"><a class="lmain" href="#/read/${e.id}"><b>${swash(e.title)}</b><em${text ? ' class="full"' : ''}>${E(text || e.gist)}</em></a><div class="lmeta"><span>${esc(who(e))}</span>${meta}</div></div>`;
    let base, groups, heading, rows, map = '';
    if (byTopic) {
      const totals = count(e => e.topic);
      const topics = D.concepts.map(c => ({ c, es: list.filter(e => e.topic === c.id) })).sort((a, b) => (totals[b.c.id] || 0) - (totals[a.c.id] || 0));
      const cur = topics.find(x => x.c.id === sel) || topics[0], c = cur.c, also = list.filter(e => (e.also || []).includes(c.id));
      base = `#/library/topics/${c.id}`;
      map = any ? '' : topicMap(c);
      const meta = e => `<span>${day(e.date || weekOf[e.week].start)}</span>`;
      // 主题分两大类，各占一行：设计本身 / 怎么带 agent 干活（content/library.json 里每个主题的 group）
      // 主题卡片：每个主题一个 Lucide 线性图标和自己的色相（topic-icons.js），按大类分三行
      const ICO = window.TOPIC_ICONS || {};
      const card = x => { const ic = ICO[x.c.id]; return `<a class="tcard${x === cur ? ' on' : ''}" href="#/library/topics/${x.c.id}${qs()}"${x === cur ? ' aria-current="page"' : ''} style="--h:${ic ? ic.hue : 0};--tc:${ic ? ic.color : '#8A8A8A'}"><span class="tico">${ic ? `<svg viewBox="0 0 24 24" aria-hidden="true">${ic.svg}</svg>` : ''}</span><span class="tname"><b>${E(x.c.name)}</b><small>${t('nPieces', { n: x.es.length })}</small></span></a>`; };
      // 三个类型（content/library.json 的 group）做成一排切换，只显示当前类型的主题卡片；点类型就进它篇数最多的主题
      const types = ['with', 'products', 'agents'].map(g => ({ g, xs: topics.filter(x => (x.c.group || 'with') === g) })).filter(x => x.xs.length);
      const curType = types.find(x => x.xs.includes(cur)) || types[0];
      // 2026-12-11 两级选择合成一级：11 个主题一次摆出来，按大类分组；大类名只是小标签，不能点；主题沿用带颜色图标的卡片
      groups = `<div class="tflat">${types.map(x => `<div class="tgrp" style="--n:${x.xs.length}"><span>${t('group.' + x.g)}</span><div class="tcards">${x.xs.map(card).join('')}</div></div>`).join('')}</div>`;
      const collectionWeek = weekOf[c.collection?.week];
      heading = `${collectionWeek ? `<div class="collection-links"><span>${E(c.collection.label)}</span><a href="#/week/${collectionWeek.id}">${t('collectionIssue', { month: month(collectionWeek.end.slice(0, 7)) })} ↗</a></div>` : ''}<h2 class="sr">${E(c.name)}</h2><p>${E(c.description)}</p>`;   // 主题名已经在上面选中的卡片里，这里只留说明；思维导图按钮去掉了（顶栏有入口）
      const blocks = c.collection
        ? [...new Set(cur.es.map(publishedMonth))].sort().reverse().map(k => [k ? month(k) : t('undated'), cur.es.filter(e => publishedMonth(e) === k)])
        : [[t('inTopic'), cur.es]];
      if (also.length) blocks.push([t('alsoIn'), also]);
      rows = blocks.filter(([, entries]) => entries.length).map(([label, entries]) => `<section class="lweek"><h3 class="week-label">${label}</h3>${entries.map(e => row(e, meta(e) + (e.topic !== c.id ? tag(e.topic) : ''))).join('')}</section>`).join('');
      // 主题摘要：按“在回答什么问题”分组，每篇一两句转述（content/topic-summaries.json）。筛选时只留文章，不显示说明文字
      const S = c.collection ? null : c.summary;
      if (S && cur.es.length) {
        const used = new Set(), inCur = new Set(cur.es.map(e => e.id));
        const gs = S.groups.map(g => ({ g, its: g.items.filter(it => inCur.has(it.id)) })).filter(x => x.its.length);
        gs.forEach(x => x.its.forEach(it => used.add(it.id)));
        const rest = cur.es.filter(e => !used.has(e.id));
        const plain = (label, entries) => entries.length ? `<section class="lweek"><h3 class="week-label">${label}</h3>${entries.map(e => row(e, meta(e) + (e.topic !== c.id ? tag(e.topic) : ''))).join('')}</section>` : '';
        rows = 
          gs.map(({ g, its }) => `<section class="lweek tgroup"><header class="gh">${g.name ? `<p class="gstage">${String(S.groups.indexOf(g) + 1).padStart(2, '0')} · ${E(g.name)}</p>` : ''}<h3 class="gq">${T(g.q) ? E(g.q) : t('inTopic')}</h3>${g.note && !any ? `<p class="gnote">${E(g.note)}</p>` : ''}</header>${its.map(it => { const e = byId[it.id]; return `<div class="lrow"><a class="lmain" href="#/read/${e.id}"><b>${swash(e.title)}</b><em class="full">${E(it.text)}</em></a><div class="lmeta"><span>${esc(srcKey(e))}</span><span>${day(e.date || weekOf[e.week].start)}</span></div></div>`; }).join('')}${g.also && !any ? `<p class="galso">${E(g.also)}</p>` : ''}</section>`).join('') +
          plain(t('ungrouped'), rest) +
          (any ? '' : (S.contrasts?.length ? `<section class="tsum"><h3>${t('sideBySide')}</h3><ul>${S.contrasts.map(x => `<li>${E(x)}</li>`).join('')}</ul></section>` : '') + (S.evidence ? `<section class="tsum"><h3>${t('evidence')}</h3><p>${E(S.evidence)}</p>${gs.some(x => T(x.g.q)) ? `<p class="gintro">${t('groupingNote')}</p>` : ''}</section>` : '')) +
          plain(t('alsoIn'), also);
      }
    } else {
      const now = new Date(), ago = w => { if (isR(w)) return T(w.short); if (w === D.weeks[0]) return t('latestIssue'); const n = Math.max(1, Math.floor((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.parse(w.start)) / 6048e5)); return n === 1 ? t('ago1') : t('agoN', { n }); };
      const mk = w => w.end.slice(0, 7), matching = new Set(list.map(e => e.id));
      const published = D.entries.filter(e => e.date && conceptOf[e.topic]?.collection && publishedMonth(e) !== mk(weekOf[e.week]));
      const months = [...new Set([...D.weeks.map(mk), ...(D.research || []).map(mk), ...published.map(publishedMonth)])].sort().reverse();
      const issueEntries = w => w.entryIds.map(id => byId[id]).filter(e => matching.has(e.id)).sort((a, b) => String(b.date).localeCompare(String(a.date)));
      const publishedIn = k => published.filter(e => matching.has(e.id) && publishedMonth(e) === k).sort((a, b) => b.date.localeCompare(a.date));
      const n = k => [...D.weeks, ...(D.research || [])].filter(w => mk(w) === k).sort((a, b) => b.end.localeCompare(a.end)).reduce((total, w) => total + issueEntries(w).length, publishedIn(k).length);
      const cur = months.includes(sel) ? sel : months[0];
      base = months.includes(sel) ? `#/library/time/${sel}` : '#/library';
      const shown = any ? months.filter(n) : [cur];
      groups = (any ? shown : months).map(k => any ? `<a href="#m-${k}" data-jump="m-${k}">${month(k)}<i>${n(k)}</i></a>` : `<a href="#/library/time/${k}" ${k === cur ? 'class="on" aria-current="page"' : ''}>${month(k)}<i>${n(k)}</i></a>`).join('');
      heading = `<h2>${any || !cur ? t('allMonths') : month(cur)}</h2>`;
      const weekHeading = any ? 'h4' : 'h3';
      const weeks = k => [...D.weeks, ...(D.research || [])].filter(w => mk(w) === k).sort((a, b) => b.end.localeCompare(a.end)).map(w => {
        const es = issueEntries(w);
        return es.length ? `<section class="lweek"><${weekHeading} class="week-label"><a href="#/week/${w.id}">${ago(w)}<span>${range(w)}</span></a></${weekHeading}>${es.map(e => row(e, `<span>${day(e.date || w.start)}</span>${tag(e.topic)}`)).join('')}</section>` : '';
      }).join('');
      const monthRows = k => {
        const entries = publishedIn(k);
        return weeks(k) + (entries.length ? `<section class="lweek"><${weekHeading} class="week-label">${t('publishedArchive')}</${weekHeading}>${entries.map(e => row(e, `<span>${day(e.date)}</span>${tag(e.topic)}`)).join('')}</section>` : '');
      };
      rows = any ? shown.map(k => `<section class="library-month" id="m-${k}"><h3>${month(k)}</h3>${monthRows(k)}</section>`).join('') : monthRows(cur);
    }
    // 2026-12-11 去掉了按时间浏览：Articles 只按主题看，上面是主题卡片，下面标题、地图、文章
    return `<div class="view">
      <header class="head plain library-title"><h1>${t('nav.library')}</h1></header>
      <div class="topic-page">
        <nav class="topicpick" aria-label="${t('topic')}">${groups}</nav>
        <header class="thead">${heading}</header>
        ${map}
        <div class="library-results topic-list">${rows || `<p class="empty">${t('noMatch')}</p>`}</div>
      </div></div>`;
  }

  function vSources() {
    const order = ['读过正文', '只看过入口', '还没核实'];
    return `<div class="view"><section class="head plain"><div><h1>${t('sourcesTitle')}</h1><p class="sub">${t('sourcesSub', { n: D.sources.length })}</p></div></section>
      ${order.map(st => { const list = D.sources.filter(s => s.status === st); return list.length ? `<div class="tier" style="margin-top:36px"><h2>${pair(STATUS, st)}</h2><span class="mono">${list.length}</span></div>${list.map(s => `<a class="src" href="${esc(s.url)}" target="_blank" rel="noopener"><b>${esc(T(s.name))}</b><p>${E(s.focus)}<small>${E(s.note)}</small></p><span>↗</span></a>`).join('')}` : ''; }).join('')}</div>`;
  }

  /* ---------- 路由 ---------- */
  /* 动效：首屏文章依次浮现；条形图进入视野时生长。切语言、换筛选（quiet）时不播 */
  let quiet = false;
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)');
  function entrance() {
    let k = 0;
    app.querySelectorAll('.question, .article-row, .band, .entry, .ahead, .tm-col, .lrow').forEach(el => {
      if (k > 6 || el.getBoundingClientRect().top > innerHeight) return;
      el.style.setProperty('--i', k++); el.classList.add('rise');
    });
  }
  let barIO;
  function growBars(skip) {
    barIO?.disconnect();
    const figs = [...app.querySelectorAll('.fig-bars')];
    if (skip || REDUCE.matches || !('IntersectionObserver' in window)) return;
    barIO = new IntersectionObserver(es => es.forEach(en => { if (!en.isIntersecting) return; en.target.classList.remove('grow-pending'); barIO.unobserve(en.target); }), { threshold: 0.2 });
    figs.forEach(f => { f.querySelectorAll('.ftrack span').forEach((s, n) => s.style.setProperty('--i', n)); f.classList.add('grow-pending'); barIO.observe(f); });
  }
  /* 研究合集页：一份论文研究里的全部论文 */
  function vResearch(id) {
    const w = weekOf[id], es = w.entryIds.map(x => byId[x]).filter(Boolean);
    return `<div class="view"><header class="head plain library-title"><h1>${E(w.short)}</h1></header>
      <div class="research-page"><header class="thead"><h2>${E(w.title)}</h2>${w.question ? `<p>${E(w.question)}</p>` : ''}<p class="rnote">${day(w.end)} · ${t('researchNote')}</p></header>
      ${es.map(e => `<div class="lrow"><a class="lmain" href="#/read/${e.id}"><b>${swash(e.title)}</b><em>${E(e.gist)}</em></a><div class="lmeta"><span>${esc(e.source)}</span>${tag(e.topic)}</div></div>`).join('')}</div></div>`;
  }
  // 思维导图是嵌进来的页面，左边的小节列表贴着窗口最左边（离边 24px），不和顶栏对齐
  function alignMapFrame(f) {
    try {
      const d = f.contentDocument; if (!d) return;
      const g = '24px';
      let s = d.getElementById('site-gutter');
      if (!s) { s = d.createElement('style'); s.id = 'site-gutter'; d.head.appendChild(s); }
      s.textContent = `.mini{left:${g}!important}:root{--railw:calc(${g} + 176px)!important}`;
    } catch (_) {}
  }
  document.addEventListener('load', e => { if (e.target.classList?.contains('mm-frame')) alignMapFrame(e.target); }, true);
  addEventListener('resize', () => { const f = document.querySelector('.mm-frame'); if (f) alignMapFrame(f); });
  function route() {
    const [path, query] = location.hash.replace(/^#\/?/, '').split('?'), parts = path.split('/'), [a, b] = parts;
    const requestedPalette = new URLSearchParams(location.search).get('palette');
    const selectedPalette = paletteSet(a === 'palettes' ? b || requestedPalette : requestedPalette);
    const wasLib = !!document.querySelector('.tgrid'), y0 = scrollY;
    const activeFilter = document.activeElement?.dataset.articleFilter;
    let html, nav = '', after = null, title = null;
    const latest = id => (id === D.weeks[0].id ? 'week' : '');
    if (a === 'week' && isR(weekOf[b])) { html = vResearch(b); nav = 'library'; title = T(weekOf[b].short); }
    else if (!a || a === 'week') { const id = weekOf[b] ? b : D.weeks[0].id; html = vWeek(id); nav = latest(id); title = `W${id.slice(-2)} · ${T(weekOf[id].title)}`; }
    else if (a === 'read') { html = vRead(b); nav = latest((byId[ALIAS[b] || b] || {}).week); if (parts[2]) after = () => document.getElementById('s' + parts[2])?.scrollIntoView({ behavior: 'instant' }); }
    else if (a === 'archive') { location.replace('#/library'); return; }
    else if (a === 'topics' || a === 'topic' || a === 'graph') { location.replace('#/library/topics' + (conceptOf[b] ? '/' + b : '')); return; }
    else if (a === 'library') {
      const p = new URLSearchParams(query || ''); fSource = null; fFormat = null;
      const byTopic = b === 'topics' || b === 'map', sel = parts[2]; nav = 'library';
      if (byTopic && byId[sel]) { location.replace('#/read/' + sel); return; }
      if (b === 'time') { location.replace('#/library'); return; }
      if (byTopic && parts[3] === 'overview' && conceptOf[sel]?.overview) { html = vOverview(conceptOf[sel]); title = T(conceptOf[sel].name); }
      else html = vLibrary('map', byTopic ? sel : undefined);
    }
    else if (a === 'map' && !conceptOf[b]) { html = vMapIndex(); nav = 'map'; title = t('nav.map'); }
    else if (a === 'map') { const c = conceptOf[b]; html = vMindMap(c); nav = 'map'; title = `${t('nav.map')} · ${T(c.name)}`; }
    else if (a === 'sources') html = vSources();
    else if (a === 'palettes') html = vPalettes(selectedPalette);
    else if (a === 'figures') { html = vFigures(); title = t('figures'); }
    else if (byId[a] || ALIAS[a]) { const e = byId[ALIAS[a] || a]; html = vWeek(e.week); nav = latest(e.week); after = () => document.getElementById(e.id)?.scrollIntoView({ behavior: 'instant' }); }
    else html = vWeek(D.weeks[0].id), nav = 'week';
    app.innerHTML = html; mark(nav);
    box.hidden = true;
    app.querySelector('.library-title')?.append(searchControl);
    document.body.dataset.paletteSet = selectedPalette;
    document.body.classList.toggle('on-map', a === 'map' && !!conceptOf[b]);   // 只有画布页锁住滚动；卡片页要能往下滚
    if (a === 'library' && wasLib) {   // 在 Library 里换月份、主题、筛选：不重播进场动画，尽量留在原位置
      app.firstElementChild.style.animation = 'none';
      window.scrollTo({ top: Math.min(y0, (document.querySelector('.tgrid, .topic-page, .ov')?.offsetTop ?? 0) - 70), behavior: 'instant' });
    } else window.scrollTo({ top: 0, behavior: 'instant' });
    const group = app.querySelector('.tnav, .topicbar, .topicpick'), activeGroup = group?.querySelector('a.on');
    if (activeGroup && group.scrollWidth > group.clientWidth) {
      const offset = activeGroup.getBoundingClientRect().left - group.getBoundingClientRect().left;
      group.scrollLeft += offset - (group.clientWidth - activeGroup.offsetWidth) / 2;
    }
    if (activeFilter) app.querySelector(`[data-article-filter="${activeFilter}"]`)?.focus({ preventScroll: true });
    after && after(); spy();
    if (!(a === 'library' && wasLib) && !quiet) entrance();
    growBars(quiet);
    quiet = false;
    if (focusSearchOnRoute && q.isConnected) { focusSearchOnRoute = false; focusSearch(); }
    document.title = (title || app.querySelector('h1')?.textContent || '') + ' · Design × AI Weekly';
  }
  const mark = nav => document.querySelectorAll('[data-nav]').forEach(x => x.dataset.nav === nav ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'));
  function spy() {
    const links = [...document.querySelectorAll('.toc a')]; if (!links.length) return;
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) links.forEach(l => l.classList.toggle('on', l.dataset.sec === en.target.id)); }), { rootMargin: '-80px 0px -65% 0px' });
    links.forEach(l => { const s = document.getElementById(l.dataset.sec); s && io.observe(s); });
  }

  /* ---------- 事件 ---------- */
  app.addEventListener('change', ev => {
    const kind = ev.target.dataset.articleFilter;
    if (!kind) return;
    const value = ev.target.value || null;
    const base = ev.target.closest('[data-filter-base]').dataset.filterBase;
    location.hash = base + (kind === 'source' ? qs(value, fFormat) : qs(fSource, value));
  });
  document.addEventListener('click', ev => {
    const mmP = ev.target.closest('[data-mm-pick]'), pop = app.querySelector('.mm-pop');
    if (mmP) { const open = pop.hidden; pop.hidden = !open; mmP.setAttribute('aria-expanded', String(open)); return; }
    if (pop && !pop.hidden && !ev.target.closest('.mm-pop')) { pop.hidden = true; app.querySelector('[data-mm-pick]')?.setAttribute('aria-expanded', 'false'); }
    const ovT = ev.target.closest('[data-ov-toggle]');
    if (ovT) { const li = ovT.closest('[data-ov-p]'), open = !li.classList.contains('open'); li.classList.toggle('open', open); ovT.setAttribute('aria-expanded', String(open)); return; }
    const ovA = ev.target.closest('[data-ov-all]');
    if (ovA) { const ps = [...app.querySelectorAll('[data-ov-p]')], open = ps.some(p => !p.classList.contains('open')); ps.forEach(p => { p.classList.toggle('open', open); p.querySelector('[data-ov-toggle]').setAttribute('aria-expanded', String(open)); }); ovA.textContent = t(open ? 'ovCollapse' : 'ovExpand'); return; }
    const ovO = ev.target.closest('[data-ov-open]');
    if (ovO) { const ov = app.querySelector('.ov'), pane = ov.querySelector('.ov-panel'); pane.innerHTML = ovPanel(ovO.dataset.ovOpen); pane.hidden = false; pane.scrollTop = 0; ov.classList.add('has-panel'); ov.querySelectorAll('.ov-chip.on').forEach(x => x.classList.remove('on')); ovO.classList.add('on'); return; }
    if (ev.target.closest('[data-ov-close]')) { closeOv(); return; }
    const j = ev.target.closest('[data-jump]');
    if (j) { ev.preventDefault(); document.getElementById(j.dataset.jump)?.scrollIntoView(); return; }
    if (ev.target.closest('.skip')) { ev.preventDefault(); app.focus(); app.scrollIntoView(); return; }
    const s = ev.target.closest('.toc a');
    if (s) { ev.preventDefault(); document.getElementById(s.dataset.sec)?.scrollIntoView(); return; }
    const l = ev.target.closest('[data-lang]');
    if (l) { lang = l.dataset.lang; try { localStorage.setItem('digest-lang', lang); } catch {} chrome(); const y = scrollY; app.innerHTML = ''; quiet = true; route(); app.firstElementChild.style.animation = 'none'; scrollTo({ top: y, behavior: 'instant' }); }
  });

  /* 搜索：标题命中排最前，其次摘要和要点，再次正文；每条结果带一行命中的原句；上下键选，回车打开 */
  const searchControl = document.getElementById('article-search').content.firstElementChild.cloneNode(true);
  const q = searchControl.querySelector('input'), box = searchControl.querySelector('.results');
  let focusSearchOnRoute = false;
  let sAt = -1;
  const reEsc = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function search() {
    const term = q.value.trim(); if (!term) { box.hidden = true; return; }
    const low = term.toLowerCase(), word = new RegExp('(^|[^a-z0-9])' + reEsc(low)), hits = [];
    const snip = txt => { const k = txt.toLowerCase().indexOf(low), a = Math.max(0, k - 36), z = Math.min(txt.length, k + low.length + 64); return (a ? '…' : '') + esc(txt.slice(a, k)) + '<mark>' + esc(txt.slice(k, k + low.length)) + '</mark>' + esc(txt.slice(k + low.length, z)) + (z < txt.length ? '…' : ''); };
    D.entries.forEach(e => {
      const title = T(e.title), fields = [[title, 6], [e.originalTitle || '', 5], [who(e), 4], [T(e.gist), 3], ...e.points.map(p => [T(p), 3]), ...e.sections.flatMap(x => [[T(x.title), 2], [T(x.summary), 2], ...x.body.map(b => [T(b), 1])])];
      let best = 0, line = '';
      for (const [txt, wt] of fields) { const l = txt.toLowerCase(); if (!l.includes(low)) continue; const sc = wt + (word.test(l) ? 0.5 : 0); if (sc > best) best = sc; if (!line && txt !== title) line = snip(txt); }
      if (best) hits.push({ best, week: e.week, html: `<a href="#/read/${e.id}"><b>${E(e.title)}</b>${line ? `<em>${line}</em>` : ''}<span>${esc(who(e))}</span></a>` });
    });
    D.concepts.forEach(c => { if (T(c.name).toLowerCase().includes(low)) hits.push({ best: 7, week: '9', html: `<a href="#/library/topics/${c.id}"><b>${E(c.name)}</b><span>${t('topic')}</span></a>` }); });
    hits.sort((x, y) => y.best - x.best || y.week.localeCompare(x.week));
    const top = hits.slice(0, 8); sAt = -1;
    box.innerHTML = top.map(h => h.html).join('') + (hits.length > top.length ? `<p>${t('ofN', { a: top.length, n: hits.length })}</p>` : '') || `<p>${t('none')}</p>`;
    box.hidden = false;
  }
  const closeSearch = () => { q.value = ''; box.hidden = true; q.blur(); };
  q.addEventListener('input', search); q.addEventListener('focus', search);
  q.addEventListener('keydown', ev => {
    const rows = [...box.querySelectorAll('a')];
    if (ev.key === 'Escape') closeSearch();
    else if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { ev.preventDefault(); if (!rows.length) return; sAt = (sAt + (ev.key === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length; rows.forEach((r, n) => r.classList.toggle('on', n === sAt)); rows[sAt].scrollIntoView({ block: 'nearest' }); }
    else if (ev.key === 'Enter') { const r = rows[Math.max(sAt, 0)]; if (r) { location.hash = r.getAttribute('href'); closeSearch(); } }
  });
  document.addEventListener('click', ev => { if (!ev.target.closest('.search')) box.hidden = true; else if (ev.target.closest('.results a')) closeSearch(); });
  const focusSearch = () => { q.focus(); q.select(); };
  document.addEventListener('keydown', ev => {
    if (!D || !(ev.metaKey || ev.ctrlKey) || ev.key.toLowerCase() !== 'k') return;
    ev.preventDefault();
    if (q.isConnected) focusSearch();
    else { focusSearchOnRoute = true; location.hash = '#/library'; }
  });

  const themeToggle = document.getElementById('theme-toggle');
  function updateThemeControl() {
    const light = document.documentElement.dataset.theme === 'paper';
    themeToggle.setAttribute('aria-pressed', String(light));
    themeToggle.setAttribute('aria-label', t('lightMode'));
    themeToggle.title = t(light ? 'useDarkMode' : 'useLightMode');
  }
  themeToggle.addEventListener('click', () => {
    const root = document.documentElement;
    const theme = root.dataset.theme === 'paper' ? 'ink' : 'paper';
    const apply = () => { root.dataset.theme = theme; try { localStorage.setItem('digest-theme', theme); } catch {} updateThemeControl(); app.querySelector('.mm-frame')?.contentWindow?.location.reload(); };
    themeToggle.classList.add('ready');
    // 整页交叉淡入淡出：浏览器支持 View Transitions 时用它，否则直接切
    // 页面在后台时浏览器会放弃过渡并抛错，颜色照样会换，所以把这个错吞掉
    if (document.startViewTransition && !REDUCE.matches && !document.hidden) { const vt = document.startViewTransition(apply); vt.ready.catch(() => {}); vt.finished.catch(() => {}); } else apply();
  });

  function chrome() {
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
    document.querySelectorAll('[data-i18n]').forEach(x => (x.textContent = t(x.dataset.i18n)));
    document.querySelectorAll('[data-lang]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.lang === lang)));
    q.placeholder = t('search');
    q.setAttribute('aria-label', t('search'));
    updateThemeControl();
  }

  document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && app.querySelector('.ov.has-panel')) closeOv(); if (ev.key === 'Escape') { const pop = app.querySelector('.mm-pop'); if (pop && !pop.hidden) { pop.hidden = true; app.querySelector('[data-mm-pick]')?.setAttribute('aria-expanded', 'false'); } } });
  chrome();
  app.innerHTML = `<p class="empty">${t('loading')}</p>`;
  Promise.all([fetch('data.json', { cache: 'no-cache' }).then(r => { if (!r.ok) throw 0; return r.json(); }), fetch('art/index.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : []).catch(() => [])]).then(([d, ids]) => {
    ART = new Set(ids);
    D = d; d.entries.forEach(e => (byId[e.id] = e)); d.weeks.forEach(w => (weekOf[w.id] = w)); (d.research || []).forEach(w => (weekOf[w.id] = w)); d.concepts.forEach(c => (conceptOf[c.id] = c));
    window.addEventListener('hashchange', route); route();

    const fitSearch = () => {
      const s = document.querySelector('.library-title .search'); if (!s) return;
      s.style.width = ''; s.style.marginRight = '';
      const cards = [...document.querySelectorAll('.tcard')].filter(c => c.offsetParent);
      if (!cards.length || innerWidth < 977) return;
      const top = cards[0].getBoundingClientRect().top;
      const last = cards.filter(c => Math.abs(c.getBoundingClientRect().top - top) < 2).pop().getBoundingClientRect();
      const box = s.getBoundingClientRect();
      s.style.width = Math.round(last.width) + 'px';
      s.style.marginRight = Math.max(0, Math.round(box.right - last.right)) + 'px';
    };
    const fitSoon = () => requestAnimationFrame(fitSearch);
    window.addEventListener('hashchange', fitSoon); window.addEventListener('resize', fitSoon);
    new MutationObserver(fitSoon).observe(app, { childList: true }); fitSoon();
  }).catch(() => { app.innerHTML = `<p class="empty">${t('loadFail')}</p>`; });
})();
