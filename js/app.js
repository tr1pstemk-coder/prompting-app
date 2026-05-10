/* ── PromptCraft — app.js ── */
const tg = window.Telegram?.WebApp;
if (tg) { tg.ready(); tg.expand(); tg.setHeaderColor('#08080e'); tg.setBackgroundColor('#08080e'); }
if (tg?.colorScheme === 'light') document.documentElement.setAttribute('data-theme','light');

/* ── STATE ── */
let state = { role:'', task:'', format:'', style:'', context:'', model:'ChatGPT', saved:[] };

/* ── LIBRARY DATA ── */
const LIBRARY = [
  { id:'l1', icon:'💻', title:'Code Review', desc:'Профессиональный ревью кода с конкретными улучшениями', tags:['dev','code'], cat:'dev',
    prompt:'Ты — опытный senior-разработчик. Проведи детальный code review следующего кода:\n\n[ВСТАВЬ КОД]\n\nАнализируй:\n1. Читаемость и структуру\n2. Потенциальные баги и уязвимости\n3. Производительность\n4. Соответствие best practices\n\nДай конкретные рекомендации по улучшению с примерами кода.' },
  { id:'l2', icon:'📱', title:'Вирусный пост', desc:'Цепляющий пост для соцсетей с высоким вовлечением', tags:['marketing','social'], cat:'marketing',
    prompt:'Ты — топовый контент-маркетолог с 10-летним опытом. Напиши вирусный пост для [УКАЖИ СОЦСЕТЬ] на тему: [ТЕМА]\n\nТребования:\n• Цепляющий заголовок (первые 2 строки)\n• Эмоциональный крючок\n• Конкретная ценность для читателя\n• Призыв к действию\n• Хэштеги (5-7 штук)\n\nСтиль: живой, без корпоративного языка.' },
  { id:'l3', icon:'🚀', title:'Стартап питч', desc:'Убедительный питч для инвесторов по структуре Sequoia', tags:['business','pitch'], cat:'business',
    prompt:'Ты — опытный бизнес-консультант, помогавший стартапам привлечь $50M+. Создай питч по структуре Sequoia для стартапа: [ОПИСАНИЕ]\n\n1. Проблема (боль клиента)\n2. Решение (наш продукт)\n3. Размер рынка (TAM/SAM/SOM)\n4. Бизнес-модель\n5. Тракшн\n6. Команда\n7. Запрос (сколько и на что)\n\nКратко, убедительно, с цифрами.' },
  { id:'l4', icon:'🎨', title:'Midjourney промпт', desc:'Детальный промпт для генерации изображений', tags:['ai','image'], cat:'ai',
    prompt:'Создай детальный промпт для Midjourney на основе описания: [ОПИСАНИЕ ИДЕИ]\n\nВключи:\n• Основной субъект и действие\n• Стиль (фото/иллюстрация/3D/живопись)\n• Освещение и атмосферу\n• Цветовую палитру\n• Художника или референс\n• Технические параметры (--ar 16:9 --v 6 --style raw)\n\nФормат: готовый промпт на английском.' },
  { id:'l5', icon:'📧', title:'Холодный email', desc:'Продающий email с высоким open rate', tags:['sales','email'], cat:'marketing',
    prompt:'Ты — эксперт по холодным продажам с conversion rate 15%+. Напиши холодный email для: [ОПИСАНИЕ КОМПАНИИ/ПОЛУЧАТЕЛЯ]\n\nПродукт/услуга: [ЧТО ПРОДАЁМ]\n\nСтруктура:\n• Тема письма (до 8 слов, без спама)\n• Персонализированное открытие\n• Конкретная ценность за 2-3 предложения\n• Социальное доказательство\n• Мягкий CTA\n\nДлина: не больше 150 слов.' },
  { id:'l6', icon:'🔍', title:'SEO статья', desc:'SEO-оптимизированная статья в топ Google', tags:['seo','content'], cat:'seo',
    prompt:'Ты — SEO-эксперт и контент-стратег. Напиши SEO-статью для ключевого слова: [КЛЮЧЕВОЕ СЛОВО]\n\nТребования:\n• Заголовок H1 с ключом\n• Мета-описание (155 символов)\n• Структура H2/H3\n• LSI-ключи органично в тексте\n• FAQ блок (5 вопросов)\n• Объём: 1500-2000 слов\n• Читабельность: простой язык, короткие абзацы' },
  { id:'l7', icon:'🧠', title:'Объяснить концепцию', desc:'Любая сложная тема — просто и понятно', tags:['education'], cat:'education',
    prompt:'Ты — блестящий преподаватель, умеющий объяснить что угодно за 5 минут. Объясни концепцию: [ТЕМА]\n\nФормат:\n1. Суть в 1-2 предложениях (как для 10-летнего)\n2. Реальная аналогия из жизни\n3. Как это работает (3-5 шагов)\n4. Пример применения\n5. Частые заблуждения\n\nИзбегай: жаргона, сложных терминов без объяснения.' },
  { id:'l8', icon:'💰', title:'Финансовый анализ', desc:'Анализ бизнес-показателей с рекомендациями', tags:['finance','business'], cat:'business',
    prompt:'Ты — CFO с 15-летним опытом. Проанализируй финансовые показатели компании:\n\n[ВСТАВЬ ДАННЫЕ]\n\nПроведи анализ:\n1. Ключевые метрики (выручка, маржа, EBITDA)\n2. Динамика vs предыдущий период\n3. Красные флаги и риски\n4. Точки роста\n5. Конкретные рекомендации (топ-3)\n\nФормат: таблица + выводы.' },
];

const CATS = [
  { id:'all', label:'Все' },
  { id:'dev', label:'💻 Разработка' },
  { id:'marketing', label:'📣 Маркетинг' },
  { id:'business', label:'📊 Бизнес' },
  { id:'ai', label:'🤖 AI/Image' },
  { id:'seo', label:'🔍 SEO' },
  { id:'education', label:'🎓 Обучение' },
];

/* ── HELPERS ── */
function countTokens(text){ return Math.ceil(text.split(/\s+/).length * 1.3); }
function formatDate(iso){ return new Date(iso).toLocaleDateString('ru',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}); }
function plural(n,a,b,c){ const m=n%10,h=n%100; if(m===1&&h!==11)return a; if(m>=2&&m<=4&&(h<10||h>=20))return b; return c; }

/* ── NAV ── */
document.querySelectorAll('.nav-btn').forEach(btn=>{
  btn.addEventListener('click',()=>{
    const p=btn.dataset.page;
    document.querySelectorAll('.page').forEach(x=>x.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(b=>{ b.classList.toggle('active',b.dataset.page===p); b.setAttribute('aria-pressed',String(b.dataset.page===p)); });
    document.getElementById('page-'+p).classList.add('active');
    if(p==='library') renderLibrary();
    if(p==='saved')   renderSaved();
    if(tg?.HapticFeedback) tg.HapticFeedback.selectionChanged();
  });
});

/* ── CHIP SELECTION (role, task, format, style) ── */
function initChipGroup(containerId, stateKey, selectedId){
  const container = document.getElementById(containerId);
  container.querySelectorAll('.chip:not(.custom-chip)').forEach(chip=>{
    chip.addEventListener('click',()=>{
      container.querySelectorAll('.chip').forEach(c=>c.classList.remove('active'));
      chip.classList.add('active');
      state[stateKey] = chip.dataset.value;
      updateSelected(selectedId, chip.dataset.value);
      if(tg?.HapticFeedback) tg.HapticFeedback.selectionChanged();
    });
  });
}

function updateSelected(elId, val){
  const el = document.getElementById(elId);
  if(!el) return;
  if(val){ el.textContent=val; el.classList.add('visible'); }
  else   { el.textContent='';  el.classList.remove('visible'); }
}

initChipGroup('roleChips',   'role',   'roleSelected');
initChipGroup('taskChips',   'task',   'taskSelected');
initChipGroup('formatChips', 'format', 'formatSelected');
initChipGroup('styleChips',  'style',  'styleSelected');

/* ── CUSTOM INPUTS ── */
function initCustomChip(customChipSelector, wrapId, inputId, applyId, stateKey, selectedId, groupId){
  const chip  = document.querySelector(`#${groupId} .custom-chip`);
  const wrap  = document.getElementById(wrapId);
  const input = document.getElementById(inputId);
  const apply = document.getElementById(applyId);
  if(!chip) return;
  chip.addEventListener('click',()=>{
    document.getElementById(groupId).querySelectorAll('.chip').forEach(c=>c.classList.remove('active'));
    chip.classList.add('active');
    wrap.classList.add('visible');
    input.focus();
  });
  const doApply = ()=>{
    const v = input.value.trim();
    if(!v) return;
    state[stateKey] = v;
    updateSelected(selectedId, v);
    wrap.classList.remove('visible');
    if(tg?.HapticFeedback) tg.HapticFeedback.notificationOccurred('success');
  };
  apply.addEventListener('click', doApply);
  input.addEventListener('keydown', e=>{ if(e.key==='Enter'){ e.preventDefault(); doApply(); } });
}

initCustomChip(null,'roleCustomWrap','roleCustomInput','roleCustomApply','role','roleSelected','roleChips');
initCustomChip(null,'taskCustomWrap','taskCustomInput','taskCustomApply','task','taskSelected','taskChips');

/* ── MODEL CHIPS ── */
document.querySelectorAll('[data-group="model"]').forEach(chip=>{
  chip.addEventListener('click',()=>{
    document.querySelectorAll('[data-group="model"]').forEach(c=>c.classList.remove('active'));
    chip.classList.add('active');
    state.model = chip.dataset.value;
    if(tg?.HapticFeedback) tg.HapticFeedback.selectionChanged();
  });
});

/* ── CONTEXT ── */
document.getElementById('contextInput').addEventListener('input',e=>{
  document.getElementById('ctxUsed').textContent = e.target.value.length;
  state.context = e.target.value.trim();
});

/* ── GENERATE ── */
document.getElementById('generateBtn').addEventListener('click',()=>{
  if(!state.role || !state.task){
    const hint = document.getElementById('requiredHint');
    hint.classList.add('visible');
    setTimeout(()=>hint.classList.remove('visible'),3000);
    if(tg?.HapticFeedback) tg.HapticFeedback.notificationOccurred('error');
    return;
  }
  document.getElementById('requiredHint').classList.remove('visible');
  const btn = document.getElementById('generateBtn');
  btn.classList.add('loading');
  btn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg> Генерирую...`;

  setTimeout(()=>{
    const prompt = buildPrompt();
    showResult(prompt);
    btn.classList.remove('loading');
    btn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg> Сгенерировать промпт`;
    if(tg?.HapticFeedback) tg.HapticFeedback.notificationOccurred('success');
  }, 800);
});

function buildPrompt(){
  const parts = [];
  parts.push(`Действуй как ${state.role}.`);
  parts.push(`\nТвоя задача: ${state.task}.`);
  if(state.format) parts.push(`\nФормат ответа: ${state.format}.`);
  if(state.style)  parts.push(`\nСтиль общения: ${state.style}.`);
  if(state.context) parts.push(`\n\nКонтекст и детали:\n${state.context}`);
  if(state.model==='Midjourney') parts.push(`\n\nВажно: ответ должен быть оформлен как промпт для Midjourney на английском языке.`);
  else if(state.model==='Llama / локальная') parts.push(`\n\nВажно: отвечай структурированно, без markdown-форматирования — только чистый текст.`);
  parts.push(`\n\n[ВСТАВЬ СВОЙ ЗАПРОС СЮДА]`);
  return parts.join('');
}

function showResult(prompt){
  const card = document.getElementById('resultCard');
  document.getElementById('resultText').textContent = prompt;
  document.getElementById('resultTokens').textContent = `~${countTokens(prompt)} токенов`;
  const tagsEl = document.getElementById('resultTags');
  tagsEl.innerHTML = '';
  if(state.role)   tagsEl.innerHTML += `<span class="result-tag vi">${state.role.split(' ').slice(0,2).join(' ')}</span>`;
  if(state.task)   tagsEl.innerHTML += `<span class="result-tag cy">${state.task.split(' ').slice(0,3).join(' ')}</span>`;
  if(state.model)  tagsEl.innerHTML += `<span class="result-tag">${state.model}</span>`;
  card.classList.add('visible');
  setTimeout(()=>card.scrollIntoView({behavior:'smooth',block:'nearest'}),100);
}

/* ── COPY ── */
document.getElementById('copyBtn').addEventListener('click',()=>{
  const text = document.getElementById('resultText').textContent;
  navigator.clipboard.writeText(text).then(()=>{
    const btn = document.getElementById('copyBtn');
    btn.classList.add('copied');
    btn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>`;
    setTimeout(()=>{ btn.classList.remove('copied'); btn.innerHTML=`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`; },2000);
    showToast('✓ Скопировано!');
    if(tg?.HapticFeedback) tg.HapticFeedback.notificationOccurred('success');
  }).catch(()=>{ showToast('Ошибка копирования'); });
});

/* ── SAVE PROMPT ── */
document.getElementById('savePromptBtn').addEventListener('click',()=>{
  const text = document.getElementById('resultText').textContent;
  if(!text) return;
  const item = { id: Date.now()+'', text, role:state.role, task:state.task, model:state.model, date: new Date().toISOString() };
  state.saved.unshift(item);
  updateSavedBadge();
  const btn = document.getElementById('savePromptBtn');
  btn.classList.add('saved-anim');
  btn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>`;
  setTimeout(()=>{ btn.classList.remove('saved-anim'); btn.innerHTML=`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>`; },2000);
  showToast('✓ Сохранено!');
  if(tg?.HapticFeedback) tg.HapticFeedback.notificationOccurred('success');
});

/* ── RESET ── */
document.getElementById('resetBtn').addEventListener('click',()=>{
  state.role=''; state.task=''; state.format=''; state.style=''; state.context=''; state.model='ChatGPT';
  document.querySelectorAll('.chip').forEach(c=>c.classList.remove('active'));
  document.querySelectorAll('[data-group="model"]').forEach(c=>{ if(c.dataset.value==='ChatGPT') c.classList.add('active'); });
  document.querySelectorAll('.custom-input-wrap').forEach(w=>w.classList.remove('visible'));
  document.querySelectorAll('.step-selected').forEach(el=>{ el.textContent=''; el.classList.remove('visible'); });
  document.getElementById('contextInput').value='';
  document.getElementById('ctxUsed').textContent='0';
  document.getElementById('resultCard').classList.remove('visible');
  if(tg?.HapticFeedback) tg.HapticFeedback.selectionChanged();
  showToast('Сброшено');
});

/* ── SAVED BADGE ── */
function updateSavedBadge(){
  const n=state.saved.length;
  const badge=document.getElementById('savedCount');
  badge.textContent=n;
  n>0 ? badge.classList.add('visible') : badge.classList.remove('visible');
  document.getElementById('savedCountLabel').textContent = n+' '+plural(n,'промпт','промпта','промптов');
}

/* ── LIBRARY ── */
let activeCat = 'all';
function renderLibrary(){
  const tabsEl = document.getElementById('categoryTabs');
  const listEl = document.getElementById('libraryList');
  tabsEl.innerHTML = '';
  CATS.forEach(cat=>{
    const btn=document.createElement('button');
    btn.className='cat-tab'+(activeCat===cat.id?' active':'');
    btn.textContent=cat.label;
    btn.addEventListener('click',()=>{
      activeCat=cat.id;
      document.querySelectorAll('.cat-tab').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      renderLibraryList();
      if(tg?.HapticFeedback) tg.HapticFeedback.selectionChanged();
    });
    tabsEl.appendChild(btn);
  });
  renderLibraryList();
}

function renderLibraryList(){
  const listEl=document.getElementById('libraryList');
  const items = activeCat==='all' ? LIBRARY : LIBRARY.filter(l=>l.cat===activeCat);
  listEl.innerHTML='';
  items.forEach((item,i)=>{
    const card=document.createElement('div');
    card.className='lib-card';
    card.style.animationDelay=(i*40)+'ms';
    card.innerHTML=`
      <div class="lib-card-top">
        <div class="lib-card-icon">${item.icon}</div>
        <div class="lib-card-body">
          <p class="lib-card-title">${item.title}</p>
          <p class="lib-card-desc">${item.desc}</p>
        </div>
      </div>
      <div class="lib-card-footer">
        <div class="lib-card-tags">${item.tags.map(t=>`<span class="lib-tag">${t}</span>`).join('')}</div>
        <div class="lib-card-action">
          Использовать
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
        </div>
      </div>`;
    card.addEventListener('click',()=>{
      loadLibraryPrompt(item);
      if(tg?.HapticFeedback) tg.HapticFeedback.impactOccurred('medium');
    });
    listEl.appendChild(card);
  });
}

function loadLibraryPrompt(item){
  // Switch to builder tab and show result
  document.querySelectorAll('.page').forEach(x=>x.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b=>{ b.classList.toggle('active',b.dataset.page==='builder'); b.setAttribute('aria-pressed',String(b.dataset.page==='builder')); });
  document.getElementById('page-builder').classList.add('active');
  showResult(item.prompt);
  showToast(`📋 Промпт "${item.title}" загружен`);
}

/* ── SAVED PAGE ── */
function renderSaved(){
  const listEl=document.getElementById('savedList');
  const emptyEl=document.getElementById('emptySaved');
  listEl.innerHTML='';
  if(!state.saved.length){ emptyEl.classList.add('visible'); return; }
  emptyEl.classList.remove('visible');
  state.saved.forEach((item,i)=>{
    const card=document.createElement('div');
    card.className='saved-card-item';
    card.style.animationDelay=(i*40)+'ms';
    card.innerHTML=`
      <div class="saved-card-header">
        <div class="saved-card-meta">
          <div class="saved-card-tags">
            ${item.role?`<span class="saved-card-tag vi">${item.role.split(' ').slice(0,2).join(' ')}</span>`:''}
            ${item.model?`<span class="saved-card-tag cy">${item.model}</span>`:''}
          </div>
          <span class="saved-card-date">${formatDate(item.date)}</span>
        </div>
        <div class="saved-card-actions">
          <button class="saved-card-btn copy-s" data-id="${item.id}" aria-label="Скопировать" title="Скопировать">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
          </button>
          <button class="saved-card-btn del-s" data-id="${item.id}" aria-label="Удалить" title="Удалить">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>
          </button>
        </div>
      </div>
      <div class="saved-card-text" data-id="${item.id}">${item.text}</div>`;

    card.querySelector('.copy-s').addEventListener('click',()=>{
      navigator.clipboard.writeText(item.text).then(()=>{ showToast('✓ Скопировано!'); if(tg?.HapticFeedback) tg.HapticFeedback.notificationOccurred('success'); });
    });
    card.querySelector('.del-s').addEventListener('click',()=>{
      state.saved=state.saved.filter(s=>s.id!==item.id);
      updateSavedBadge();
      renderSaved();
      showToast('Удалено');
      if(tg?.HapticFeedback) tg.HapticFeedback.impactOccurred('medium');
    });
    card.querySelector('.saved-card-text').addEventListener('click',e=>{
      e.currentTarget.classList.toggle('expanded');
    });
    listEl.appendChild(card);
  });
}

/* ── TOAST ── */
let toastT;
function showToast(msg){
  const el=document.getElementById('toast');
  el.textContent=msg; el.classList.add('show');
  clearTimeout(toastT);
  toastT=setTimeout(()=>el.classList.remove('show'),2800);
}

updateSavedBadge();
