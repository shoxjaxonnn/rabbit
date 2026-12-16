# Dizayn: "Tasdiq" — ta'limdagi yashirin bilim tafovutini aniqlash va tekshirish platformasi

Sana: 2026-12-16 · Hakaton: Qo'qon universiteti Andijon filiali (tezkor, 1 kun)
Ish nomi "Tasdiq" — builder/jamoa o'zgartirishi mumkin.

## 1. Maqsad va sabab

Rasmiy topshiriq: *"Talabaning faqat qancha ball olganini emas, aslida nimani bilishi,
nimani bilmasligi va qanday rivojlanishi kerakligini aniqlash."*

Hakam bilan suhbatdan: asosiy og'riq — **qobiliyatli talaba qolib ketadi** va akademik
ko'rsatkichi tushadi; yoki aksincha, baho bilimdan yuqori bo'ladi. Hozir buni hech kim
o'z vaqtida ko'rmaydi.

Bizning yechim ikki qadamli:
1. **Hisoblash** — HEMIS baholari, davomat va topshiriqlardan har bir talaba uchun
   "hisoblangan ball" va **tafovut signali** doim hisoblanib turadi.
2. **Tekshirish** — o'qituvchi yoki dekanat shubhali talabaga **AI diagnostik intervyu**
   tayinlaydi. AI har mavzu bo'yicha matnli savol beradi, talaba **ovozda** javob beradi.
   Natija — **"Tasdiqlangan o'zlashtirish"**: rubrika, talaba gapidan iqtiboslar,
   ildiz bo'shliqlar va HEMIS bahosi bilan farq nima sababdan ekanligi tushuntirilgan holda.

Boshqa jamoalar raqamlarni *tahlil qiladi*; biz bilimni *tekshiramiz*.

Ustunligimiz: **ishlaydigan MVP + UX** (baholashda sifat 30%, dizayn 20%, demo 25%).

## 2. Foydalanuvchilar

| Rol | Asosiy ehtiyoj | Ustuvorlik |
|---|---|---|
| Dekanat xodimi | Butun fakultet bo'yicha tafovutli talabalarni ko'rish, diagnostika tayinlash, guruh manzarasi | **1-darajali** |
| O'qituvchi | O'z fani/guruhi bo'yicha xuddi shu + sillabus yuklash | **1-darajali** |
| Talaba | Tayinlangan diagnostikadan o'tish; o'zi xohlasa mashq intervyu; o'z natijalari va reja | 2-darajali |

## 3. Maqsadlar, chegaralar, anti-maqsadlar

**Maqsadlar (MVP)**
- Tafovutli talabalar ro'yxati va 2×2 tafovut xaritasi (HEMIS bahosi × tasdiqlangan/hisoblangan bilim).
- O'qituvchi/dekanat bir bosishda diagnostika tayinlaydi.
- Ovozli, moslashuvchan diagnostik intervyu (bilmasa — oldingi mavzuga tushadi).
- Natija: mavzular bo'yicha o'zlashtirish, **nazariya va amaliyot alohida**, ildiz bo'shliq,
  HEMIS bilan farq izohi, shaxsiy rivojlanish rejasi.
- Guruh issiqlik xaritasi (talaba × mavzu).
- Talaba portali: mashq intervyu (rasmiy ballga ta'sir qilmaydi) va o'z natijalari.
- Sillabus yuklash → AI mavzular zanjiri va savollarni taklif qiladi → o'qituvchi tasdiqlaydi.

**Chegaralar (qilinmaydi)**
- Haqiqiy HEMIS API ulanishi (adapter interfeysi bor, demoda mock ma'lumot).
- AI ovozda o'qib berishi (TTS) — **yo'q**, savollar faqat matnda.
- Real-time ovozli suhbat agenti.
- Haqiqiy autentifikatsiya/xavfsizlik (demo login yetarli).
- Mobil ilova, ko'p tillilik.

**Anti-maqsadlar (texnik ishlasa ham muvaffaqiyatsizlik)**
- Tizim **o'qituvchi bahosini "yolg'on" deb e'lon qilsa**. Atama doim "Tasdiqlangan o'zlashtirish",
  "haqqoniy ball" emas; tizim bahoni bekor qilmaydi, to'ldiradi.
- Talaba mashq natijasi o'qituvchiga ko'rinib, mashq bosimga aylansa.
- Hakam oldida demo internet/mikrofon tufayli to'xtab qolsa. (Claude va VoiceLab onlayn —
  zal internetiga bog'liqmiz; zaxira: seed'dagi tugallangan diagnostika, matnli javob.)
- 20 ta yarim tayyor sahifa — bitta silliq hikoya o'rniga.

## 4. Cheklovlar

- **Vaqt:** MVP soat 14:00 gacha (~3 soat ish), 14:00–15:00 taqdimot.
- **Stek (jamoa qarori):** React + TypeScript (frontend), Express.js (backend), PostgreSQL (DB).
- **AI:** Claude API, kalit `.env` → `CLAUDE_LLM_API`. Model `claude-opus-5-5`,
  `@anthropic-ai/sdk`, JSON javoblar uchun structured outputs (`output_config.format`).
- **STT:** VoiceLab (Aisha) API, kalit `.env` → `VOICELAB_API`. Manzil `https://back.aisha.group`,
  sarlavha `X-Api-Key`. STT **asinxron**: audio yuborish → holat so'rash → matn olish.
  Aniq endpoint va formatlar qurilishdan oldin rasmiy hujjatdan tekshiriladi.
- Kalitlar faqat backendda; frontendga hech qachon chiqmaydi.
- UI tili: o'zbek (lotin).
- Hakaton qoidasi: oldindan yozilgan kod ishlatish ruxsati noaniq → **yangi, toza repo**.
  baholAI faqat g'oya/namuna manbai.

## 5. Ko'rib chiqilgan yondashuvlar

**Intervyu oqimi**
- **A) Navbatma-navbat (TANLANDI).** Savol matnda → talaba 🎙 bosib gapiradi → STT → matn ekranda →
  Claude baholaydi va keyingi savolni tanlaydi. Ishonchli, asinxron STT'ga mos. Pauzani
  "AI tahlil qilmoqda…" holati yopadi.
- B) Real-time ovozli agent — 3 soatda xavfli, rubrika/moslashuv nazorati qiyin. Rad etildi.
- C) Faqat matn — ovozdagi "wow" yo'qoladi. Rad etildi; A ichida zaxira sifatida qoladi.

**Mavzular va savollar manbai**
- **C) Ikkalasi (TANLANDI):** demo uchun 1 fan oldindan tayyor (ishonchli asosiy ssenariy) +
  sillabus yuklash orqali AI generatsiya (hakam o'zi sinab ko'rishi uchun).
- A) faqat AI generatsiya — xato zanjir xavfi. B) faqat qo'lda — "bitta fanga ishlaydi" taassuroti.

## 6. Asosiy tushunchalar

### 6.1 Hisoblangan ball va tafovut signali (qoidaga asoslangan, AI'siz, tushuntiriladigan)

Har talaba × fan uchun HEMIS-ga o'xshash ma'lumot: joriy nazorat (JN), oraliq nazorat (ON),
yakuniy nazorat (YN), topshiriqlar (o'z vaqtida/kech, ball), davomat, haftalik dinamika.

Signal turlari (har biri sabab matni bilan):
1. **Komponentlar nomuvofiqligi** — JN yuqori, YN past (yoki aksincha): katta farq.
2. **Pasayish trendi** — oxirgi 3–4 haftada baholar/davomat keskin tushgan, avval yuqori edi.
3. **Davomat ↔ baho nomuvofiqligi** — davomat juda past, baho yuqori (yoki aksincha).
4. **Notekis profil** — bitta fan klasterida juda kuchli, qolganida past.
5. **Baholovchi chetlanishi** — bir o'qituvchi bergan baholar guruh/fakultet o'rtachasidan keskin farq qiladi.

Chiqish: `hisoblangan_ball` (0–100), `tafovut` (HEMIS − hisoblangan), `tafovut_turi`:
- **Shishirilgan** — HEMIS yuqori, belgilar past bilimni ko'rsatadi.
- **Yashirin salohiyat** — HEMIS past, belgilar yuqori qobiliyatni ko'rsatadi.
- **Pasaymoqda** — kuchli talaba, trend pastga.
- **Barqaror** — signal yo'q.

Har bir signal UI'da "nega" degan izoh bilan ko'rsatiladi (masalan: *"JN 92, YN 54 — 38 ball farq"*).
Hisob doim (ma'lumot o'zgarganda / sahifa yuklanganda) qayta hisoblanadi.

### 6.2 Diagnostika turlari

| | Rasmiy diagnostika | Mashq |
|---|---|---|
| Kim boshlaydi | Faqat o'qituvchi yoki dekanat tayinlaydi | Talabaning o'zi |
| Natija kimga ko'rinadi | O'qituvchi, dekanat, talaba | Faqat talaba (o'zi ulashsa — o'qituvchi) |
| Tasdiqlangan o'zlashtirishga ta'siri | **Ha** | Yo'q |
| Mexanizm | Bir xil intervyu dvigateli, faqat `type` belgisi farq qiladi | |

### 6.3 Mavzular grafi

Fan → mavzular; har mavzuda `oldingi_mavzular` (prerequisite) ro'yxati. Moslashuvchan intervyu
shu graf bo'yicha pastga tushadi. Har mavzu uchun savollar ikki turda: **nazariya**
("X nima, nega?") va **amaliyot** ("Mana vaziyat, qanday hal qilasiz?").

## 7. Intervyu dvigateli

1. Diagnostika tayinlanadi: talaba, fan, (ixtiyoriy) mavzular. Bo'sh bo'lsa — fanning asosiy mavzulari.
2. Talaba sahifani ochadi, qisqa yo'riqnoma va mikrofon tekshiruvi.
3. Har navbat:
   - Ekranda savol matni + mavzu + tur (nazariya/amaliyot).
   - Talaba 🎙 bosib turib gapiradi (brauzer `MediaRecorder`), qo'yib yuboradi.
   - Audio backendga → VoiceLab STT → transkript ekranda ko'rsatiladi.
   - Transkript + savol + mavzu + rubrika Claude'ga → JSON javob:
     - har mezon bo'yicha ball (0–4) va **talaba gapidan aniq iqtibos**;
     - mavzu bo'yicha hukm: `o'zlashtirgan | qisman | o'zlashtirmagan`;
     - keyingi harakat: `qiyinroq` / `oldingi_mavzuga_tush(mavzu_id)` / `keyingi_mavzu` / `tugatish`.
4. To'xtash: 6–8 savol yoki ~10 daqiqa yoki Claude `tugatish` desa.
5. Yakuniy Claude chaqiruvi: natija hisoboti (6-band).

**Rubrika (4 mezon, har biri 0–4):** to'g'rilik · chuqurlik (nega/qanday) · qo'llay olish ·
mustaqil fikrlash (yodlangan emas, o'z so'zi bilan).

**Matnli zaxira:** mikrofon/STT ishlamasa, talaba yozib javob beradi. Rasmiy diagnostikada
bunday javob natijada "matnda javob berilgan" deb belgilanadi.

## 8. Natija (rasmiy diagnostika hisoboti)

- Har mavzu bo'yicha o'zlashtirish (rang: yashil/sariq/qizil), **nazariya va amaliyot alohida ball**.
- **Ildiz bo'shliq(lar)**: "integral tushunilmagan, sabab — hosila mavzusi".
- **HEMIS bilan solishtirish**: HEMIS bahosi vs tasdiqlangan o'zlashtirish + Claude yozgan qisqa izoh
  nega farq bor (signallar + intervyu dalillari asosida), neytral ohangda.
- Rubrika jadvali va iqtiboslar (dalil).
- **Shaxsiy reja**: har bo'shliq uchun 2–3 aniq qadam.
- Natija talaba profilidagi tarixga yoziladi; qayta diagnostikada o'sish ko'rinadi.

## 8a. Xodim uchun AI yordamchi (dekanat/o'qituvchi paneli)

Maqsad: AI faqat talaba intervyusida emas, **xodim panelida ham** ishlaydi. Xodim qiynalayotgan
talaba uchun individual reja tuzdiradi.

- **Qayerda:** talaba profilida o'ng tomonda yon panel "AI yordamchi" (va bosh panelda umumiy).
- **Kiritish:** matn yoki **ovoz** (🎙 → VoiceLab STT → matn). Masalan: *"Shu talaba uchun
  individual reja tayyorla"*, *"Nega bu talaba pasaydi?"*, *"2 haftalik qisqa reja kerak"*.
- **Claude'ga beriladigan kontekst:** talabaning HEMIS baholari, signallar va izohlari,
  oxirgi rasmiy diagnostika natijalari (bo'shliqlar, nazariya/amaliyot), **fan sillabusidagi
  mavzular grafi** (nomlari, tartibi, oldingi mavzular), o'qituvchi baholash profili.
- **Reja chiqishi (structured output):** tartiblangan qadamlar ro'yxati, har qadamda:
  - mavzu — **faqat sillabusdagi mavzulardan** (`topic_id` sillabus ro'yxatidan tanlanadi,
    o'ylab topilgan mavzu bo'lmaydi);
  - nega shu mavzu (qaysi bo'shliq yoki qaysi keyingi mavzuni ochadi);
  - qanday o'zlashtirish (usul: nazariya qayta o'qish, amaliy mashq, kurator bilan suhbat…);
  - muddat (hafta) va tekshiruv nuqtasi (masalan, shu mavzu bo'yicha mini-diagnostika).
- **Harakatlar:** xodim rejani tahrirlaydi → [Saqlash] → [Talabaga yuborish]. Yuborilgan reja
  talaba portalida ko'rinadi. Erkin savollarga AI matnli javob beradi (rejaga aylantirish tugmasi bilan).
- **Ma'lumot:** `individual_plans` (id, student_id, subject_id, created_by, steps_json,
  status: draft|sent, yaratilgan), `assistant_messages` (plan/suhbat tarixi — ixtiyoriy).

## 8b. O'qituvchi baholash profili ("baholash uslubi")

Maqsad: har bir o'qituvchi talabalarga **qanday darajada** baho qo'yishini ko'rish
(qattiqqo'l / muvozanatli / yumshoq) va bu ta'sirni talabaning hisoblangan balidan ajratish.
Algoritm (mening qarorim):

1. **Yumshoqlik indeksi (asosiy).** Guruh kuchli bo'lgani uchun baho yuqori bo'lishi mumkin —
   shuning uchun o'qituvchini *o'sha talabalarning boshqa fanlardagi* baholari bilan solishtiramiz:
   `farq = o'qituvchi qo'ygan baho − shu talabaning boshqa o'qituvchilardagi o'rtacha bahosi`.
   O'qituvchining barcha talabalari bo'yicha o'rtacha `farq` = yumshoqlik indeksi.
   Barcha o'qituvchilar orasida z-ball bilan me'yorlanadi.
2. **Subyektiv ↔ obyektiv farq.** O'qituvchi o'zi qo'yadigan JN (joriy nazorat) bilan
   yozma/test YN (yakuniy) o'rtasidagi o'rtacha farq. Katta musbat farq → "JN shishiriladi".
3. **Tarqoqlik.** O'qituvchi baholarining standart chetlanishi. Juda kichik → "hammaga deyarli
   bir xil baho" (baho talabalarni farqlamaydi).
4. **Aniqlik (diagnostikalar to'plangach).** O'qituvchi bahosi bilan tasdiqlangan o'zlashtirish
   o'rtasidagi korrelyatsiya — baho haqiqiy bilimni qanchalik yaxshi bashorat qiladi.

**Tasnif:** z < −1 → **Qattiqqo'l**; −1…+1 → **Muvozanatli**; z > +1 → **Yumshoq**.
Qo'shimcha belgilar: "JN shishiriladi", "Bir xil baho", "Aniqligi past".
**Himoya:** kesishgan ma'lumoti 15 talabadan kam bo'lsa → "Ma'lumot yetarli emas", tasnif berilmaydi.

**Qo'llanilishi:**
- 6.1-dagi 5-signal shu profildan oladi: talabaning bahosi o'qituvchi yumshoqligiga tuzatiladi
  (`tuzatilgan = baho − yumshoqlik_indeksi`), so'ng hisoblangan ballga kiradi.
- Talaba profilida: "Bu fandagi baho yumshoq o'qituvchidan — +8 ball tuzatish" kabi izoh.
- Diagnostika natijasidagi "HEMIS bilan farq izohi" ham buni hisobga oladi.

**Ko'rinish va ohang:** o'qituvchi profillari **faqat dekanatga** ko'rinadi. Atama — "baholash
uslubi", ayblov emas ("yomon o'qituvchi" deyilmaydi). Har tasnif yonida raqamlar va izoh
(nega shunday). Seed'da: 1 qattiqqo'l, 1 yumshoq (JN shishiradigan), qolganlari muvozanatli.

## 9. Ekranlar

1. **Login** — 3 ta bir bosishli demo tugma: Dekanat, O'qituvchi, Talaba.
2. **Dekanat/O'qituvchi bosh paneli**
   - Yuqorida KPI: talabalar soni, tafovutli, diagnostika kutilmoqda, tasdiqlangan.
   - **Tafovutli talabalar ro'yxati** (tur belgisi, HEMIS, hisoblangan, farq, asosiy sabab, [Diagnostika]).
   - **2×2 tafovut xaritasi** (nuqta = talaba; bosilsa profilga o'tadi).
   - Filtr: guruh, fan, tafovut turi.
3. **Talaba profili (xodim ko'rinishi)** — HEMIS komponentlari, signallar va izohlari, trend grafigi,
   diagnostikalar tarixi, [Diagnostika tayinlash].
4. **Guruh issiqlik xaritasi** — talabalar × mavzular, rasmiy diagnostikalar asosida.
5. **Fan va mavzular** — mavzular grafi; [Sillabus yuklash] → AI taklifi → tahrir → tasdiqlash.
6. **Intervyu sahifasi** (talaba) — savol, 🎙 tugma, transkript, "AI tahlil qilmoqda…", progress.
7. **Natija sahifasi** — 8-banddagi hisobot (xodim va talaba bir xil, ohangi talabaga do'stona).
8. **Talaba portali** — tayinlangan diagnostikalar, [Mashq intervyu boshlash], o'z natijalari va
   xodim yuborgan individual reja.
9. **AI yordamchi yon paneli** (talaba profili ichida, 3-ekran) — matn/ovoz kiritish, javob,
   reja kartochkasi (tahrirlash, saqlash, talabaga yuborish).
10. **O'qituvchilar baholash uslubi** (faqat dekanat) — o'qituvchilar ro'yxati: tasnif belgisi,
    yumshoqlik indeksi, JN↔YN farqi, tarqoqlik; bosilsa o'qituvchi tafsiloti va izoh.

## 10. Ma'lumotlar modeli (PostgreSQL)

- `users` (id, ism, rol: dean|teacher|student, group_id?)
- `groups` (id, nomi, fakultet)
- `subjects` (id, nomi, teacher_id)
- `topics` (id, subject_id, nomi, tartib, prerequisite_ids[], tasdiqlangan bool)
- `questions` (id, topic_id, tur: theory|practice, matn, qiyinlik, manba: seed|ai)
- `hemis_grades` (student_id, subject_id, komponent: JN|ON|YN, ball, sana, baholovchi_id)
- `attendance` (student_id, subject_id, sana, holat)
- `submissions` (student_id, subject_id, nomi, ball, muddat, topshirilgan_sana)
- `interviews` (id, student_id, subject_id, type: official|practice, status: assigned|in_progress|done,
  assigned_by?, yaratilgan, tugagan)
- `interview_turns` (id, interview_id, tartib, topic_id, question_text, tur, transkript,
  javob_usuli: voice|text, eval_json)
- `interview_results` (interview_id, topic_scores_json, theory_score, practice_score,
  root_gaps_json, hemis_comparison_text, plan_json)

`hisoblangan_ball` va signallar saqlanmaydi — so'rov paytida hisoblanadi (builder keshlashi mumkin).

## 11. HEMIS adapteri va demo ma'lumot

- `HemisAdapter` interfeysi: `getStudents()`, `getGrades(studentId)`, `getAttendance(...)`, `getSubmissions(...)`.
- MVP'da `MockHemisAdapter` — seed ma'lumotdan o'qiydi. Taqdimotda: "ruxsat berilsa, real API'ga ulanadi".
- **Seed:** 2 guruh × ~25 talaba, 4–5 fan, ~12 hafta ma'lumot. Ataylab qo'yilgan holatlar:
  3 ta shishirilgan, 3 ta yashirin salohiyat, 2 ta pasaymoqda. Ulardan 2 tasi demo "qahramonlari"
  (ism bilan, aniq hikoyasi bilan).
- **Demo fani:** oldindan to'liq tayyorlangan mavzular grafi (8–12 mavzu, prerequisite bilan) va
  har mavzuga nazariya+amaliyot savollari.

## 12. Demo ssenariysi (~5 daqiqa)

1. Dekanat sifatida kirish → panel: "8 ta talabada tafovut". Xaritada ikki burchak.
2. "Yashirin salohiyat" qahramoni: HEMIS 58, signallar → [Diagnostika tayinlash].
3. Talaba sifatida kirish → intervyu → 2–3 savolga **jonli ovozda** javob (moslashuv ko'rinadi:
   bilmagan joyda oldingi mavzuga tushadi).
4. Natija: tasdiqlangan o'zlashtirish, nazariya/amaliyot, ildiz bo'shliq, HEMIS bilan farq izohi, reja.
5. Dekanat profilga qaytadi → AI yordamchiga **ovozda**: "Shu talaba uchun individual reja tayyorla"
   → sillabus mavzulari tartibida reja → [Talabaga yuborish].
6. O'qituvchilar baholash uslubi: "bu fanda baho yumshoq o'qituvchidan — tuzatish +8".
7. Guruh issiqlik xaritasi: "butun guruh X mavzuda qizil → muammo darsda".
8. (Vaqt bo'lsa) Sillabus yuklash → 10 soniyada mavzular grafi.

Zaxira: demo oldidan bitta tugatilgan diagnostika seed'da bo'ladi — jonli intervyu buzilsa,
natija sahifasi baribir ko'rsatiladi.

## 13. Xatolar va zaxiralar

- Claude xatosi/sekinligi → "qayta urinish" tugmasi, javob yo'qolmaydi (transkript saqlangan).
- STT xatosi → avtomatik matnli zaxira taklifi.
- Refusal/stop_reason tekshiriladi; server-side fallback (`fallbacks: "default"`) yoqiladi.

## 14. Jamoa qarorlari (o'zgarmaydi)

- **Demo muhiti:** bitta taqdimotchi noutbuki. Lokal PostgreSQL, `localhost` (mikrofon ruxsati
  uchun yetarli). Deploy/hosting yo'q.
- **Jamoa:** bitta dasturchi + Claude subagentlar. Subagentlar **Claude Sonnet 5.5** modelida
  ishlaydi; vazifalar ular orasida bo'lib beriladi, shuning uchun API va DB shartnomasi
  boshida muzlatiladi va parallel ishlanadi.
- **Birinchi qadam — UI:** avval platformaning ekranlari tezda chiziladi (bosiladigan prototip,
  mock ma'lumot bilan) va jamoa bilan muhokama qilinadi. Backend UI kelishilgandan keyin ulanadi.
- **Vaqt yetmasa kesish tartibi** (oxirgisi birinchi kesiladi): 1) seed + signallar + tafovut paneli
  → 2) ovozli intervyu + natija → 3) xodim AI yordamchisi (individual reja) → 4) 2×2 xarita
  → 5) o'qituvchi baholash uslubi → 6) talaba portali + mashq → 7) guruh issiqlik xaritasi
  → 8) sillabus yuklash. (3 va 5 — mening taklifim, 2026-12-16 qo'shimchalari.)
- Xodim panelida ham AI bo'ladi: ovoz yoki matn orqali talabaga sillabus asosida individual reja.
- O'qituvchilarning baholash uslubi (qattiqqo'l/muvozanatli/yumshoq) hisoblanadi; algoritm Claude'ga topshirilgan (8b).

- Asosiy foydalanuvchi — dekanat va o'qituvchi; talaba 2-darajali.
- Rasmiy ball faqat xodim tayinlagan diagnostikadan; talaba mashqi ixtiyoriy va rasmiy emas.
- Tizim tafovutli talabalarni doim hisoblab, o'zi ko'rsatib turadi.
- AI savollarni faqat matnda beradi (TTS yo'q); talaba ovozda javob beradi.
- Intervyu oqimi — navbatma-navbat (A). Mavzular — oldindan tayyor + sillabusdan AI (C).
- Stek: React + TS, Express.js, PostgreSQL. AI: Claude; STT: VoiceLab.

## 15. Builderga qoldirilgan / mening qarorlarim (tuzatish mumkin)

- Signal og'irliklari va chegaralari (6.1) — builder tanlaydi, lekin har signal izohlanadigan bo'lsin.
- ORM (Prisma tavsiya), UI kutubxonasi (Tailwind tavsiya), grafiklar (Recharts tavsiya).
- STT so'rov intervali va timeout.
- Demo fani tanlovi — taklif: "Dasturlash asoslari" (kafedra kompyuter injiniringi).
- Mashq natijasini o'qituvchiga "ulashish" tugmasi — vaqt qolsa.
- Monorepo tuzilishi (`/client`, `/server`) va ishga tushirish skriptlari.
- **Savollar manbai (mening qarorim):** har navbatda Claude'ga mavzuning savollar bankidagi
  nomzodlar (id bilan) beriladi va u bittasini tanlaydi. Bankda mos savol bo'lmasa (masalan,
  sillabusdan yangi qo'shilgan fan), Claude savolni o'zi yozadi. Demo fani bankdan ishlaydi,
  shuning uchun sahnada moslashuv takrorlanadigan va oldindan aytib bo'ladigan bo'ladi.
  Seed: har mavzuga kamida 1 nazariya + 1 amaliyot savoli, asosiy mavzularga 2 qiyinlik darajasi.
- **Sillabus formati (mening qarorim):** PDF (Claude'ga to'g'ridan-to'g'ri document sifatida)
  va matn joylashtirish. DOCX — yo'q (kerak bo'lsa, keyin).
