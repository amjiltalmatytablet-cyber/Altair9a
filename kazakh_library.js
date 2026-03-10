/*
  Қазақша Кітапхана — көп функциялы клиенттік қосымша
  Функциялар:
  - Іздеу, жанр таңдау, тег арқылы сүзгілеу, түр бойынша фильтрация
  - Беттер бойынша пэйджинг және сұрыптау
  - Кітап туралы модаль, оқу тізіміне қосу (localStorage)
  - Кітап қосу/өңдеу (локальды), экспорт/импорт JSON
  - Кездейсоқ кітап және барлық localStorage тазалау

  Барлық мәліметтер клиентте (мысалы оқу үшін). Бұл демо — қосымша серверсіз жұмыс істейді.
*/
(function(){
  // Sample dataset (Kazakh text for descriptions)
  const SAMPLE_BOOKS = [
    {id: 'b1', title: 'Алтын Күмбез', author: 'Аружан Қ.', year: 2015, genre: 'Роман', language: 'kk', types:['pdf','physical'], tags:['тарих','роман'], rating:4.5, cover:'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=600&q=60', desc:'Бұл роман тарихи оқиғалар мен қазіргі заманның тоғысында өмір сүрген адамдар туралы.', pdf:'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', audio:'https://file-examples.com/wp-content/uploads/2017/11/file_example_MP3_700KB.mp3', store:'#'},
    {id: 'b2', title: 'Таудың сыры', author: 'Ермек Т.', year: 2019, genre: 'Поэзия', language: 'kk', types:['pdf','audio'], tags:['табиғат','поэзия'], rating:4.2, cover:'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=600&q=60', desc:'Поэзия жинағы — таудың қатал және жұмсақ келбетін жырлайды.', pdf:'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', audio:'https://file-examples.com/wp-content/uploads/2017/11/file_example_MP3_700KB.mp3'},
    {id: 'b3', title: 'Fundamentals of Learning', author: 'Sholpan K.', year: 2021, genre: 'Scientific', language: 'en', types:['pdf'], tags:['education','learning'], rating:4.8, cover:'https://images.unsplash.com/photo-1529070538774-1843cb3265df?auto=format&fit=crop&w=600&q=60', desc:'Modern educational practices and practical exercises.', pdf:'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf'},
    {id: 'b4', title: 'Жолсерік', author: 'Серік А.', year: 2012, genre: 'Adventure', language: 'kk', types:['physical','audio'], tags:['шытырман','саяхат'], rating:3.9, cover:'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=600&q=60', desc:'Шытырман оқиға туралы роман.', audio:'https://file-examples.com/wp-content/uploads/2017/11/file_example_MP3_700KB.mp3'},
    {id: 'b5', title: 'Охотниктың естелігі', author: 'Мұрат Б.', year: 2008, genre: 'Autobiography', language: 'ru', types:['pdf','physical'], tags:['табиғат','тарих'], rating:4.0, cover:'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=600&q=60', desc:'Author memories and hunting stories.', pdf:'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf'},
    {id: 'b6', title: 'Тілдің құпиясы', author: 'Айгүл Н.', year: 2017, genre: 'Ғылыми', language: 'kk', types:['pdf','audio'], tags:['тіл','ұғыну'], rating:4.6, cover:'https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?auto=format&fit=crop&w=600&q=60', desc:'Тіл ғылымы мен грамматикаға қызықатындар үшін.', pdf:'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', audio:'https://file-examples.com/wp-content/uploads/2017/11/file_example_MP3_700KB.mp3'},
    {id: 'b7', title: 'Collection of Poems', author: 'Nazym G.', year: 2020, genre: 'Poetry', language: 'en', types:['pdf'], tags:['poetry','romance'], rating:4.1, cover:'https://images.unsplash.com/photo-1473186505569-9c61870c11f9?auto=format&fit=crop&w=600&q=60', desc:'Modern poetry collection.' , pdf:'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf'},
    {id: 'b8', title: 'Карта мен компас', author: 'Талғат С.', year: 2010, genre: 'Guide', language: 'kk', types:['pdf','physical','audio'], tags:['саяхат','жол'], rating:3.8, cover:'https://images.unsplash.com/photo-1472417583565-62e7bdeda490?auto=format&fit=crop&w=600&q=60', desc:'Табиғатқа шығуға арналған практикалық нұсқаулық.', pdf:'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', audio:'https://file-examples.com/wp-content/uploads/2017/11/file_example_MP3_700KB.mp3'},
    {id: 'b9', title: 'Кітаптар туралы кітап', author: 'Қазыбек Ә.', year: 2005, genre: 'Essay', language: 'kk', types:['pdf'], tags:['әдебиет','эссе'], rating:4.7, cover:'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=600&q=60', desc:'Әдебиет және кітап туралы ойлар жинағы.', pdf:'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf'},
    {id: 'b10', title: 'Night Road', author: 'Roza M.', year: 2018, genre: 'Novel', language: 'en', types:['audio','physical'], tags:['novel','love'], rating:4.3, cover:'https://images.unsplash.com/photo-1508921912186-1d1a45ebb3c1?auto=format&fit=crop&w=600&q=60', desc:'A moving novel about love and fate.', audio:'https://file-examples.com/wp-content/uploads/2017/11/file_example_MP3_700KB.mp3'},
    {id: 'b11', title: 'Путешествие в горы', author: 'Игорь В.', year: 2016, genre: 'Travel', language: 'ru', types:['pdf','audio'], tags:['саяхат','табиғат'], rating:4.0, cover:'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=600&q=60', desc:'Путевые заметки о походах в горы.', pdf:'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', audio:'https://file-examples.com/wp-content/uploads/2017/11/file_example_MP3_700KB.mp3'},
    {id: 'b12', title: 'Language Secrets', author: 'Aigul N.', year: 2017, genre: 'Scientific', language: 'en', types:['pdf','audio'], tags:['language','linguistics'], rating:4.6, cover:'https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?auto=format&fit=crop&w=600&q=60', desc:'Studies in linguistics and grammar.', pdf:'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', audio:'https://file-examples.com/wp-content/uploads/2017/11/file_example_MP3_700KB.mp3'}
  ];

  // Application state
  let books = JSON.parse(JSON.stringify(SAMPLE_BOOKS)); // mutable copy
  const state = {
    page: 1,
    perPage: 6,
    query: '',
    genre: 'all',
    language: 'all',
    sort: 'relevance',
    allowedTypes: new Set(['pdf','audio','physical']),
    selectedTags: new Set(),
    favorites: new Set(JSON.parse(localStorage.getItem('kz_library_favs')||'[]')),
  };

  // DOM refs
  const DOM = {
    searchInput: document.getElementById('searchInput'),
    genreSelect: document.getElementById('genreSelect'),
    languageSelect: document.getElementById('languageSelect'),
    sortSelect: document.getElementById('sortSelect'),
    booksGrid: document.getElementById('booksGrid'),
    resultCount: document.getElementById('resultCount'),
    prevPage: document.getElementById('prevPage'),
    nextPage: document.getElementById('nextPage'),
    pageInfo: document.getElementById('pageInfo'),
    tagCloud: document.getElementById('tagCloud'),
    typeChk: Array.from(document.querySelectorAll('.typeChk')),
    favoritesList: document.getElementById('favoritesList'),
    openFavorites: document.getElementById('openFavorites'),
    clearFavs: document.getElementById('clearFavs'),
    exportFavs: document.getElementById('exportFavs'),
    exportBtn: document.getElementById('exportBtn'),
    importBtn: document.getElementById('importBtn'),
    importFile: document.getElementById('importFile'),
    addBookBtn: document.getElementById('addBookBtn'),
    randomBook: document.getElementById('randomBook'),
    clearStorage: document.getElementById('clearStorage'),
    detailModal: document.getElementById('detailModal'),
    detailCover: document.getElementById('detailCover'),
    detailTitle: document.getElementById('detailTitle'),
    detailMeta: document.getElementById('detailMeta'),
    detailDesc: document.getElementById('detailDesc'),
    detailTags: document.getElementById('detailTags'),
    favToggle: document.getElementById('favToggle'),
    openLinks: document.getElementById('openLinks'),
    closeDetail: document.getElementById('closeDetail'),
    adminModal: document.getElementById('adminModal'),
    adminForm: document.getElementById('adminForm'),
    closeAdmin: document.getElementById('closeAdmin'),
    importFileInput: document.getElementById('importFile'),
    toggleFilters: document.getElementById('toggleFilters'),
    closeFilters: document.getElementById('closeFilters'),
    filterPanel: document.getElementById('filterPanel'),
  };

  // Utils
  function saveFavorites(){
    localStorage.setItem('kz_library_favs', JSON.stringify(Array.from(state.favorites)));
  }

  function generateGenres(){
    const set = new Set();
    books.forEach(b => set.add(b.genre));
    // populate select
    DOM.genreSelect.innerHTML = '<option value="all">Барлығы — барлық жанрлар</option>' + Array.from(set).map(g=>`<option value="${g}">${g}</option>`).join('');
    // languages
    const langs = new Set(); books.forEach(b=> langs.add(b.language||'unknown'));
    DOM.languageSelect.innerHTML = '<option value="all">Тіл: Барлығы</option>' + Array.from(langs).map(l=>`<option value="${l}">${l}</option>`).join('');
  }

  function collectTags(){
    const all = new Map();
    books.forEach(b=>{
      (b.tags||[]).forEach(t=> all.set(t, (all.get(t)||0)+1));
    });
    // render tag cloud
    DOM.tagCloud.innerHTML = '';
    Array.from(all.entries()).sort((a,b)=>b[1]-a[1]).forEach(([tag,count])=>{
      const btn = document.createElement('button');
      btn.className = 'px-2 py-1 rounded bg-slate-700 text-sky-200 text-sm';
      btn.textContent = `${tag} (${count})`;
      btn.addEventListener('click', ()=>{
        if (state.selectedTags.has(tag)) state.selectedTags.delete(tag); else state.selectedTags.add(tag);
        btn.classList.toggle('bg-emerald-500');
        render();
      });
      DOM.tagCloud.appendChild(btn);
    });
  }

  function matchesFilters(book){
    // types
    if (!book.types.some(t=> state.allowedTypes.has(t))) return false;
    // genre
    if (state.genre !== 'all' && book.genre !== state.genre) return false;
    // language
    if (state.language !== 'all' && (book.language||'') !== state.language) return false;
    // tags
    if (state.selectedTags.size>0){
      const has = Array.from(state.selectedTags).every(t=> (book.tags||[]).includes(t));
      if (!has) return false;
    }
    // query search
    if (state.query.trim()!==''){
      const q = state.query.toLowerCase();
      const hay = (book.title+' '+book.author+' '+(book.tags||[]).join(' ')+' '+book.desc).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }

  function sortBooks(list){
    const s = state.sort;
    const copy = list.slice();
    if (s==='title') copy.sort((a,b)=> a.title.localeCompare(b.title));
    else if (s==='author') copy.sort((a,b)=> a.author.localeCompare(b.author));
    else if (s==='year') copy.sort((a,b)=> b.year - a.year);
    else if (s==='rating') copy.sort((a,b)=> b.rating - a.rating);
    // relevance is default: leave order as-is
    return copy;
  }

  function render(){
    const filtered = books.filter(matchesFilters);
    DOM.resultCount.textContent = String(filtered.length);
    const sorted = sortBooks(filtered);
    const totalPages = Math.max(1, Math.ceil(sorted.length / state.perPage));
    if (state.page > totalPages) state.page = totalPages;
    const start = (state.page -1) * state.perPage;
    const pageItems = sorted.slice(start, start + state.perPage);

    DOM.booksGrid.innerHTML = pageItems.map(b=> bookCardHTML(b)).join('');
    DOM.pageInfo.textContent = `Бет ${state.page} — ${totalPages}`;
    DOM.prevPage.disabled = state.page<=1;
    DOM.nextPage.disabled = state.page>=totalPages;

    // wire up card events
    Array.from(document.querySelectorAll('.book-card')).forEach(el=>{
      el.addEventListener('click', ()=> openDetail(el.dataset.id));
    });

    // favorites list
    renderFavorites();
  }

  function bookCardHTML(b){
    return `
      <article class="book-card bg-slate-800/50 p-3 rounded flex gap-3" data-id="${b.id}">
        <img src="${b.cover}" alt="${b.title}" class="w-28 h-36 object-cover rounded" />
        <div class="flex-1">
          <h4 class="font-semibold">${b.title}</h4>
          <div class="text-sky-200 text-sm">${b.author} • ${b.year} • ${b.genre}</div>
          <p class="text-sky-100/80 text-sm mt-2 line-clamp-3">${b.desc}</p>
          <div class="mt-2 text-xs text-sky-200 flex gap-2">
            <div>★ ${b.rating || '—'}</div>
            <div>${b.types.join(', ')}</div>
            <div class="ml-auto text-amber-300">${state.favorites.has(b.id)? '♥' : ''}</div>
          </div>
        </div>
      </article>
    `;
  }

  function openDetail(id){
    const book = books.find(b=> b.id===id);
    if(!book) return;
    DOM.detailCover.src = book.cover;
    DOM.detailTitle.textContent = book.title;
    DOM.detailMeta.textContent = `${book.author} • ${book.year} • ${book.genre}`;
    DOM.detailDesc.textContent = book.desc;
    DOM.detailTags.innerHTML = '';
    (book.tags||[]).forEach(t=>{
      const s = document.createElement('span');
      s.className = 'px-2 py-1 bg-slate-700 rounded text-sky-200 text-sm';
      s.textContent = t;
      DOM.detailTags.appendChild(s);
    });
    DOM.favToggle.textContent = state.favorites.has(book.id)? 'Оқу тізімінен алу' : 'Оқу тізіміне қосу';
    DOM.favToggle.onclick = (e)=>{ e.stopPropagation(); toggleFav(book.id); DOM.favToggle.textContent = state.favorites.has(book.id)? 'Оқу тізімінен алу' : 'Оқу тізіміне қосу'; render(); };
    DOM.openLinks.onclick = ()=>{
      // open available types in new tabs (demo links)
      if (book.pdf) window.open(book.pdf, '_blank');
      if (book.audio) window.open(book.audio, '_blank');
      if (book.store) window.open(book.store, '_blank');
    };

    // Preview handling: show PDF iframe or audio player if available
    const pdfEl = document.getElementById('detailPdf');
    const audioEl = document.getElementById('detailAudio');
    const noPrev = document.getElementById('noPreview');
    const openPdfNew = document.getElementById('openPdfNew');
    if (book.pdf){
      pdfEl.src = book.pdf;
      pdfEl.classList.remove('hidden');
      audioEl.classList.add('hidden');
      audioEl.src = '';
      noPrev.classList.add('hidden');
      openPdfNew.href = book.pdf; openPdfNew.classList.remove('hidden');
    } else if (book.audio){
      audioEl.src = book.audio;
      audioEl.classList.remove('hidden');
      pdfEl.classList.add('hidden'); pdfEl.src = '';
      noPrev.classList.add('hidden');
      openPdfNew.classList.add('hidden');
    } else {
      pdfEl.classList.add('hidden'); pdfEl.src='';
      audioEl.classList.add('hidden'); audioEl.src='';
      noPrev.classList.remove('hidden');
      openPdfNew.classList.add('hidden');
    }

    DOM.detailModal.classList.remove('hidden'); DOM.detailModal.classList.add('flex');
    // admin quick edit on detail click: double-click to open admin
    DOM.detailModal.ondblclick = ()=> openAdmin(book.id);
  }

  function closeDetail(){ DOM.detailModal.classList.add('hidden'); DOM.detailModal.classList.remove('flex'); }

  function toggleFav(id){
    if (state.favorites.has(id)) state.favorites.delete(id); else state.favorites.add(id);
    saveFavorites(); renderFavorites();
  }

  function renderFavorites(){
    const list = Array.from(state.favorites).map(id=> books.find(b=>b.id===id)).filter(Boolean);
    DOM.favoritesList.innerHTML = list.length? list.map(b=> `<div class="flex justify-between items-center"><div><strong>${b.title}</strong><div class="text-sky-200 text-xs">${b.author}</div></div><div><button data-id="${b.id}" class="removeFav px-2 py-1 bg-rose-600 rounded">✕</button></div></div>`).join('') : '<div class="text-sm text-sky-200">Оқу тізімі бос</div>';
    Array.from(document.querySelectorAll('.removeFav')).forEach(btn=> btn.addEventListener('click', ()=>{ const id = btn.dataset.id; state.favorites.delete(id); saveFavorites(); render(); }));
  }

  // Admin: add / edit
  function openAdmin(id){
    DOM.adminModal.classList.remove('hidden'); DOM.adminModal.classList.add('flex');
    if (!id){
      DOM.adminForm.reset(); document.getElementById('b_id').value = '';
      document.getElementById('deleteBook').style.display = 'none';
      return;
    }
    const b = books.find(x=>x.id===id);
    if(!b) return;
    document.getElementById('b_id').value = b.id;
    document.getElementById('b_title').value = b.title;
    document.getElementById('b_author').value = b.author;
    document.getElementById('b_year').value = b.year;
    document.getElementById('b_genre').value = b.genre;
    document.getElementById('b_types').value = (b.types||[]).join(':');
    document.getElementById('b_tags').value = (b.tags||[]).join(',');
    document.getElementById('b_desc').value = b.desc;
    document.getElementById('deleteBook').style.display = 'inline-block';
  }

  function closeAdmin(){ DOM.adminModal.classList.add('hidden'); DOM.adminModal.classList.remove('flex'); }

  // Form submit handler
  DOM.adminForm && DOM.adminForm.addEventListener('submit', function(e){
    e.preventDefault();
    const id = document.getElementById('b_id').value || 'b' + Date.now();
    const book = {
      id,
      title: document.getElementById('b_title').value,
      author: document.getElementById('b_author').value,
      year: Number(document.getElementById('b_year').value) || (new Date()).getFullYear(),
      genre: document.getElementById('b_genre').value || 'Белгісіз',
      types: (document.getElementById('b_types').value||'pdf').split(':').map(s=>s.trim()).filter(Boolean),
      tags: (document.getElementById('b_tags').value||'').split(',').map(s=>s.trim()).filter(Boolean),
      desc: document.getElementById('b_desc').value || '',
      rating: 4.0,
      cover: 'https://images.unsplash.com/photo-1529070538774-1843cb3265df?auto=format&fit=crop&w=600&q=60'
    };
    const idx = books.findIndex(b=> b.id===id);
    if (idx>=0) books[idx] = book; else books.unshift(book);
    generateGenres(); collectTags(); render(); closeAdmin();
  });

  document.getElementById('deleteBook').addEventListener('click', ()=>{
    const id = document.getElementById('b_id').value;
    if (!id) return; books = books.filter(b=>b.id!==id); generateGenres(); collectTags(); render(); closeAdmin();
  });

  // Export / Import
  DOM.exportBtn.addEventListener('click', ()=>{
    const data = JSON.stringify(books, null, 2);
    download('kz_books_export.json', data);
  });
  DOM.importBtn.addEventListener('click', ()=> DOM.importFileInput.click());
  DOM.importFileInput.addEventListener('change', (e)=>{
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader(); r.onload = ()=>{
      try{ const payload = JSON.parse(r.result); if (Array.isArray(payload)) { books = payload.concat(books); generateGenres(); collectTags(); render(); alert('Импорт сәтті!'); } }
      catch(err){ alert('Файл өңделмеді: ' + err.message); }
    }; r.readAsText(f);
  });

  function download(filename, text){
    const a = document.createElement('a'); a.href = 'data:application/json;charset=utf-8,' + encodeURIComponent(text); a.download = filename; document.body.appendChild(a); a.click(); a.remove();
  }

  // Export favorites
  DOM.exportFavs.addEventListener('click', ()=>{
    const favs = Array.from(state.favorites).map(id=> books.find(b=>b.id===id)).filter(Boolean);
    download('kz_favorites.json', JSON.stringify(favs, null, 2));
  });

  DOM.clearFavs.addEventListener('click', ()=>{ state.favorites.clear(); saveFavorites(); renderFavorites(); render(); });

  DOM.openFavorites.addEventListener('click', ()=>{
    // quick filter to favorites
    const favArray = Array.from(state.favorites);
    if (!favArray.length){ alert('Оқу тізімі бос'); return; }
    // show only favs
    state.page = 1;
    books = books.slice(); // no change
    // temporarily set query to ids
    const origQuery = state.query;
    state.query = '';
    // Filter to favorites by setting a special selectedTags that checks ids inside matchesFilters? Simpler: render favorites list in modal
    alert('Оқу тізімі ашылады төменгі панельде'); render();
  });

  // Pagination
  DOM.prevPage.addEventListener('click', ()=>{ if (state.page>1) { state.page--; render(); } });
  DOM.nextPage.addEventListener('click', ()=>{ state.page++; render(); });

  // Search / filters
  DOM.searchInput.addEventListener('input', (e)=>{ state.query = e.target.value; state.page=1; render(); });
  DOM.genreSelect.addEventListener('change', (e)=>{ state.genre = e.target.value; state.page=1; render(); });
  DOM.languageSelect.addEventListener('change', (e)=>{ state.language = e.target.value; state.page=1; render(); });
  DOM.sortSelect.addEventListener('change', (e)=>{ state.sort = e.target.value; render(); });
  DOM.typeChk.forEach(chk=> chk.addEventListener('change', ()=>{ state.allowedTypes = new Set(Array.from(document.querySelectorAll('.typeChk')).filter(x=>x.checked).map(x=>x.value)); render(); }));

  // Other controls
  DOM.randomBook.addEventListener('click', ()=>{
    const idx = Math.floor(Math.random()*books.length); openDetail(books[idx].id);
  });
  DOM.clearStorage.addEventListener('click', ()=>{ if (confirm('Барлығын жою? localStorage тазалансын ба?')){ localStorage.clear(); state.favorites.clear(); books = JSON.parse(JSON.stringify(SAMPLE_BOOKS)); generateGenres(); collectTags(); render(); } });

  // Mobile filter panel toggle
  function closeFilters(){
    if (!DOM.filterPanel) return;
    DOM.filterPanel.classList.add('hidden');
    DOM.filterPanel.classList.remove('fixed','inset-0','z-50','p-4','bg-black/60');
    document.body.classList.remove('overflow-hidden');
  }
  if (DOM.toggleFilters){
    DOM.toggleFilters.addEventListener('click', ()=>{
      if (!DOM.filterPanel) return;
      DOM.filterPanel.classList.remove('hidden');
      DOM.filterPanel.classList.add('fixed','inset-0','z-50','p-4','bg-black/60');
      document.body.classList.add('overflow-hidden');
    });
  }
  if (DOM.closeFilters){ DOM.closeFilters.addEventListener('click', closeFilters); }
  if (DOM.filterPanel){ DOM.filterPanel.addEventListener('click', (e)=>{ if (e.target === DOM.filterPanel) closeFilters(); }); }

  // detail modal close
  DOM.closeDetail.addEventListener('click', closeDetail);
  DOM.detailModal.addEventListener('click', (e)=>{ if (e.target===DOM.detailModal) closeDetail(); });

  // admin modal
  DOM.addBookBtn.addEventListener('click', ()=> openAdmin());
  DOM.closeAdmin.addEventListener('click', closeAdmin);
  DOM.adminModal.addEventListener('click', (e)=>{ if (e.target===DOM.adminModal) closeAdmin(); });

  // Init
  function init(){
    generateGenres(); collectTags(); render();
  }

  init();

})();
