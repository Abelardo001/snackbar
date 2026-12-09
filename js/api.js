/* ===== ACESSO AOS DADOS: o único ficheiro que fala com o Supabase ===== */
const Api = (() => {
  const db = SUPABASE_URL ? supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

  // Login só de demonstração: está visível no código e NÃO protege nada.
  const DEMO_USER = {email:'admin@demo.com', password:'admin123'};

  const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch { return fallback; } };
  const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));

  function check({data, error}){
    if(error) throw new Error(error.message);
    return data;
  }
  // Com RLS, escrever sem permissão pode devolver 0 linhas em vez de erro
  function changed(result){
    if(!check(result).length) throw new Error('sem permissão');
  }

  return {
    isDemo: !db,

    /* ---- Autenticação ---- */
    async hasSession(){
      if(db) return !!(await db.auth.getSession()).data.session;
      try { return !!sessionStorage.getItem('demo-session'); } catch { return false; }
    },
    async login({email, password}){
      if(db) return !(await db.auth.signInWithPassword({email, password})).error;
      const ok = email === DEMO_USER.email && password === DEMO_USER.password;
      if(ok) try { sessionStorage.setItem('demo-session','1'); } catch {}
      return ok;
    },
    async logout(){
      if(db) await db.auth.signOut();
      else try { sessionStorage.removeItem('demo-session'); } catch {}
    },

    /* ---- Menu ---- */
    async getMenu(){
      if(!db) return read('menu', null);
      const row = check(await db.from('menus').select('data').eq('id',1).maybeSingle());
      return row?.data ?? null;
    },
    async saveMenu(menu){
      if(!db) return write('menu', menu);
      changed(await db.from('menus').upsert({id:1, data:menu, updated_at:new Date().toISOString()}).select('id'));
    },

    /* ---- Pratos do dia ---- */
    async getDishes(dia){
      if(!db) return read('pratos', []).filter(d => d.dia === dia);
      return check(await db.from('pratos_do_dia').select('*').eq('dia', dia).order('criado_em'));
    },
    async saveDish(dish, id){
      if(db){
        const table = db.from('pratos_do_dia');
        return changed(await (id ? table.update(dish).eq('id', id) : table.insert(dish)).select('id'));
      }
      const all = read('pratos', []);
      if(id) Object.assign(all.find(d => d.id === id), dish);
      else all.push({...dish, id:crypto.randomUUID()});
      write('pratos', all);
    },
    async deleteDish(id){
      if(!db) return write('pratos', read('pratos', []).filter(d => d.id !== id));
      changed(await db.from('pratos_do_dia').delete().eq('id', id).select('id'));
    }
  };
})();
