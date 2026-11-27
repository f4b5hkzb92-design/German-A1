(function (global) {
  'use strict';

  // ============================================================================
  // DIE DEUTSCHE AKADEMIE — COMPETITOR-BEATING STUDIO MODULES (akademie_extras.js)
  // 1. Noun Gender Suffix-Rule Engine (Der / Die / Das 80/20 Morphological Decoder)
  // 2. Complete 3-Part Goethe-Zertifikat A1 Sprechen Studio:
  //    - Teil 1: Sich vorstellen + Live Surname Speller (Buchstabier-Automat) & Numbers
  //    - Teil 2: Wortkarten (10 Official Theme/Keyword Cards)
  //    - Teil 3: Bitten-Karten (8 Official Polite-Request Cards)
  // 3. Georgian Embassy Tiflis Visa, Au-Pair & Ausbildung Interview Simulator
  // 4. German Phonetics & Letter-Combinations Studio (Aussprache-Akademie for Georgians)
  // 5. Interactive Lesson Dialogue Role-Swap & Subtitle Blur Studio
  // 6. Band A2.1 Bridge Module + 1-Click Printable A4 Lesson Cheat-Sheet
  // ============================================================================

  const EXTRAS_STORAGE_KEY = 'deutsch_a1_akademie_extras_v1';

  function esc(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function escJs(str) {
    return String(str || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  }

  function loadExtrasState() {
    try {
      const raw = global.localStorage && global.localStorage.getItem(EXTRAS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (e) {}
    return {
      completedOralCards: {},
      completedVisaItems: {},
      completedPhonetics: {},
      completedRoleSwaps: {},
      a2BridgePassed: false
    };
  }

  function saveExtrasState(st) {
    try {
      if (global.localStorage) {
        global.localStorage.setItem(EXTRAS_STORAGE_KEY, JSON.stringify(st));
      }
    } catch (e) {}
  }

  let extrasStore = loadExtrasState();

  function foldDe(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/ä/g, 'ae')
      .replace(/ö/g, 'oe')
      .replace(/ü/g, 'ue')
      .replace(/ß/g, 'ss')
      .replace(/[.,!?;:"„“‚‘()\-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function ensureModalRoot() {
    if (typeof document === 'undefined') return null;
    let el = document.getElementById('akademie-extras-modal-root');
    if (!el) {
      el = document.createElement('div');
      el.id = 'akademie-extras-modal-root';
      document.body.appendChild(el);
    }
    return el;
  }

  function closeExtrasModal() {
    const el = ensureModalRoot();
    if (el) el.innerHTML = '';
  }

  function speakPhrase(text, btn, voiceProfile) {
    if (!global.DeutschApp) return;
    if (voiceProfile && typeof global.DeutschApp.speakWithProfile === 'function') {
      global.DeutschApp.speakWithProfile(text, btn, voiceProfile);
    } else if (typeof global.DeutschApp.speak === 'function') {
      global.DeutschApp.speak(text, btn);
    }
  }

  function awardBonusXP(rewardKey, points, toastMsg) {
    if (global.DeutschApp && typeof global.DeutschApp.showToast === 'function') {
      global.DeutschApp.showToast(toastMsg + ` (+${points} XP)`);
    }
    try {
      const raw = global.localStorage && global.localStorage.getItem('deutsch_a1_state_v3');
      if (raw) {
        const u = JSON.parse(raw);
        u.rewardedMilestones = u.rewardedMilestones || {};
        if (!u.rewardedMilestones[rewardKey]) {
          u.rewardedMilestones[rewardKey] = true;
          u.xp = (u.xp || 0) + points;
          global.localStorage.setItem('deutsch_a1_state_v3', JSON.stringify(u));
          const xpEl = typeof document !== 'undefined' ? document.getElementById('stat-xp') : null;
          if (xpEl) xpEl.textContent = String(u.xp);
        }
      }
    } catch (e) {}
  }

  // ============================================================================
  // 1. NOUN GENDER SUFFIX-RULE ENGINE (DER / DIE / DAS 80/20 MORPHOLOGY)
  // ============================================================================
  const GENDER_MASTER_RULES = [
    {
      article: 'die',
      badgeBg: '#991B1B',
      title_ka: 'DIE — მდედრობითი სქესი (Feminin)',
      accuracy: '99%',
      suffixes: ['-ung', '-heit', '-keit', '-schaft', '-ion', '-tät', '-ik', '-ei', '-in', '-ur'],
      rule_ka: 'ეს ბოლოსართები გერმანულში თითქმის უგამონაკლისოდ მდედრობითია (die). ასევე ორმარცვლიანი არსებითი სახელების ~90%, რომლებიც -e-ზე მთავრდება.',
      examples: [
        { de: 'die Wohnung', ka: 'ბინა (-ung)' },
        { de: 'die Zeitung', ka: 'გაზეთი (-ung)' },
        { de: 'die Gesundheit', ka: 'ჯანმრთელობა (-heit)' },
        { de: 'die Möglichkeit', ka: 'შესაძლებლობა (-keit)' },
        { de: 'die Information', ka: 'ინფორმაცია (-ion)' },
        { de: 'die Bäckerei', ka: 'საცხობი (-ei)' },
        { de: 'die Universität', ka: 'უნივერსიტეტი (-tät)' },
        { de: 'die Lampe', ka: 'ნათურა (-e 90%)' }
      ]
    },
    {
      article: 'das',
      badgeBg: '#166534',
      title_ka: 'DAS — საშუალო სქესი (Neutrum)',
      accuracy: '99%',
      suffixes: ['-chen', '-lein', '-ment', '-um', '-ma', 'Ge-... (კრებითი)', 'Infinitiv (das Essen)'],
      rule_ka: 'კნინობითი ფორმები (-chen, -lein) ყოველთვის საშუალო სქესია — მაშინაც კი, როცა ადამიანს აღნიშნავს (das Mädchen)! ასევე -ment, -um და ზმნისგან ნაწარმოები სახელები.',
      examples: [
        { de: 'das Mädchen', ka: 'გოგონა (-chen)' },
        { de: 'das Brötchen', ka: 'ფუნთუშა (-chen)' },
        { de: 'das Medikament', ka: 'წამალი (-ment)' },
        { de: 'das Dokument', ka: 'დოკუმენტი (-ment)' },
        { de: 'das Zentrum', ka: 'ცენტრი (-um)' },
        { de: 'das Museum', ka: 'მუზეუმი (-um)' },
        { de: 'das Thema', ka: 'თემა (-ma)' },
        { de: 'das Gespräch', ka: 'საუბარი (Ge-)' }
      ]
    },
    {
      article: 'der',
      badgeBg: '#1E40AF',
      title_ka: 'DER — მამრობითი სქესი (Maskulin)',
      accuracy: '96%',
      suffixes: ['-ling', '-ig', '-ich', '-ismus', '-or', '-ant / -ent', '-er (პროფესია/ხელსაწყო)', 'დღეები & თვეები'],
      rule_ka: 'კვირის დღეები, თვეები, წელიწადის დროები, ჰორიზონტის მხარეები და მამრობითი პროფესიები/ხელსაწყოები (-er, -or, -ling, -ig) მამრობითია (der).',
      examples: [
        { de: 'der Frühling', ka: 'გაზაფხული (-ling)' },
        { de: 'der Honig', ka: 'თაფლი (-ig)' },
        { de: 'der Teppich', ka: 'ხალიჩა (-ich)' },
        { de: 'der Motor', ka: 'ძრავა (-or)' },
        { de: 'der Praktikant', ka: 'პრაქტიკანტი (-ant)' },
        { de: 'der Computer', ka: 'კომპიუტერი (-er)' },
        { de: 'der Montag', ka: 'ორშაბათი (დღე)' },
        { de: 'der Bahnhof', ka: 'სადგური (-hof)' }
      ]
    }
  ];

  const CALENDAR_MASCULINE = new Set([
    'montag', 'dienstag', 'mittwoch', 'donnerstag', 'freitag', 'samstag', 'sonnabend', 'sonntag',
    'januar', 'februar', 'märz', 'april', 'mai', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'dezember',
    'frühling', 'sommer', 'herbst', 'winter', 'morgen', 'mittag', 'nachmittag', 'abend',
    'norden', 'süden', 'osten', 'westen', 'regen', 'schnee', 'wind'
  ]);

  let trainerHintRevealedWord = '';
  let liveTesterInput = '';

  function detectGenderRule(wordObjOrStr) {
    let rawWord = '';
    let knownArticle = '';
    if (typeof wordObjOrStr === 'string') {
      const cleaned = wordObjOrStr.trim();
      const m = cleaned.match(/^(der|die|das)\s+(.+)$/i);
      if (m) {
        knownArticle = m[1].toLowerCase();
        rawWord = m[2].trim();
      } else {
        rawWord = cleaned;
      }
    } else if (wordObjOrStr && typeof wordObjOrStr === 'object') {
      rawWord = String(wordObjOrStr.word || '').replace(/^(der|die|das)\s+/i, '').trim();
      knownArticle = String(wordObjOrStr.article || '').toLowerCase();
    }
    if (!rawWord) return null;

    const noun = rawWord.split(',')[0].trim();
    const low = noun.toLowerCase();

    const checkSuffix = (suffixes, article, confidence, ruleKa) => {
      for (let i = 0; i < suffixes.length; i++) {
        const suf = suffixes[i];
        if (low.length > suf.length + 1 && low.endsWith(suf)) {
          if (!knownArticle || knownArticle === article) {
            return {
              matched: true,
              noun,
              suffix: '-' + suf,
              article,
              confidence,
              rule_ka: ruleKa
            };
          }
        }
      }
      return null;
    };

    let res = checkSuffix(
      ['ung', 'heit', 'keit', 'schaft', 'tion', 'sion', 'ion', 'tät', 'ik', 'erei', 'ei', 'anz', 'enz', 'ur'],
      'die',
      '99%',
      'ეს ბოლოსართი 99%-ით მდედრობითია → die!'
    );
    if (res) return res;

    if (low.length > 4 && low.endsWith('in') && (!knownArticle || knownArticle === 'die') && low !== 'termin' && low !== 'benzin') {
      return {
        matched: true,
        noun,
        suffix: '-in',
        article: 'die',
        confidence: '98%',
        rule_ka: 'ქალის პროფესიის/პირის ბოლოსართი -in → die!'
      };
    }

    res = checkSuffix(
      ['chen', 'lein', 'ment', 'tum', 'um', 'ma'],
      'das',
      '99%',
      'ეს ბოლოსართი 99%-ით საშუალო სქესია → das!'
    );
    if (res) return res;

    if (low.startsWith('ge') && low.length >= 5 && (!knownArticle || knownArticle === 'das')) {
      if (!knownArticle && (low.endsWith('ung') || low.endsWith('heit') || low.endsWith('keit'))) {
        // feminine suffix takes priority
      } else if (knownArticle === 'das' || /^(geschenk|gespräch|gemüse|gepäck|geschäft|getränk|gebäude|gericht|gesicht|gewicht)$/.test(low)) {
        return {
          matched: true,
          noun,
          suffix: 'Ge-...',
          article: 'das',
          confidence: '90%',
          rule_ka: 'კრებითი თავსართი Ge- უმეტესად საშუალო სქესია → das!'
        };
      }
    }

    if (CALENDAR_MASCULINE.has(low) && (!knownArticle || knownArticle === 'der')) {
      return {
        matched: true,
        noun,
        suffix: 'დრო / კალენდარი',
        article: 'der',
        confidence: '99%',
        rule_ka: 'დღეები, თვეები, სეზონები და ამინდის მოვლენები მამრობითია → der!'
      };
    }

    res = checkSuffix(
      ['ling', 'ismus', 'ig', 'ich', 'or', 'ant', 'ent', 'ist'],
      'der',
      '97%',
      'ეს ბოლოსართი მამრობით სქესს მიუთითებს → der!'
    );
    if (res) return res;

    if (low.length >= 4 && low.endsWith('er') && (knownArticle === 'der' || (!knownArticle && !/^(mutter|tochter|schwester|butter|wasser|zimmer|fenster|wetter|fieber|messer|alter|theater)$/.test(low)))) {
      return {
        matched: true,
        noun,
        suffix: '-er',
        article: 'der',
        confidence: '85%',
        rule_ka: 'მოქმედი პირისა და ხელსაწყოს ბოლოსართი -er უმეტესად მამრობითია (გამონაკლისები: das Zimmer, das Wasser, die Mutter).'
      };
    }

    if (low.length >= 4 && low.endsWith('e') && (knownArticle === 'die' || (!knownArticle && !/^(name|käse|junge|kunde|kollege|kaffee|tee|see|ende|auge|interesse)$/.test(low)))) {
      return {
        matched: true,
        noun,
        suffix: '-e',
        article: 'die',
        confidence: '90%',
        rule_ka: '-e-ზე დაბოლოებული ორმარცვლიანი სიტყვების ~90% მდედრობითია (გამონაკლისი: der Name, der Käse, das Ende).'
      };
    }

    return {
      matched: false,
      noun,
      suffix: 'ფუძისეული სიტყვა',
      article: knownArticle || null,
      confidence: 'ლექსიკონი',
      rule_ka: 'ამ სიტყვას სტანდარტული სუფიქსი არ აქვს — დაიმახსოვრეთ არტიკლთან ერთად (ფერადი კოდით)!'
    };
  }

  function renderArticleHintBar(currentWord) {
    if (!currentWord || !currentWord.word) return '';
    const rule = detectGenderRule(currentWord);
    const isRevealed = (trainerHintRevealedWord === currentWord.word);

    return `
      <div class="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-700/70 flex flex-col items-center gap-2">
        <div class="flex flex-wrap items-center justify-center gap-2">
          <button type="button" onclick="window.DeutschExtras.toggleTrainerSuffixHint('${escJs(currentWord.word)}')" class="px-3 py-1.5 rounded-lg border border-amber-300 dark:border-amber-700 bg-amber-50/80 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 text-[11px] font-extrabold hover:bg-amber-100 transition">
            ${isRevealed ? '🙈 მინიშნების დამალვა' : '💡 სუფიქსის მინიშნება (სპოილერის გარეშე)'}
          </button>
          <button type="button" onclick="window.DeutschExtras.openGenderRulesModal()" class="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-700/60 text-slate-700 dark:text-slate-200 text-[11px] font-extrabold hover:bg-slate-100 transition">
            📐 არტიკლების 80/20 წესები
          </button>
        </div>
        ${isRevealed && rule ? `
          <div class="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 max-w-md text-center animate-fadeIn">
            ${rule.matched ? `
              <span class="font-black text-amber-700 dark:text-amber-300">მორფოლოგიური კოდი [${esc(rule.suffix)}] (${esc(rule.confidence)}):</span>
              <span class="ml-1 font-medium">${esc(rule.rule_ka.replace(/→\s*(der|die|das)!/gi, ''))}</span>
            ` : `
              <span class="font-medium text-slate-600 dark:text-slate-300">${esc(rule.rule_ka)}</span>
            `}
          </div>
        ` : ''}
      </div>
    `;
  }

  function toggleTrainerSuffixHint(wordStr) {
    trainerHintRevealedWord = (trainerHintRevealedWord === wordStr) ? '' : wordStr;
    if (global.DeutschApp && typeof global.DeutschApp.setTrainerMode === 'function') {
      global.DeutschApp.setTrainerMode('articles');
    }
  }

  function onLiveTesterInput(val) {
    liveTesterInput = val || '';
    const box = typeof document !== 'undefined' ? document.getElementById('gender-live-tester-result') : null;
    if (!box) return;
    const trimmed = liveTesterInput.trim();
    if (!trimmed) {
      box.innerHTML = `<span class="text-xs text-slate-400">ჩაწერეთ ნებისმიერი გერმანული არსებითი სახელი (მაგ: Freiheit, Medikament, Frühling)...</span>`;
      return;
    }
    let dictMatch = null;
    if (global.GERMAN_A1_DATA && Array.isArray(global.GERMAN_A1_DATA.dictionary)) {
      const bareLow = trimmed.replace(/^(der|die|das)\s+/i, '').toLowerCase();
      dictMatch = global.GERMAN_A1_DATA.dictionary.find(w =>
        w.article && String(w.word || '').replace(/^(der|die|das)\s+/i, '').toLowerCase() === bareLow
      );
    }
    const rule = detectGenderRule(dictMatch || trimmed);
    const art = (dictMatch && dictMatch.article) || (rule && rule.article) || '—';
    const badgeColor = art === 'der' ? '#1E40AF' : art === 'die' ? '#991B1B' : art === 'das' ? '#166534' : '#475569';

    box.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
        <div class="flex items-center gap-2.5">
          <span style="background:${badgeColor};color:#fff;" class="px-2.5 py-1 rounded-lg text-xs font-black uppercase">${esc(art)}</span>
          <span class="font-black text-sm text-slate-900 dark:text-white">${esc(rule ? rule.noun : trimmed)}</span>
          ${dictMatch ? `<span class="text-xs text-slate-500">(${esc(dictMatch.georgian)})</span>` : ''}
        </div>
        <span class="text-[11px] font-extrabold text-amber-700 dark:text-amber-300">${rule ? esc(rule.suffix + ' • ' + rule.confidence) : ''}</span>
      </div>
      <p class="text-xs text-slate-600 dark:text-slate-300 mt-1.5 font-medium">${rule ? esc(rule.rule_ka) : ''}</p>
    `;
  }

  function openGenderRulesModal() {
    const root = ensureModalRoot();
    if (!root) return;

    root.innerHTML = `
      <div class="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto" onclick="if(event.target===this) window.DeutschExtras.closeExtrasModal()">
        <div style="border:1.5px solid #D8CFC0;" class="bg-white dark:bg-slate-900 rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl p-6 md:p-8 space-y-6 animate-fadeIn">
          <div class="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <span style="background:#171614;color:#F5E6C8;" class="px-2.5 py-1 rounded text-[10px] font-black uppercase tracking-widest">GRAMMATIK-DEKODER • 80/20 SYSTEM</span>
              <h2 class="font-editorial text-2xl md:text-3xl font-black text-slate-900 dark:text-white mt-2">Der • Die • Das — სუფიქსების ოქროს წესები</h2>
              <p class="text-xs text-slate-500 mt-1">გერმანული არსებითი სახელების ~80%-ის სქესი პირდაპირ სიტყვის დაბოლოებით (სუფიქსით) იცნობა!</p>
            </div>
            <button onclick="window.DeutschExtras.closeExtrasModal()" class="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-black text-sm hover:bg-slate-200">✕</button>
          </div>

          <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-3">
            <label class="text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-300 block">🔎 ცოცხალი სუფიქსის დეკოდერი — შეამოწმეთ ნებისმიერი სიტყვა:</label>
            <input type="text" value="${esc(liveTesterInput)}" oninput="window.DeutschExtras.onLiveTesterInput(this.value)" placeholder="მაგ: Wohnung, Mädchen, Medikament, Gesundheit, Frühling..." class="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm font-bold focus:outline-none focus:border-blue-600">
            <div id="gender-live-tester-result">
              <span class="text-xs text-slate-400">ჩაწერეთ ნებისმიერი გერმანული არსებითი სახელი და სისტემა მყისიერად აგიხსნით მის სუფიქსს.</span>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            ${GENDER_MASTER_RULES.map(group => `
              <div class="p-5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 space-y-3 flex flex-col justify-between">
                <div class="space-y-3">
                  <div class="flex items-center justify-between">
                    <span style="background:${group.badgeBg};color:#fff;" class="px-3 py-1 rounded-lg text-xs font-black uppercase tracking-wider">${esc(group.article)}</span>
                    <span class="text-[11px] font-black text-emerald-700 dark:text-emerald-400">სიზუსტე: ${esc(group.accuracy)}</span>
                  </div>
                  <h3 class="font-black text-sm text-slate-900 dark:text-white">${esc(group.title_ka)}</h3>
                  <div class="flex flex-wrap gap-1.5">
                    ${group.suffixes.map(s => `<span class="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-100 font-mono text-xs font-black">${esc(s)}</span>`).join('')}
                  </div>
                  <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">${esc(group.rule_ka)}</p>
                </div>

                <div class="pt-3 border-t border-slate-100 dark:border-slate-700 space-y-1.5">
                  <span class="text-[10px] font-black uppercase tracking-wider text-slate-400 block">მოსასმენი ნიმუშები:</span>
                  ${group.examples.map(ex => `
                    <div class="flex items-center justify-between text-xs py-1">
                      <div>
                        <span class="font-black text-slate-900 dark:text-white">${esc(ex.de)}</span>
                        <span class="text-slate-400 ml-1">${esc(ex.ka)}</span>
                      </div>
                      <button type="button" onclick="window.DeutschExtras.speakPhrase('${escJs(ex.de)}', this)" class="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-700 hover:bg-blue-100 text-xs font-bold">🔊</button>
                    </div>
                  `).join('')}
                </div>
              </div>
            `).join('')}
          </div>

          <div style="background:#FAF3E0;border:1px solid #C88A1E;color:#1F1A14;" class="p-4 rounded-2xl text-xs leading-relaxed">
            <strong>🏛️ რთული სიტყვების ოქროს წესი (Komposita):</strong> გერმანულში შედგენილი სიტყვის არტიკლს <strong>ყოველთვის ბოლო სიტყვა</strong> განსაზღვრავს!
            მაგალითად: <em>die Deutsch</em> + <em>der Kurs</em> = <strong>der Deutschkurs</strong> • <em>der Kinder</em> + <em>das Zimmer</em> = <strong>das Kinderzimmer</strong> • <em>das Haus</em> + <em>die Tür</em> = <strong>die Haustür</strong>.
          </div>
        </div>
      </div>
    `;
  }

  // ============================================================================
  // 2. COMPLETE 3-PART GOETHE-ZERTIFIKAT A1 SPRECHEN SIMULATOR (TEIL 1 • 2 • 3)
  // ============================================================================
  const GERMAN_LETTER_SPELLING = {
    A: { name_ka: 'ა', tafel: 'Anton', phrase: 'A wie Anton' },
    B: { name_ka: 'ბე', tafel: 'Berta', phrase: 'B wie Berta' },
    C: { name_ka: 'ცე', tafel: 'Cäsar', phrase: 'C wie Cäsar' },
    D: { name_ka: 'დე', tafel: 'Dora', phrase: 'D wie Dora' },
    E: { name_ka: 'ე', tafel: 'Emil', phrase: 'E wie Emil' },
    F: { name_ka: 'ეფ', tafel: 'Friedrich', phrase: 'F wie Friedrich' },
    G: { name_ka: 'გე', tafel: 'Gustav', phrase: 'G wie Gustav' },
    H: { name_ka: 'ჰა', tafel: 'Heinrich', phrase: 'H wie Heinrich' },
    I: { name_ka: 'ი', tafel: 'Ida', phrase: 'I wie Ida' },
    J: { name_ka: 'იოთ', tafel: 'Julius', phrase: 'J wie Julius' },
    K: { name_ka: 'ქა', tafel: 'Kaufmann', phrase: 'K wie Kaufmann' },
    L: { name_ka: 'ელ', tafel: 'Ludwig', phrase: 'L wie Ludwig' },
    M: { name_ka: 'ემ', tafel: 'Martha', phrase: 'M wie Martha' },
    N: { name_ka: 'ენ', tafel: 'Nordpol', phrase: 'N wie Nordpol' },
    O: { name_ka: 'ო', tafel: 'Otto', phrase: 'O wie Otto' },
    P: { name_ka: 'პე', tafel: 'Paula', phrase: 'P wie Paula' },
    Q: { name_ka: 'ქუ', tafel: 'Quelle', phrase: 'Q wie Quelle' },
    R: { name_ka: 'ერ', tafel: 'Richard', phrase: 'R wie Richard' },
    S: { name_ka: 'ეს', tafel: 'Siegfried', phrase: 'S wie Siegfried' },
    T: { name_ka: 'თე', tafel: 'Theodor', phrase: 'T wie Theodor' },
    U: { name_ka: 'უ', tafel: 'Ulrich', phrase: 'U wie Ulrich' },
    V: { name_ka: 'ფაუ', tafel: 'Viktor', phrase: 'V wie Viktor' },
    W: { name_ka: 'ვე', tafel: 'Wilhelm', phrase: 'W wie Wilhelm' },
    X: { name_ka: 'იქს', tafel: 'Xanthippe', phrase: 'X wie Xanthippe' },
    Y: { name_ka: 'იფსილონ', tafel: 'Ypsilon', phrase: 'Y wie Ypsilon' },
    Z: { name_ka: 'ცეთ', tafel: 'Zacharias', phrase: 'Z wie Zacharias' },
    Ä: { name_ka: 'ე-უმლაუთ', tafel: 'Ärger', phrase: 'Ä wie Ärger' },
    Ö: { name_ka: 'ო-უმლაუთ', tafel: 'Ökonom', phrase: 'Ö wie Ökonom' },
    Ü: { name_ka: 'უ-უმლაუთ', tafel: 'Übermut', phrase: 'Ü wie Übermut' },
    ß: { name_ka: 'ესცეთ', tafel: 'Eszett', phrase: 'Eszett' }
  };

  const GERMAN_DIGIT_WORDS = {
    '0': 'null', '1': 'eins', '2': 'zwei', '3': 'drei', '4': 'vier',
    '5': 'fünf', '6': 'sechs', '7': 'sieben', '8': 'acht', '9': 'neun'
  };

  const TEIL1_SELF_INTRO_PROMPTS = [
    { label: 'Name', q_de: 'Wie heißen Sie?', sample_de: 'Mein Name ist Giorgi Beridze.' },
    { label: 'Alter', q_de: 'Wie alt sind Sie?', sample_de: 'Ich bin fünfundzwanzig Jahre alt.' },
    { label: 'Land', q_de: 'Woher kommen Sie?', sample_de: 'Ich komme aus Georgien.' },
    { label: 'Wohnort', q_de: 'Wo wohnen Sie?', sample_de: 'Ich wohne in Tiflis.' },
    { label: 'Sprachen', q_de: 'Welche Sprachen sprechen Sie?', sample_de: 'Ich spreche Georgisch, Englisch und Deutsch.' },
    { label: 'Beruf', q_de: 'Was sind Sie von Beruf?', sample_de: 'Ich bin Student von Beruf.' },
    { label: 'Hobby', q_de: 'Was sind Ihre Hobbys?', sample_de: 'Meine Hobbys sind Lesen, Musik und Reisen.' }
  ];

  const TEIL1_EXAMINER_FOLLOWUPS = [
    'Können Sie bitte Ihren Familiennamen buchstabieren?',
    'Wie ist Ihre Handynummer oder Postleitzahl?'
  ];

  const GOETHE_TEIL2_CARDS = [
    {
      id: 't2_1',
      thema: 'Einkaufen',
      wort: 'Supermarkt',
      wort_ka: 'სუპერმარკეტი',
      hint_ka: 'დასვით შეკითხვა თემაზე „შოპინგი“ სიტყვა Supermarkt-ის გამოყენებით',
      keywords: ['supermarkt', 'einkaufen', 'kaufst', 'kaufen'],
      model_q_de: 'Kaufst du am Wochenende oft im Supermarkt ein?',
      model_q_ka: 'შაბათ-კვირას ხშირად დადიხარ სუპერმარკეტში საყიდლებზე?',
      partner_a_de: 'Ja, ich kaufe jeden Samstag frisches Obst und Brot im Supermarkt.',
      partner_a_ka: 'დიახ, ყოველ შაბათს ვყიდულობ ახალ ხილსა და პურს სუპერმარკეტში.'
    },
    {
      id: 't2_2',
      thema: 'Wochenende',
      wort: 'Sport',
      wort_ka: 'სპორტი',
      hint_ka: 'ჰკითხეთ მეწყვილეს, ვარჯიშობს თუ არა შაბათ-კვირას',
      keywords: ['sport', 'machst', 'machen', 'spielst', 'trainierst'],
      model_q_de: 'Machst du am Wochenende gern Sport?',
      model_q_ka: 'შაბათ-კვირას სიამოვნებით ვარჯიშობ?',
      partner_a_de: 'Ja, am Sonntag spiele ich oft Fußball oder gehe schwimmen.',
      partner_a_ka: 'დიახ, კვირაობით ხშირად ვთამაშობ ფეხბურთს ან მივდივარ საცურაოდ.'
    },
    {
      id: 't2_3',
      thema: 'Arbeit & Beruf',
      wort: 'Arbeitszeit',
      wort_ka: 'სამუშაო დრო',
      hint_ka: 'ჰკითხეთ მეწყვილეს მისი სამუშაო გრაფიკის ან საათების შესახებ',
      keywords: ['arbeitszeit', 'arbeitest', 'arbeiten', 'lange', 'uhr'],
      model_q_de: 'Wie ist deine Arbeitszeit von Montag bis Freitag?',
      model_q_ka: 'როგორია შენი სამუშაო დრო ორშაბათიდან პარასკევამდე?',
      partner_a_de: 'Ich arbeite normalerweise von neun bis siebzehn Uhr im Büro.',
      partner_a_ka: 'ჩვეულებრივ ცხრიდან ჩვიდმეტ საათამდე ვმუშაობ ოფისში.'
    },
    {
      id: 't2_4',
      thema: 'Essen & Trinken',
      wort: 'Frühstück',
      wort_ka: 'საუზმე',
      hint_ka: 'ჰკითხეთ მეწყვილეს, რას მიირთმევს დილით საუზმეზე',
      keywords: ['fruehstueck', 'fruehstueckst', 'isst', 'morgens'],
      model_q_de: 'Was isst du morgens gern zum Frühstück?',
      model_q_ka: 'რას მიირთმევ სიამოვნებით დილით საუზმეზე?',
      partner_a_de: 'Zum Frühstück esse ich ein Brötchen mit Käse und trinke Kaffee.',
      partner_a_ka: 'საუზმეზე ვჭამ ყველიან ფუნთუშას და ვსვამ ყავას.'
    },
    {
      id: 't2_5',
      thema: 'Urlaub & Reisen',
      wort: 'Hotel',
      wort_ka: 'სასტუმრო',
      hint_ka: 'დასვით შეკითხვა შვებულებაში სასტუმროში დარჩენაზე',
      keywords: ['hotel', 'uebernachtest', 'schlaefst', 'urllaub', 'urlaub'],
      model_q_de: 'Schläfst du im Urlaub gern im Hotel?',
      model_q_ka: 'შვებულებაში სიამოვნებით ჩერდები სასტუმროში?',
      partner_a_de: 'Ja, ich übernachte sehr gern in einem kleinen Hotel am Meer.',
      partner_a_ka: 'დიახ, ძალიან მიყვარს ზღვისპირა პატარა სასტუმროში გაჩერება.'
    },
    {
      id: 't2_6',
      thema: 'Familie',
      wort: 'Geschwister',
      wort_ka: 'და-ძმა',
      hint_ka: 'ჰკითხეთ მეწყვილეს, ჰყავს თუ არა და ან ძმა',
      keywords: ['geschwister', 'bruder', 'schwester'],
      model_q_de: 'Hast du Geschwister und wo wohnen sie?',
      model_q_ka: 'გყავს და-ძმა და სად ცხოვრობენ ისინი?',
      partner_a_de: 'Ja, ich habe einen Bruder und eine Schwester in Tiflis.',
      partner_a_ka: 'დიახ, ერთი ძმა და ერთი და მყავს თბილისში.'
    },
    {
      id: 't2_7',
      thema: 'Wohnen',
      wort: 'Balkon',
      wort_ka: 'აივანი',
      hint_ka: 'ჰკითხეთ მეწყვილეს, აქვს თუ არა მის ბინას აივანი',
      keywords: ['balkon', 'wohnung', 'haus'],
      model_q_de: 'Hat deine Wohnung einen großen Balkon?',
      model_q_ka: 'შენს ბინას დიდი აივანი აქვს?',
      partner_a_de: 'Ja, meine Wohnung hat einen sonnigen Balkon mit Blumen.',
      partner_a_ka: 'დიახ, ჩემს ბინას ყვავილებიანი მზიანი აივანი აქვს.'
    },
    {
      id: 't2_8',
      thema: 'Verkehr',
      wort: 'Fahrrad',
      wort_ka: 'ველოსიპედი',
      hint_ka: 'ჰკითხეთ მეწყვილეს ველოსიპედით სიარულის შესახებ',
      keywords: ['fahrrad', 'rad', 'faehrst', 'fahren'],
      model_q_de: 'Fährst du im Sommer oft mit dem Fahrrad?',
      model_q_ka: 'ზაფხულში ხშირად დადიხარ ველოსიპედით?',
      partner_a_de: 'Ja, im Sommer fahre ich jeden Tag mit dem Fahrrad durch den Park.',
      partner_a_ka: 'დიახ, ზაფხულში ყოველდღე ველოსიპედით დავდივარ პარკში.'
    },
    {
      id: 't2_9',
      thema: 'Sprachen',
      wort: 'Deutschkurs',
      wort_ka: 'გერმანულის კურსი',
      hint_ka: 'ჰკითხეთ, როდის ეწყება ან სად აქვს გერმანულის კურსი',
      keywords: ['deutschkurs', 'kurs', 'deutsch'],
      model_q_de: 'Wann beginnt dein Deutschkurs am Abend?',
      model_q_ka: 'როდის იწყება შენი გერმანულის კურსი საღამოს?',
      partner_a_de: 'Mein Deutschkurs beginnt immer um achtzehn Uhr.',
      partner_a_ka: 'ჩემი გერმანულის კურსი ყოველთვის თვრამეტ საათზე იწყება.'
    },
    {
      id: 't2_10',
      thema: 'Freizeit',
      wort: 'Musik',
      wort_ka: 'მუსიკა',
      hint_ka: 'ჰკითხეთ მეწყვილეს, რა ჟანრის მუსიკას უსმენს თავისუფალ დროს',
      keywords: ['musik', 'hoerst', 'hoeren', 'lieder'],
      model_q_de: 'Welche Musik hörst du gern in deiner Freizeit?',
      model_q_ka: 'რომელ მუსიკას უსმენ სიამოვნებით თავისუფალ დროს?',
      partner_a_de: 'Ich höre sehr gern klassische Musik und deutschen Pop.',
      partner_a_ka: 'ძალიან სიამოვნებით ვუსმენ კლასიკურ მუსიკას და გერმანულ პოპს.'
    }
  ];

  const GOETHE_TEIL3_CARDS = [
    {
      id: 't3_1',
      icon: '🪟',
      title_de: 'Fenster öffnen',
      situation_ka: 'ოთახში ძალიან ცხელა. ზრდილობიანად სთხოვეთ მეწყვილეს ფანჯრის გაღება.',
      keywords: ['fenster', 'aufmachen', 'oeffnen'],
      model_q_de: 'Können Sie bitte das Fenster aufmachen?',
      model_q_ka: 'შეგიძლიათ, გეთაყვა, ფანჯარა გააღოთ?',
      partner_a_de: 'Ja, natürlich! Ich mache das Fenster sofort auf.',
      partner_a_ka: 'დიახ, რა თქმა უნდა! ახლავე გავაღებ ფანჯარას.'
    },
    {
      id: 't3_2',
      icon: '🖊️',
      title_de: 'Kugelschreiber geben',
      situation_ka: 'ფორმულარს ავსებთ და კალამი არ გაქვთ. სთხოვეთ მეწყვილეს კალამი.',
      keywords: ['kugelschreiber', 'stift', 'kuli'],
      model_q_de: 'Haben Sie bitte einen Kugelschreiber für mich?',
      model_q_ka: 'ხომ არ გაქვთ ჩემთვის კალამი, გეთაყვა?',
      partner_a_de: 'Ja, gern! Hier ist mein Kugelschreiber.',
      partner_a_ka: 'დიახ, სიამოვნებით! აი ჩემი კალამი.'
    },
    {
      id: 't3_3',
      icon: '🥛',
      title_de: 'Ein Glas Wasser',
      situation_ka: 'გწყურიათ. ზრდილობიანად ითხოვეთ ერთი ჭიქა წყალი.',
      keywords: ['wasser', 'glas', 'trinken'],
      model_q_de: 'Kann ich bitte ein Glas Wasser bekommen?',
      model_q_ka: 'შეიძლება ერთი ჭიქა წყალი მივიღო, გეთაყვა?',
      partner_a_de: 'Selbstverständlich, hier ist frisches Wasser für Sie.',
      partner_a_ka: 'რა თქმა უნდა, ინებეთ გრილი წყალი.'
    },
    {
      id: 't3_4',
      icon: '🚭',
      title_de: 'Rauchen verboten',
      situation_ka: 'ხედავთ ნიშანს „მოწევა აკრძალულია“. ზრდილობიანად სთხოვეთ ადამიანს, არ მოწიოს.',
      keywords: ['rauchen', 'zigarette', 'nicht'],
      model_q_de: 'Entschuldigung, bitte rauchen Sie hier nicht!',
      model_q_ka: 'უკაცრავად, გთხოვთ, აქ ნუ მოწევთ!',
      partner_a_de: 'Oh, Entschuldigung! Ich habe das Schild nicht gesehen.',
      partner_a_ka: 'ოჰ, ბოდიში! ნიშანი ვერ დავინახე.'
    },
    {
      id: 't3_5',
      icon: '🧾',
      title_de: 'Die Rechnung zahlen',
      situation_ka: 'კაფეში ზიხართ და გსურთ ანგარიშის გადახდა. მიმართეთ მიმტანს.',
      keywords: ['zahlen', 'bezahlen', 'rechnung'],
      model_q_de: 'Entschuldigung, können wir bitte bezahlen?',
      model_q_ka: 'უკაცრავად, შეიძლება გადავიხადოთ?',
      partner_a_de: 'Ja, sofort! Zahlen Sie zusammen oder getrennt?',
      partner_a_ka: 'დიახ, ახლავე! ერთად იხდით თუ ცალ-ცალკე?'
    },
    {
      id: 't3_6',
      icon: '🔁',
      title_de: 'Bitte wiederholen',
      situation_ka: 'ვერ გაიგეთ ინფორმაცია. სთხოვეთ თანამოსაუბრეს ნელა გაიმეოროს.',
      keywords: ['wiederholen', 'langsam', 'langsamer', 'sagen'],
      model_q_de: 'Können Sie das bitte langsam wiederholen?',
      model_q_ka: 'შეგიძლიათ ეს ნელა გაიმეოროთ, გეთაყვა?',
      partner_a_de: 'Gerne! Der Zug fährt heute von Gleis vier ab.',
      partner_a_ka: 'სიამოვნებით! მატარებელი დღეს მეოთხე ლიანდაგიდან გადის.'
    },
    {
      id: 't3_7',
      icon: '🧳',
      title_de: 'Koffer tragen helfen',
      situation_ka: 'მძიმე ჩემოდანი გაქვთ სადგურზე. სთხოვეთ დახმარება.',
      keywords: ['koffer', 'gepaeck', 'tasche', 'helfen'],
      model_q_de: 'Können Sie mir bitte mit dem Koffer helfen?',
      model_q_ka: 'შეგიძლიათ ჩემოდნის წაღებაში დამეხმაროთ, გეთაყვა?',
      partner_a_de: 'Aber klar, kein Problem! Ich helfe Ihnen gern.',
      partner_a_ka: 'რა თქმა უნდა, პრობლემა არ არის! სიამოვნებით დაგეხმარებით.'
    },
    {
      id: 't3_8',
      icon: '🚪',
      title_de: 'Tür schließen',
      situation_ka: 'დერეფანში ხმაურია. ზრდილობიანად სთხოვეთ მეწყვილეს კარის დახურვა.',
      keywords: ['tuer', 'zumachen', 'schliessen'],
      model_q_de: 'Können Sie bitte die Tür zumachen?',
      model_q_ka: 'შეგიძლიათ კარი დახუროთ, გეთაყვა?',
      partner_a_de: 'Ja, natürlich, ich mache die Tür gleich zu.',
      partner_a_ka: 'დიახ, რა თქმა უნდა, ახლავე დავხურავ კარს.'
    }
  ];

  let oralPart = 'teil2';
  let oralCardIdx = 0;
  let oralUserText = '';
  let oralFeedback = null;
  let oralDictating = false;
  let teil1Surname = 'Beridze';
  let teil1Phone = '599142038';
  let buchstabierPlaying = false;

  function setOralPart(part) {
    oralPart = (part === 'teil1' || part === 'teil3') ? part : 'teil2';
    oralCardIdx = 0;
    oralUserText = '';
    oralFeedback = null;
    openGoetheOralModal();
  }

  function stepOralCard(delta) {
    const deck = (oralPart === 'teil3') ? GOETHE_TEIL3_CARDS : GOETHE_TEIL2_CARDS;
    oralCardIdx = (oralCardIdx + delta + deck.length) % deck.length;
    oralUserText = '';
    oralFeedback = null;
    openGoetheOralModal();
  }

  function onOralInput(val) {
    oralUserText = val || '';
  }

  function onTeil1SurnameInput(val) {
    teil1Surname = (val || '').replace(/[^a-zA-ZäöüÄÖÜß\-]/g, '').slice(0, 24);
    const box = typeof document !== 'undefined' ? document.getElementById('teil1-speller-output') : null;
    if (box) box.innerHTML = renderSurnameBreakdownHtml(teil1Surname);
  }

  function onTeil1PhoneInput(val) {
    teil1Phone = (val || '').replace(/[^0-9]/g, '').slice(0, 14);
    const box = typeof document !== 'undefined' ? document.getElementById('teil1-phone-output') : null;
    if (box) box.innerHTML = renderPhoneBreakdownHtml(teil1Phone);
  }

  function renderSurnameBreakdownHtml(nameStr) {
    const chars = String(nameStr || 'Beridze').toUpperCase().split('').filter(c => GERMAN_LETTER_SPELLING[c]);
    if (chars.length === 0) return `<span class="text-xs text-slate-400">ჩაწერეთ გვარი ლათინური ასოებით (მაგ: Beridze, Chitaishvili)...</span>`;
    return `
      <div class="flex flex-wrap gap-1.5">
        ${chars.map(ch => {
          const info = GERMAN_LETTER_SPELLING[ch];
          return `
            <button type="button" onclick="window.DeutschExtras.speakPhrase('${escJs(info.phrase)}', this)" class="px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-amber-500 transition text-left shadow-sm" title="${esc(info.phrase)}">
              <span class="font-mono text-sm font-black text-slate-900 dark:text-white block leading-none">${esc(ch)} <span class="text-[10px] font-bold text-blue-600 dark:text-blue-400">[${esc(info.name_ka)}]</span></span>
              <span class="text-[10px] text-slate-400 block mt-0.5">${esc(info.tafel)}</span>
            </button>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderPhoneBreakdownHtml(digitsStr) {
    const digits = String(digitsStr || '').split('').filter(d => GERMAN_DIGIT_WORDS[d]);
    if (digits.length === 0) return `<span class="text-xs text-slate-400">ჩაწერეთ ციფრები...</span>`;
    return `
      <div class="flex flex-wrap gap-1.5 items-center">
        ${digits.map(d => `
          <button type="button" onclick="window.DeutschExtras.speakPhrase('${escJs(GERMAN_DIGIT_WORDS[d])}', this)" class="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-black hover:border-blue-500">
            <span class="text-blue-600 dark:text-blue-400 mr-1">${esc(d)}</span><span>${esc(GERMAN_DIGIT_WORDS[d])}</span>
          </button>
        `).join('')}
      </div>
    `;
  }

  function playSurnameSequence() {
    const chars = String(teil1Surname || 'Beridze').toUpperCase().split('').filter(c => GERMAN_LETTER_SPELLING[c]);
    if (chars.length === 0 || !global.DeutschApp) return;
    buchstabierPlaying = true;
    extrasStore.completedOralCards['t1_speller'] = true;
    saveExtrasState(extrasStore);
    awardBonusXP('oral_t1_speller', 15, 'გვარის ასო-ასო კარნახი (Buchstabieren) შესრულებულია!');

    let idx = 0;
    function playNext() {
      if (!buchstabierPlaying || idx >= chars.length) {
        buchstabierPlaying = false;
        return;
      }
      const info = GERMAN_LETTER_SPELLING[chars[idx]];
      idx++;
      global.DeutschApp.speak(info.phrase, null, function () {
        setTimeout(playNext, 180);
      });
    }
    playNext();
  }

  function playPhoneSequence() {
    const digits = String(teil1Phone || '').split('').filter(d => GERMAN_DIGIT_WORDS[d]);
    if (digits.length === 0 || !global.DeutschApp) return;
    let idx = 0;
    function nextDigit() {
      if (idx >= digits.length) return;
      const word = GERMAN_DIGIT_WORDS[digits[idx]];
      idx++;
      global.DeutschApp.speak(word, null, function () {
        setTimeout(nextDigit, 140);
      });
    }
    nextDigit();
  }

  function dictateIntoInput(targetSetter, inputId, afterDone) {
    const SpeechRec = global.SpeechRecognition || global.webkitSpeechRecognition;
    if (!SpeechRec) {
      if (global.DeutschApp) global.DeutschApp.showToast('ამ ბრაუზერში მიკროფონით კარნახი მიუწვდომელია — ჩაწერეთ ტექსტით.');
      return;
    }
    try {
      const rec = new SpeechRec();
      rec.lang = 'de-DE';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      oralDictating = true;
      afterDone(true);
      rec.onresult = function (ev) {
        const transcript = (ev.results && ev.results[0] && ev.results[0][0] && ev.results[0][0].transcript) || '';
        oralDictating = false;
        if (transcript) {
          targetSetter(transcript);
          const inp = typeof document !== 'undefined' ? document.getElementById(inputId) : null;
          if (inp) inp.value = transcript;
        }
        afterDone(false);
      };
      rec.onerror = function () {
        oralDictating = false;
        afterDone(false);
      };
      rec.onend = function () {
        oralDictating = false;
        afterDone(false);
      };
      rec.start();
    } catch (e) {
      oralDictating = false;
      afterDone(false);
    }
  }

  function startOralDictation() {
    dictateIntoInput(
      function (txt) { oralUserText = txt; },
      'goethe-oral-user-input',
      function () { openGoetheOralModal(); }
    );
  }

  function evaluateOralCard() {
    const deck = (oralPart === 'teil3') ? GOETHE_TEIL3_CARDS : GOETHE_TEIL2_CARDS;
    const card = deck[oralCardIdx % deck.length];
    const norm = foldDe(oralUserText);
    const words = norm ? norm.split(' ') : [];

    if (words.length < 3) {
      oralFeedback = {
        passed: false,
        msg_ka: 'გთხოვთ ჩამოაყალიბოთ სრული გერმანული წინადადება (მინიმუმ 3 სიტყვა).'
      };
      openGoetheOralModal();
      return;
    }

    const hasKeyword = card.keywords.some(kw => norm.includes(kw));
    if (oralPart === 'teil2') {
      const wWords = ['wie', 'was', 'wann', 'wo', 'wohin', 'woher', 'wer', 'wen', 'wem', 'welche', 'welcher', 'welches', 'warum'];
      const startsQuestion = wWords.includes(words[0]) || /^(hast|habt|haben|bist|seid|sind|machst|machen|kaufst|kaufen|spielst|spielen|arbeitest|arbeiten|isst|essen|trinkst|trinken|schlaefst|schlafen|faehrst|fahren|hoerst|hoeren|gehst|gehen|hat|beginnt|kannst|koennen)$/.test(words[0]);
      if (hasKeyword && (startsQuestion || oralUserText.includes('?'))) {
        extrasStore.completedOralCards[card.id] = true;
        saveExtrasState(extrasStore);
        awardBonusXP('oral_' + card.id, 15, 'Goethe Sprechen ბარათი ჩათვლილია!');
        oralFeedback = {
          passed: true,
          msg_ka: 'შესანიშნავია! თქვენ სწორად ააგეთ საგამოცდო შეკითხვა. მოუსმინეთ მეწყვილის პასუხს:'
        };
        openGoetheOralModal();
        speakPhrase(card.partner_a_de, null);
      } else if (!hasKeyword) {
        oralFeedback = {
          passed: false,
          msg_ka: `გამოიყენეთ ბარათის საკვანძო სიტყვა „${card.wort}“ თქვენს შეკითხვაში!`
        };
        openGoetheOralModal();
      } else {
        oralFeedback = {
          passed: false,
          msg_ka: 'დაიწყეთ შეკითხვა კითხვითი სიტყვით (Was, Wann, Wo, Wie...) ან ზმნით პირველ ადგილზე და დასვით კითხვის ნიშანი (?)'
        };
        openGoetheOralModal();
      }
    } else {
      const politeMarkers = ['bitte', 'koennen', 'kann', 'duerfen', 'darf', 'wuerden', 'haben sie', 'entschuldigung'];
      const isPolite = politeMarkers.some(m => norm.includes(m));
      if (hasKeyword && isPolite) {
        extrasStore.completedOralCards[card.id] = true;
        saveExtrasState(extrasStore);
        awardBonusXP('oral_' + card.id, 15, 'Goethe Teil 3 ზრდილობიანი თხოვნა ჩათვლილია!');
        oralFeedback = {
          passed: true,
          msg_ka: 'ბრწყინვალეა! ზრდილობიანი თხოვნა (Bitte) სრულად შეესაბამება Goethe A1 სტანდარტს. მეწყვილე გპასუხობთ:'
        };
        openGoetheOralModal();
        speakPhrase(card.partner_a_de, null);
      } else {
        oralFeedback = {
          passed: false,
          msg_ka: 'Teil 3-ში აუცილებელია ზრდილობიანი ფორმა („Können Sie bitte...“ / „Kann ich bitte...“) + სიტუაციის საგანი!'
        };
        openGoetheOralModal();
      }
    }
  }

  function openGoetheOralModal(initialPart) {
    if (initialPart === 'teil1' || initialPart === 'teil2' || initialPart === 'teil3') {
      oralPart = initialPart;
      oralCardIdx = 0;
      oralUserText = '';
      oralFeedback = null;
    }
    const root = ensureModalRoot();
    if (!root) return;

    const deck = (oralPart === 'teil3') ? GOETHE_TEIL3_CARDS : GOETHE_TEIL2_CARDS;
    const card = deck[oralCardIdx % deck.length];
    const doneCount = Object.keys(extrasStore.completedOralCards || {}).length;
    const totalCards = GOETHE_TEIL2_CARDS.length + GOETHE_TEIL3_CARDS.length + 1;

    let bodyHtml = '';
    if (oralPart === 'teil1') {
      bodyHtml = `
        <div class="space-y-5">
          <!-- Official 7-Point Goethe Teil 1 Card -->
          <div style="background:#FAF5E8;border:2px solid #2A2622;color:#171614;" class="rounded-2xl p-5 md:p-6 space-y-3">
            <div class="flex items-center justify-between text-[11px] font-black uppercase tracking-widest opacity-70">
              <span>TEIL 1 • SICH VORSTELLEN (7 პუნქტი)</span>
              <span>1–2 წუთი</span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              ${TEIL1_SELF_INTRO_PROMPTS.map(p => `
                <div class="p-2.5 rounded-xl bg-white/85 border border-stone-300 flex items-center justify-between gap-2">
                  <div>
                    <span class="font-black text-amber-900 uppercase text-[10px] block">${esc(p.label)} • ${esc(p.q_de)}</span>
                    <span class="font-bold text-slate-900">${esc(p.sample_de)}</span>
                  </div>
                  <button type="button" onclick="window.DeutschExtras.speakPhrase('${escJs(p.sample_de)}', this)" class="px-2 py-1 rounded bg-stone-900 text-amber-200 font-black">🔊</button>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Examiner Trick Question 1: Live Surname Speller (Buchstabieren) -->
          <div class="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span class="text-[10px] font-black uppercase tracking-wider text-rose-600 dark:text-rose-400 block">გამომცდელის სავალდებულო შეკითხვა №1:</span>
                <h3 class="text-sm font-black text-slate-900 dark:text-white">„Können Sie bitte Ihren Familiennamen buchstabieren?“</h3>
              </div>
              <button type="button" onclick="window.DeutschExtras.speakPhrase('Können Sie bitte Ihren Familiennamen buchstabieren?', this)" class="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-xs font-black">🔊 შეკითხვა</button>
            </div>
            <div class="flex flex-col sm:flex-row gap-2">
              <input type="text" value="${esc(teil1Surname)}" oninput="window.DeutschExtras.onTeil1SurnameInput(this.value)" placeholder="ჩაწერეთ თქვენი გვარი ლათინურად (მაგ: Chitaishvili)" class="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm font-black">
              <button type="button" onclick="window.DeutschExtras.playSurnameSequence()" class="german-cta-btn px-4 py-2.5 rounded-xl text-xs font-black whitespace-nowrap">▶️ ასო-ასო წარმოთქმა (+15 XP)</button>
            </div>
            <div id="teil1-speller-output">
              ${renderSurnameBreakdownHtml(teil1Surname)}
            </div>
          </div>

          <!-- Examiner Trick Question 2: Phone / PLZ Digit Reader -->
          <div class="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span class="text-[10px] font-black uppercase tracking-wider text-blue-600 dark:text-blue-400 block">გამომცდელის სავალდებულო შეკითხვა №2:</span>
                <h3 class="text-sm font-black text-slate-900 dark:text-white">„Wie ist Ihre Handynummer oder Postleitzahl?“</h3>
              </div>
              <button type="button" onclick="window.DeutschExtras.speakPhrase('Wie ist Ihre Handynummer oder Postleitzahl?', this)" class="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-xs font-black">🔊 შეკითხვა</button>
            </div>
            <div class="flex flex-col sm:flex-row gap-2">
              <input type="text" value="${esc(teil1Phone)}" oninput="window.DeutschExtras.onTeil1PhoneInput(this.value)" placeholder="ჩაწერეთ ტელეფონის ნომერი..." class="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm font-black">
              <button type="button" onclick="window.DeutschExtras.playPhoneSequence()" class="px-4 py-2.5 rounded-xl bg-slate-900 text-white dark:bg-blue-600 text-xs font-black whitespace-nowrap">▶️ ციფრებით მოსმენა</button>
            </div>
            <div id="teil1-phone-output">
              ${renderPhoneBreakdownHtml(teil1Phone)}
            </div>
          </div>
        </div>
      `;
    } else {
      bodyHtml = `
        <!-- Physical Exam Table Card -->
        <div style="background:#FAF5E8;border:2px solid #2A2622;color:#171614;" class="rounded-2xl p-6 md:p-8 shadow-md relative">
          <div class="flex items-center justify-between text-[11px] font-black uppercase tracking-widest opacity-70 mb-4">
            <span>GOETHE-INSTITUT • PRÜFUNGSKARTE ${oralCardIdx + 1}/${deck.length}</span>
            <span>${extrasStore.completedOralCards[card.id] ? '✓ ჩათვლილია' : 'AKTIVE KARTE'}</span>
          </div>

          ${oralPart === 'teil2' ? `
            <div class="text-center space-y-2 py-2">
              <span class="inline-block px-3 py-1 rounded bg-amber-200/80 text-xs font-black uppercase tracking-widest">Thema: ${esc(card.thema)}</span>
              <div class="font-editorial text-3xl md:text-4xl font-black tracking-tight pt-2">${esc(card.wort)}</div>
              <p class="text-xs font-bold opacity-75">(${esc(card.wort_ka)}) — ${esc(card.hint_ka)}</p>
            </div>
          ` : `
            <div class="text-center space-y-2 py-2">
              <div class="text-5xl">${card.icon}</div>
              <div class="font-editorial text-2xl md:text-3xl font-black tracking-tight">${esc(card.title_de)}</div>
              <p class="text-xs font-bold opacity-80 max-w-md mx-auto">${esc(card.situation_ka)}</p>
            </div>
          `}

          <div class="flex items-center justify-between pt-5 mt-5 border-t border-stone-300/80 text-xs font-bold">
            <button type="button" onclick="window.DeutschExtras.stepOralCard(-1)" class="px-3 py-1.5 rounded-lg bg-white/80 hover:bg-white border border-stone-300">← წინა ბარათი</button>
            <button type="button" onclick="window.DeutschExtras.speakPhrase('${escJs(card.model_q_de)}', this)" class="px-3.5 py-1.5 rounded-lg bg-stone-900 text-amber-200 font-black">🔊 მოისმინე ეტალონი</button>
            <button type="button" onclick="window.DeutschExtras.stepOralCard(1)" class="px-3 py-1.5 rounded-lg bg-white/80 hover:bg-white border border-stone-300">შემდეგი →</button>
          </div>
        </div>

        <!-- User Spoken / Written Input -->
        <div class="space-y-3">
          <div class="flex items-center justify-between text-xs font-bold">
            <span class="text-slate-600 dark:text-slate-300">✍️ ჩაწერეთ ან წარმოთქვით თქვენი ${oralPart === 'teil2' ? 'შეკითხვა' : 'ზრდილობიანი თხოვნა'}:</span>
            <button type="button" onclick="window.DeutschExtras.startOralDictation()" class="px-3 py-1 rounded-lg ${oralDictating ? 'bg-rose-600 text-white animate-pulse' : 'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300'} font-black">
              ${oralDictating ? '🎙️ გისმენთ (de-DE)...' : '🎤 ხმით ჩაწერა'}
            </button>
          </div>
          <div class="flex flex-col sm:flex-row gap-2">
            <input id="goethe-oral-user-input" type="text" value="${esc(oralUserText)}" oninput="window.DeutschExtras.onOralInput(this.value)" onkeydown="if(event.key==='Enter') window.DeutschExtras.evaluateOralCard()" placeholder="${oralPart === 'teil2' ? 'მაგ: ' + esc(card.model_q_de) : 'მაგ: Können Sie bitte ...'}" class="flex-1 px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 text-sm font-bold focus:outline-none focus:border-blue-600">
            <button type="button" onclick="window.DeutschExtras.evaluateOralCard()" class="german-cta-btn px-5 py-3 rounded-xl font-black text-xs whitespace-nowrap">
              შემოწმება &amp; პასუხი →
            </button>
          </div>
        </div>

        ${oralFeedback ? `
          <div class="p-4 rounded-2xl border ${oralFeedback.passed ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800' : 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800'} space-y-3 animate-fadeIn">
            <p class="text-xs font-black ${oralFeedback.passed ? 'text-emerald-800 dark:text-emerald-300' : 'text-amber-900 dark:text-amber-200'}">${esc(oralFeedback.msg_ka)}</p>
            <div class="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2 text-xs">
              <div class="flex items-center justify-between gap-2">
                <div>
                  <span class="text-[10px] font-black uppercase text-slate-400 block">ეტალონური ${oralPart === 'teil2' ? 'შეკითხვა' : 'თხოვნა'}:</span>
                  <p class="font-black text-slate-900 dark:text-white">${esc(card.model_q_de)}</p>
                  <p class="text-slate-500 italic">${esc(card.model_q_ka)}</p>
                </div>
                <button type="button" onclick="window.DeutschExtras.speakPhrase('${escJs(card.model_q_de)}', this)" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 font-bold">🔊</button>
              </div>
              <div class="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <div>
                  <span class="text-[10px] font-black uppercase text-blue-600 dark:text-blue-400 block">მეწყვილის პასუხი გამოცდაზე:</span>
                  <p class="font-black text-slate-900 dark:text-white">${esc(card.partner_a_de)}</p>
                  <p class="text-slate-500 italic">${esc(card.partner_a_ka)}</p>
                </div>
                <button type="button" onclick="window.DeutschExtras.speakPhrase('${escJs(card.partner_a_de)}', this)" class="px-2.5 py-1.5 rounded-lg bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 font-bold">🔊</button>
              </div>
            </div>
          </div>
        ` : ''}
      `;
    }

    root.innerHTML = `
      <div class="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto" onclick="if(event.target===this) window.DeutschExtras.closeExtrasModal()">
        <div style="border:1.5px solid #D8CFC0;" class="bg-white dark:bg-slate-900 rounded-3xl max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-2xl p-6 md:p-8 space-y-6 animate-fadeIn">
          <div class="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <div class="flex items-center gap-2">
                <span style="background:#B82921;color:#FAF6EE;" class="px-2.5 py-0.5 rounded text-[10px] font-black uppercase tracking-widest">GOETHE-ZERTIFIKAT A1 • START DEUTSCH 1</span>
                <span class="text-xs font-black text-emerald-700 dark:text-emerald-400">${doneCount} / ${totalCards} ჩაბარებული</span>
              </div>
              <h2 class="font-editorial text-2xl md:text-3xl font-black text-slate-900 dark:text-white mt-1.5">ზეპირი გამოცდის სრული სტუდია (Teil 1 • 2 • 3)</h2>
            </div>
            <button onclick="window.DeutschExtras.closeExtrasModal()" class="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-black text-sm hover:bg-slate-200">✕</button>
          </div>

          <!-- 3-Part Switcher -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-xs font-black">
            <button type="button" onclick="window.DeutschExtras.setOralPart('teil1')" class="py-2.5 px-3 rounded-xl transition ${oralPart === 'teil1' ? 'bg-slate-900 text-white dark:bg-blue-600 shadow' : 'text-slate-600 dark:text-slate-300'}">
              🪪 Teil 1: წარდგენა &amp; გვარი
            </button>
            <button type="button" onclick="window.DeutschExtras.setOralPart('teil2')" class="py-2.5 px-3 rounded-xl transition ${oralPart === 'teil2' ? 'bg-slate-900 text-white dark:bg-blue-600 shadow' : 'text-slate-600 dark:text-slate-300'}">
              🗂️ Teil 2: Wortkarten (10)
            </button>
            <button type="button" onclick="window.DeutschExtras.setOralPart('teil3')" class="py-2.5 px-3 rounded-xl transition ${oralPart === 'teil3' ? 'bg-slate-900 text-white dark:bg-blue-600 shadow' : 'text-slate-600 dark:text-slate-300'}">
              🙏 Teil 3: Bitten-Karten (8)
            </button>
          </div>

          ${bodyHtml}
        </div>
      </div>
    `;
  }

  // ============================================================================
  // 3. GEORGIAN VISA, AU-PAIR & AUSBILDUNG INTERVIEW SIMULATOR (TIFLIS EDITION)
  // ============================================================================
  const VISA_TRACKS = {
    botschaft: {
      id: 'botschaft',
      label_ka: '🏛️ საელჩო თბილისში (ვიზა)',
      interviewer: 'Herr Weber (Konsulat Tiflis)',
      voice: 'male',
      intro_ka: 'გერმანიის საელჩოს საკონსულო გასაუბრების სიმულაცია თბილისში (ოჯახის გაერთიანება, ენის კურსი, ვიზიტი). კონსული ამოწმებს, გესმით თუ არა ბუნებრივი A1 კითხვები და პასუხობთ თუ არა დაზეპირების გარეშე.',
      items: [
        {
          id: 'v_bot_1',
          q_de: 'Guten Tag! Wie heißen Sie, wie alt sind Sie und woher kommen Sie?',
          q_ka: 'გამარჯობა! რა გქვიათ, რამდენი წლის ხართ და საიდან ხართ?',
          tip_ka: 'უპასუხეთ მშვიდად, სრული წინადადებით და მკაფიო რიცხვით (მაგ. sechsundzwanzig).',
          sample_de: 'Guten Tag! Ich heiße Nino Beridze, ich bin sechsundzwanzig Jahre alt und komme aus Tiflis.',
          sample_ka: 'გამარჯობა! მე მქვია ნინო ბერიძე, ვარ 26 წლის და ვარ თბილისიდან.',
          keywords: ['heisse', 'name', 'bin', 'jahre', 'komme', 'aus']
        },
        {
          id: 'v_bot_2',
          q_de: 'Warum möchten Sie nach Deutschland reisen?',
          q_ka: 'რატომ გსურთ გერმანიაში გამგზავრება?',
          tip_ka: 'დაასახელეთ კონკრეტული მიზანი: Deutschkurs, Au-Pair, Ausbildung ან ჩემი მეუღლე/ოჯახი.',
          sample_de: 'Ich möchte in Deutschland einen Sprachkurs besuchen und später dort arbeiten.',
          sample_ka: 'მსურს გერმანიაში ენის კურსს დავესწრო და მოგვიანებით იქ ვიმუშაო.',
          keywords: ['moechte', 'will', 'deutschland', 'sprachkurs', 'arbeiten', 'mann', 'frau', 'familie', 'ausbildung', 'lernen']
        },
        {
          id: 'v_bot_3',
          q_de: 'Wo werden Sie in Deutschland wohnen und in welcher Stadt?',
          q_ka: 'სად იცხოვრებთ გერმანიაში და რომელ ქალაქში?',
          tip_ka: 'კონსულს აუცილებლად აინტერესებს ზუსტი ქალაქი (მაგ. Berlin, München, Hamburg) და საცხოვრებლის ტიპი.',
          sample_de: 'Ich wohne in München in einer kleinen Wohnung nahe dem Zentrum.',
          sample_ka: 'მე ვიცხოვრებ მიუნხენში, პატარა ბინაში ცენტრთან ახლოს.',
          keywords: ['wohne', 'bleibe', 'in', 'wohnung', 'zimmer', 'familie', 'berlin', 'muenchen', 'hamburg', 'frankfurt', 'koeln']
        },
        {
          id: 'v_bot_4',
          q_de: 'Wie lange lernen Sie schon Deutsch und wie haben Sie gelernt?',
          q_ka: 'რამდენი ხანია სწავლობთ გერმანულს და როგორ ისწავლეთ?',
          tip_ka: 'გამოიყენეთ დროის წინდებული „seit“ (მაგ. seit vier Monaten — ოთხი თვეა).',
          sample_de: 'Ich lerne seit vier Monaten jeden Tag intensiv Deutsch.',
          sample_ka: 'უკვე ოთხი თვეა ყოველდღე ინტენსიურად ვსწავლობ გერმანულს.',
          keywords: ['lerne', 'seit', 'monaten', 'wochen', 'deutsch', 'tag']
        }
      ]
    },
    aupair: {
      id: 'aupair',
      label_ka: '🏡 Au-Pair (მასპინძელი ოჯახი)',
      interviewer: 'Frau Schneider (Gastmutter)',
      voice: 'female',
      intro_ka: 'ონლაინ ვიდეო-გასაუბრება გერმანელ მასპინძელ დედასთან (Gastmutter). მთავარი აქცენტი: ბავშვებთან ურთიერთობა, ყოველდღიური რუტინა და კეთილგანწყობა.',
      items: [
        {
          id: 'v_ap_1',
          q_de: 'Hallo! Erzählen Sie bitte kurz über sich und Ihre Familie in Georgien.',
          q_ka: 'გამარჯობა! მოკლედ მომიყევით თქვენსა და საქართველოში თქვენი ოჯახის შესახებ.',
          tip_ka: 'ახსენეთ თქვენი ქალაქი, ოჯახის წევრები და თქვენი ხასიათი (freundlich, geduldig).',
          sample_de: 'Ich komme aus Georgien, wohne mit meinen Eltern in Kutaissi und bin sehr freundlich.',
          sample_ka: 'მე საქართველოდან ვარ, ვცხოვრობ მშობლებთან ერთად ქუთაისში და ძალიან მეგობრული ვარ.',
          keywords: ['komme', 'georgien', 'familie', 'eltern', 'wohne', 'bin']
        },
        {
          id: 'v_ap_2',
          q_de: 'Haben Sie Erfahrung mit Kindern? Was spielen oder basteln Sie gern?',
          q_ka: 'გაქვთ ბავშვებთან გამოცდილება? რას თამაშობთ ან აკეთებთ სიამოვნებით მათთან?',
          tip_ka: 'დაასახელეთ კონკრეტული აქტივობები: malen (ხატვა), vorlesen (წიგნის წაკითხვა), im Park spielen.',
          sample_de: 'Ja, ich passe oft auf meine kleine Schwester auf. Wir malen und spielen gern im Park.',
          sample_ka: 'დიახ, ხშირად ვუვლი ჩემს პატარა დას. ჩვენ სიამოვნებით ვხატავთ და ვთამაშობთ პარკში.',
          keywords: ['ja', 'kinder', 'spielen', 'malen', 'schwester', 'bruder', 'gern', 'park', 'lesen']
        },
        {
          id: 'v_ap_3',
          q_de: 'Was können Sie gut für die Kinder kochen?',
          q_ka: 'რისი მომზადება შეგიძლიათ კარგად ბავშვებისთვის?',
          tip_ka: 'მარტივი, ჯანსაღი კერძები საუკეთესო პასუხია: Suppe, Nudeln, Pfannkuchen, Obstsalat.',
          sample_de: 'Ich koche sehr gern frische Gemüsesuppe, Nudeln und Pfannkuchen für Kinder.',
          sample_ka: 'ბავშვებისთვის ძალიან სიამოვნებით ვამზადებ ბოსტნეულის წვნიანს, მაკარონსა და ბლინებს.',
          keywords: ['koche', 'kochen', 'gern', 'suppe', 'nudeln', 'salat', 'essen', 'fruehstueck', 'pfannkuchen']
        },
        {
          id: 'v_ap_4',
          q_de: 'Was möchten Sie in Ihrer Freizeit in Deutschland machen?',
          q_ka: 'რისი გაკეთება გსურთ თავისუფალ დროს გერმანიაში?',
          tip_ka: 'აჩვენეთ მოტივაცია: ენის კურსი (Sprachkurs), ქალაქების ნახვა, სპორტი.',
          sample_de: 'In meiner Freizeit möchte ich den Deutschkurs besuchen und deutsche Städte sehen.',
          sample_ka: 'თავისუფალ დროს მსურს გერმანულის კურსზე ვიარო და გერმანული ქალაქები დავათვალიერო.',
          keywords: ['freizeit', 'moechte', 'deutschkurs', 'sport', 'freunde', 'lesen', 'staedte', 'reisen']
        }
      ]
    },
    ausbildung: {
      id: 'ausbildung',
      label_ka: '🩺 Ausbildung & Ferienjob',
      interviewer: 'Herr Müller (Personalleiter)',
      voice: 'male',
      intro_ka: 'გასაუბრება გერმანელ დამსაქმებელთან (Pflege, Gastronomie, Logistik, Ferienjob). გერმანელი HR მენეჯერი აფასებს პუნქტუალურობას (Pünktlichkeit) და გუნდურ მუშაობას.',
      items: [
        {
          id: 'v_az_1',
          q_de: 'Willkommen! Für welchen Beruf oder Bereich interessieren Sie sich?',
          q_ka: 'კეთილი იყოს თქვენი მობრძანება! რომელი პროფესია ან სფერო გაინტერესებთ?',
          tip_ka: 'გამოიყენეთ ფრაზა: „Ich interessiere mich für...“ (Pflege / Hotel / Gastronomie / IT).',
          sample_de: 'Vielen Dank! Ich interessiere mich sehr für eine Ausbildung in der Pflege.',
          sample_ka: 'დიდი მადლობა! ძალიან მაინტერესებს პროფესიული სწავლება საექთნო/მოვლის სფეროში.',
          keywords: ['interessiere', 'beruf', 'ausbildung', 'arbeit', 'pflege', 'hotel', 'restaurant', 'it', 'technik']
        },
        {
          id: 'v_az_2',
          q_de: 'Welche Schule oder Universität haben Sie in Georgien besucht?',
          q_ka: 'რომელ სკოლაში ან უნივერსიტეტში სწავლობდით საქართველოში?',
          tip_ka: 'გამოიყენეთ Perfekt დრო: „Ich habe die Schule / die Universität abgeschlossen / besucht.“',
          sample_de: 'Ich habe die Schule in Tiflis abgeschlossen und studiere jetzt an der Universität.',
          sample_ka: 'მე დავამთავრე სკოლა თბილისში და ახლა უნივერსიტეტში ვსწავლობ.',
          keywords: ['habe', 'schule', 'universitaet', 'studiert', 'studiere', 'besucht', 'abgeschlossen', 'georgien', 'tiflis']
        },
        {
          id: 'v_az_3',
          q_de: 'Arbeiten Sie gern im Team und was sind Ihre Stärken?',
          q_ka: 'სიამოვნებით მუშაობთ გუნდში და რა არის თქვენი ძლიერი მხარეები?',
          tip_ka: 'ოქროს სიტყვები გერმანელი დამსაქმებლისთვის: pünktlich (პუნქტუალური), motiviert, freundlich!',
          sample_de: 'Ja, ich arbeite sehr gern im Team. Ich bin immer pünktlich, freundlich und motiviert.',
          sample_ka: 'დიახ, გუნდში ძალიან სიამოვნებით ვმუშაობ. ყოველთვის პუნქტუალური, მეგობრული და მოტივირებული ვარ.',
          keywords: ['team', 'puenktlich', 'freundlich', 'motiviert', 'arbeite', 'gern', 'zuverlaessig']
        },
        {
          id: 'v_az_4',
          q_de: 'Wann können Sie in Deutschland anfangen?',
          q_ka: 'როდიდან შეგიძლიათ გერმანიაში მუშაობის/სწავლის დაწყება?',
          tip_ka: 'დაასახელეთ კონკრეტული თვე: „ab September“ ან „ab Oktober“.',
          sample_de: 'Ich kann ab September mit der Ausbildung in Deutschland beginnen.',
          sample_ka: 'სექტემბრიდან შემიძლია გერმანიაში პროფესიული სწავლების დაწყება.',
          keywords: ['kann', 'ab', 'anfangen', 'beginnen', 'monat', 'sommer', 'herbst', 'september', 'oktober', 'sofort']
        }
      ]
    }
  };

  let activeVisaTrack = 'botschaft';
  let activeVisaIdx = 0;
  let visaUserAnswer = '';
  let visaFeedback = null;

  function setVisaTrack(trackId) {
    if (!VISA_TRACKS[trackId]) return;
    activeVisaTrack = trackId;
    activeVisaIdx = 0;
    visaUserAnswer = '';
    visaFeedback = null;
    openVisaInterviewModal();
  }

  function stepVisaQuestion(delta) {
    const tr = VISA_TRACKS[activeVisaTrack];
    activeVisaIdx = (activeVisaIdx + delta + tr.items.length) % tr.items.length;
    visaUserAnswer = '';
    visaFeedback = null;
    openVisaInterviewModal();
  }

  function onVisaAnswerInput(val) {
    visaUserAnswer = val || '';
  }

  function startVisaDictation() {
    dictateIntoInput(
      function (txt) { visaUserAnswer = txt; },
      'visa-interview-user-input',
      function () { openVisaInterviewModal(); }
    );
  }

  function evaluateVisaAnswer() {
    const tr = VISA_TRACKS[activeVisaTrack];
    const item = tr.items[activeVisaIdx % tr.items.length];
    const norm = foldDe(visaUserAnswer);
    const words = norm ? norm.split(' ') : [];

    if (words.length < 4) {
      visaFeedback = {
        passed: false,
        msg_ka: 'გასაუბრებაზე ერთსიტყვიანი პასუხი არასაკმარისია — დაწერეთ სრული გერმანული წინადადება (მინ. 4 სიტყვა).'
      };
      openVisaInterviewModal();
      return;
    }

    const matchedCount = item.keywords.filter(k => norm.includes(k)).length;
    if (matchedCount >= 1) {
      extrasStore.completedVisaItems[item.id] = true;
      saveExtrasState(extrasStore);
      awardBonusXP('visa_' + item.id, 15, 'გასაუბრების პასუხი დამაჯერებელია!');
      visaFeedback = {
        passed: true,
        msg_ka: '✓ დამაჯერებელი A1 პასუხია! შეადარეთ თქვენი ვერსია ქვემოთ მოცემულ ეტალონურ ნიმუშს და გაიმეორეთ ხმამაღლა.'
      };
    } else {
      visaFeedback = {
        passed: false,
        msg_ka: 'პასუხი გრამატიკულად მოკლეა ან თემას სცდება. გადახედეთ ქართულ სტრატეგიულ რჩევას და სცადეთ კვლავ!'
      };
    }
    openVisaInterviewModal();
  }

  function openVisaInterviewModal(initialTrack) {
    if (initialTrack && VISA_TRACKS[initialTrack]) {
      activeVisaTrack = initialTrack;
      activeVisaIdx = 0;
      visaUserAnswer = '';
      visaFeedback = null;
    }
    const root = ensureModalRoot();
    if (!root) return;

    const tr = VISA_TRACKS[activeVisaTrack];
    const item = tr.items[activeVisaIdx % tr.items.length];
    const doneVisa = Object.keys(extrasStore.completedVisaItems || {}).length;

    root.innerHTML = `
      <div class="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto" onclick="if(event.target===this) window.DeutschExtras.closeExtrasModal()">
        <div style="border:1.5px solid #D8CFC0;" class="bg-white dark:bg-slate-900 rounded-3xl max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-2xl p-6 md:p-8 space-y-6 animate-fadeIn">
          <div class="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <div class="flex items-center gap-2">
                <span style="background:#171614;color:#F5E6C8;" class="px-2.5 py-0.5 rounded text-[10px] font-black uppercase tracking-widest">GEORGIEN → DEUTSCHLAND • INTERVIEW-STUDIO</span>
                <span class="text-xs font-black text-emerald-700 dark:text-emerald-400">${doneVisa} / 12 მომზადებული</span>
              </div>
              <h2 class="font-editorial text-2xl md:text-3xl font-black text-slate-900 dark:text-white mt-1.5">სავიზო, Au-Pair &amp; Ausbildung გასაუბრების ტრენერი</h2>
            </div>
            <button onclick="window.DeutschExtras.closeExtrasModal()" class="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-black text-sm hover:bg-slate-200">✕</button>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-xs font-black">
            ${Object.values(VISA_TRACKS).map(t => `
              <button type="button" onclick="window.DeutschExtras.setVisaTrack('${t.id}')" class="py-2.5 px-3 rounded-xl transition ${activeVisaTrack === t.id ? 'bg-slate-900 text-white dark:bg-blue-600 shadow' : 'text-slate-600 dark:text-slate-300'}">
                ${esc(t.label_ka)}
              </button>
            `).join('')}
          </div>

          <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">${esc(tr.intro_ka)}</p>

          <div style="background:linear-gradient(135deg,#181816,#28221D);border:1px solid rgba(227,160,24,0.45);" class="rounded-2xl p-6 text-white space-y-4 shadow-lg">
            <div class="flex items-center justify-between text-xs">
              <span style="color:#F5E6C8;" class="font-black uppercase tracking-wider">🎙️ ${esc(tr.interviewer)} • შეკითხვა ${activeVisaIdx + 1}/${tr.items.length}</span>
              <div class="flex items-center gap-1.5">
                <button type="button" onclick="window.DeutschExtras.stepVisaQuestion(-1)" class="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-[11px] font-bold">←</button>
                <button type="button" onclick="window.DeutschExtras.stepVisaQuestion(1)" class="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-[11px] font-bold">→</button>
              </div>
            </div>

            <div class="space-y-1.5">
              <p class="font-editorial text-xl md:text-2xl font-bold leading-snug text-white">„${esc(item.q_de)}“</p>
              <p class="text-xs text-stone-300 italic">${esc(item.q_ka)}</p>
            </div>

            <div class="flex flex-wrap items-center justify-between gap-2 pt-2">
              <button type="button" onclick="window.DeutschExtras.speakPhrase('${escJs(item.q_de)}', this, '${tr.voice}')" style="background:#E3A018;color:#171614;" class="px-4 py-2 rounded-xl text-xs font-black shadow transition active:scale-95">
                🔊 შეკითხვის მოსმენა (${tr.voice === 'male' ? 'მამაკაცის ხმა' : 'ქალის ხმა'})
              </button>
              <span class="text-[11px] text-amber-200/90 font-medium">💡 ${esc(item.tip_ka)}</span>
            </div>
          </div>

          <div class="space-y-3">
            <div class="flex items-center justify-between text-xs font-bold">
              <span class="text-slate-700 dark:text-slate-200">თქვენი პასუხი გერმანულად (მოირგეთ საკუთარ მონაცემებზე):</span>
              <button type="button" onclick="window.DeutschExtras.startVisaDictation()" class="px-3 py-1 rounded-lg bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 font-black">
                🎤 მიკროფონით პასუხი
              </button>
            </div>
            <div class="flex flex-col sm:flex-row gap-2">
              <input id="visa-interview-user-input" type="text" value="${esc(visaUserAnswer)}" oninput="window.DeutschExtras.onVisaAnswerInput(this.value)" onkeydown="if(event.key==='Enter') window.DeutschExtras.evaluateVisaAnswer()" placeholder="მაგ: ${esc(item.sample_de)}" class="flex-1 px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 text-sm font-bold focus:outline-none focus:border-blue-600">
              <button type="button" onclick="window.DeutschExtras.evaluateVisaAnswer()" class="german-cta-btn px-5 py-3 rounded-xl font-black text-xs whitespace-nowrap">
                პასუხის შემოწმება ✓
              </button>
            </div>
          </div>

          <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2">
            ${visaFeedback ? `
              <p class="text-xs font-black ${visaFeedback.passed ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'} mb-2">${esc(visaFeedback.msg_ka)}</p>
            ` : ''}
            <div class="flex items-center justify-between gap-2">
              <div>
                <span class="text-[10px] font-black uppercase tracking-wider text-slate-400 block">ეტალონური პასუხი (შეგიძლიათ შეცვალოთ სახელი/ქალაქი):</span>
                <p class="text-sm font-black text-slate-900 dark:text-white mt-0.5">${esc(item.sample_de)}</p>
                <p class="text-xs text-slate-500 italic">${esc(item.sample_ka)}</p>
              </div>
              <button type="button" onclick="window.DeutschExtras.speakPhrase('${escJs(item.sample_de)}', this)" class="px-3 py-2 rounded-xl bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-xs font-black shrink-0">🔊 ნიმუში</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // ============================================================================
  // 4. GERMAN PHONETICS & LETTER-COMBINATIONS ACADEMY (AUSSPRACHE FÜR GEORGIER)
  // ============================================================================
  const PHONETICS_CARDS = [
    {
      id: 'ph_ei_ie',
      grapheme: 'ei  ≠  ie',
      sound_ka: '[აი]  vs  [გრძელი ი:]',
      rule_ka: 'ყველაზე ხშირი შეცდომა! „ei“ ყოველთვის იკითხება როგორც [აი], ხოლო „ie“ — როგორც გრძელი, დაჭიმული [ი:].',
      words: [
        { de: 'mein Name', ka: 'ჩემი სახელი [მაინ]' },
        { de: 'eins, zwei, drei', ka: '1, 2, 3 [აინს, ცვაი, დრაი]' },
        { de: 'Wien und Berlin', ka: 'ვენა [ვი:ნ]' },
        { de: 'Sie lieben Musik', ka: 'გიყვართ მუსიკა [ზი: ლი:ბენ]' }
      ]
    },
    {
      id: 'ph_umlaut',
      grapheme: 'ä • ö • ü',
      sound_ka: 'უმლაუტების არტიკულაცია',
      rule_ka: 'ö-სთვის წარმოთქვით ქართული „ე“, ოღონდ ტუჩები მრგვალად წამოსწიეთ წინ (როგორც „ო“-ს დროს). ü-სთვის წარმოთქვით „ი“ მომრგვალებული „უ“-ს ტუჩებით!',
      words: [
        { de: 'schön und höflich', ka: 'ლამაზი და ზრდილობიანი' },
        { de: 'zwölf Brötchen', ka: 'თორმეტი ფუნთუშა' },
        { de: 'fünf Bücher', ka: 'ხუთი წიგნი' },
        { de: 'spät am Abend', ka: 'გვიან საღამოს' }
      ]
    },
    {
      id: 'ph_ch',
      grapheme: 'ch (Ich vs. Ach)',
      sound_ka: 'რბილი [ჰ/ხь]  vs  მაგარი [ხ]',
      rule_ka: 'e, i, ä, ö, ü-ს შემდეგ „ch“ არის ძალიან რბილი, სასისმიერი ჩურჩულა ბგერა (Ich-Laut: ich, Milch). ხოლო a, o, u-ს შემდეგ — ქართული „ხ“ (Ach-Laut: Buch, Nacht).',
      words: [
        { de: 'ich möchte Milch', ka: 'მე მსურს რძე (რბილი ch)' },
        { de: 'nicht sprechen', ka: 'არ ისაუბროთ (რბილი ch)' },
        { de: 'gute Nacht', ka: 'ღამე მშვიდობისა (მაგარი ხ)' },
        { de: 'ein Buch kochen', ka: 'წიგნი / მომზადება (მაგარი ხ)' }
      ]
    },
    {
      id: 'ph_sp_st',
      grapheme: 'sp- • st- • sch',
      sound_ka: '[შპ] • [შტ] • [შ]',
      rule_ka: 'სიტყვის ან ფუძის დასაწყისში „sp“ და „st“ იკითხება როგორც [შპ] და [შტ]! ხოლო სამასოიანი „sch“ არის ქართული [შ].',
      words: [
        { de: 'Sport spielen', ka: 'სპორტის თამაში [შპორთ შპი:ლენ]' },
        { de: 'die Straße und die Stadt', ka: 'ქუჩა და ქალაქი [შტრასე / შტათ]' },
        { de: 'die Schule ist schön', ka: 'სკოლა ლამაზია [შულე / შიონ]' }
      ]
    },
    {
      id: 'ph_eu_v_ig',
      grapheme: 'eu / äu • v / w • -ig',
      sound_ka: '[ოი] • [ფ / ვ] • [-იხ]',
      rule_ka: '„eu“ და „äu“ ორივე იკითხება როგორც [ოი]! ასო „v“ გერმანულ სიტყვებში არის [ფ] (Vater = ფათერ), „w“ არის [ვ] (Wasser = ვასერ), ხოლო ბოლოსართი „-ig“ — რბილი [-იხ] (zwanzig).',
      words: [
        { de: 'heute in Deutschland', ka: 'დღეს გერმანიაში [ჰოითე / დოიჩლანდ]' },
        { de: 'neue Häuser', ka: 'ახალი სახლები [ნოიე ჰოიზერ]' },
        { de: 'der Vater trinkt Wasser', ka: 'მამა სვამს წყალს [ფათერ / ვასერ]' },
        { de: 'zwanzig und richtig', ka: 'ოცი და სწორი [ცვანციხ / რიხთიხ]' }
      ]
    },
    {
      id: 'ph_s_z_ss',
      grapheme: 's (ზ) • ß (ს) • z (ც)',
      sound_ka: '[ზ] • [ს] • [ც]',
      rule_ka: 'ხმოვნის წინ ერთი „s“ იკითხება როგორც [ზ] (Sie = ზი)! „ß“ (Eszett) გრძელი ხმოვნის შემდეგ არის ყრუ [ს] (Straße), ხოლო „z“ ყოველთვის არის მკვეთრი [ც] (Zimmer = ციმერ)!',
      words: [
        { de: 'Sie sind im Sommer da', ka: 'ხმოვნის წინ s = [ზ]' },
        { de: 'wie heißen Sie?', ka: 'ß = ყრუ [ს], გრძელი ხმოვნის შემდეგ' },
        { de: 'zehn Zimmer im Zentrum', ka: 'z = ყოველთვის [ც]!' }
      ]
    }
  ];

  let phoneticsTestResult = '';

  function testPhoneticsPronunciation(phraseDe) {
    const SpeechRec = global.SpeechRecognition || global.webkitSpeechRecognition;
    if (!SpeechRec) {
      speakPhrase(phraseDe, null);
      if (global.DeutschApp) global.DeutschApp.showToast('მოუსმინეთ ეტალონს და გაიმეორეთ ხმამაღლა!');
      return;
    }
    try {
      const rec = new SpeechRec();
      rec.lang = 'de-DE';
      rec.interimResults = false;
      phoneticsTestResult = '🎙️ გისმენთ: წარმოთქვით „' + phraseDe + '“...';
      openPhoneticsModal();
      rec.onresult = function (ev) {
        const heard = (ev.results && ev.results[0] && ev.results[0][0] && ev.results[0][0].transcript) || '';
        const targetNorm = foldDe(phraseDe);
        const heardNorm = foldDe(heard);
        const targetWords = targetNorm.split(' ');
        const matched = targetWords.filter(w => heardNorm.includes(w)).length;
        const pct = Math.round((matched / Math.max(1, targetWords.length)) * 100);
        if (pct >= 50) {
          extrasStore.completedPhonetics[phraseDe] = true;
          saveExtrasState(extrasStore);
          awardBonusXP('phon_' + targetNorm.slice(0, 12), 10, 'სუფთა გერმანული წარმოთქმა!');
          phoneticsTestResult = `✓ ბრწყინვალეა (${pct}%)! სისტემამ გაიგო: „${heard}“`;
        } else {
          phoneticsTestResult = `🤔 სისტემამ გაიგო: „${heard || '—'}“. მოუსმინეთ 🔊 ეტალონს და სცადეთ კიდევ ერთხელ!`;
        }
        openPhoneticsModal();
      };
      rec.onerror = function () {
        phoneticsTestResult = 'მიკროფონის წვდომა ვერ მოხერხდა — მოუსმინეთ 🔊 აუდიოს და გაიმეორეთ.';
        openPhoneticsModal();
      };
      rec.start();
    } catch (e) {
      speakPhrase(phraseDe, null);
    }
  }

  function openPhoneticsModal() {
    const root = ensureModalRoot();
    if (!root) return;

    root.innerHTML = `
      <div class="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto" onclick="if(event.target===this) window.DeutschExtras.closeExtrasModal()">
        <div style="border:1.5px solid #D8CFC0;" class="bg-white dark:bg-slate-900 rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl p-6 md:p-8 space-y-6 animate-fadeIn">
          <div class="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <span style="background:#171614;color:#F5E6C8;" class="px-2.5 py-1 rounded text-[10px] font-black uppercase tracking-widest">AUSSPRACHE-AKADEMIE • PHONETIK</span>
              <h2 class="font-editorial text-2xl md:text-3xl font-black text-slate-900 dark:text-white mt-2">გერმანული გამოთქმისა და ასოთშეხამებების ლაბორატორია</h2>
              <p class="text-xs text-slate-500 mt-1">სპეციალურად ქართველებისთვის: უმლაუტების, დიფთონგებისა და ch / sch / sp / st ბგერების ზუსტი არტიკულაცია</p>
            </div>
            <button onclick="window.DeutschExtras.closeExtrasModal()" class="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-black text-sm hover:bg-slate-200">✕</button>
          </div>

          ${phoneticsTestResult ? `
            <div class="p-3.5 rounded-2xl bg-amber-50 dark:bg-slate-800 border border-amber-300 dark:border-amber-700 text-xs font-black text-slate-900 dark:text-amber-200">
              ${esc(phoneticsTestResult)}
            </div>
          ` : ''}

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            ${PHONETICS_CARDS.map(card => `
              <div class="p-5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 space-y-3 flex flex-col justify-between">
                <div class="space-y-2">
                  <div class="flex items-center justify-between gap-2">
                    <span style="background:#181816;color:#F5E6C8;" class="px-3 py-1 rounded-lg font-mono text-sm font-black">${esc(card.grapheme)}</span>
                    <span class="text-xs font-black text-blue-700 dark:text-blue-400">${esc(card.sound_ka)}</span>
                  </div>
                  <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">${esc(card.rule_ka)}</p>
                </div>

                <div class="pt-2 border-t border-slate-200/70 dark:border-slate-700 space-y-1.5">
                  ${card.words.map(w => `
                    <div class="flex items-center justify-between gap-2 p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-xs">
                      <div>
                        <span class="font-black text-slate-900 dark:text-white">${esc(w.de)}</span>
                        <span class="text-slate-400 block text-[11px]">${esc(w.ka)}</span>
                      </div>
                      <div class="flex items-center gap-1 shrink-0">
                        <button type="button" onclick="window.DeutschExtras.speakPhrase('${escJs(w.de)}', this)" class="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-blue-100 font-bold" title="მოსმენა">🔊</button>
                        <button type="button" onclick="window.DeutschExtras.testPhoneticsPronunciation('${escJs(w.de)}')" class="px-2 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold" title="მიკროფონით შემოწმება">🎤</button>
                      </div>
                    </div>
                  `).join('')}
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  // ============================================================================
  // 5. INTERACTIVE LESSON DIALOGUE ROLE-SWAP & SUBTITLE BLUR STUDIO
  // ============================================================================
  let dialogueTranslationsHidden = false;
  let roleSwapLessonId = 1;
  let roleSwapDlgIdx = 0;
  let roleSwapChosenSpeaker = '';
  let roleSwapTurnIdx = 0;
  let roleSwapHideMyGerman = false;

  function toggleDialogueTranslations() {
    dialogueTranslationsHidden = !dialogueTranslationsHidden;
    if (typeof document !== 'undefined') {
      const container = document.getElementById('dialogue-lines-container');
      if (container) {
        const kaLines = container.querySelectorAll('p.text-slate-600, p.dark\\:text-slate-400');
        kaLines.forEach(p => {
          p.style.filter = dialogueTranslationsHidden ? 'blur(5px)' : 'none';
          p.style.cursor = dialogueTranslationsHidden ? 'pointer' : 'default';
          p.title = dialogueTranslationsHidden ? 'დააჭირეთ გამოსაჩენად' : '';
          p.onclick = dialogueTranslationsHidden ? function () {
            this.style.filter = (this.style.filter === 'none') ? 'blur(5px)' : 'none';
          } : null;
        });
      }
      const btn = document.getElementById('btn-toggle-dlg-ka');
      if (btn) {
        btn.textContent = dialogueTranslationsHidden ? '👁️ თარგმანის ჩვენება' : '🙈 თარგმანის დამალვა';
      }
    }
  }

  function renderLessonDialogueToolbar(lessonId) {
    return `
      <button id="btn-toggle-dlg-ka" type="button" onclick="window.DeutschExtras.toggleDialogueTranslations()" class="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-extrabold hover:bg-slate-100 transition">
        🙈 თარგმანის დამალვა
      </button>
      <button type="button" onclick="window.DeutschExtras.openDialogueRoleSwapModal(${lessonId}, 0)" style="background:#171614;color:#FAF5E8;" class="px-3.5 py-2 rounded-xl text-xs font-extrabold shadow-sm hover:opacity-90 transition">
        🎭 როლური ვარჯიში (Role-Swap)
      </button>
    `;
  }

  function setRoleSwapDialogue(dlgIdx) {
    roleSwapDlgIdx = dlgIdx;
    roleSwapChosenSpeaker = '';
    roleSwapTurnIdx = 0;
    openDialogueRoleSwapModal(roleSwapLessonId, roleSwapDlgIdx);
  }

  function chooseRoleSwapSpeaker(spk) {
    roleSwapChosenSpeaker = spk;
    roleSwapTurnIdx = 0;
    openDialogueRoleSwapModal(roleSwapLessonId, roleSwapDlgIdx);
    autoPlayPartnerIfCurrentTurn();
  }

  function toggleRoleSwapBlur() {
    roleSwapHideMyGerman = !roleSwapHideMyGerman;
    openDialogueRoleSwapModal(roleSwapLessonId, roleSwapDlgIdx);
  }

  function autoPlayPartnerIfCurrentTurn() {
    const lesson = (global.GERMAN_A1_DATA && global.GERMAN_A1_DATA.lessons || []).find(l => l.id === roleSwapLessonId);
    const dlg = lesson && lesson.dialogues && lesson.dialogues[roleSwapDlgIdx];
    if (!dlg || !dlg.lines || roleSwapTurnIdx >= dlg.lines.length) return;
    const cur = dlg.lines[roleSwapTurnIdx];
    if (cur.speaker !== roleSwapChosenSpeaker) {
      speakPhrase(cur.text_de, null, cur.speaker);
    }
  }

  function advanceRoleSwapTurn() {
    const lesson = (global.GERMAN_A1_DATA && global.GERMAN_A1_DATA.lessons || []).find(l => l.id === roleSwapLessonId);
    const dlg = lesson && lesson.dialogues && lesson.dialogues[roleSwapDlgIdx];
    if (!dlg || !dlg.lines) return;
    roleSwapTurnIdx++;
    if (roleSwapTurnIdx >= dlg.lines.length) {
      const key = `L${roleSwapLessonId}_D${roleSwapDlgIdx}`;
      extrasStore.completedRoleSwaps[key] = true;
      saveExtrasState(extrasStore);
      awardBonusXP('roleswap_' + key, 15, 'დიალოგის როლური სიმულაცია შესრულებულია!');
    }
    openDialogueRoleSwapModal(roleSwapLessonId, roleSwapDlgIdx);
    if (roleSwapTurnIdx < dlg.lines.length) {
      autoPlayPartnerIfCurrentTurn();
    }
  }

  function openDialogueRoleSwapModal(lessonId, dlgIdx) {
    if (typeof lessonId === 'number') roleSwapLessonId = lessonId;
    if (typeof dlgIdx === 'number') roleSwapDlgIdx = dlgIdx;

    const lesson = (global.GERMAN_A1_DATA && global.GERMAN_A1_DATA.lessons || []).find(l => l.id === roleSwapLessonId);
    if (!lesson || !lesson.dialogues || !lesson.dialogues.length) return;
    const dlg = lesson.dialogues[roleSwapDlgIdx % lesson.dialogues.length];
    const speakers = [];
    (dlg.lines || []).forEach(ln => {
      if (ln.speaker && !speakers.includes(ln.speaker)) speakers.push(ln.speaker);
    });
    if (!roleSwapChosenSpeaker && speakers.length) {
      roleSwapChosenSpeaker = speakers[0];
    }

    const root = ensureModalRoot();
    if (!root) return;

    const lines = dlg.lines || [];
    const finished = roleSwapTurnIdx >= lines.length;
    const curLine = !finished ? lines[roleSwapTurnIdx] : null;
    const isMyTurn = curLine && (curLine.speaker === roleSwapChosenSpeaker);

    root.innerHTML = `
      <div class="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto" onclick="if(event.target===this) window.DeutschExtras.closeExtrasModal()">
        <div style="border:1.5px solid #D8CFC0;" class="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl p-6 md:p-8 space-y-5 animate-fadeIn">
          <div class="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <span style="background:#171614;color:#F5E6C8;" class="px-2.5 py-0.5 rounded text-[10px] font-black uppercase tracking-widest">DIALOG-STUDIO • ROLE-SWAP</span>
              <h2 class="font-editorial text-2xl font-black text-slate-900 dark:text-white mt-1.5">${esc(dlg.title || 'როლური დიალოგი')}</h2>
              <p class="text-xs text-slate-500">აირჩიეთ პერსონაჟი: პარტნიორის რეპლიკას სტუდიური ხმა წაიკითხავს, თქვენს რეპლიკას კი თქვენ წარმოთქვამთ!</p>
            </div>
            <button onclick="window.DeutschExtras.closeExtrasModal()" class="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-black text-sm">✕</button>
          </div>

          ${lesson.dialogues.length > 1 ? `
            <div class="flex flex-wrap gap-2 text-xs font-black">
              ${lesson.dialogues.map((d, idx) => `
                <button type="button" onclick="window.DeutschExtras.setRoleSwapDialogue(${idx})" class="px-3 py-1.5 rounded-xl border ${idx === roleSwapDlgIdx ? 'bg-slate-900 text-white border-slate-900 dark:bg-blue-600' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'}">
                  დიალოგი ${idx + 1}: ${esc(d.title || '')}
                </button>
              `).join('')}
            </div>
          ` : ''}

          <!-- Speaker Role Picker & Memory Blur Toggle -->
          <div class="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-black text-slate-500">თქვენი როლი:</span>
              ${speakers.map(sp => `
                <button type="button" onclick="window.DeutschExtras.chooseRoleSwapSpeaker('${escJs(sp)}')" class="px-3 py-1.5 rounded-lg font-black transition ${roleSwapChosenSpeaker === sp ? 'bg-rose-700 text-white shadow' : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700'}">
                  🎭 ${esc(sp)}
                </button>
              `).join('')}
            </div>
            <button type="button" onclick="window.DeutschExtras.toggleRoleSwapBlur()" class="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-600 font-bold text-slate-600 dark:text-slate-300">
              ${roleSwapHideMyGerman ? '👁️ ტექსტის ჩვენება' : '🧠 ზეპირად (დაფარვა)'}
            </button>
          </div>

          ${finished ? `
            <div class="p-6 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-center space-y-3">
              <div class="text-4xl">👏</div>
              <h3 class="font-editorial text-xl font-black text-emerald-900 dark:text-emerald-200">დიალოგი წარმატებით დასრულდა!</h3>
              <p class="text-xs text-emerald-800 dark:text-emerald-300">ახლა შეცვალეთ პერსონაჟი და გაიარეთ მეორე მხარის როლი სრული ავტომატიზმისთვის!</p>
              <div class="flex justify-center gap-2 pt-2">
                <button type="button" onclick="window.DeutschExtras.chooseRoleSwapSpeaker('${escJs(speakers.find(s => s !== roleSwapChosenSpeaker) || speakers[0])}')" class="german-cta-btn px-5 py-2.5 rounded-xl text-xs font-black">🔄 როლის შეცვლა</button>
              </div>
            </div>
          ` : `
            <div style="background:${isMyTurn ? '#FAF5E8' : '#181816'};color:${isMyTurn ? '#171614' : '#FAF5E8'};border:2px solid ${isMyTurn ? '#C88A1E' : '#2E2A24'};" class="rounded-2xl p-6 space-y-4 shadow-md">
              <div class="flex items-center justify-between text-xs font-black uppercase tracking-wider">
                <span>${isMyTurn ? '🎤 თქვენი ჯერია (' + esc(curLine.speaker) + ')' : '🔊 პარტნიორი საუბრობს (' + esc(curLine.speaker) + ')'}</span>
                <span>სვლა ${roleSwapTurnIdx + 1} / ${lines.length}</span>
              </div>

              <div class="space-y-1.5">
                <p style="${isMyTurn && roleSwapHideMyGerman ? 'filter:blur(6px);' : ''}" onclick="this.style.filter='none'" class="font-editorial text-xl md:text-2xl font-bold leading-snug cursor-pointer">
                  ${esc(curLine.text_de)}
                </p>
                <p class="text-xs opacity-80 font-medium">🇬🇪 ${esc(curLine.text_ka)}</p>
              </div>

              <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t ${isMyTurn ? 'border-stone-300' : 'border-white/15'}">
                <button type="button" onclick="window.DeutschExtras.speakPhrase('${escJs(curLine.text_de)}', this, '${escJs(curLine.speaker)}')" class="px-3.5 py-2 rounded-xl ${isMyTurn ? 'bg-stone-900 text-amber-200' : 'bg-amber-400 text-slate-950'} text-xs font-black">
                  🔊 ${isMyTurn ? 'ეტალონის მოსმენა' : 'ხელახლა მოსმენა'}
                </button>
                <button type="button" onclick="window.DeutschExtras.advanceRoleSwapTurn()" class="german-cta-btn px-5 py-2.5 rounded-xl text-xs font-black">
                  ${isMyTurn ? '✓ წარმოვთქვი — შემდეგი რეპლიკა →' : 'გაგრძელება →'}
                </button>
              </div>
            </div>
          `}
        </div>
      </div>
    `;
  }

  // ============================================================================
  // 6. BAND A2.1 BRIDGE PREVIEW MODULE & PRINTABLE A4 SUMMARY SHEET
  // ============================================================================
  const A2_BRIDGE_EXAMPLES = [
    {
      connector: 'weil (რადგან)',
      de: 'Ich lerne jeden Tag Deutsch, weil ich in Berlin arbeiten möchte.',
      ka: 'ყოველდღე ვსწავლობ გერმანულს, რადგან ბერლინში მუშაობა მსურს. (möchte → სულ ბოლოში!)'
    },
    {
      connector: 'dass (რომ)',
      de: 'Ich weiß, dass die deutsche Grammatik logisch ist.',
      ka: 'ვიცი, რომ გერმანული გრამატიკა ლოგიკურია. (ist → სულ ბოლოში!)'
    },
    {
      connector: 'wenn (როდესაც / თუ)',
      de: 'Wenn ich Zeit habe, höre ich gern deutsche Podcasts.',
      ka: 'როდესაც დრო მაქვს, სიამოვნებით ვუსმენ გერმანულ პოდკასტებს.'
    },
    {
      connector: 'Präteritum (წარსული)',
      de: 'Gestern musste ich lange arbeiten, deshalb konnte ich nicht kommen.',
      ka: 'გუშინ დიდხანს მომიწია მუშაობა, ამიტომ ვერ შევძელი მოსვლა.'
    }
  ];

  const A2_BRIDGE_QUIZ = [
    {
      q: '1. აირჩიეთ სწორი A2 წინადადება კავშირით „weil“ (ზმნა გადადის ბოლოში):',
      options: [
        'Ich bleibe heute zu Hause, weil ich bin krank.',
        'Ich bleibe heute zu Hause, weil ich krank bin.',
        'Ich bleibe heute zu Hause, weil bin ich krank.'
      ],
      ans: 1
    },
    {
      q: '2. აირჩიეთ სწორი ფორმა კავშირით „dass“:',
      options: [
        'Er sagt, dass er morgen nach München fährt.',
        'Er sagt, dass er fährt morgen nach München.',
        'Er sagt, dass fährt er morgen nach München.'
      ],
      ans: 0
    },
    {
      q: '3. როგორ იქნება მოდალური ზმნის წარსული (Präteritum): „გუშინ მომიწია მუშაობა“?',
      options: [
        'Gestern ich gemusst arbeiten.',
        'Gestern musste ich arbeiten.',
        'Gestern mussen ich arbeiten.'
      ],
      ans: 1
    },
    {
      q: '4. აირჩიეთ სწორი შეერთება კავშირით „wenn“:',
      options: [
        'Ich rufe dich an, wenn ich am Bahnhof ankomme.',
        'Ich rufe dich an, wenn ich komme am Bahnhof an.',
        'Ich rufe dich an, wenn ankomme ich am Bahnhof.'
      ],
      ans: 0
    }
  ];

  let a2QuizAnswers = {};
  let a2QuizSubmitted = false;

  function selectA2QuizOption(qIdx, oIdx) {
    a2QuizAnswers[qIdx] = oIdx;
    openA2PreviewModal();
  }

  function submitA2BridgeQuiz() {
    a2QuizSubmitted = true;
    let correct = 0;
    A2_BRIDGE_QUIZ.forEach((q, idx) => {
      if (a2QuizAnswers[idx] === q.ans) correct++;
    });
    if (correct >= 3) {
      extrasStore.a2BridgePassed = true;
      saveExtrasState(extrasStore);
      awardBonusXP('a2_bridge_completed', 25, `გილოცავთ! A2.1 გარდამავალი მოდული წარმატებით ჩააბარეთ (${correct}/4)!`);
    }
    openA2PreviewModal();
  }

  function openA2PreviewModal() {
    const root = ensureModalRoot();
    if (!root) return;

    let score = 0;
    A2_BRIDGE_QUIZ.forEach((q, idx) => {
      if (a2QuizAnswers[idx] === q.ans) score++;
    });

    root.innerHTML = `
      <div class="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto" onclick="if(event.target===this) window.DeutschExtras.closeExtrasModal()">
        <div style="border:1.5px solid #D8CFC0;" class="bg-white dark:bg-slate-900 rounded-3xl max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-2xl p-6 md:p-8 space-y-6 animate-fadeIn">
          <div class="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <span style="background:#1E3A8A;color:#fff;" class="px-2.5 py-0.5 rounded text-[10px] font-black uppercase tracking-widest">BAND II • ÜBERGANGSMODUL A1 → A2.1</span>
              <h2 class="font-editorial text-2xl md:text-3xl font-black text-slate-900 dark:text-white mt-1.5">ნაბიჯი A2 დონეზე: Nebensätze &amp; Modal-Präteritum</h2>
              <p class="text-xs text-slate-500 mt-1">გაიგეთ, რით განსხვავდება A2 გერმანული A1-ისგან და შეამოწმეთ თქვენი მზადყოფნა!</p>
            </div>
            <button onclick="window.DeutschExtras.closeExtrasModal()" class="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-black text-sm hover:bg-slate-200">✕</button>
          </div>

          <div style="background:#FAF5E8;border:1px solid #D8CFC0;color:#171614;" class="p-5 rounded-2xl space-y-2.5 text-xs md:text-sm leading-relaxed">
            <h3 class="font-black text-base">🔑 A2.1-ის მთავარი საიდუმლო: ზმნა გადადის წინადადების სულ ბოლოში!</h3>
            <p>A1 დონეზე მთავარ წინადადებაში ზმნა ყოველთვის <strong>მე-2 ადგილზეა (V2)</strong>. მაგრამ A2 დონეზე, როცა ვიყენებთ დამაკავშირებელ კავშირებს — <strong>weil</strong> (რადგან), <strong>dass</strong> (რომ), <strong>wenn</strong> (როცა/თუ) — ნაუღლები ზმნა გადადის წინადადების <strong>სულ ბოლო ადგილზე (Verb-Endstellung)</strong>, ხოლო მოცილებადი თავსართი (მაგ. <em>ankommen</em>) აღარ სცილდება!</p>
          </div>

          <div class="space-y-2.5">
            <h4 class="text-xs font-black uppercase tracking-wider text-slate-500">🎧 მოუსმინეთ A2.1 სტუდიურ ნიმუშებს:</h4>
            <div class="grid grid-cols-1 gap-2.5">
              ${A2_BRIDGE_EXAMPLES.map(ex => `
                <div class="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3">
                  <div>
                    <span class="text-[10px] font-black uppercase text-blue-700 dark:text-blue-400">${esc(ex.connector)}</span>
                    <p class="text-xs md:text-sm font-black text-slate-900 dark:text-white">${esc(ex.de)}</p>
                    <p class="text-xs text-slate-500">${esc(ex.ka)}</p>
                  </div>
                  <button type="button" onclick="window.DeutschExtras.speakPhrase('${escJs(ex.de)}', this)" class="px-3 py-2 rounded-xl bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-xs font-black shrink-0">🔊</button>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="space-y-4 pt-2 border-t border-slate-200 dark:border-slate-800">
            <h4 class="text-sm font-black text-slate-900 dark:text-white">✍️ A2.1 მზადყოფნის მინი-ტესტი (4 კითხვა):</h4>
            ${A2_BRIDGE_QUIZ.map((item, qIdx) => `
              <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2">
                <p class="text-xs font-black text-slate-900 dark:text-white">${esc(item.q)}</p>
                <div class="space-y-1.5">
                  ${item.options.map((opt, oIdx) => {
                    const chosen = a2QuizAnswers[qIdx] === oIdx;
                    let cls = 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200';
                    if (a2QuizSubmitted) {
                      if (oIdx === item.ans) cls = 'bg-emerald-600 text-white border-emerald-600 font-black';
                      else if (chosen) cls = 'bg-rose-600 text-white border-rose-600';
                    } else if (chosen) {
                      cls = 'bg-blue-600 text-white border-blue-600 font-black';
                    }
                    return `
                      <button type="button" onclick="window.DeutschExtras.selectA2QuizOption(${qIdx}, ${oIdx})" class="w-full text-left px-3.5 py-2 rounded-xl border text-xs transition ${cls}">
                        ${esc(opt)}
                      </button>
                    `;
                  }).join('')}
                </div>
              </div>
            `).join('')}

            <div class="flex items-center justify-between gap-3">
              <button type="button" onclick="window.DeutschExtras.submitA2BridgeQuiz()" class="german-cta-btn px-6 py-3 rounded-xl font-black text-xs">
                A2.1 ტესტის შემოწმება (+25 XP) →
              </button>
              ${a2QuizSubmitted ? `
                <span class="text-xs font-black ${score >= 3 ? 'text-emerald-600' : 'text-amber-600'}">
                  შედეგი: ${score} / ${A2_BRIDGE_QUIZ.length} ${score >= 3 ? '• მზად ხართ A2-ისთვის! 🎉' : '• გადახედეთ წესს ზემოთ'}
                </span>
              ` : ''}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function openLessonSummarySheet(lessonId) {
    if (!global.GERMAN_A1_DATA || !Array.isArray(global.GERMAN_A1_DATA.lessons)) return;
    const lesson = global.GERMAN_A1_DATA.lessons.find(l => l.id === lessonId);
    if (!lesson) return;
    const vocab = (global.GERMAN_A1_DATA.dictionary || []).filter(w => w.lesson_id === lessonId).slice(0, 28);
    const root = ensureModalRoot();
    if (!root) return;

    root.innerHTML = `
      <div class="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto" onclick="if(event.target===this) window.DeutschExtras.closeExtrasModal()">
        <div style="border:1.5px solid #2A2622;" class="bg-white text-slate-900 rounded-2xl max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-2xl p-6 md:p-10 space-y-6">
          <div class="flex items-start justify-between gap-4 border-b-2 border-slate-900 pb-4">
            <div>
              <span class="text-[10px] font-black uppercase tracking-widest text-slate-500">DIE DEUTSCHE AKADEMIE • LEKTIONS-KOMPENDIUM A1</span>
              <h2 class="font-editorial text-2xl font-black text-slate-900 mt-1">Lektion ${lesson.id}: ${esc(lesson.title_de)}</h2>
              <p class="text-sm font-bold text-slate-600">${esc(lesson.title_ka)}</p>
            </div>
            <div class="flex items-center gap-2 no-print">
              <button type="button" onclick="window.print()" style="background:#171614;color:#FAF5E8;" class="px-4 py-2 rounded-xl text-xs font-black">🖨️ ამობეჭდვა / PDF</button>
              <button type="button" onclick="window.DeutschExtras.closeExtrasModal()" class="p-2 rounded-xl bg-slate-100 text-slate-700 font-black text-sm">✕</button>
            </div>
          </div>

          ${lesson.objectives_ka && lesson.objectives_ka.length ? `
            <div>
              <h3 class="text-xs font-black uppercase tracking-wider text-slate-500 mb-2">1. ძირითადი სასწავლო მიზნები:</h3>
              <ul class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs font-medium text-slate-800">
                ${lesson.objectives_ka.map(o => `<li>• ${esc(o)}</li>`).join('')}
              </ul>
            </div>
          ` : ''}

          ${lesson.grammar_sections && lesson.grammar_sections.length ? `
            <div class="space-y-2">
              <h3 class="text-xs font-black uppercase tracking-wider text-slate-500">2. გრამატიკული ფორმულები:</h3>
              ${lesson.grammar_sections.map(g => `
                <div class="p-3 rounded-xl bg-stone-50 border border-stone-200 text-xs space-y-1">
                  <div class="font-black text-slate-900">${esc(g.title)}</div>
                  <p class="text-slate-700 leading-relaxed">${esc(String(g.content_ka || '').replace(/\*\*/g, '').slice(0, 320))}${String(g.content_ka || '').length > 320 ? '…' : ''}</p>
                </div>
              `).join('')}
            </div>
          ` : ''}

          <div>
            <h3 class="text-xs font-black uppercase tracking-wider text-slate-500 mb-2">3. საკვანძო ლექსიკა (${vocab.length} სიტყვა):</h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 text-xs">
              ${vocab.map(w => `
                <div class="flex items-center justify-between border-b border-stone-100 py-1">
                  <span class="font-black text-slate-900">${esc((w.article ? w.article + ' ' : '') + w.word)}</span>
                  <span class="text-slate-600">${esc(w.georgian)}</span>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // ============================================================================
  // EMBEDDED STUDIO BANNERS FOR LESSONS HUB, GRAMMAR, SPRACHLABOR & EXAM
  // ============================================================================
  function renderGrammarQuickStudiosBanner() {
    return `
      <div style="background:#FAF5E8;border:1.5px solid #D8CFC0;color:#171614;" class="rounded-3xl p-5 md:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div class="space-y-1">
          <span style="background:#171614;color:#F5E6C8;" class="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider">PHONETIK &amp; MORPHOLOGIE</span>
          <h3 class="font-editorial text-lg md:text-xl font-black text-slate-900">გამოთქმის აკადემია (Aussprache) &amp; არტიკლების 80/20 დეკოდერი</h3>
          <p class="text-xs text-stone-600">დაამუშავეთ გერმანული ასოთშეხამებები (ei/ie, ch, sch, sp/st, ä/ö/ü) და სუფიქსებით სქესის ამოცნობა</p>
        </div>
        <div class="flex flex-wrap items-center gap-2 shrink-0">
          <button type="button" onclick="window.DeutschExtras.openPhoneticsModal()" class="german-cta-btn px-4 py-2.5 rounded-xl text-xs font-black">🔊 გამოთქმის სტუდია</button>
          <button type="button" onclick="window.DeutschExtras.openGenderRulesModal()" style="background:#171614;color:#FAF5E8;" class="px-4 py-2.5 rounded-xl text-xs font-black">📐 Der/Die/Das წესები</button>
        </div>
      </div>
    `;
  }

  function renderLessonsFooterShowcase() {
    const doneOral = Object.keys(extrasStore.completedOralCards || {}).length;
    const doneVisa = Object.keys(extrasStore.completedVisaItems || {}).length;

    return `
      <div class="mt-10 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <!-- Card 1: Official Goethe 3-Part Oral Studio -->
        <div style="background:#FAF5E8;border:1.5px solid #D8CFC0;" class="rounded-2xl p-5 flex flex-col justify-between space-y-4 shadow-sm">
          <div class="space-y-2">
            <span style="background:#B82921;color:#fff;" class="inline-block px-2.5 py-0.5 rounded text-[10px] font-black uppercase tracking-widest">GOETHE A1 • TEIL 1–3</span>
            <h3 class="font-editorial text-lg font-black text-slate-900">ზეპირი გამოცდის სრული სტუდია</h3>
            <p class="text-xs text-slate-600 leading-relaxed">Teil 1 (წარდგენა &amp; გვარის ასო-ასო კარნახი), Teil 2 (Wortkarten) და Teil 3 (Bitten-Karten).</p>
          </div>
          <div class="flex items-center justify-between pt-2 border-t border-stone-200/80">
            <span class="text-[11px] font-bold text-slate-500">${doneOral}/19 ჩაბარებული</span>
            <button type="button" onclick="window.DeutschExtras.openGoetheOralModal('teil1')" class="german-cta-btn px-3.5 py-2 rounded-xl text-xs font-black">გახსნა →</button>
          </div>
        </div>

        <!-- Card 2: Georgian Visa / Au-Pair / Ausbildung Interview -->
        <div style="background:#FAF5E8;border:1.5px solid #D8CFC0;" class="rounded-2xl p-5 flex flex-col justify-between space-y-4 shadow-sm">
          <div class="space-y-2">
            <span style="background:#171614;color:#F5E6C8;" class="inline-block px-2.5 py-0.5 rounded text-[10px] font-black uppercase tracking-widest">BOTSCHAFT TIFLIS</span>
            <h3 class="font-editorial text-lg font-black text-slate-900">ვიზა, Au-Pair &amp; Ausbildung</h3>
            <p class="text-xs text-slate-600 leading-relaxed">თბილისში გერმანიის საკონსულოს, მასპინძელი ოჯახისა და HR-ის რეალური შეკითხვები.</p>
          </div>
          <div class="flex items-center justify-between pt-2 border-t border-stone-200/80">
            <span class="text-[11px] font-bold text-slate-500">${doneVisa}/12 მომზადებული</span>
            <button type="button" onclick="window.DeutschExtras.openVisaInterviewModal()" class="german-cta-btn px-3.5 py-2 rounded-xl text-xs font-black">გასაუბრება →</button>
          </div>
        </div>

        <!-- Card 3: Phonetics & Pronunciation Academy -->
        <div style="background:#FAF5E8;border:1.5px solid #D8CFC0;" class="rounded-2xl p-5 flex flex-col justify-between space-y-4 shadow-sm">
          <div class="space-y-2">
            <span style="background:#1E40AF;color:#fff;" class="inline-block px-2.5 py-0.5 rounded text-[10px] font-black uppercase tracking-widest">AUSSPRACHE</span>
            <h3 class="font-editorial text-lg font-black text-slate-900">გამოთქმის აკადემია</h3>
            <p class="text-xs text-slate-600 leading-relaxed">დაეუფლეთ უმლაუტებს (ä, ö, ü), ei/ie განსხვავებას და ch / sch / sp / st ბგერებს მიკროფონით.</p>
          </div>
          <div class="flex items-center justify-between pt-2 border-t border-stone-200/80">
            <span class="text-[11px] font-bold text-slate-500">6 ფონეტიკური ბლოკი</span>
            <button type="button" onclick="window.DeutschExtras.openPhoneticsModal()" class="german-cta-btn px-3.5 py-2 rounded-xl text-xs font-black">ვარჯიში →</button>
          </div>
        </div>

        <!-- Card 4: Band II A2.1 Bridge Module -->
        <div style="background:linear-gradient(145deg,#181816,#26211B);border:1.5px solid #C88A1E;" class="rounded-2xl p-5 text-white flex flex-col justify-between space-y-4 shadow-md">
          <div class="space-y-2">
            <span style="background:#E3A018;color:#171614;" class="inline-block px-2.5 py-0.5 rounded text-[10px] font-black uppercase tracking-widest">BAND II • A2.1 PREVIEW</span>
            <h3 class="font-editorial text-lg font-black text-white">გზა A2 დონისკენ</h3>
            <p class="text-xs text-stone-300 leading-relaxed">დამოკიდებული წინადადებები (weil, dass, wenn) და მოდალური ზმნების Präteritum.</p>
          </div>
          <div class="flex items-center justify-between pt-2 border-t border-white/10">
            <span class="text-[11px] font-bold text-amber-300">${extrasStore.a2BridgePassed ? '✓ ჩაბარებულია' : '+25 XP ბონუსი'}</span>
            <button type="button" onclick="window.DeutschExtras.openA2PreviewModal()" style="background:#FAF5E8;color:#171614;" class="px-3.5 py-2 rounded-xl text-xs font-black hover:opacity-95 transition">A2.1 →</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderExamOralCompanionBanner() {
    const doneOral = Object.keys(extrasStore.completedOralCards || {}).length;
    return `
      <div style="background:#FAF5E8;border:1.5px solid #C88A1E;color:#171614;" class="rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div class="space-y-1">
          <div class="flex items-center gap-2">
            <span style="background:#B82921;color:#fff;" class="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider">MODUL 5 • MÜNDLICHE PRÜFUNG (TEIL 1–3)</span>
            <span class="text-xs font-black text-stone-600">${doneOral} / 19 ბარათი შესრულებული</span>
          </div>
          <h3 class="font-editorial text-lg font-black text-slate-900">Goethe-Zertifikat A1: Sprechen Teil 1 (Buchstabieren), Teil 2 &amp; Teil 3</h3>
          <p class="text-xs text-stone-600">წერითი 26 დავალების გარდა, გაიარეთ სრული 3-ნაწილიანი ზეპირი გამოცდა და თბილისის საელჩოს გასაუბრება!</p>
        </div>
        <div class="flex flex-wrap items-center gap-2 shrink-0">
          <button type="button" onclick="window.DeutschExtras.openGoetheOralModal('teil1')" class="german-cta-btn px-4 py-2.5 rounded-xl text-xs font-black">🎙️ Sprechen (Teil 1–3)</button>
          <button type="button" onclick="window.DeutschExtras.openVisaInterviewModal()" style="background:#171614;color:#FAF5E8;" class="px-3.5 py-2.5 rounded-xl text-xs font-black">🏛️ ვიზის გასაუბრება</button>
        </div>
      </div>
    `;
  }

  function getAllExtraGermanPhrases() {
    const out = { female: [], male: [] };
    GENDER_MASTER_RULES.forEach(g => g.examples.forEach(e => out.female.push(e.de)));
    Object.values(GERMAN_LETTER_SPELLING).forEach(info => out.female.push(info.phrase));
    Object.values(GERMAN_DIGIT_WORDS).forEach(dw => out.female.push(dw));
    TEIL1_SELF_INTRO_PROMPTS.forEach(p => out.female.push(p.q_de, p.sample_de));
    TEIL1_EXAMINER_FOLLOWUPS.forEach(q => out.female.push(q));
    GOETHE_TEIL2_CARDS.forEach(c => {
      out.female.push(c.wort, c.model_q_de, c.partner_a_de);
    });
    GOETHE_TEIL3_CARDS.forEach(c => {
      out.female.push(c.title_de, c.model_q_de, c.partner_a_de);
    });
    Object.values(VISA_TRACKS).forEach(tr => {
      tr.items.forEach(it => {
        if (tr.voice === 'male') out.male.push(it.q_de);
        out.female.push(it.q_de, it.sample_de);
      });
    });
    PHONETICS_CARDS.forEach(card => {
      card.words.forEach(w => out.female.push(w.de));
    });
    A2_BRIDGE_EXAMPLES.forEach(e => out.female.push(e.de));
    return out;
  }

  global.DeutschExtras = {
    GENDER_MASTER_RULES,
    GERMAN_LETTER_SPELLING,
    GOETHE_TEIL2_CARDS,
    GOETHE_TEIL3_CARDS,
    VISA_TRACKS,
    PHONETICS_CARDS,
    A2_BRIDGE_EXAMPLES,
    A2_BRIDGE_QUIZ,
    detectGenderRule,
    renderArticleHintBar,
    toggleTrainerSuffixHint,
    onLiveTesterInput,
    openGenderRulesModal,
    openGoetheOralModal,
    setOralPart,
    stepOralCard,
    onOralInput,
    onTeil1SurnameInput,
    onTeil1PhoneInput,
    playSurnameSequence,
    playPhoneSequence,
    startOralDictation,
    evaluateOralCard,
    openVisaInterviewModal,
    setVisaTrack,
    stepVisaQuestion,
    onVisaAnswerInput,
    startVisaDictation,
    evaluateVisaAnswer,
    openPhoneticsModal,
    testPhoneticsPronunciation,
    toggleDialogueTranslations,
    renderLessonDialogueToolbar,
    openDialogueRoleSwapModal,
    setRoleSwapDialogue,
    chooseRoleSwapSpeaker,
    toggleRoleSwapBlur,
    advanceRoleSwapTurn,
    openA2PreviewModal,
    selectA2QuizOption,
    submitA2BridgeQuiz,
    openLessonSummarySheet,
    renderGrammarQuickStudiosBanner,
    renderLessonsFooterShowcase,
    renderExamOralCompanionBanner,
    speakPhrase,
    closeExtrasModal,
    getAllExtraGermanPhrases
  };
})(typeof window !== 'undefined' ? window : globalThis);
