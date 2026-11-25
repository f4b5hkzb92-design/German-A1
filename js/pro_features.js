(function (global) {
  'use strict';

  const PLACEMENT_KEY = 'deutsch_a1_placement_v1';
  const REMINDER_KEY = 'deutsch_a1_reminder_v1';

  const PLACEMENT_QUESTIONS = [
    {
      q: 'როგორ იქნება გერმანულად: „მე მქვია ანა და ვცხოვრობ ბერლინში“?',
      options: [
        'Ich heiße Anna und ich wohne in Berlin.',
        'Ich heißen Anna und wohnen in Berlin.',
        'Du heißt Anna und wohnt in Berlin.',
        'Mein Name bin Anna aus Berlin.'
      ],
      ans: 0
    },
    {
      q: 'აირჩიეთ სწორი არტიკლი: „___ Tisch“ (მაგიდა) და „___ Lampe“ (ნათურა)',
      options: ['das / die', 'der / die', 'die / der', 'der / das'],
      ans: 1
    },
    {
      q: 'აირჩიეთ სწორი ფორმა (Akkusativ): „Ich trinke ___ Kaffee.“',
      options: ['ein', 'einen', 'einem', 'eine'],
      ans: 1
    },
    {
      q: 'სწორი სიტყვათწყობა მოდალური ზმნით (Satzklammer):',
      options: [
        'Ich muss kaufen heute Brot.',
        'Ich heute muss Brot kaufen.',
        'Ich muss heute Brot kaufen.',
        'Muss ich heute kaufen Brot.'
      ],
      ans: 2
    },
    {
      q: 'რომელი საათია: „Es ist Viertel vor acht“?',
      options: ['08:15', '07:45', '08:45', '07:15'],
      ans: 1
    }
  ];

  let placementAnswers = {};
  let placementGoal = 50;
  let examTimerSeconds = 45 * 60;
  let examTimerInterval = null;
  let examTimerRunning = false;
  let examShuffledIds = null;

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // --- #8: Smart German Umlaut & Punctuation Equivalence ---
  function foldGermanUmlauts(str) {
    return String(str || '')
      .trim()
      .toLowerCase()
      .replace(/[.!?,;:„“"']/g, '')
      .replace(/\s+/g, ' ')
      .replace(/ä/g, 'ae')
      .replace(/ö/g, 'oe')
      .replace(/ü/g, 'ue')
      .replace(/ß/g, 'ss')
      .trim();
  }

  function isGermanEquivalent(userInput, targetAnswer) {
    const rawU = String(userInput || '').trim().toLowerCase().replace(/\s+/g, ' ');
    const rawT = String(targetAnswer || '').trim().toLowerCase().replace(/\s+/g, ' ');
    if (!rawU || !rawT) return { match: false, usedFallback: false };
    if (rawU === rawT) return { match: true, usedFallback: false };
    if (foldGermanUmlauts(rawU) === foldGermanUmlauts(rawT)) {
      return { match: true, usedFallback: true };
    }
    return { match: false, usedFallback: false };
  }

  // --- #1: Placement Test & Onboarding Modal ---
  function openPlacementModal() {
    const container = document.getElementById('modal-container');
    if (!container) return;
    renderPlacementModal();
  }

  function renderPlacementModal(resultSummary) {
    const container = document.getElementById('modal-container');
    if (!container) return;

    if (resultSummary) {
      container.innerHTML = `
        <div class="modal-overlay animate-fadeIn" onclick="if(event.target===this) window.DeutschApp.closeProModal()">
          <div class="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl max-w-lg w-full p-6 md:p-8 shadow-2xl text-center space-y-5 animate-popIn">
            <span class="text-5xl block">🧭</span>
            <h2 class="text-2xl font-black text-slate-900 dark:text-white">დიაგნოსტიკის შედეგი: ${resultSummary.score} / 5</h2>
            <p class="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">${esc(resultSummary.message)}</p>
            <div class="p-3.5 rounded-2xl bg-blue-50 dark:bg-slate-700/50 text-xs font-bold text-blue-800 dark:text-blue-200">
              დღიური მიზანი დაყენებულია: ${placementGoal} XP / დღეში
            </div>
            <button onclick="window.DeutschApp.closeProModal(); window.DeutschApp.openLesson(${resultSummary.recommendedLesson});" class="w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-black text-xs shadow-lg transition">
              🚀 გაკვეთილი ${resultSummary.recommendedLesson}-დან დაწყება
            </button>
          </div>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="modal-overlay animate-fadeIn" onclick="if(event.target===this) window.DeutschApp.closeProModal()">
        <div class="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl max-w-2xl w-full p-6 md:p-8 shadow-2xl relative animate-popIn max-h-[90vh] overflow-y-auto space-y-5">
          <button onclick="window.DeutschApp.closeProModal()" class="absolute top-5 right-5 text-slate-400 hover:text-slate-600 text-lg">✕</button>
          <div>
            <span class="inline-block px-3 py-1 bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 rounded-full text-xs font-black uppercase">
              🧭 სწრაფი დიაგნოსტიკა & მიზანი
            </span>
            <h2 class="text-2xl font-black text-slate-900 dark:text-white mt-1">განსაზღვრეთ თქვენი სასტარტო დონე</h2>
            <p class="text-xs text-slate-500">უპასუხეთ 5 მოკლე კითხვას, რათა სისტემამ შეგირჩიოთ ოპტიმალური გაკვეთილი და დღიური ტემპი.</p>
          </div>

          <div class="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-700/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <span class="text-xs font-black text-slate-700 dark:text-slate-200 block">🎯 აირჩიეთ დღიური ტემპი:</span>
            <div class="grid grid-cols-3 gap-2">
              ${[
                { xp: 20, label: 'მსუბუქი (5 წთ • 20 XP)' },
                { xp: 50, label: 'სტანდარტული (10 წთ • 50 XP)' },
                { xp: 100, label: 'ინტენსიური (20 წთ • 100 XP)' }
              ].map(g => `
                <button type="button" onclick="window.DeutschProFeatures.setPlacementGoal(${g.xp})" class="p-2.5 rounded-xl border text-[11px] font-black transition ${placementGoal === g.xp ? 'bg-blue-600 text-white border-blue-600' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-300'}">
                  ${g.label}
                </button>
              `).join('')}
            </div>
          </div>

          <div class="space-y-4">
            ${PLACEMENT_QUESTIONS.map((item, qIdx) => `
              <div class="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2.5">
                <p class="text-xs md:text-sm font-extrabold text-slate-900 dark:text-white">${qIdx + 1}. ${esc(item.q)}</p>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  ${item.options.map((opt, oIdx) => `
                    <button type="button" onclick="window.DeutschProFeatures.selectPlacementAns(${qIdx}, ${oIdx})" class="text-left p-2.5 rounded-xl border text-xs font-bold transition ${placementAnswers[qIdx] === oIdx ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-50 dark:bg-slate-700/50 border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:border-indigo-400'}">
                      ${esc(opt)}
                    </button>
                  `).join('')}
                </div>
              </div>
            `).join('')}
          </div>

          <button type="button" onclick="window.DeutschProFeatures.submitPlacement()" class="w-full py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black text-xs shadow-lg transition">
            ✓ შედეგის გამოთვლა და გეგმის მორგება
          </button>
        </div>
      </div>
    `;
  }

  function setPlacementGoal(xp) {
    placementGoal = xp;
    renderPlacementModal();
  }

  function selectPlacementAns(qIdx, oIdx) {
    placementAnswers[qIdx] = oIdx;
    renderPlacementModal();
  }

  function submitPlacement() {
    if (Object.keys(placementAnswers).length < PLACEMENT_QUESTIONS.length) {
      if (global.DeutschApp && global.DeutschApp.showToast) {
        global.DeutschApp.showToast('გთხოვთ უპასუხოთ ხუთივე შეკითხვას.');
      }
      return;
    }
    let score = 0;
    PLACEMENT_QUESTIONS.forEach((q, idx) => {
      if (placementAnswers[idx] === q.ans) score += 1;
    });

    if (global.DeutschApp && global.DeutschApp.setDailyXpGoal) {
      global.DeutschApp.setDailyXpGoal(placementGoal);
    }

    let rec = 1;
    let msg = 'რეკომენდებულია დაიწყოთ Lektion 1-დან (ანბანი, მისალმება და საბაზისო ზმნები), რათა მყარი საფუძველი შეიქმნათ.';
    if (score >= 4) {
      rec = 3;
      msg = 'შესანიშნავია! საბაზისო მისალმება და ზმნის უღლება უკვე იცით — შეგიძლიათ პირდაპირ Lektion 3-დან (არტიკლები & Akkusativ) გააგრძელოთ.';
    } else if (score >= 2) {
      rec = 2;
      msg = 'კარგი სტარტია! გირჩევთ Lektion 2-დან (ოჯახი, რიცხვები და კითხვითი წინადადებები) გაგრძელებას.';
    }

    try {
      global.localStorage.setItem(PLACEMENT_KEY, JSON.stringify({ score, recommendedLesson: rec, date: Date.now() }));
    } catch (e) {}

    renderPlacementModal({ score, recommendedLesson: rec, message: msg });
  }

  // --- #4: Interactive Tap-to-Translate & Speak in Stories ---
  function renderInteractiveStoryText(germanText) {
    const tokens = String(germanText || '').split(/(\s+)/);
    return tokens.map(tok => {
      if (/^\s+$/.test(tok) || !/[a-zA-ZäöüßÄÖÜ]/.test(tok)) {
        return esc(tok);
      }
      const cleanWord = tok.replace(/^[^a-zA-ZäöüßÄÖÜ]+|[^a-zA-ZäöüßÄÖÜ]+$/g, '');
      if (!cleanWord) return esc(tok);
      return `<span onclick="window.DeutschProFeatures.inspectWord('${cleanWord.replace(/'/g, "\\'")}', this)" class="cursor-pointer rounded px-0.5 -mx-0.5 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 hover:text-indigo-700 dark:hover:text-indigo-300 border-b border-dotted border-slate-300 dark:border-slate-600 transition" title="დააჭირეთ თარგმნისა და მოსმენისთვის">${esc(tok)}</span>`;
    }).join('');
  }

  function lookupWordInDictionary(rawWord) {
    const dict = (global.GERMAN_A1_DATA && global.GERMAN_A1_DATA.dictionary) || [];
    const low = String(rawWord || '').toLowerCase();
    if (!low) return null;

    // 1. Exact match (without article)
    let found = dict.find(w => {
      const bare = String(w.word || '').toLowerCase().replace(/^(der|die|das)\s+/i, '').trim();
      return bare === low || String(w.word || '').toLowerCase() === low;
    });
    if (found) return found;

    // 2. Inflected stem match (e.g. "kaufe", "kauft", "Bahnhofs")
    if (low.length >= 4) {
      found = dict.find(w => {
        const bare = String(w.word || '').toLowerCase().replace(/^(der|die|das)\s+/i, '').trim();
        return bare.length >= 4 && (low.startsWith(bare.slice(0, -1)) || bare.startsWith(low));
      });
    }
    return found || null;
  }

  function inspectWord(word, el) {
    if (global.DeutschApp && global.DeutschApp.speak) {
      global.DeutschApp.speak(word, el);
    }
    const entry = lookupWordInDictionary(word);
    if (global.DeutschApp && global.DeutschApp.showToast) {
      if (entry) {
        const art = entry.article ? entry.article + ' ' : '';
        global.DeutschApp.showToast(`📖 <strong>${esc(art + entry.word)}</strong> — ${esc(entry.georgian)}`);
      } else {
        global.DeutschApp.showToast(`🔊 <strong>${esc(word)}</strong>`);
      }
    }
  }

  // --- #6: Exam 45-Minute Countdown & Question Shuffle ---
  function formatExamTimer() {
    const mins = Math.floor(examTimerSeconds / 60);
    const secs = examTimerSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function toggleExamTimer() {
    if (examTimerRunning) {
      clearInterval(examTimerInterval);
      examTimerInterval = null;
      examTimerRunning = false;
      updateExamTimerDom();
      return;
    }
    examTimerRunning = true;
    examTimerInterval = setInterval(() => {
      if (examTimerSeconds > 0) {
        examTimerSeconds -= 1;
        updateExamTimerDom();
      } else {
        clearInterval(examTimerInterval);
        examTimerInterval = null;
        examTimerRunning = false;
        if (global.DeutschApp && global.DeutschApp.submitExam) {
          global.DeutschApp.submitExam();
        }
      }
    }, 1000);
    updateExamTimerDom();
  }

  function resetExamTimer() {
    if (examTimerInterval) clearInterval(examTimerInterval);
    examTimerInterval = null;
    examTimerRunning = false;
    examTimerSeconds = 45 * 60;
    updateExamTimerDom();
  }

  function updateExamTimerDom() {
    const el = document.getElementById('exam-sim-timer-label');
    if (el) {
      el.textContent = (examTimerRunning ? '⏸️ ' : '▶️ ') + formatExamTimer();
    }
  }

  function shuffleExamOrder() {
    const qs = (global.GERMAN_A1_DATA && global.GERMAN_A1_DATA.final_exam_questions) || [];
    examShuffledIds = qs.map(q => q.id).sort(() => Math.random() - 0.5);
    resetExamTimer();
    if (global.DeutschApp && global.DeutschApp.setTab) {
      global.DeutschApp.setTab('exam');
    }
  }

  function orderExamQuestions(questions) {
    if (!examShuffledIds || examShuffledIds.length === 0) return questions;
    const rank = new Map(examShuffledIds.map((id, idx) => [id, idx]));
    return [...questions].sort((a, b) => (rank.get(a.id) ?? 999) - (rank.get(b.id) ?? 999));
  }

  // --- #9: Weakness Radar Analytics in Profile ---
  function renderWeaknessRadarHtml(userData) {
    const mistakes = (userData && Array.isArray(userData.mistakes)) ? userData.mistakes : [];
    if (mistakes.length === 0) {
      return `
        <div class="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl p-6 shadow-sm flex items-center justify-between gap-4">
          <div>
            <h3 class="text-base font-black text-slate-900 dark:text-white">📊 სუსტი თემების რადარი (Weakness Radar)</h3>
            <p class="text-xs text-slate-500 mt-1">ამჟამად აქტიური შეცდომები არ ფიქსირდება — შესანიშნავი სიზუსტეა!</p>
          </div>
          <span class="px-3 py-1.5 rounded-xl bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-xs font-black">100% სუფთა ✓</span>
        </div>
      `;
    }

    const counts = {};
    mistakes.forEach(m => {
      const cat = m.category || 'სხვა';
      counts[cat] = (counts[cat] || 0) + 1;
    });
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    const maxCount = sorted[0][1] || 1;

    return `
      <div class="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl p-6 md:p-8 shadow-sm space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="text-lg font-black text-slate-900 dark:text-white">📊 სუსტი თემების დიაგნოსტიკა (Weakness Radar)</h3>
            <p class="text-xs text-slate-500">თემები, სადაც ყველაზე ხშირად უშვებთ შეცდომას ტრენერებში</p>
          </div>
          <button onclick="window.DeutschApp.setTab('article-trainer'); window.DeutschApp.setTrainerMode('fehlerbuch');" class="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black shadow transition">
            🎯 შეცდომების გამოსწორება (${mistakes.length})
          </button>
        </div>
        <div class="space-y-2.5">
          ${sorted.map(([cat, cnt]) => `
            <div class="space-y-1">
              <div class="flex justify-between text-xs font-bold">
                <span class="text-slate-700 dark:text-slate-200">${esc(cat)}</span>
                <span class="text-rose-600 dark:text-rose-400">${cnt} შეცდომა</span>
              </div>
              <div class="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
                <div class="h-2 rounded-full bg-gradient-to-r from-amber-500 to-rose-600" style="width: ${Math.round((cnt / maxCount) * 100)}%"></div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  // --- #10: Daily Study Reminder Notifications ---
  function loadReminder() {
    try {
      const raw = global.localStorage ? global.localStorage.getItem(REMINDER_KEY) : null;
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return { enabled: false, time: '20:00' };
  }

  function renderReminderCardHtml() {
    const rem = loadReminder();
    return `
      <div class="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="space-y-1">
          <h3 class="text-base font-black text-slate-900 dark:text-white">🔔 სწავლის შეხსენება (Streak Reminder)</h3>
          <p class="text-xs text-slate-500">მიიღეთ ბრაუზერის შეტყობინება არჩეულ დროს, რომ არ დაკარგოთ დღიური სერია</p>
        </div>
        <div class="flex items-center gap-2">
          <input id="study-reminder-time" type="time" value="${esc(rem.time || '20:00')}" class="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-xs font-bold">
          <button onclick="window.DeutschProFeatures.saveStudyReminder()" class="px-4 py-2 rounded-xl ${rem.enabled ? 'bg-emerald-600 text-white' : 'bg-blue-600 hover:bg-blue-500 text-white'} text-xs font-black shadow transition">
            ${rem.enabled ? '✓ ჩართულია' : 'ჩართვა'}
          </button>
        </div>
      </div>
    `;
  }

  async function saveStudyReminder() {
    const timeEl = document.getElementById('study-reminder-time');
    const chosenTime = (timeEl && timeEl.value) ? timeEl.value : '20:00';
    let granted = false;

    if (typeof Notification !== 'undefined') {
      if (Notification.permission === 'granted') {
        granted = true;
      } else if (Notification.permission !== 'denied') {
        const perm = await Notification.requestPermission();
        granted = (perm === 'granted');
      }
    }

    const nextState = { enabled: true, time: chosenTime, permission: granted };
    try {
      global.localStorage.setItem(REMINDER_KEY, JSON.stringify(nextState));
    } catch (e) {}

    if (granted && typeof Notification !== 'undefined') {
      try {
        new Notification('🇩🇪 Deutsch A1 შეხსენება ჩაირთო!', {
          body: `ყოველდღიური სწავლის დრო: ${chosenTime}. შეინარჩუნეთ თქვენი სერია!`
        });
      } catch (e) {}
    }

    if (global.DeutschApp) {
      global.DeutschApp.showToast(`🔔 სწავლის შეხსენება დაყენდა (${chosenTime})!`);
      global.DeutschApp.setTab('profile');
    }
  }

  global.DeutschProFeatures = {
    foldGermanUmlauts,
    isGermanEquivalent,
    openPlacementModal,
    setPlacementGoal,
    selectPlacementAns,
    submitPlacement,
    renderInteractiveStoryText,
    inspectWord,
    formatExamTimer,
    toggleExamTimer,
    resetExamTimer,
    shuffleExamOrder,
    orderExamQuestions,
    renderWeaknessRadarHtml,
    renderReminderCardHtml,
    saveStudyReminder,
    isTimerRunning: function () { return examTimerRunning; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
