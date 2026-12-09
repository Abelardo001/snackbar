/* ---------- Prato do dia ---------- */
const MAX_DISHES = 3;
let dishes = [], editing = null, request = 0;

async function loadDishes(){
  const dia = $('#day').value, mine = ++request;
  let rows = [];
  try { rows = await Api.getDishes(dia); }
  catch(err){ status('Erro nos pratos do dia: ' + err.message); }
  if(mine !== request) return; // o admin já mudou de dia
  dishes = rows;
  renderDishes(); renderPoster();
}
function renderDishes(){
  $('#dish-list').innerHTML = dishes.length ? dishes.map(d => `
    <div class="bg-white rounded-xl p-3 shadow-sm flex items-center gap-2 text-sm">
      <div class="flex-1 min-w-0"><div class="font-semibold truncate">${esc(d.nome)}</div><div>${money(d.preco, state.currency)}</div></div>
      <button data-edit="${esc(d.id)}" class="font-semibold text-orange-700">Editar</button>
      <button data-remove="${esc(d.id)}" class="font-semibold text-red-600">Apagar</button>
    </div>`).join('') : '<p class="text-sm text-stone-500">Nenhum prato cadastrado neste dia.</p>';
}
function resetDishForm(){
  editing = null; $('#dish-form').reset();
  $('#dish-heading').textContent = 'Cadastrar prato do dia';
  $('#dish-submit').textContent = 'Cadastrar';
  $('#dish-cancel').classList.add('hidden');
}
$('#dish-form').onsubmit = async e => {
  e.preventDefault();
  if(!editing && dishes.length >= MAX_DISHES) return status(`Máximo de ${MAX_DISHES} pratos por dia`);
  const f = e.target.elements, button = $('#dish-submit');
  button.disabled = true;
  try {
    const nome = f.nome.value.trim();
    if(!nome) return status('Escreva o nome do prato');
    const foto = f.ficheiro.files[0] ? await shrink(f.ficheiro.files[0]) : (editing?.foto || '');
    await Api.saveDish({dia:$('#day').value, nome, preco:Number(f.preco.value), descricao:f.descricao.value.trim(), foto}, editing?.id);
    resetDishForm(); await loadDishes(); status('Prato do dia guardado ✓');
  } catch(err){ status('Não foi possível guardar: ' + err.message); }
  finally { button.disabled = false; }
};
$('#dish-list').onclick = async e => {
  const {edit, remove} = e.target.dataset;
  if(edit){
    editing = dishes.find(d => d.id === edit);
    const f = $('#dish-form').elements;
    $('#dish-form').reset();
    f.nome.value = editing.nome; f.preco.value = Number(editing.preco); f.descricao.value = editing.descricao;
    $('#dish-heading').textContent = 'Editar prato do dia';
    $('#dish-submit').textContent = 'Guardar alterações';
    $('#dish-cancel').classList.remove('hidden');
  }
  if(remove && confirm('Apagar este prato do dia?')){
    try { await Api.deleteDish(remove); resetDishForm(); await loadDishes(); status('Prato apagado'); }
    catch(err){ status('Não foi possível apagar: ' + err.message); }
  }
};
$('#dish-cancel').onclick = resetDishForm;
$('#day').onchange = () => { if(!$('#day').value) $('#day').value = today(); resetDishForm(); loadDishes(); };
document.querySelectorAll('.tab').forEach(b => b.onclick = () => {
  for(const t of document.querySelectorAll('.tab')){
    t.classList.toggle('bg-white', t === b); t.classList.toggle('shadow', t === b);
    $('#tab-' + t.dataset.tab).classList.toggle('hidden', t !== b);
  }
});
