# Die Deutsche Akademie — Band II (CEFR A2) Curriculum & Engineering Blueprint

> **Purpose:** Ready-to-execute roadmap for building **Deutsch A2 (`A2.1 + A2.2`)** on top of the existing `Die Deutsche Akademie` platform without rewriting core application logic.

---

## 1. Engine Reuse & Technical Architecture (~12% Code, ~88% Content & Audio)

### Reusable Existing Subsystems (Zero Rewrite)
- **Web Audio Studio Pipeline (`js/app.js`):** Warmth-EQ `-2.5 dB` `AudioBuffer` player + Safari Service Worker bypass + `VivienneMultilingualNeural` (female) & `RemyMultilingualNeural` (male) manifest lookup.
- **SM-2 Spaced Repetition & Flashcard Active Write Mode:** Automatically schedules any lexicon array.
- **Cloud Sync (`js/cloud_sync.js`) & Monetization (`js/monetization.js`):** Dual `localStorage` + `IndexedDB` persistence and `5 ₾ / თვეში` PRO license unlock.
- **Editorial Design System (`css/style.css`):** *DIE ZEIT / Suhrkamp / Dieter Rams* parchment-and-ink aesthetic.

### Minimal Structural Additions Required (~150–200 LOC)
1. **Header Band Switcher (`Band I • A1` ↔ `Band II • A2`):**
   - Lazy-loads `js/data_a2.js` and `js/audio_manifest_a2.js` on demand so initial A1 load time stays instantaneous.
2. **Isolated State Namespace:**
   - Stores A2 progress in `deutsch_a2_state_v1` while sharing global streak, XP ledger, and PRO subscription status.
3. **4 New A2-Specific Trainer Modes:**
   - `Nebensatz-Satzbau` (verb-to-end transformation drill: *weil, dass, wenn, obwohl, als*).
   - `Wechselpräpositionen` (*Wo? Dativ* vs. *Wohin? Akkusativ* spatial matrix).
   - `Adjektivdeklination` (endings after *der/die/das*, *ein/mein*, and zero article).
   - `Verben mit Präpositionen` (*warten auf + Akk*, *helfen bei + Dat*, *worauf? / darauf!*).

---

## 2. Complete 12-Lesson A2 Syllabus (Lektionen 11–22 • 720 New Words)

Aligned with **Goethe-Zertifikat A2**, *Schritte International Neu 3 & 4 (A2.1/A2.2)*, and *Menschen A2*, explained in clear Georgian.

### Teilband A2.1 (Lektionen 11–16 • 360 Words)

| Lesson | Title (DE / KA) | Core Vocabulary (~60 words/lesson) | Grammar Modules |
| :--- | :--- | :--- | :--- |
| **L11** | **Lebenslauf, Familie & Kindheit**<br>ბიოგრაფია, ოჯახი და ბავშვობა | Lebensereignisse, Ausbildung, Erinnerung, Generationen | 1. `Perfekt` review (`haben` vs `sein`)<br>2. `Präteritum` of `sein`, `haben` & modals (`musste, konnte, wollte, durfte`)<br>3. Possessive articles in `Dativ` |
| **L12** | **Wohnen, Umzug & Nachbarschaft**<br>საცხოვრებელი, გადასვლა და მეზობლები | Möbel, Etagen, Mietvertrag, Hausordnung, Renovierung | 1. `Wechselpräpositionen` (*in, an, auf, über, unter, vor, hinter, neben, zwischen*)<br>2. Position vs. Direction: *stehen/stellen, liegen/legen, sitzen/setzen, hängen* |
| **L13** | **Essen, Esskultur & Restaurant**<br>კვების კულტურა, რეცეპტები და რესტორანი | Zutaten, Geschirr, Bestellung, Trinkgeld, Ernährung | 1. Causal subordinate clauses with `weil` (verb-final)<br>2. Complement clauses with `dass`<br>3. Conditional/temporal `wenn` |
| **L14** | **Arbeitswelt, Büro & Telefonate**<br>სამუშაო გარემო, ოფისი და სატელეფონო ეტიკეტი | Abteilung, Besprechung, Kollegium, Krankmeldung, Schicht | 1. Reflexive verbs (`sich freuen, sich ärgern, sich beeilen, sich treffen`)<br>2. Polite requests & wishes with `Konjunktiv II` (`könnte, würde, hätte, wäre`) |
| **L15** | **Sport, Fitness & Gesundheitssystem**<br>სპორტი, ჯანსაღი ცხოვრება და დაზღვევა | Krankenkasse, Überweisung, Symptome, Entspannung, Training | 1. Verbs with fixed prepositions (*achten auf, sprechen mit, träumen von*)<br>2. `Pronominaladverbien` (*Worauf? — Darauf! / Auf wen?*)<br>3. Advice with `sollte / sollten` |
| **L16** | **Schule, Studium & Weiterbildung**<br>სკოლა, უნივერსიტეტი და კვალიფიკაცია | Schulsystem, Zeugnis, Praktikum, Stipendium, Bewerbung | 1. Connectors with inversion: `deshalb, trotzdem, dann, danach`<br>2. Modal verbs in full `Präteritum` narrative |

### Teilband A2.2 (Lektionen 17–22 • 360 Words)

| Lesson | Title (DE / KA) | Core Vocabulary (~60 words/lesson) | Grammar Modules |
| :--- | :--- | :--- | :--- |
| **L17** | **Feste, Geschenke & Traditionen**<br>დღესასწაულები, საჩუქრები და ტრადიციები | Einladung, Hochzeit, Feiertage, Glückwünsche, Überraschung | 1. Double-object order (`Dativ` before `Akkusativ` + pronoun shifts: *Ich gebe es ihm*)<br>2. `Adjektivdeklination` after indefinite/possessive articles (*ein neuer Tisch*) |
| **L18** | **Medien, Online-Welt & Bankkonto**<br>მედია, ონლაინ-შოპინგი და საბანკო ანგარიში | Girokonto, Überweisung, Passwort, Lieferung, Reklamation | 1. `Komparativ & Superlativ` (*schnell – schneller – am schnellsten*, `als` vs `genauso ... wie`)<br>2. `Adjektivdeklination` after definite articles (*der neue Laptop*) |
| **L19** | **Reisen, Mobilität & Wetter**<br>მოგზაურობა, მატარებელი და კლიმატი | Fahrplan, Umsteigen, Durchsage, Unterkunft, Landschaft | 1. Indirect questions (*Können Sie mir sagen, wann ...? / ob ...?*)<br>2. Past narrative: `als` (one-time past) vs `wenn` (repeated) |
| **L20** | **Behörden, Anmeldung & Alltag in D-A-CH**<br>უწყებები, რეგისტრაცია და საბუთები | Ausländerbehörde, Meldebescheinigung, Formular, Gebühr, Frist | 1. Infinitive purpose clauses (`um ... zu` vs `damit`)<br>2. Process passive intro (`Das Formular wird unterschrieben`) + `lassen` |
| **L21** | **Kultur, Musik, Kino & Stadtleben**<br>კულტურა, კინო, თეატრი და ქალაქი | Ausstellung, Konzert, Veranstaltung, Eintrittskarte, Kritik | 1. Relative clauses (`Relativsätze` in Nominativ, Akkusativ & Dativ)<br>2. Prepositions of time (*während, seit, vor, nach, bis, ab*) |
| **L22** | **Zukunftspläne, Berufskarriere & Prüfung A2**<br>მომავლის გეგმები, კარიერა და A2 გამოცდა | Vorstellungsgespräch, Lebensziel, Vertrag, Gehalt, Erfolg | 1. `Futur I` (`werden + Infinitiv`)<br>2. Concession clauses with `obwohl`<br>3. Full CEFR A2 Grammar Synthesis |

---

## 3. Official Goethe-Zertifikat A2 Exam Simulator Specification

| Module | Structure | Question Count / Format |
| :--- | :--- | :--- |
| **1. Hören (Listening)** | Teil 1 (Radio/Phone notes), Teil 2 (Dialogue matching), Teil 3 (Conversations), Teil 4 (Interview) | 8 Studio Multi-Speaker Audio Tasks (`Vivienne` + `Remy`) |
| **2. Lesen (Reading)** | Teil 1 (Magazine article), Teil 2 (Info board), Teil 3 (E-mail), Teil 4 (Classified ads matching) | 10 Authentic Reading & Comprehension Tasks |
| **3. Satzbau & Grammatik** | Subordinate clauses (`weil/dass/wenn/obwohl`), `Adjektivdeklination`, `Relativsätze`, `Konjunktiv II` | 8 Syntax & Morphology Tasks |
| **4. Schreiben (Writing)** | **Teil 1:** Short SMS/WhatsApp message (20–30 words, 3 bullet points)<br>**Teil 2:** Semi-formal E-Mail to employer/landlord (30–40 words, 3 bullet points) | 4 Guided Writing Rubrics + Anti-Spam Validator |
| **5. Sprechen (Oral Studio)** | **Teil 1:** *Fragen zur Person* (4 question cards)<br>**Teil 2:** *Von sich erzählen* (Structured 1-minute monologue card with 4 sub-prompts)<br>**Teil 3:** *Gemeinsam etwas planen* (Interactive appointment/event negotiation simulator) | Interactive 3-Part Oral Studio + Georgian Visa/Ausbildung B1-Bridge |
