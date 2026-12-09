/* ===== FORMULÁRIO DO MENU ===== */
const COLORS = {bg1:'#ffd60a', bg2:'#c62d05', accent:'#e8590c', ink:'#5a1705', card:'#fff8ee'};
const dishItem = (name, price, emoji='🍽️') => ({name, price, emoji, image:'', on:true});
const DEMO = {
  v:2, name:'', logo:'', pattern:'', title:'Menu', slogan:'Feito hoje, com sabor de casa', email:'paulojorgepoly@gmail.com',
  currency:'Kz', colors:{...COLORS},
  phone:'923 370 097 / 951 033 942', whatsapp:'923 370 097', social:'', address:'Rua de Moçambique, Praia Morena (Feira)', note:'',
  items:[
    dishItem('Muamba de galinha',4500,'🍲'), dishItem('Calulu de peixe',5000,'🐟'), dishItem('Feijoada',4000,'🍛'),
    dishItem('Frango no churrasco',4500,'🍗')
  ]
};

// Troca os dados de exemplo, já gravados, pelos contactos verdadeiros (o que o admin escreveu fica)
const EXAMPLES = {name:'Sabor da Banda', phone:'900 000 000', whatsapp:'900 000 000', social:'@sabordabanda', address:'Benguela', note:'Entregas ao domicílio'};
function realContacts(menu){
  for(const [key, example] of Object.entries(EXAMPLES)) if(menu[key] === example) menu[key] = DEMO[key];
  menu.email ??= DEMO.email;
  return menu;
}

// Converte um menu gravado no formato antigo (com categorias) para a lista de pratos
function normalize(menu){
  if(!menu) return structuredClone(DEMO);
  if(menu.v === 2) return realContacts(menu);
  const {categories = [], ...rest} = menu;
  return realContacts({...rest, v:2, pattern:'', title:'Menu', colors:{...COLORS},
    items:categories.flatMap(c => c.items.map(i => ({...i, emoji:c.emoji, image:''})))});
}

let state = structuredClone(DEMO);

/* ---------- Editor ---------- */
const inp = (path, value, ph, type='text', cls='') =>
  `<input type="${type}" data-path="${path}" value="${esc(value)}" placeholder="${ph}" aria-label="${ph}" class="border rounded-lg p-2 text-sm min-w-0 ${cls}">`;
const file = (path, label) =>
  `<label class="block text-sm">${label}<input type="file" accept="image/*" data-img="${path}" class="block w-full text-xs mt-1"></label>`;

function renderEditor(){
  const s = state;
  $('#editor').innerHTML = `
    <details class="bg-white rounded-xl p-3 shadow-sm"><summary class="font-semibold cursor-pointer">Restaurante, logotipo e cores</summary>
      <div class="grid gap-2 mt-3">
        ${file('logo','Logotipo (PNG)')}
        ${s.logo ? '<button data-act="del-logo" class="text-red-600 text-sm text-left">Remover logotipo</button>' : ''}
        ${file('pattern','Imagem de fundo própria (padrão, opcional)')}
        ${s.pattern ? '<button data-act="del-pattern" class="text-red-600 text-sm text-left">Voltar ao fundo original</button>' : ''}
        ${[['name','Nome'],['title','Título'],['slogan','Slogan'],['currency','Moeda'],['whatsapp','WhatsApp'],['phone','Telefone'],['email','E-mail'],['social','Rede social'],['address','Endereço'],['note','Nota']]
          .map(([k,l]) => inp(k, s[k], l)).join('')}
        <div class="flex flex-wrap gap-3 text-xs">${[['bg1','Fundo cima'],['bg2','Fundo baixo'],['accent','Preços'],['ink','Texto'],['card','Cartões']]
          .map(([k,l]) => `<label>${l}<input type="color" data-path="colors.${k}" value="${s.colors[k]}" class="block w-12 h-9"></label>`).join('')}</div>
      </div>
    </details>
    <p class="text-xs text-stone-500">Marcados aparecem no cartaz: até ${Cartaz.MAX.a4} no A4 e ${Cartaz.MAX.sq} no 1080×1080.</p>
    ${s.items.map((it,i) => `
    <div class="bg-white rounded-xl p-3 shadow-sm space-y-2">
      <div class="flex gap-2 items-center">
        <input type="checkbox" data-path="items.${i}.on" ${it.on?'checked':''} title="Disponível hoje" aria-label="Disponível hoje">
        ${it.image ? `<img src="${esc(it.image)}" alt="" class="w-10 h-10 rounded-full object-cover">` : `<span class="w-10 text-center text-2xl">${esc(it.emoji || '🍽️')}</span>`}
        ${inp(`items.${i}.name`, it.name, 'Nome do prato', 'text', 'flex-1 font-semibold')}
        ${inp(`items.${i}.price`, it.price, 'Preço', 'number', 'w-24')}
      </div>
      <div class="flex gap-3 items-end">
        <div class="flex-1 min-w-0">${file(`items.${i}.image`, 'Foto do prato')}</div>
        ${i ? `<button data-act="up" data-i="${i}" class="text-sm" aria-label="Subir">▲</button>` : ''}
        <button data-act="del-item" data-i="${i}" class="text-sm font-semibold text-red-600">Apagar</button>
      </div>
    </div>`).join('')}`;
}

function setPath(path, value){
  const keys = path.split('.'), last = keys.pop();
  keys.reduce((o,k) => o[k], state)[last] = value;
}
$('#editor').addEventListener('input', e => {
  const t = e.target;
  if(!t.dataset.path) return;
  setPath(t.dataset.path, t.type === 'checkbox' ? t.checked : t.value);
  renderPoster(); status('Alterações por guardar');
});
$('#editor').addEventListener('change', async e => {
  const t = e.target;
  if(!t.dataset.img || !t.files[0]) return;
  try { setPath(t.dataset.img, await shrink(t.files[0])); renderEditor(); renderPoster(); status('Alterações por guardar'); }
  catch { status('Não foi possível ler essa imagem'); }
});
$('#editor').addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if(!b) return;
  const {act} = b.dataset, i = Number(b.dataset.i);
  if(act === 'del-item'){ if(!confirm('Apagar este prato?')) return; state.items.splice(i,1); }
  if(act === 'up') [state.items[i-1], state.items[i]] = [state.items[i], state.items[i-1]];
  if(act === 'del-logo') state.logo = '';
  if(act === 'del-pattern') state.pattern = '';
  renderEditor(); renderPoster(); status('Alterações por guardar');
});
$('#add-item').onclick = () => { state.items.push(dishItem('Novo prato', 0)); renderEditor(); renderPoster(); status('Alterações por guardar'); };
$('#save').onclick = async () => {
  status('A guardar…');
  try { await Api.saveMenu(state); status(Api.isDemo ? 'Guardado neste navegador ✓' : 'Guardado ✓'); }
  catch(err){ status('Não foi possível guardar: ' + err.message); }
};
