const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = (v, currency) => v === '' || v == null ? '' : `${Number(v).toLocaleString('pt-PT',{useGrouping:'always'})} ${esc(currency)}`;
const status = t => $('#status').textContent = t;
const today = () => new Date().toLocaleDateString('en-CA'); // AAAA-MM-DD na hora local

// Comprime a imagem antes de guardar (mantém a transparência)
async function shrink(f, max=700){
  const img = await createImageBitmap(f), r = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement('canvas');
  c.width = img.width*r; c.height = img.height*r;
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/webp', .85);
}
