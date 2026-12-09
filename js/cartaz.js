/* ===== GERAÇÃO DO DESIGN: recebe os dados, desenha e exporta o cartaz. Não toca na base de dados. =====
   Para mudar o aspecto: este ficheiro (estrutura) e css/cartaz.css (estilo). */
const Cartaz = (() => {

// Máximo de pratos que cabem com boa leitura
const MAX = {a4:12, sq:9};

// Padrão original de folhas e ingredientes, desenhado em SVG
const PATTERN = `<svg class="bg-layer" xmlns="http://www.w3.org/2000/svg">
 <defs><pattern id="ingredientes" width="330" height="330" patternUnits="userSpaceOnUse">
  <g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
   <g transform="translate(20 24) rotate(-12)"><path d="M0 70C8 20 52 0 96 4C92 48 62 82 0 70ZM0 70C30 52 58 32 84 14M28 53l-3-22M48 40l-2-20M40 45l24 3M60 31l22 1"/></g>
   <g transform="translate(205 40)"><circle cx="34" cy="38" r="32"/><path d="M34 6l-14 10M34 6l14 10M34 6l-5 18M34 6l9 17M34 6V-6M14 34q2-12 12-17"/></g>
   <g transform="translate(135 125) rotate(15)"><path d="M0 38C0-8 76-8 76 38ZM24 38c3 18-4 24 2 34h24c6-10-1-16 2-34"/><circle cx="22" cy="20" r="4"/><circle cx="48" cy="14" r="5"/></g>
   <g transform="translate(26 178)"><path d="M38 10C-4 34 0 82 40 84C80 82 84 34 38 10ZM38 10l-6-18M38 10l9-16M40 84C18 62 20 34 38 10M40 84C62 62 58 34 38 10M30 86l-4 10M42 86v12M52 85l5 9"/></g>
   <g transform="translate(228 190) rotate(30)"><path d="M0 0C30 40 20 92-26 118C-6 78-18 40-18 6ZM-9 3C-12-10-4-18 8-20"/></g>
   <g transform="translate(135 250) rotate(-8)"><path d="M0 34L82 0v44L0 62ZM0 34l82 10"/><circle cx="24" cy="48" r="5"/><circle cx="56" cy="30" r="6"/></g>
   <g transform="translate(262 292) rotate(40)"><path d="M0 0C14-22 40-24 54-14C44 8 18 14 0 0ZM0 0l40-10M-16 8L0 0"/></g>
   <g transform="translate(140 22) rotate(-35)"><path d="M0 0C12-20 36-22 50-12C40 8 16 12 0 0ZM0 0l36-9M-14 6L0 0"/></g>
  </g></pattern></defs>
 <rect width="100%" height="100%" fill="url(#ingredientes)" opacity=".3"/></svg>`;

const CHILI = side => `<svg class="chili ${side}" viewBox="0 0 120 260"><path d="M62 38C108 70 108 170 20 252C48 170 20 110 28 52C34 30 52 30 62 38Z" fill="#c81d11"/>
 <path d="M50 66C72 98 74 140 58 178" fill="none" stroke="#ff6a4d" stroke-width="9" stroke-linecap="round"/>
 <path d="M46 38C40 20 52 8 72 4" fill="none" stroke="#3f7d20" stroke-width="11" stroke-linecap="round"/></svg>`;

const photo = (src, cls, emoji) => src
  ? `<img class="round ${cls}" src="${esc(src)}" alt="">`
  : `<div class="round ${cls}">${esc(emoji || '🍽️')}</div>`;

function render(p, {menu:s, dishes, format}){
  p.className = format;
  for(const [k,v] of Object.entries(s.colors)) p.style.setProperty('--'+k, v);
  const items = s.items.filter(i => i.on).slice(0, MAX[format]);
  const n = items.length;
  const cols = format === 'a4' ? (n <= 5 ? 1 : 2) : (n <= 3 ? 1 : n <= 6 ? 2 : 3);
  const foot = [['WhatsApp: ',s.whatsapp],['📞 ',s.phone],['✉️ ',s.email],['@ ',s.social?.replace(/^@/,'')],['📍 ',s.address],['🛵 ',s.note]]
    .filter(([,v]) => v).map(([i,v]) => `<span>${i}${esc(v)}</span>`).join('');
  // Alterna o lado da foto: por linha numa coluna, por coluna quando há duas
  const flip = i => cols === 1 ? i % 2 === 1 : cols === 2 && i % 2 === 1;

  p.innerHTML = `
    ${s.pattern ? `<div class="bg-custom" style="background-image:url('${esc(s.pattern)}')"></div>` : PATTERN}
    ${CHILI('a')}${CHILI('b')}
    <header class="m-head">
      ${s.logo ? `<img class="m-logo" src="${esc(s.logo)}" alt="">` : (s.name ? `<div class="m-name">${esc(s.name)}</div>` : '')}
      <div><div class="m-title">${esc(s.title)}</div><div class="m-slogan">${esc(s.slogan)}</div></div>
    </header>
    ${dishes.length ? `<section class="t-wrap ${dishes.length>1?'multi':''}">${dishes.map(d => `
      <div class="t-dish">${photo(d.foto, 't-photo', '⭐')}
        <div class="t-txt"><div class="t-tag">★ Prato do dia</div><div class="t-name">${esc(d.nome)}</div>
          ${d.descricao ? `<div class="t-desc">${esc(d.descricao)}</div>` : ''}<div class="t-price">${money(d.preco, s.currency)}</div></div>
      </div>`).join('')}</section>` : ''}
    <section class="m-body c${cols}" style="grid-template-columns:repeat(${cols},minmax(0,1fr))">${items.map((it,i) => `
      <div class="m-card ${flip(i)?'flip':''}">${photo(it.image, 'm-photo', it.emoji)}
        <div class="m-txt"><div class="m-name-dish">${esc(it.name)}</div><div class="m-price">${money(it.price, s.currency)}</div></div>
      </div>`).join('')}</section>
    <footer class="m-foot">${foot}</footer>`;
  fit(p);
}

const overflows = b => b.scrollHeight > b.clientHeight + 1 || b.scrollWidth > b.clientWidth + 1;
function shrinkUntilFits(p, variable, selector, start){
  const boxes = [...p.querySelectorAll(selector)];
  let k = start;
  p.style.setProperty(variable, k);
  while(k > .45 && boxes.some(overflows)) p.style.setProperty(variable, k -= .03);
}

// Ajusta fotos e letras ao espaço disponível
function fit(p){
  const card = p.querySelector('.m-card');
  if(card){
    const cols = p.querySelector('.m-body').classList;
    const share = cols.contains('c3') ? .36 : .42;
    const size = Math.round(Math.min(card.offsetHeight, card.offsetWidth * share));
    p.style.setProperty('--ph', size + 'px');
    p.querySelectorAll('div.m-photo').forEach(el => el.style.fontSize = size * .5 + 'px');
  }
  p.querySelectorAll('div.t-photo').forEach(el => el.style.fontSize = el.offsetWidth * .5 + 'px');
  shrinkUntilFits(p, '--k', '.m-txt', 1.1);
  shrinkUntilFits(p, '--t', '.t-txt', 1);
  const title = p.querySelector('.m-title'); title.style.fontSize = '';
  let size = parseFloat(getComputedStyle(title).fontSize);
  const room = p.classList.contains('sq') ? 640 : 1100;
  while(size > 40 && title.offsetWidth > room) title.style.fontSize = (size -= 4) + 'px';
}

async function download(p, format, kind){
  await document.fonts.ready; fit(p);
  // A4 sai a 2480×3508 (300 dpi); o quadrado sai exactamente a 1080×1080
  const url = await htmlToImage.toPng(p, {width:p.offsetWidth, height:p.offsetHeight, pixelRatio:format==='a4'?2:1});
  if(kind === 'pdf'){
    const pdf = new jspdf.jsPDF({unit:'mm', format:'a4', compress:true});
    pdf.addImage(url, 'PNG', 0, 0, 210, 297, undefined, 'FAST'); pdf.save('menu-A4.pdf');
  } else {
    Object.assign(document.createElement('a'), {href:url, download:`menu-${format==='a4'?'A4':'1080x1080'}.png`}).click();
  }
}

return {render, fit, download, MAX};
})();