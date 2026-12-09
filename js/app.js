/* ===== ARRANQUE: login, pré-visualização e botões ===== */
let format = 'a4';

function renderPoster(){
  Cartaz.render($('#poster'), {menu:state, dishes, format});
  scale();
}
// Só a pré-visualização é reduzida; o ficheiro baixado sai no tamanho real
function scale(){
  const p = $('#poster'), stage = $('#stage');
  const z = Math.min(stage.clientWidth / p.offsetWidth, stage.clientHeight / p.offsetHeight);
  $('#scaler').style.transform = `scale(${z})`;
  $('#scaler').style.width = p.offsetWidth+'px';
  Object.assign($('#frame').style, {width:p.offsetWidth*z+'px', height:p.offsetHeight*z+'px'});
}
function setFormat(f){
  format = f;
  document.querySelectorAll('.fmt').forEach(b => {
    const on = b.dataset.format === f;
    b.classList.toggle('bg-orange-100', on); b.classList.toggle('ring-2', on);
    b.classList.toggle('ring-orange-600', on); b.classList.toggle('bg-white', !on);
  });
  $('#pdf').hidden = f !== 'a4';
  renderPoster();
}
async function download(kind){
  status('A gerar ficheiro…');
  try { await Cartaz.download($('#poster'), format, kind); status('Ficheiro gerado ✓'); }
  catch(err){ console.error(err); status('Falha ao gerar o ficheiro'); }
}
$('#png').onclick = () => download('png');
$('#pdf').onclick = () => download('pdf');
document.querySelectorAll('.fmt').forEach(b => b.onclick = () => setFormat(b.dataset.format));
addEventListener('resize', scale);

async function start(){
  $('#login-screen').classList.add('hidden'); $('#app').style.display = '';
  status(Api.isDemo ? 'Modo demonstração' : 'Supabase');
  try { state = normalize(await Api.getMenu()); }
  catch(err){
    $('#save').disabled = true; // evita gravar o menu de exemplo por cima do verdadeiro
    status('Erro ao carregar: ' + err.message);
  }
  renderEditor(); setFormat('a4');
  $('#day').value = today(); await loadDishes();
  document.fonts.ready.then(renderPoster);
}
function showLogin(){
  $('#demo-hint').classList.toggle('hidden', !Api.isDemo);
  $('#login-screen').classList.remove('hidden');
}
$('#login').onsubmit = async e => {
  e.preventDefault();
  const form = e.target;
  $('#login-error').textContent = '';
  if(!await Api.login(Object.fromEntries(new FormData(form))))
    return $('#login-error').textContent = 'Não foi possível entrar. Verifique o e-mail e a palavra-passe.';
  form.reset();
  start();
};
$('#logout').onclick = async () => { await Api.logout(); location.reload(); };
Api.hasSession().then(logged => logged ? start() : showLogin());
