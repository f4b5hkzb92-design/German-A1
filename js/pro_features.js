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

  // --- Interactive A1 Verb Conjugation Database (36 Core Verbs) ---
  const VERB_CONJUGATIONS_DB = [
    { inf: 'sein', ka: 'ყოფნა', type: 'უწესო', aux: 'ist', p2: 'gewesen', imp: 'Sei! / Seien Sie!', forms: ['bin', 'bist', 'ist', 'sind', 'seid', 'sind'] },
    { inf: 'haben', ka: 'ქონა / ყოლა', type: 'უწესო', aux: 'hat', p2: 'gehabt', imp: 'Hab! / Haben Sie!', forms: ['habe', 'hast', 'hat', 'haben', 'habt', 'haben'] },
    { inf: 'werden', ka: 'გახდომა', type: 'უწესო', aux: 'ist', p2: 'geworden', imp: 'Werde! / Werden Sie!', forms: ['werde', 'wirst', 'wird', 'werden', 'werdet', 'werden'] },
    { inf: 'kommen', ka: 'მოსვლა', type: 'ძლიერი', aux: 'ist', p2: 'gekommen', imp: 'Komm! / Kommen Sie!', forms: ['komme', 'kommst', 'kommt', 'kommen', 'kommt', 'kommen'] },
    { inf: 'gehen', ka: 'წასვლა (ფეხით)', type: 'ძლიერი', aux: 'ist', p2: 'gegangen', imp: 'Geh! / Gehen Sie!', forms: ['gehe', 'gehst', 'geht', 'gehen', 'geht', 'gehen'] },
    { inf: 'fahren', ka: 'მგზავრობა / ტარება (a→ä)', type: 'ხმოვანცვალებადი', aux: 'ist', p2: 'gefahren', imp: 'Fahr! / Fahren Sie!', forms: ['fahre', 'fährst', 'fährt', 'fahren', 'fahrt', 'fahren'] },
    { inf: 'sprechen', ka: 'საუბარი (e→i)', type: 'ხმოვანცვალებადი', aux: 'hat', p2: 'gesprochen', imp: 'Sprich! / Sprechen Sie!', forms: ['spreche', 'sprichst', 'spricht', 'sprechen', 'sprecht', 'sprechen'] },
    { inf: 'essen', ka: 'ჭამა (e→i)', type: 'ხმოვანცვალებადი', aux: 'hat', p2: 'gegessen', imp: 'Iss! / Essen Sie!', forms: ['esse', 'isst', 'isst', 'essen', 'esst', 'essen'] },
    { inf: 'trinken', ka: 'დალევა', type: 'ძლიერი', aux: 'hat', p2: 'getrunken', imp: 'Trink! / Trinken Sie!', forms: ['trinke', 'trinkst', 'trinkt', 'trinken', 'trinkt', 'trinken'] },
    { inf: 'lesen', ka: 'კითხვა (e→ie)', type: 'ხმოვანცვალებადი', aux: 'hat', p2: 'gelesen', imp: 'Lies! / Lesen Sie!', forms: ['lese', 'liest', 'liest', 'lesen', 'lest', 'lesen'] },
    { inf: 'sehen', ka: 'დანახვა / ყურება (e→ie)', type: 'ხმოვანცვალებადი', aux: 'hat', p2: 'gesehen', imp: 'Sieh! / Sehen Sie!', forms: ['sehe', 'siehst', 'sieht', 'sehen', 'seht', 'sehen'] },
    { inf: 'schlafen', ka: 'ძილი (a→ä)', type: 'ხმოვანცვალებადი', aux: 'hat', p2: 'geschlafen', imp: 'Schlaf! / Schlafen Sie!', forms: ['schlafe', 'schläfst', 'schläft', 'schlafen', 'schlaft', 'schlafen'] },
    { inf: 'nehmen', ka: 'აღება (e→imm)', type: 'ხმოვანცვალებადი', aux: 'hat', p2: 'genommen', imp: 'Nimm! / Nehmen Sie!', forms: ['nehme', 'nimmst', 'nimmt', 'nehmen', 'nehmt', 'nehmen'] },
    { inf: 'geben', ka: 'მიცემა (e→i)', type: 'ხმოვანცვალებადი', aux: 'hat', p2: 'gegeben', imp: 'Gib! / Geben Sie!', forms: ['gebe', 'gibst', 'gibt', 'geben', 'gebt', 'geben'] },
    { inf: 'helfen', ka: 'დახმარება + Dativ (e→i)', type: 'ხმოვანცვალებადი', aux: 'hat', p2: 'geholfen', imp: 'Hilf! / Helfen Sie!', forms: ['helfe', 'hilfst', 'hilft', 'helfen', 'helft', 'helfen'] },
    { inf: 'treffen', ka: 'შეხვედრა (e→i)', type: 'ხმოვანცვალებადი', aux: 'hat', p2: 'getroffen', imp: 'Triff! / Treffen Sie!', forms: ['treffe', 'triffst', 'trifft', 'treffen', 'trefft', 'treffen'] },
    { inf: 'wohnen', ka: 'ცხოვრება', type: 'წესიერი', aux: 'hat', p2: 'gewohnt', imp: 'Wohn! / Wohnen Sie!', forms: ['wohne', 'wohnst', 'wohnt', 'wohnen', 'wohnt', 'wohnen'] },
    { inf: 'machen', ka: 'კეთება', type: 'წესიერი', aux: 'hat', p2: 'gemacht', imp: 'Mach! / Machen Sie!', forms: ['mache', 'machst', 'macht', 'machen', 'macht', 'machen'] },
    { inf: 'arbeiten', ka: 'მუშაობა (-t ფუძე)', type: 'წესიერი', aux: 'hat', p2: 'gearbeitet', imp: 'Arbeite! / Arbeiten Sie!', forms: ['arbeite', 'arbeitest', 'arbeitet', 'arbeiten', 'arbeitet', 'arbeiten'] },
    { inf: 'lernen', ka: 'სწავლა', type: 'წესიერი', aux: 'hat', p2: 'gelernt', imp: 'Lern! / Lernen Sie!', forms: ['lerne', 'lernst', 'lernt', 'lernen', 'lernt', 'lernen'] },
    { inf: 'kaufen', ka: 'ყიდვა', type: 'წესიერი', aux: 'hat', p2: 'gekauft', imp: 'Kauf! / Kaufen Sie!', forms: ['kaufe', 'kaufst', 'kauft', 'kaufen', 'kauft', 'kaufen'] },
    { inf: 'bezahlen', ka: 'გადახდა (be- უცვლელია)', type: 'წესიერი', aux: 'hat', p2: 'bezahlt', imp: 'Bezahl! / Bezahlen Sie!', forms: ['bezahle', 'bezahlst', 'bezahlt', 'bezahlen', 'bezahlt', 'bezahlen'] },
    { inf: 'verstehen', ka: 'გაგება (ver- უცვლელია)', type: 'ძლიერი', aux: 'hat', p2: 'verstanden', imp: 'Versteh! / Verstehen Sie!', forms: ['verstehe', 'verstehst', 'versteht', 'verstehen', 'versteht', 'verstehen'] },
    { inf: 'schreiben', ka: 'წერა', type: 'ძლიერი', aux: 'hat', p2: 'geschrieben', imp: 'Schreib! / Schreiben Sie!', forms: ['schreibe', 'schreibst', 'schreibt', 'schreiben', 'schreibt', 'schreiben'] },
    { inf: 'finden', ka: 'პოვნა', type: 'ძლიერი', aux: 'hat', p2: 'gefunden', imp: 'Finde! / Finden Sie!', forms: ['finde', 'findest', 'findet', 'finden', 'findet', 'finden'] },
    { inf: 'bleiben', ka: 'დარჩენა', type: 'ძლიერი', aux: 'ist', p2: 'geblieben', imp: 'Bleib! / Bleiben Sie!', forms: ['bleibe', 'bleibst', 'bleibt', 'bleiben', 'bleibt', 'bleiben'] },
    { inf: 'fliegen', ka: 'ფრენა', type: 'ძლიერი', aux: 'ist', p2: 'geflogen', imp: 'Flieg! / Fliegen Sie!', forms: ['fliege', 'fliegst', 'fliegt', 'fliegen', 'fliegt', 'fliegen'] },
    { inf: 'aufstehen', ka: 'ადგომა (თავსართმოცილებადი)', type: 'თავსართმოცილებადი', aux: 'ist', p2: 'aufgestanden', imp: 'Steh auf! / Stehen Sie auf!', forms: ['stehe ... auf', 'stehst ... auf', 'steht ... auf', 'stehen ... auf', 'steht ... auf', 'stehen ... auf'] },
    { inf: 'einkaufen', ka: 'საყიდლებზე სიარული', type: 'თავსართმოცილებადი', aux: 'hat', p2: 'eingekauft', imp: 'Kauf ein! / Kaufen Sie ein!', forms: ['kaufe ... ein', 'kaufst ... ein', 'kauft ... ein', 'kaufen ... ein', 'kauft ... ein', 'kaufen ... ein'] },
    { inf: 'anrufen', ka: 'დარეკვა (ტელეფონით)', type: 'თავსართმოცილებადი', aux: 'hat', p2: 'angerufen', imp: 'Ruf an! / Rufen Sie an!', forms: ['rufe ... an', 'rufst ... an', 'ruft ... an', 'rufen ... an', 'ruft ... an', 'rufen ... an'] },
    { inf: 'mitkommen', ka: 'წამოსვლა (ვინმესთან ერთად)', type: 'თავსართმოცილებადი', aux: 'ist', p2: 'mitgekommen', imp: 'Komm mit! / Kommen Sie mit!', forms: ['komme ... mit', 'kommst ... mit', 'kommt ... mit', 'kommen ... mit', 'kommt ... mit', 'kommen ... mit'] },
    { inf: 'fernsehen', ka: 'ტელევიზორის ყურება (e→ie)', type: 'თავსართმოცილებადი', aux: 'hat', p2: 'ferngesehen', imp: 'Sieh fern! / Sehen Sie fern!', forms: ['sehe ... fern', 'siehst ... fern', 'sieht ... fern', 'sehen ... fern', 'seht ... fern', 'sehen ... fern'] },
    { inf: 'können', ka: 'შეძლება (მოდალური)', type: 'მოდალური', aux: 'hat', p2: 'gekonnt', imp: '—', forms: ['kann', 'kannst', 'kann', 'können', 'könnt', 'können'] },
    { inf: 'müssen', ka: 'ვალდებულება / „უნდა“', type: 'მოდალური', aux: 'hat', p2: 'gemusst', imp: '—', forms: ['muss', 'musst', 'muss', 'müssen', 'müsst', 'müssen'] },
    { inf: 'wollen', ka: 'სურვილი / ნდომა', type: 'მოდალური', aux: 'hat', p2: 'gewollt', imp: '—', forms: ['will', 'willst', 'will', 'wollen', 'wollt', 'wollen'] },
    { inf: 'möchten', ka: 'ზრდილობიანი სურვილი', type: 'მოდალური', aux: 'hat', p2: 'gemocht', imp: '—', forms: ['möchte', 'möchtest', 'möchte', 'möchten', 'möchtet', 'möchten'] }
  ];

  // --- Germany Survival Phrasebook (20 Essential Situations with Georgian Phonetic Aid) ---
  const SURVIVAL_PHRASES = [
    { cat: 'border', catLabel: '✈️ აეროპორტი & საზღვარი', de: 'Hier ist mein Reisepass und mein Visum.', ka: 'აი ჩემი პასპორტი და ვიზა.', phon: 'ჰირ ისთ მაინ რაიზეფას უნდ მაინ ვიზუმ' },
    { cat: 'border', catLabel: '✈️ აეროპორტი & საზღვარი', de: 'Ich reise geschäftlich und touristisch.', ka: 'ვსტუმრობ საქმიანი და ტურისტული მიზნით.', phon: 'იხ რაიზე გეშეფთლიხ უნდ თურისთიშ' },
    { cat: 'border', catLabel: '✈️ აეროპორტი & საზღვარი', de: 'Wo ist die Gepäckausgabe?', ka: 'სად არის ბარგის გაცემის პუნქტი?', phon: 'ვო ისთ დი გეფექაუსგაბე?' },
    { cat: 'border', catLabel: '✈️ აეროპორტი & საზღვარი', de: 'Ich verstehe nur ein bisschen Deutsch.', ka: 'მხოლოდ ცოტაოდენი გერმანული მესმის.', phon: 'იხ ფერშთეე ნურ აინ ბისხენ დოიჩ' },
    { cat: 'health', catLabel: '🏥 ექიმი & აფთიაქი', de: 'Ich brauche bitte einen Arzt.', ka: 'ექიმი მჭირდება, თუ შეიძლება.', phon: 'იხ ბრაუხე ბითე აინენ არცთ' },
    { cat: 'health', catLabel: '🏥 ექიმი & აფთიაქი', de: 'Ich habe starke Schmerzen hier.', ka: 'აქ ძლიერი ტკივილი მაქვს.', phon: 'იხ ჰაბე შთარქე შმერცენ ჰირ' },
    { cat: 'health', catLabel: '🏥 ექიმი & აფთიაქი', de: 'Ich brauche ein Medikament gegen Fieber.', ka: 'სიცხის დამწევი წამალი მჭირდება.', phon: 'იხ ბრაუხე აინ მედიქამენთ გეგენ ფიბერ' },
    { cat: 'health', catLabel: '🏥 ექიმი & აფთიაქი', de: 'Rufen Sie bitte einen Krankenwagen!', ka: 'გამოიძახეთ სასწრაფო დახმარება!', phon: 'რუფენ ზი ბითე აინენ ქრანქენვაგენ!' },
    { cat: 'amt', catLabel: '🏛️ საბუთები & Bürgeramt', de: 'Ich habe einen Termin im Bürgeramt.', ka: 'ჩაწერილი ვარ მერიაში (Bürgeramt).', phon: 'იხ ჰაბე აინენ თერმინ იმ ბიურგერამთ' },
    { cat: 'amt', catLabel: '🏛️ საბუთები & Bürgeramt', de: 'Wo muss ich dieses Formular unterschreiben?', ka: 'სად უნდა მოვაწერო ხელი ამ ფორმულარს?', phon: 'ვო მუს იხ დიზეს ფორმულარ უნთერშრაიბენ?' },
    { cat: 'amt', catLabel: '🏛️ საბუთები & Bürgeramt', de: 'Können Sie das bitte wiederholen?', ka: 'შეგიძლიათ გაიმეოროთ, გეთაყვა?', phon: 'ქიონენ ზი დას ბითე ვიდერჰოლენ?' },
    { cat: 'amt', catLabel: '🏛️ საბუთები & Bürgeramt', de: 'Entschuldigung, sprechen Sie Englisch?', ka: 'უკაცრავად, ინგლისურად საუბრობთ?', phon: 'ენთშულდიგუნგ, შფრეხენ ზი ენგლიშ?' },
    { cat: 'transit', catLabel: '🚆 ტრანსპორტი & ქალაქი', de: 'Ein Ticket nach Berlin Hauptbahnhof, bitte.', ka: 'ერთი ბილეთი ბერლინის მთავარ სადგურამდე.', phon: 'აინ თიქეთ ნახ ბერლინ ჰაუფთბანჰოფ, ბითე' },
    { cat: 'transit', catLabel: '🚆 ტრანსპორტი & ქალაქი', de: 'Hat der Zug Verspätung?', ka: 'მატარებელი იგვიანებს?', phon: 'ჰათ დერ ცუგ ფერშფეთუნგ?' },
    { cat: 'transit', catLabel: '🚆 ტრანსპორტი & ქალაქი', de: 'Entschuldigung, wo ist die nächste U-Bahn-Station?', ka: 'უკაცრავად, სად არის უახლოესი მეტრო?', phon: 'ენთშულდიგუნგ, ვო ისთ დი ნექსთე უ-ბან-შთაციონ?' },
    { cat: 'daily', catLabel: '🍽️ კაფე, გადახდა & SOS', de: 'Kann ich hier bar oder mit Karte bezahlen?', ka: 'აქ ნაღდი ფულით გადავიხადო თუ ბარათით?', phon: 'ქან იხ ჰირ ბარ ოდერ მით ქართე ბეცალენ?' },
    { cat: 'daily', catLabel: '🍽️ კაფე, გადახდა & SOS', de: 'Die Rechnung bitte! Zusammen oder getrennt?', ka: 'ანგარიში, გეთაყვა! ერთად თუ ცალ-ცალკე?', phon: 'დი რეხნუნგ ბითე! ცუზამენ ოდერ გეთრენთ?' },
    { cat: 'daily', catLabel: '🍽️ კაფე, გადახდა & SOS', de: 'Ich habe meinen Pass verloren. Wo ist die Polizei?', ka: 'პასპორტი დავკარგე. სად არის პოლიცია?', phon: 'იხ ჰაბე მაინენ ფას ფერლორენ. ვო ისთ დი პოლიცაი?' },
    { cat: 'daily', catLabel: '🍽️ კაფე, გადახდა & SOS', de: 'Können Sie mir bitte helfen?', ka: 'შეგიძლიათ დამეხმაროთ, გეთაყვა?', phon: 'ქიონენ ზი მირ ბითე ჰელფენ?' },
    { cat: 'daily', catLabel: '🍽️ კაფე, გადახდა & SOS', de: 'Vielen Dank für Ihre Hilfe!', ka: 'დიდი მადლობა დახმარებისთვის!', phon: 'ფილენ დანქ ფიურ ირე ჰილფე!' }
  ];

  let placementAnswers = {};
  let placementGoal = 50;
  let examTimerSeconds = 45 * 60;
  let examTimerInterval = null;
  let examTimerRunning = false;
  let examShuffledIds = null;

  // Conjugator UI state
  let conjugatorQuery = '';
  let conjugatorSelectedInf = 'fahren';

  // Phrasebook UI state
  let phrasebookCategory = 'all';

  // Global search UI state
  let globalSearchQuery = '';

  // Hands-free Audio Course state
  let audioCoursePlaying = false;
  let audioCourseLesson = '1';
  let audioCourseIndex = 0;
  let audioCoursePhase = 'idle';
  let audioCourseTimer = null;

  // Roleplay Free-Reply state
  let roleplayFreeText = '';

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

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

  // --- Placement Test ---
  function openPlacementModal() {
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

  function setPlacementGoal(xp) { placementGoal = xp; renderPlacementModal(); }
  function selectPlacementAns(qIdx, oIdx) { placementAnswers[qIdx] = oIdx; renderPlacementModal(); }

  function submitPlacement() {
    if (Object.keys(placementAnswers).length < PLACEMENT_QUESTIONS.length) {
      if (global.DeutschApp && global.DeutschApp.showToast) global.DeutschApp.showToast('გთხოვთ უპასუხოთ ხუთივე შეკითხვას.');
      return;
    }
    let score = 0;
    PLACEMENT_QUESTIONS.forEach((q, idx) => { if (placementAnswers[idx] === q.ans) score += 1; });
    if (global.DeutschApp && global.DeutschApp.setDailyXpGoal) global.DeutschApp.setDailyXpGoal(placementGoal);

    let rec = 1;
    let msg = 'რეკომენდებულია დაიწყოთ Lektion 1-დან (ანბანი, მისალმება და საბაზისო ზმნები), რათა მყარი საფუძველი შეიქმნათ.';
    if (score >= 4) {
      rec = 3;
      msg = 'შესანიშნავია! საბაზისო მისალმება და ზმნის უღლება უკვე იცით — შეგიძლიათ პირდაპირ Lektion 3-დან (არტიკლები & Akkusativ) გააგრძელოთ.';
    } else if (score >= 2) {
      rec = 2;
      msg = 'კარგი სტარტია! გირჩევთ Lektion 2-დან (ოჯახი, რიცხვები და კითხვითი წინადადებები) გაგრძელებას.';
    }
    try { global.localStorage.setItem(PLACEMENT_KEY, JSON.stringify({ score, recommendedLesson: rec, date: Date.now() })); } catch (e) {}
    renderPlacementModal({ score, recommendedLesson: rec, message: msg });
  }

  // --- Tap-to-Translate in Stories ---
  function renderInteractiveStoryText(germanText) {
    const tokens = String(germanText || '').split(/(\s+)/);
    return tokens.map(tok => {
      if (/^\s+$/.test(tok) || !/[a-zA-ZäöüßÄÖÜ]/.test(tok)) return esc(tok);
      const cleanWord = tok.replace(/^[^a-zA-ZäöüßÄÖÜ]+|[^a-zA-ZäöüßÄÖÜ]+$/g, '');
      if (!cleanWord) return esc(tok);
      return `<span onclick="window.DeutschProFeatures.inspectWord('${cleanWord.replace(/'/g, "\\'")}', this)" class="cursor-pointer rounded px-0.5 -mx-0.5 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 hover:text-indigo-700 dark:hover:text-indigo-300 border-b border-dotted border-slate-300 dark:border-slate-600 transition" title="დააჭირეთ თარგმნისა და მოსმენისთვის">${esc(tok)}</span>`;
    }).join('');
  }

  function lookupWordInDictionary(rawWord) {
    const dict = (global.GERMAN_A1_DATA && global.GERMAN_A1_DATA.dictionary) || [];
    const low = String(rawWord || '').toLowerCase();
    if (!low) return null;
    let found = dict.find(w => {
      const bare = String(w.word || '').toLowerCase().replace(/^(der|die|das)\s+/i, '').trim();
      return bare === low || String(w.word || '').toLowerCase() === low;
    });
    if (found) return found;
    if (low.length >= 4) {
      found = dict.find(w => {
        const bare = String(w.word || '').toLowerCase().replace(/^(der|die|das)\s+/i, '').trim();
        return bare.length >= 4 && (low.startsWith(bare.slice(0, -1)) || bare.startsWith(low));
      });
    }
    return found || null;
  }

  function inspectWord(word, el) {
    if (global.DeutschApp && global.DeutschApp.speak) global.DeutschApp.speak(word, el);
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

  // --- Interactive Verb Conjugator Engine (Grammar Handbook) ---
  function renderVerbConjugatorHtml() {
    const q = conjugatorQuery.trim().toLowerCase();
    const filtered = q
      ? VERB_CONJUGATIONS_DB.filter(v => v.inf.toLowerCase().includes(q) || v.ka.toLowerCase().includes(q) || v.p2.toLowerCase().includes(q))
      : VERB_CONJUGATIONS_DB;
    const active = filtered.find(v => v.inf === conjugatorSelectedInf) || filtered[0] || VERB_CONJUGATIONS_DB[0];
    const persons = ['ich (მე)', 'du (შენ)', 'er / sie / es (ის)', 'wir (ჩვენ)', 'ihr (თქვენ)', 'sie / Sie (ისინი / თქვენ)'];

    return `
      <div id="verb-conjugator-box" class="bg-white dark:bg-slate-800 border-2 border-indigo-500/30 rounded-3xl p-6 md:p-8 shadow-md space-y-5">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <span class="inline-block px-2.5 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 text-[10px] font-black uppercase">
              ⚡ ინტერაქტიული უღლების ძრავა (36 ზმნა)
            </span>
            <h3 class="text-xl font-black text-slate-900 dark:text-white mt-1">ზმნების ცოცხალი უღლება (Präsens • Perfekt • Imperativ)</h3>
          </div>
          <input type="text" value="${esc(conjugatorQuery)}" oninput="window.DeutschProFeatures.onConjugatorSearch(this.value)" placeholder="მოძებნეთ ზმნა (მაგ: fahren, ჭამა...)" class="px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold focus:outline-none focus:border-indigo-500 md:w-64">
        </div>

        <div class="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto p-1">
          ${filtered.map(v => `
            <button type="button" onclick="window.DeutschProFeatures.selectConjugatorVerb('${v.inf}')" class="px-3 py-1.5 rounded-xl text-xs font-bold transition ${active.inf === v.inf ? 'bg-indigo-600 text-white shadow' : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-indigo-50'}">
              ${esc(v.inf)}
            </button>
          `).join('')}
        </div>

        <div class="p-5 rounded-2xl bg-gradient-to-br from-slate-50 to-indigo-50/40 dark:from-slate-900 dark:to-slate-800 border border-slate-200 dark:border-slate-700 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-700 pb-3">
            <div class="flex items-center gap-3">
              <button type="button" onclick="window.DeutschApp.speak('${active.inf}', this)" class="p-2.5 rounded-xl bg-indigo-600 text-white text-xs font-black shadow">🔊</button>
              <div>
                <h4 class="text-2xl font-black text-slate-900 dark:text-white">${esc(active.inf)} <span class="text-sm font-bold text-indigo-600 dark:text-indigo-400">— ${esc(active.ka)}</span></h4>
                <span class="text-[11px] font-bold text-slate-500">ტიპი: ${esc(active.type)}</span>
              </div>
            </div>
            <div class="flex flex-wrap gap-2 text-xs font-black">
              <span class="px-3 py-1.5 rounded-xl ${active.aux === 'ist' ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300' : 'bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300'}">
                Perfekt: ${esc(active.aux)} ${esc(active.p2)}
              </span>
              <span class="px-3 py-1.5 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300">
                Imperativ: ${esc(active.imp)}
              </span>
            </div>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
            ${persons.map((pLabel, idx) => `
              <div class="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                <div>
                  <span class="text-[10px] font-bold text-slate-400 block">${esc(pLabel)}</span>
                  <span class="text-sm font-black ${idx === 1 || idx === 2 ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-900 dark:text-white'}">${esc(active.forms[idx])}</span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  function onConjugatorSearch(val) {
    conjugatorQuery = val;
    const box = document.getElementById('verb-conjugator-box');
    if (box) {
      box.outerHTML = renderVerbConjugatorHtml();
      const inp = document.querySelector('#verb-conjugator-box input');
      if (inp) { inp.focus(); inp.setSelectionRange(val.length, val.length); }
    }
  }

  function selectConjugatorVerb(inf) {
    conjugatorSelectedInf = inf;
    const box = document.getElementById('verb-conjugator-box');
    if (box) box.outerHTML = renderVerbConjugatorHtml();
    if (global.DeutschApp && global.DeutschApp.speak) global.DeutschApp.speak(inf);
  }

  // --- Germany Survival Phrasebook Modal ---
  function openPhrasebookModal() {
    const container = document.getElementById('modal-container');
    if (!container) return;
    const cats = [
      { id: 'all', label: 'ყველა (20)' },
      { id: 'border', label: '✈️ აეროპორტი' },
      { id: 'health', label: '🏥 ექიმი/აფთიაქი' },
      { id: 'amt', label: '🏛️ Bürgeramt' },
      { id: 'transit', label: '🚆 ტრანსპორტი' },
      { id: 'daily', label: '🍽️ კაფე & SOS' }
    ];
    const items = phrasebookCategory === 'all'
      ? SURVIVAL_PHRASES
      : SURVIVAL_PHRASES.filter(p => p.cat === phrasebookCategory);

    container.innerHTML = `
      <div class="modal-overlay animate-fadeIn" onclick="if(event.target===this) window.DeutschApp.closeProModal()">
        <div class="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl max-w-3xl w-full p-6 md:p-8 shadow-2xl relative animate-popIn max-h-[90vh] overflow-y-auto space-y-5">
          <button onclick="window.DeutschApp.closeProModal()" class="absolute top-5 right-5 text-slate-400 hover:text-slate-600 text-lg">✕</button>
          <div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-center border-b border-slate-200 dark:border-slate-700 pb-4">
            <div class="md:col-span-8">
              <span style="background:#171614;color:#FAF6EE;" class="inline-block px-2.5 py-0.5 rounded text-[10px] font-black uppercase tracking-widest">
                REISEFÜHRER • D-A-CH გზამკვლევი
              </span>
              <h2 class="font-editorial text-2xl font-black text-slate-900 dark:text-white mt-1.5">გერმანიაში გადარჩენის სწრაფი ფრაზები</h2>
              <p class="text-xs text-slate-500 mt-1">აუცილებელი ფრაზები აეროპორტისთვის, ექიმისთვის, უწყებებისა და ტრანსპორტისთვის — მყისიერი გახმოვანებით</p>
            </div>
            <div class="md:col-span-4 hidden md:block rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700">
              <img src="${(global.DEUTSCH_ART_BASE_URL || './assets/art')}/dach-alps-train.jpg" alt="D-A-CH Regionalzug" class="w-full h-24 object-cover">
            </div>
          </div>

          <div class="flex flex-wrap gap-1.5">
            ${cats.map(c => `
              <button type="button" onclick="window.DeutschProFeatures.setPhrasebookCat('${c.id}')" class="px-3 py-1.5 rounded-xl text-xs font-black transition ${phrasebookCategory === c.id ? 'bg-blue-600 text-white shadow' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'}">
                ${c.label}
              </button>
            `).join('')}
          </div>

          <div class="space-y-2.5">
            ${items.map(item => `
              <div class="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-900/40 flex items-start justify-between gap-3">
                <div class="space-y-1">
                  <span class="text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase">${esc(item.catLabel)}</span>
                  <p class="text-sm md:text-base font-black text-slate-900 dark:text-white">${esc(item.de)}</p>
                  <p class="text-xs font-bold text-slate-600 dark:text-slate-300">${esc(item.ka)}</p>
                  <p class="text-[11px] text-slate-400 italic">გამოთქმა: [${esc(item.phon)}]</p>
                </div>
                <div class="flex flex-col gap-1.5 shrink-0">
                  <button type="button" onclick="window.DeutschApp.speak('${item.de.replace(/'/g, "\\'")}', this)" class="px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-black shadow">🔊</button>
                  <button type="button" onclick="window.DeutschApp.speakSlow('${item.de.replace(/'/g, "\\'")}', this)" class="px-3 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-bold">🐢</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  function setPhrasebookCat(cat) {
    phrasebookCategory = cat;
    openPhrasebookModal();
  }

  // --- Global Instant Search (Cmd+K / Ctrl+K) ---
  function runGlobalSearch(rawQuery) {
    const q = String(rawQuery || '').trim().toLowerCase();
    if (!q || q.length < 2) return [];
    const results = [];
    const data = global.GERMAN_A1_DATA || {};

    // 1. Lessons & Grammar Sections
    (data.lessons || []).forEach(les => {
      if ((les.title_de || '').toLowerCase().includes(q) || (les.title_ka || '').toLowerCase().includes(q)) {
        results.push({ badge: `Lektion ${les.id}`, title: les.title_ka, sub: les.title_de, action: `window.DeutschApp.closeProModal(); window.DeutschApp.openLesson(${les.id});` });
      }
      (les.grammar_sections || []).forEach(gs => {
        if ((gs.title || '').toLowerCase().includes(q) || (gs.content || '').toLowerCase().includes(q)) {
          results.push({ badge: `გრამატიკა L${les.id}`, title: gs.title, sub: les.title_ka, action: `window.DeutschApp.closeProModal(); window.DeutschApp.openLesson(${les.id});` });
        }
      });
    });

    // 2. Verb Conjugator
    VERB_CONJUGATIONS_DB.forEach(v => {
      if (v.inf.toLowerCase().includes(q) || v.ka.toLowerCase().includes(q) || v.p2.toLowerCase().includes(q)) {
        results.push({ badge: 'ზმნის უღლება', title: `${v.inf} (${v.aux} ${v.p2})`, sub: v.ka, action: `window.DeutschApp.closeProModal(); window.DeutschApp.setTab('grammar'); setTimeout(function(){ window.DeutschProFeatures.selectConjugatorVerb('${v.inf}'); }, 60);` });
      }
    });

    // 3. Dictionary
    (data.dictionary || []).forEach(w => {
      if (results.length >= 24) return;
      if ((w.word || '').toLowerCase().includes(q) || (w.georgian || '').toLowerCase().includes(q)) {
        const full = w.article ? `${w.article} ${w.word}` : w.word;
        results.push({ badge: 'ლექსიკონი', title: full, sub: w.georgian, speak: full, action: `window.DeutschApp.speak('${full.replace(/'/g, "\\'")}');` });
      }
    });

    // 4. Survival Phrases
    SURVIVAL_PHRASES.forEach(p => {
      if (p.de.toLowerCase().includes(q) || p.ka.toLowerCase().includes(q)) {
        results.push({ badge: 'სწრაფი ფრაზა', title: p.de, sub: p.ka, action: `window.DeutschApp.speak('${p.de.replace(/'/g, "\\'")}');` });
      }
    });

    return results.slice(0, 20);
  }

  function openGlobalSearchModal() {
    const container = document.getElementById('modal-container');
    if (!container) return;
    const hits = runGlobalSearch(globalSearchQuery);

    container.innerHTML = `
      <div class="modal-overlay animate-fadeIn" onclick="if(event.target===this) window.DeutschApp.closeProModal()">
        <div class="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl max-w-2xl w-full p-6 shadow-2xl relative animate-popIn max-h-[88vh] flex flex-col gap-4">
          <div class="flex items-center gap-3 border-b border-slate-200 dark:border-slate-700 pb-3">
            <span class="text-xl">🔍</span>
            <input id="global-search-input" type="text" value="${esc(globalSearchQuery)}" oninput="window.DeutschProFeatures.onGlobalSearchInput(this.value)" placeholder="მოძებნეთ სიტყვა, გრამატიკის წესი, ზმნა ან ფრაზა... (Cmd+K)" class="flex-1 bg-transparent text-sm md:text-base font-bold text-slate-900 dark:text-white focus:outline-none">
            <button onclick="window.DeutschApp.closeProModal()" class="text-slate-400 hover:text-slate-600 text-base px-2">✕</button>
          </div>
          <div id="global-search-results" class="overflow-y-auto space-y-2 max-h-[60vh]">
            ${renderGlobalSearchResultsInner(hits)}
          </div>
        </div>
      </div>
    `;
    const inp = document.getElementById('global-search-input');
    if (inp) inp.focus();
  }

  function renderGlobalSearchResultsInner(hits) {
    if (!globalSearchQuery || globalSearchQuery.trim().length < 2) {
      return `<p class="text-xs text-slate-400 text-center py-6">აკრიფეთ მინიმუმ 2 სიმბოლო (მაგ: <strong>Akkusativ</strong>, <strong>fahren</strong>, <strong>ექიმი</strong>, <strong>Bahnhof</strong>)...</p>`;
    }
    if (hits.length === 0) {
      return `<p class="text-xs text-slate-400 text-center py-6">შედეგი ვერ მოიძებნა.</p>`;
    }
    return hits.map(h => `
      <button type="button" onclick="${h.action}" class="w-full text-left p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-blue-500 bg-slate-50/60 dark:bg-slate-900/40 flex items-center justify-between gap-3 transition">
        <div>
          <span class="inline-block px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 text-[10px] font-black mb-1">${esc(h.badge)}</span>
          <p class="text-xs md:text-sm font-black text-slate-900 dark:text-white">${esc(h.title)}</p>
          <p class="text-xs text-slate-500">${esc(h.sub)}</p>
        </div>
        <span class="text-xs font-black text-blue-600 shrink-0">${h.speak ? '🔊' : '→'}</span>
      </button>
    `).join('');
  }

  function onGlobalSearchInput(val) {
    globalSearchQuery = val;
    const box = document.getElementById('global-search-results');
    if (box) box.innerHTML = renderGlobalSearchResultsInner(runGlobalSearch(val));
  }

  if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && String(e.key).toLowerCase() === 'k') {
        e.preventDefault();
        openGlobalSearchModal();
      }
    });
  }

  // --- Hands-Free Audio-Kurs / Commute Mode ---
  function getAudioCourseDeck() {
    const dict = (global.GERMAN_A1_DATA && global.GERMAN_A1_DATA.dictionary) || [];
    if (audioCourseLesson === 'all') return dict;
    const lid = Number(audioCourseLesson) || 1;
    return dict.filter(w => w.lesson_id === lid);
  }

  function stopAudioCourse() {
    audioCoursePlaying = false;
    audioCoursePhase = 'idle';
    if (audioCourseTimer) {
      clearTimeout(audioCourseTimer);
      audioCourseTimer = null;
    }
  }

  function openAudioCourseModal() {
    const container = document.getElementById('modal-container');
    if (!container) return;
    const deck = getAudioCourseDeck();
    const cur = deck[audioCourseIndex % Math.max(1, deck.length)] || { word: 'Hallo', georgian: 'გამარჯობა', example_de: 'Hallo, wie geht es dir?' };
    const fullWord = cur.article ? `${cur.article} ${cur.word}` : cur.word;
    const phaseLabels = {
      idle: 'მზადაა გასაშვებად',
      word: '🔊 1/3 • სიტყვის მოსმენა...',
      shadow: '🗣️ 2/3 • გაიმეორეთ ხმამაღლა!',
      example: '📖 3/3 • მაგალითი კონტექსტში...'
    };

    container.innerHTML = `
      <div class="modal-overlay animate-fadeIn" onclick="if(event.target===this){ window.DeutschProFeatures.stopAudioCourse(); window.DeutschApp.closeProModal(); }">
        <div class="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white border border-indigo-500/30 rounded-3xl max-w-lg w-full p-6 md:p-8 shadow-2xl relative animate-popIn text-center space-y-5">
          <button onclick="window.DeutschProFeatures.stopAudioCourse(); window.DeutschApp.closeProModal();" class="absolute top-5 right-5 text-slate-400 hover:text-white text-lg">✕</button>

          <div>
            <span class="inline-block px-3 py-1 bg-indigo-500/30 text-indigo-200 rounded-full text-[11px] font-black uppercase">
              🎧 Hands-Free აუდიო-კურსი (გზაში სასწავლი)
            </span>
            <p class="text-xs text-slate-300 mt-1">ავტომატური ციკლი ეკრანზე შეხების გარეშე: სიტყვა → პაუზა გამეორებისთვის → მაგალითი</p>
          </div>

          <div class="flex items-center justify-center gap-2">
            <select onchange="window.DeutschProFeatures.setAudioCourseLesson(this.value)" class="px-3.5 py-2 rounded-xl bg-white/10 border border-white/20 text-white text-xs font-bold">
              ${((global.GERMAN_A1_DATA && global.GERMAN_A1_DATA.lessons) || []).map(l => `
                <option value="${l.id}" class="text-slate-900" ${String(audioCourseLesson) === String(l.id) ? 'selected' : ''}>Lektion ${l.id}: ${esc(l.title_ka)}</option>
              `).join('')}
              <option value="all" class="text-slate-900" ${audioCourseLesson === 'all' ? 'selected' : ''}>ყველა სიტყვა (734)</option>
            </select>
            <span class="text-xs font-bold text-indigo-300">${(audioCourseIndex % Math.max(1, deck.length)) + 1} / ${deck.length}</span>
          </div>

          <div class="p-6 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 space-y-2">
            <span class="text-xs font-black text-amber-300 block">${esc(phaseLabels[audioCoursePhase] || phaseLabels.idle)}</span>
            <h3 class="text-3xl font-black">${esc(fullWord)}</h3>
            <p class="text-base font-bold text-indigo-200">${esc(cur.georgian)}</p>
            ${cur.example_de ? `<p class="text-xs text-slate-300 italic pt-2 border-t border-white/10">„${esc(cur.example_de)}“</p>` : ''}
          </div>

          <div class="flex items-center justify-center gap-3">
            <button type="button" onclick="window.DeutschProFeatures.prevAudioCourseItem()" class="px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-xs font-black">⏮ წინა</button>
            <button type="button" onclick="window.DeutschProFeatures.toggleAudioCourse()" class="px-7 py-3.5 rounded-2xl ${audioCoursePlaying ? 'bg-amber-500 text-slate-950' : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'} font-black text-xs shadow-lg transition">
              ${audioCoursePlaying ? '⏸ პაუზა' : '▶ ავტო-გაშვება'}
            </button>
            <button type="button" onclick="window.DeutschProFeatures.nextAudioCourseItem()" class="px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-xs font-black">შემდეგი ⏭</button>
          </div>
        </div>
      </div>
    `;
  }

  function runAudioCourseStep() {
    if (!audioCoursePlaying) return;
    const deck = getAudioCourseDeck();
    if (deck.length === 0) return;
    const cur = deck[audioCourseIndex % deck.length];
    const fullWord = cur.article ? `${cur.article} ${cur.word}` : cur.word;

    audioCoursePhase = 'word';
    openAudioCourseModal();

    if (global.DeutschApp && global.DeutschApp.speak) {
      global.DeutschApp.speak(fullWord, null, () => {
        if (!audioCoursePlaying) return;
        audioCoursePhase = 'shadow';
        openAudioCourseModal();
        audioCourseTimer = setTimeout(() => {
          if (!audioCoursePlaying) return;
          if (cur.example_de) {
            audioCoursePhase = 'example';
            openAudioCourseModal();
            global.DeutschApp.speak(cur.example_de, null, () => {
              if (!audioCoursePlaying) return;
              audioCourseTimer = setTimeout(() => {
                if (!audioCoursePlaying) return;
                audioCourseIndex = (audioCourseIndex + 1) % deck.length;
                runAudioCourseStep();
              }, 900);
            });
          } else {
            audioCourseIndex = (audioCourseIndex + 1) % deck.length;
            runAudioCourseStep();
          }
        }, 2200);
      });
    }
  }

  function toggleAudioCourse() {
    if (audioCoursePlaying) {
      stopAudioCourse();
      openAudioCourseModal();
    } else {
      audioCoursePlaying = true;
      runAudioCourseStep();
    }
  }

  function setAudioCourseLesson(val) {
    stopAudioCourse();
    audioCourseLesson = val;
    audioCourseIndex = 0;
    openAudioCourseModal();
  }

  function nextAudioCourseItem() {
    const wasPlaying = audioCoursePlaying;
    stopAudioCourse();
    const deck = getAudioCourseDeck();
    audioCourseIndex = (audioCourseIndex + 1) % Math.max(1, deck.length);
    if (wasPlaying) {
      audioCoursePlaying = true;
      runAudioCourseStep();
    } else {
      openAudioCourseModal();
    }
  }

  function prevAudioCourseItem() {
    const wasPlaying = audioCoursePlaying;
    stopAudioCourse();
    const deck = getAudioCourseDeck();
    audioCourseIndex = (audioCourseIndex - 1 + Math.max(1, deck.length)) % Math.max(1, deck.length);
    if (wasPlaying) {
      audioCoursePlaying = true;
      runAudioCourseStep();
    } else {
      openAudioCourseModal();
    }
  }

  // --- Roleplay Free-Reply Evaluator (Type or Speak Your Own German Response) ---
  function onRoleplayFreeInput(val) {
    roleplayFreeText = val;
  }

  function getRoleplayFreeText() {
    return roleplayFreeText;
  }

  function clearRoleplayFreeText() {
    roleplayFreeText = '';
  }

  function evaluateFreeRoleplayReply(userText, curStep) {
    const raw = String(userText || '').trim();
    if (raw.length < 3 || /[ა-ჰа-яё]/i.test(raw)) {
      return { valid: false, error: 'გთხოვთ ჩაწეროთ თქვენი პასუხი გერმანულად (ლათინური ასოებით).' };
    }
    const userTokens = foldGermanUmlauts(raw).split(/\s+/).filter(Boolean);
    if (userTokens.length < 2) {
      return { valid: false, error: 'გთხოვთ უპასუხოთ სრული გერმანული ფრაზით (მინ. 2 სიტყვა).' };
    }

    // Compare against the high-scoring reference options for this turn
    let bestOpt = null;
    let bestOverlap = -1;
    (curStep.options || []).forEach(opt => {
      if ((opt.points || 0) >= 6) {
        const optTokens = foldGermanUmlauts(opt.text_de).split(/\s+/).filter(w => w.length >= 2);
        let hits = 0;
        optTokens.forEach(ot => {
          if (userTokens.some(ut => ut === ot || (ut.length >= 4 && ot.startsWith(ut.slice(0, 4))))) {
            hits += 1;
          }
        });
        const ratio = hits / Math.max(1, optTokens.length);
        if (ratio > bestOverlap) {
          bestOverlap = ratio;
          bestOpt = opt;
        }
      }
    });

    const politeBonus = /\b(bitte|danke|gern|gerne|möchte|moechte|hätte|haette|können|koennen|entschuldigung|guten)\b/i.test(raw) ? 2 : 0;
    let pts = Math.min(10, Math.max(5, Math.round(bestOverlap * 9) + politeBonus));
    if (bestOverlap < 0.18 && politeBonus === 0) pts = 4;

    const modelDe = bestOpt ? bestOpt.text_de : ((curStep.options && curStep.options[0] && curStep.options[0].text_de) || '');
    const feedback = pts >= 8
      ? `შესანიშნავი თავისუფალი პასუხია! ეტალონური ვარიანტი: „${modelDe}“`
      : `პასუხი მიღებულია (${pts}/10). შეადარეთ ბუნებრივ გერმანულ ვარიანტს: „${modelDe}“`;

    return {
      valid: true,
      chosenObj: {
        text_de: raw,
        text_ka: 'თქვენი თავისუფალი პასუხი',
        points: pts,
        feedback_ka: feedback
      }
    };
  }

  function dictateRoleplayReply() {
    const SpeechRec = global.SpeechRecognition || global.webkitSpeechRecognition;
    if (!SpeechRec) {
      if (global.DeutschApp && global.DeutschApp.showToast) {
        global.DeutschApp.showToast('მიკროფონით კარნახი ხელმისაწვდომია Chrome / Safari-ში.');
      }
      return;
    }
    try {
      const rec = new SpeechRec();
      rec.lang = 'de-DE';
      rec.interimResults = false;
      if (global.DeutschApp && global.DeutschApp.showToast) global.DeutschApp.showToast('🎙️ წარმოთქვით თქვენი პასუხი გერმანულად...');
      rec.onresult = (ev) => {
        const txt = (ev.results[0] && ev.results[0][0]) ? ev.results[0][0].transcript : '';
        if (txt) {
          roleplayFreeText = txt;
          const inp = document.getElementById('roleplay-free-input');
          if (inp) inp.value = txt;
        }
      };
      rec.start();
    } catch (e) {}
  }

  // --- Exam Timer & Shuffle ---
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
        if (global.DeutschApp && global.DeutschApp.submitExam) global.DeutschApp.submitExam();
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
    if (el) el.textContent = (examTimerRunning ? '⏸️ ' : '▶️ ') + formatExamTimer();
  }

  function shuffleExamOrder() {
    const qs = (global.GERMAN_A1_DATA && global.GERMAN_A1_DATA.final_exam_questions) || [];
    examShuffledIds = qs.map(q => q.id).sort(() => Math.random() - 0.5);
    resetExamTimer();
    if (global.DeutschApp && global.DeutschApp.setTab) global.DeutschApp.setTab('exam');
  }

  function orderExamQuestions(questions) {
    if (!examShuffledIds || examShuffledIds.length === 0) return questions;
    const rank = new Map(examShuffledIds.map((id, idx) => [id, idx]));
    return [...questions].sort((a, b) => (rank.get(a.id) ?? 999) - (rank.get(b.id) ?? 999));
  }

  // --- Weakness Radar & Reminders ---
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
    mistakes.forEach(m => { const cat = m.category || 'სხვა'; counts[cat] = (counts[cat] || 0) + 1; });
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
      if (Notification.permission === 'granted') granted = true;
      else if (Notification.permission !== 'denied') {
        const perm = await Notification.requestPermission();
        granted = (perm === 'granted');
      }
    }
    try { global.localStorage.setItem(REMINDER_KEY, JSON.stringify({ enabled: true, time: chosenTime, permission: granted })); } catch (e) {}
    if (granted && typeof Notification !== 'undefined') {
      try { new Notification('🇩🇪 Deutsch A1 შეხსენება ჩაირთო!', { body: `ყოველდღიური სწავლის დრო: ${chosenTime}.` }); } catch (e) {}
    }
    if (global.DeutschApp) {
      global.DeutschApp.showToast(`🔔 სწავლის შეხსენება დაყენდა (${chosenTime})!`);
      global.DeutschApp.setTab('profile');
    }
  }

  global.DeutschProFeatures = {
    VERB_CONJUGATIONS_DB,
    SURVIVAL_PHRASES,
    foldGermanUmlauts,
    isGermanEquivalent,
    openPlacementModal,
    setPlacementGoal,
    selectPlacementAns,
    submitPlacement,
    renderInteractiveStoryText,
    inspectWord,
    renderVerbConjugatorHtml,
    onConjugatorSearch,
    selectConjugatorVerb,
    openPhrasebookModal,
    setPhrasebookCat,
    openGlobalSearchModal,
    onGlobalSearchInput,
    runGlobalSearch,
    openAudioCourseModal,
    toggleAudioCourse,
    stopAudioCourse,
    setAudioCourseLesson,
    nextAudioCourseItem,
    prevAudioCourseItem,
    onRoleplayFreeInput,
    getRoleplayFreeText,
    clearRoleplayFreeText,
    evaluateFreeRoleplayReply,
    dictateRoleplayReply,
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
