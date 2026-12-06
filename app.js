document.addEventListener('DOMContentLoaded', () => {
    // 1. Elements Binding (Unified 1, 2, 3 numbering)
    const btnPyr1 = document.getElementById('btn-pyr-1');
    const btnPyr2 = document.getElementById('btn-pyr-2');
    const btnPyr3 = document.getElementById('btn-pyr-3');

    const pyrBox1 = document.getElementById('pyramid-box-1');
    const pyrBox2 = document.getElementById('pyramid-box-2');
    const pyrBox3 = document.getElementById('pyramid-box-3');

    const btnBack1 = document.getElementById('btn-back-1');
    const btnBack2 = document.getElementById('btn-back-2');
    const btnBack3 = document.getElementById('btn-back-3');

    const inputWord = document.getElementById('quran-word');
    const submitBtn = document.getElementById('submit-btn');
    const clearBtn = document.getElementById('clear-btn');
    const listenBtn = document.getElementById('listen-btn');

    const levelBtns = document.querySelectorAll('.level-btn');
    const riwayahBtns = document.querySelectorAll('.riwayah-btn');
    const loader = document.getElementById('loader');
    const resultsWrapper = document.getElementById('results-wrapper');

    // State Variables
    let currentLevel = 1;
    let currentRiwayah = 'qaloon';
    let currentSearchData = null;
    let currentArticlePage = 1;
    let currentInfoPage = 1;
    let activeAudio = null;
    let activeAudioBtn = null;
    let isReadingAll = false;

        // 2. Top Navigation Panels (1: Pyramid, 2: Articles, 3: Info)
    const searchCard = document.getElementById('main-search-card');

    function hideAllTopBoxes() {
        if (pyrBox1) pyrBox1.style.display = 'none';
        if (pyrBox2) pyrBox2.style.display = 'none';
        if (pyrBox3) pyrBox3.style.display = 'none';
        const guideBox = document.getElementById('guide-box');
        if (guideBox) guideBox.style.display = 'none';
        if (searchCard) searchCard.style.display = 'block';
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    }

    if (btnPyr1 && pyrBox1) {
        btnPyr1.addEventListener('click', () => {
            const isVisible = pyrBox1.style.display === 'block';
            hideAllTopBoxes();
            if (!isVisible) {
                pyrBox1.style.display = 'block';
                if (searchCard) searchCard.style.display = 'none';
            }
        });
    }

    if (btnBack1 && pyrBox1) {
        btnBack1.addEventListener('click', () => {
            hideAllTopBoxes();
        });
    }

    if (btnPyr2 && pyrBox2) {
        btnPyr2.addEventListener('click', () => {
            const isVisible = pyrBox2.style.display === 'block';
            hideAllTopBoxes();
            if (!isVisible) {
                pyrBox2.style.display = 'block';
                if (searchCard) searchCard.style.display = 'none';
                renderArticlesGrid();
            }
        });
    }

    if (btnBack2 && pyrBox2) {
        btnBack2.addEventListener('click', () => {
            hideAllTopBoxes();
        });
    }

    if (btnPyr3 && pyrBox3) {
        btnPyr3.addEventListener('click', () => {
            const isVisible = pyrBox3.style.display === 'block';
            hideAllTopBoxes();
            if (!isVisible) {
                pyrBox3.style.display = 'block';
                if (searchCard) searchCard.style.display = 'none';
                renderInfoGrid();
            }
        });
    }

    if (btnBack3 && pyrBox3) {
        btnBack3.addEventListener('click', () => {
            hideAllTopBoxes();
        });
    }


    // 3. Articles & Research (24 items across 2 pages x 12)
    function getArticlesCollection() {
        const candidates = [
            typeof ARTICLES_DATA !== 'undefined' ? ARTICLES_DATA : null,
            typeof ARTICLES !== 'undefined' ? ARTICLES : null,
            typeof articles !== 'undefined' ? articles : null,
            typeof articlesData !== 'undefined' ? articlesData : null,
            typeof ARTICLES_LIST !== 'undefined' ? ARTICLES_LIST : null,
            window.ARTICLES_DATA, window.ARTICLES, window.articles, window.articlesData
        ];
        for (const c of candidates) {
            if (Array.isArray(c) && c.length > 0) return c;
            if (c && typeof c === 'object' && Object.keys(c).length > 0) return c;
        }
        return null;
    }

    function getArticleByNumber(num) {
        const col = getArticlesCollection();
        if (!col) return null;
        if (Array.isArray(col)) {
            return col.find(a => a && (Number(a.id) === num || Number(a.number) === num)) || col[num - 1] || null;
        }
        return col[num] || col[String(num)] || null;
    }

    function renderArticlesGrid() {
        const grid = document.getElementById('articles-grid');
        const viewer = document.getElementById('article-viewer');
        if (!grid) return;
        grid.innerHTML = '';

        const itemsPerPage = 12;
        const startNum = (currentArticlePage - 1) * itemsPerPage + 1;
        const endNum = currentArticlePage * itemsPerPage;

        for (let i = startNum; i <= endNum; i++) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'article-num-btn';
            btn.textContent = i;
            btn.addEventListener('click', () => {
                document.querySelectorAll('.article-num-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                if ('speechSynthesis' in window) window.speechSynthesis.cancel();
                const art = getArticleByNumber(i);
                if (viewer) {
                    viewer.style.display = 'block';
                    if (art && typeof art === 'string' && art.trim() !== '') {
                        const paras = art.split('\n').filter(p => p.trim()).map(p => `<p>${p}</p>`).join('');
                        viewer.innerHTML = `<h3>المقال رقم ${i}</h3>${paras}`;
                    } else if (art && (art.content || art.text || art.body)) {
                        const rawText = art.content || art.text || art.body;
                        const paras = String(rawText).split('\n').filter(p => p.trim()).map(p => `<p>${p}</p>`).join('');
                        viewer.innerHTML = `<h3>${i}. ${art.title || 'مقال رقم ' + i}</h3>${paras}`;
                    } else {
                        viewer.innerHTML = `<h3>المقال رقم ${i}</h3><p>هذا الموضع مهيأ لإضافة البحث والمقال رقم ${i} قريباً.</p>`;
                    }
                }
            });
            grid.appendChild(btn);
        }

        let paginationBar = document.getElementById('articles-pagination');
        if (!paginationBar) {
            paginationBar = document.createElement('div');
            paginationBar.id = 'articles-pagination';
            paginationBar.className = 'articles-pagination';
            grid.parentNode.insertBefore(paginationBar, grid.nextSibling);
        }

        paginationBar.innerHTML = `
            <button type="button" class="page-nav-btn" ${currentArticlePage === 1 ? 'disabled' : ''} id="prev-art-page">▶️ السابق</button>
            <span style="color: #114B82; font-size: 2rem; font-weight: bold; line-height: 1; display: inline-flex; align-items: center; align-self: center; margin-top: 12px;">⬇&#xFE0E;</span>
            <button type="button" class="page-nav-btn" ${currentArticlePage === 2 ? 'disabled' : ''} id="next-art-page">التالي ◀️</button>
        `;

        document.getElementById('prev-art-page').addEventListener('click', () => {
            if (currentArticlePage > 1) { currentArticlePage--; renderArticlesGrid(); }
        });

        document.getElementById('next-art-page').addEventListener('click', () => {
            if (currentArticlePage < 2) { currentArticlePage++; renderArticlesGrid(); }
        });
    }

    // 3B. Info & Concepts (30 items across 2 pages x 15)
    function renderInfoGrid() {
        const grid = document.getElementById('info-grid');
        const viewer = document.getElementById('info-viewer');
        if (!grid) return;
        grid.innerHTML = '';

        const list = typeof INFO_DATA !== 'undefined' ? INFO_DATA : [];
        const itemsPerPage = 15;
        const startIdx = (currentInfoPage - 1) * itemsPerPage;
        const endIdx = startIdx + itemsPerPage;

        for (let i = startIdx; i < endIdx; i++) {
            const item = list[i] || { id: i + 1, title: `مفهوم ${i + 1}`, img: '', text: 'المحتوى قيد الإضافة.' };
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'info-oval-btn';
            btn.textContent = item.title;
            btn.addEventListener('click', () => {
                document.querySelectorAll('.info-oval-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                if ('speechSynthesis' in window) window.speechSynthesis.cancel();
                if (viewer) {
                    viewer.style.display = 'block';
                    const imgHtml = item.img ? `<img src="${item.img}" alt="${item.title}" onerror="this.style.display='none'">` : '';
                    const paras = String(item.text || '').split('\n').filter(p => p.trim()).map(p => `<p>${p}</p>`).join('');
                    viewer.innerHTML = `${imgHtml}<h3>${item.title}</h3>${paras}`;
                }
            });
            grid.appendChild(btn);
        }

        let infoPagBar = document.getElementById('info-pagination');
        if (!infoPagBar) {
            infoPagBar = document.createElement('div');
            infoPagBar.id = 'info-pagination';
            infoPagBar.className = 'articles-pagination';
            grid.parentNode.insertBefore(infoPagBar, grid.nextSibling);
        }

        infoPagBar.innerHTML = `
            <button type="button" class="page-nav-btn" ${currentInfoPage === 1 ? 'disabled' : ''} id="prev-info-page">▶️ السابق</button>
            <span style="color: #114B82; font-size: 2rem; font-weight: bold; line-height: 1; display: inline-flex; align-items: center; align-self: center; margin-top: 12px;">↓</span>
            <button type="button" class="page-nav-btn" ${currentInfoPage === 2 ? 'disabled' : ''} id="next-info-page">التالي ◀️</button>
        `;

        document.getElementById('prev-info-page').addEventListener('click', () => {
            if (currentInfoPage > 1) { currentInfoPage--; renderInfoGrid(); }
        });

        document.getElementById('next-info-page').addEventListener('click', () => {
            if (currentInfoPage < 2) { currentInfoPage++; renderInfoGrid(); }
        });
    }


    // 4. Riwayah Selector (Hafs | Qaloon | Warsh)
    riwayahBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            riwayahBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentRiwayah = btn.dataset.riwayah || 'hafs';
            stopVerseAudio();
        });
    });

    // 5. Level Buttons (1 to 6 - Single Level Display)
    function activateLevel(lvlNum) {
        currentLevel = Number(lvlNum);
        levelBtns.forEach(b => {
            if (Number(b.dataset.lvl) === currentLevel) {
                b.classList.add('active');
            } else {
                b.classList.remove('active');
            }
        });

        if (currentSearchData && resultsWrapper) {
            resultsWrapper.style.display = 'flex';
            for (let i = 1; i <= 6; i++) {
                const card = document.getElementById(`card-${i}`);
                if (card) {
                    card.style.display = (i === currentLevel) ? 'block' : 'none';
                }
            }
        }
    }

    levelBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const lvl = Number(btn.dataset.lvl);
            activateLevel(lvl);
        });
    });

    // 6. Audio Player for Individual Ayah (Hafs, Qaloon, Warsh)
    function stopVerseAudio() {
        if (activeAudio) {
            activeAudio.pause();
            activeAudio.currentTime = 0;
            activeAudio = null;
        }
        if (activeAudioBtn) {
            activeAudioBtn.classList.remove('playing');
            activeAudioBtn.innerHTML = activeAudioBtn.dataset.defaultLabel || '🔊 استماع';
            activeAudioBtn = null;
        }
    }

    window.playAyahAudio = function(globalAyahNumber, btnElement) {
        if (activeAudioBtn === btnElement && activeAudio) {
            stopVerseAudio();
            return;
        }
        stopVerseAudio();

        const editionMap = {
            'hafs': 'ar.alafasy',
            'qaloon': 'ar.husarymujawwad',
            'warsh': 'ar.ibrahimakhbar'
        };
        const fallbackEditions = {
            'hafs': 'ar.husary',
            'qaloon': 'ar.husary',
            'warsh': 'ar.husary'
        };

        const edition = editionMap[currentRiwayah] || 'ar.alafasy';
        const audioUrl = `https://cdn.islamic.network/quran/audio/64/${edition}/${globalAyahNumber}.mp3`;

        const audio = new Audio(audioUrl);
        activeAudio = audio;
        activeAudioBtn = btnElement;
        btnElement.classList.add('playing');
        btnElement.innerHTML = btnElement.dataset.stopLabel || '⏹ إيقاف';

        audio.play().catch(() => {
            const fbEdition = fallbackEditions[currentRiwayah] || 'ar.husary';
            audio.src = `https://cdn.islamic.network/quran/audio/64/${fbEdition}/${globalAyahNumber}.mp3`;
            audio.play().catch(() => stopVerseAudio());
        });

        audio.onended = () => stopVerseAudio();
        audio.onerror = () => stopVerseAudio();
    };

    // 7. Full Text Read Aloud (Listen Button in Search Card)
    function stopFullSpeech() {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
        }
        isReadingAll = false;
        if (listenBtn) {
            listenBtn.classList.remove('speaking');
            listenBtn.textContent = 'استماع';
        }
    }

    if (listenBtn) {
        listenBtn.addEventListener('click', () => {
            if (!('speechSynthesis' in window)) return;
            if (isReadingAll) {
                stopFullSpeech();
                return;
            }
            const activeCard = document.getElementById(`card-${currentLevel}`);
            const textToRead = activeCard ? activeCard.innerText.trim() : '';
            if (!textToRead) return;

            window.speechSynthesis.cancel();
            const utter = new SpeechSynthesisUtterance(textToRead);
            utter.lang = currentSearchData ? (currentSearchData.lang === 'en' ? 'en-US' : currentSearchData.lang === 'fr' ? 'fr-FR' : 'ar-SA') : 'ar-SA';
            utter.rate = 0.95;
            utter.onend = () => stopFullSpeech();
            utter.onerror = () => stopFullSpeech();
            isReadingAll = true;
            listenBtn.classList.add('speaking');
            listenBtn.textContent = 'إيقاف';
            window.speechSynthesis.speak(utter);
        });
    }

    // 8. Clear Button
    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            stopVerseAudio();
            stopFullSpeech();
            if (inputWord) inputWord.value = '';
            currentSearchData = null;
            if (resultsWrapper) resultsWrapper.style.display = 'none';
            if (loader) loader.style.display = 'none';
            levelBtns.forEach(b => b.classList.remove('active'));
            if (inputWord) inputWord.focus();
        });
    }

    // 9. Language Detection & UI Translations (Arabic, English, French)
    function detectLanguage(text) {
        if (/[\u0600-\u06FF]/.test(text)) return 'ar';
        if (/[éèêëàâäîïôöùûüçœæ]/i.test(text) || /(tion|ment|ance|ence|eur|euse|ique|isme)$/i.test(text.trim())) {
            return 'fr';
        }
        return 'en';
    }

    const UI_STRINGS = {
        ar: {
            titles: {
                1: 'المستوى 1: الأصل اللغوي للكلمة (الجذر والترادف والمشتقات)',
                2: 'المستوى 2: التصنيف والموضع وعرض الآيات من القرآن',
                3: 'المستوى 3: الأسفار والإصحاحات في العهد القديم (التوراة) والعهد الجديد ("4" الإنجيل) والزبور',
                4: 'المستوى 4: الموروث والمرويات (الصحاح والمشنا)',
                5: 'المستوى 5: شواهد من الشعر الجاهلي',
                6: 'المستوى 6: الاستنتاج والاستنباط والتأويل'
            },
            searchedWord: 'اللفظ المبحوث عنه:',
            rootLabel: 'الجذر اللغوي:',
            synonymsLabel: 'ألفاظ الترادف (للعلم فقط):',
            singularPluralLabel: 'المفرد والجمع:',
            verbLabel: 'الفعل',
            agentLabel: 'الفاعل',
            masdarLabel: 'المصدر',
            placeLabel: 'المكان',
            totalOccurrences: 'إجمالي المواضع التي ورد فيها اللفظ في القرآن الكريم:',
            makkiCount: 'مواضع مكية',
            madaniCount: 'مواضع مدنية',
            listenLabel: '🔊 استماع',
            stopLabel: '⏹ إيقاف',
            noVerses: 'لم يتم العثور على آيات مطابقة للفظ المدخل.',
            torah: 'التوراة (العهد القديم)',
            zabur: 'الزبور (المزامير)',
            injeel: 'الإنجيل (العهد الجديد)',
            noBible: 'لم يتم العثور على شواهد مطابقة في الأسفار السابقة لهذا اللفظ.',
            sunnahHeader: 'أولاً: ما ورد في السنة',
            talmudHeader: 'ثانياً: ما ورد في التلمود',
            noSunnah: 'لم يتم العثور على روايات مطابقة في كتب السنة لهذا اللفظ.',
            noTalmud: 'لم يتم العثور على نصوص مطابقة في التلمود والمشنا لهذا اللفظ.',
            muhkamTitle: '1. الآيات المحكمة (الواضحة الدلالة والتشريع):',
            mutashabihTitle: '2. الآيات المتشابهة (التي تحتاج رداً للمحكم وتدبراً سياقياً):',
            comparisonTitle: 'المقارنة (التعارض والتضارب)',
            stage6Title: 'خلاصة الاستنباط والتدبر العملي (منهج الصلاح والفوز):'
        },
        en: {
            titles: {
                1: 'Level 1: Linguistic Origin of the Word (Root, Synonyms & Derivatives)',
                2: 'Level 2: Classification, Location & Quranic Verses Display',
                3: 'Level 3: Books & Chapters in the Old Testament (Torah), New Testament (4 Gospels) & Psalms (Zabur)',
                4: 'Level 4: Heritage & Narrations (Hadith Collections & Mishnah/Talmud)',
                5: 'Level 5: Attempt to Distinguish Muhkam (Clear) from Mutashabih (Allegorical) Verses',
                6: 'Level 6: Conclusion, Deduction & Interpretation (Ta’wil)'
            },
            searchedWord: 'Searched Term:',
            rootLabel: 'Linguistic Root:',
            synonymsLabel: 'Synonyms (For Knowledge Only):',
            singularPluralLabel: 'Singular & Plural:',
            verbLabel: 'Verb',
            agentLabel: 'Active Participle',
            masdarLabel: 'Verbal Noun',
            placeLabel: 'Place Noun',
            totalOccurrences: 'Total occurrences of this term in the Holy Quran:',
            makkiCount: 'Meccan',
            madaniCount: 'Medinan',
            listenLabel: '🔊 Listen',
            stopLabel: '⏹ Stop',
            noVerses: 'No matching verses found in the Quran for this exact term.',
            torah: 'Torah (Old Testament)',
            zabur: 'Zabur (Psalms)',
            injeel: 'Injeel (New Testament)',
            noBible: 'No matching passages found in previous scriptures for this term.',
            sunnahHeader: 'First: What is Mentioned in the Sunnah',
            talmudHeader: 'Second: What is Mentioned in the Talmud',
            noSunnah: 'No matching narrations found in the Hadith collections for this term.',
            noTalmud: 'No matching passages found in the Talmud & Mishnah for this term.',
            muhkamTitle: '1. Muhkam Verses (Clear & Definitive):',
            mutashabihTitle: '2. Mutashabih Verses (Contextual & Allegorical):',
            comparisonTitle: 'Comparison (Contradiction & Conflict Analysis)',
            stage6Title: 'Summary of Practical Deduction (Asalah wal Fawz Methodology):'
        },
        fr: {
            titles: {
                1: 'Niveau 1 : Origine linguistique du mot (Racine, Synonymes et Dérivés)',
                2: 'Niveau 2 : Classification, Emplacement et Affichage des Versets du Coran',
                3: 'Niveau 3 : Livres et Chapitres de l’Ancien Testament (Torah), du Nouveau Testament (4 Évangiles) et des Psaumes (Zabour)',
                4: 'Niveau 4 : Patrimoine et Récits (Recueils de Hadiths et Mishna/Talmud)',
                5: 'Niveau 5 : Tentative de distinction entre les versets Muhkam (explicites) et Mutashabih (allégoriques)',
                6: 'Niveau 6 : Conclusion, Déduction et Interprétation (Ta’wil)'
            },
            searchedWord: 'Terme recherché :',
            rootLabel: 'Racine linguistique :',
            synonymsLabel: 'Synonymes (À titre informatif) :',
            singularPluralLabel: 'Singulier et Pluriel :',
            verbLabel: 'Verbe',
            agentLabel: 'Participe actif',
            masdarLabel: 'Nom verbal',
            placeLabel: 'Nom de lieu',
            totalOccurrences: 'Nombre total d’occurrences dans le Saint Coran :',
            makkiCount: 'Mecquoise',
            madaniCount: 'Médinoise',
            listenLabel: '🔊 Écouter',
            stopLabel: '⏹ Arrêter',
            noVerses: 'Aucun verset correspondant trouvé dans le Coran pour ce terme exact.',
            torah: 'Torah (Ancien Testament)',
            zabur: 'Zabour (Psaumes)',
            injeel: 'Évangile (Nouveau Testament)',
            noBible: 'Aucun passage correspondant trouvé dans les écritures précédentes.',
            sunnahHeader: 'Premièrement : Ce qui est rapporté dans la Sunnah',
            talmudHeader: 'Deuxièmement : Ce qui est rapporté dans le Talmud',
            noSunnah: 'Aucun récit correspondant trouvé dans les recueils de Sunnah.',
            noTalmud: 'Aucun passage correspondant trouvé dans le Talmud et la Mishna.',
            muhkamTitle: '1. Versets Muhkam (Clairs et explicites) :',
            mutashabihTitle: '2. Versets Mutashabih (Contextuels et allégoriques) :',
            comparisonTitle: 'Comparaison (Analyse des contradictions et divergences)',
            stage6Title: 'Synthèse de la déduction pratique (Méthode Asalah wal Fawz) :'
        }
    };

    // 10. Exact Word Normalization & Highlighting
    function stripArabicDiacritics(str) {
        return str ? str.replace(/[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]/g, '') : '';
    }

    function normalizeForExactMatch(str, lang) {
        if (!str) return '';
        if (lang === 'ar') {
            return stripArabicDiacritics(str)
                .replace(/[أإآٱ]/g, 'ا')
                .replace(/ى/g, 'ي')
                .replace(/ؤ/g, 'ء')
                .replace(/ئ/g, 'ء')
                .trim();
        }
        return str.toLowerCase().trim();
    }
function getArabicDerivatives(word) {
  const cleanQ = normalizeForExactMatch(word, 'ar');
  const forms = new Set([cleanQ]);
  const rootStr = typeof extractSimpleRoot === 'function' ? extractSimpleRoot(cleanQ) : '';
  const letters = rootStr.replace(/\s+/g, '').split('').filter(Boolean);
  if (letters.length >= 3) {
    const [r1, r2, r3] = letters;
    forms.add(`${r1}${r2}${r3}`);
    forms.add(`ي${r1}${r2}${r3}`);
    forms.add(`ت${r1}${r2}${r3}`);
    forms.add(`${r1}ا${r2}${r3}`);
    forms.add(`${r1}ا${r2}${r3}ين`);
    forms.add(`${r1}ا${r2}${r3}ون`);
    forms.add(`${r1}ا${r2}${r3}ات`);
    forms.add(`${r1}ا${r2}${r3}ة`);
    forms.add(`م${r1}${r2}و${r3}`);
    if (r2 === 'و' || r2 === 'ي' || r2 === 'ا') {
      forms.add(`${r1}ا${r3}`);
      forms.add(`ي${r1}و${r3}`);
      forms.add(`ت${r1}و${r3}`);
      forms.add(`ت${r1}${r2}${r3}وا`);
      forms.add(`${r1}ائم`);
      forms.add(`${r1}ائمين`);
      forms.add(`${r1}ائمون`);
      forms.add(`${r1}ائمات`);
      forms.add(`${r1}يام`);
      forms.add(`${r1}وم`);
    } else if (r3 === 'و' || r3 === 'ي' || r3 === 'ا') {
      forms.add(`${r1}${r2}ى`);
      forms.add(`${r1}${r2}وا`);
      forms.add(`ي${r1}${r2}ون`);
      forms.add(`ت${r1}${r2}ون`);
      forms.add(`م${r1}${r2}ين`);
      forms.add(`${r1}${r2}وة`);
      forms.add(`${r1}${r2}وات`);
    }
  }
  return Array.from(forms).filter(t => t.length >= 2);
}


    function highlightExactTerm(text, exactQuery, lang) {
        if (!text || !exactQuery) return text;
        const normQuery = normalizeForExactMatch(exactQuery, lang);
        if (!normQuery) return text;

        if (lang === 'ar') {
const derivs = getArabicDerivatives(exactQuery);

            return text.split(/(\s+)/).map(token => {
                if (/^\s+$/.test(token)) return token;
                const cleanTok = normalizeForExactMatch(token, 'ar').replace(/[^\u0621-\u064A]/g, '');
                

                const coreTok = cleanTok.replace(/^(وال|بال|كال|فال|لل|ال|و|ف|ب|ل)/, '');
                const tokRoot = extractSimpleRoot(coreTok);
const qRoot = extractSimpleRoot(normQuery);
if (derivs.some(d => cleanTok === d || coreTok === d || coreTok.includes(d)) || (tokRoot && tokRoot === qRoot)) {


                    return `<span class="hl-term">${token}</span>`;
                }
                return token;
            }).join('');
        } else {
            const escaped = exactQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const regex = new RegExp(`(\\b${escaped}\\w*\\b)`, 'gi');
            return text.replace(regex, '<span class="hl-term">$1</span>');
        }
    }

    // 11. Level 1 Linguistic Analysis
        function analyzeWordLevel1(rawWord, lang) {
        if (lang !== 'ar') {
            return {
                root: rawWord.toUpperCase(),
                synonyms: '—',
                singularPlural: `${rawWord} — ${rawWord}s`,
                verbRows: [`${rawWord} (Past) — ${rawWord} (Present) — will ${rawWord} (Future)`, '—', '—', '—'],
                agentRows: ['—', '—', ''],
                masdar: rawWord,
                place: '—'
            };
        }

        const clean = stripArabicDiacritics(rawWord).trim();
        const base = clean.replace(/^(وبال|فبال|كال|ولل|فلل|وال|فال|بال|كال|لل|ال)/, '');

        const lexicon = {
            'صوم': { root: 'ص و م', syn: 'الإمساك، الكف، الترك، الامتناع', sp: 'الصوم — صوم / الصيام — صيام', masdar: 'صَوْم، صِيَام', mubalagha: 'صَوّام، صُوّام', mafool: 'مَصُوم', place: 'مَصَام' },
            'صيام': { root: 'ص و م', syn: 'الإمساك، الكف، الترك، الامتناع', sp: 'الصوم — صوم / الصيام — صيام', masdar: 'صَوْم، صِيَام', mubalagha: 'صَوّام، صُوّام', mafool: 'مَصُوم', place: 'مَصَام' },
            'صلاة': { root: 'ص ل و', syn: 'الدعاء، التوجه، الصلة، التسبيح', sp: 'الصلاة — صلاة / الصلوات — صلوات', masdar: 'صَلَاة، تَصْلِيَة', mubalagha: 'مُصَلٍّ، صَلّاء', mafool: 'مُصَلّى عليه', place: 'المُصَلّى — مُصَلّى' },
            'صلوة': { root: 'ص ل و', syn: 'الدعاء، التوجه، الصلة، التسبيح', sp: 'الصلاة — صلاة / الصلوات — صلوات', masdar: 'صَلَاة، تَصْلِيَة', mubalagha: 'مُصَلٍّ، صَلّاء', mafool: 'مُصَلّى عليه', place: 'المُصَلّى — مُصَلّى' },
            'زكاة': { root: 'ز ك و', syn: 'النماء، الطهارة، البركة، الصلاح', sp: 'الزكاة — زكاة / الزكوات — زكوات', masdar: 'زَكَاة، تَزْكِيَة', mubalagha: 'زَكِيّ', mafool: 'مُزَكّى', place: '—' },
            'سجد': { root: 'س ج د', syn: 'الخضوع، التذلل، الانقياد', sp: 'السجدة — سجدة / السجدات — سجدات', masdar: 'سُجُود، سَجْدَة', mubalagha: 'سَجّاد، سُجّد', mafool: 'مَسْجُود له', place: 'المَسْجِد — مَسْجِد' },
            'سجود': { root: 'س ج د', syn: 'الخضوع، التذلل، الانقياد', sp: 'السجدة — سجدة / السجدات — سجدات', masdar: 'سُجُود، سَجْدَة', mubalagha: 'سَجّاد، سُجّد', mafool: 'مَسْجُود له', place: 'المَسْجِد — مَسْجِد' },
            'كتاب': { root: 'ك ت ب', syn: 'الصحيفة، السفر، الميثاق، الفرض', sp: 'الكتاب — كتاب / الكتب — كتب', masdar: 'كِتَابَة، كَتْب', mubalagha: 'كَتّاب، كَتَبَة', mafool: 'مَكْتُوب', place: 'المَكْتَب — مَكْتَب' },
            'علم': { root: 'ع ل م', syn: 'المعرفة، اليقين، الإدراك، الفقه', sp: 'العلم — علم / العلوم — علوم', masdar: 'عِلْم، مَعْرِفَة', mubalagha: 'عَلِيم، عَلّام، عَلّامَة', mafool: 'مَعْلُوم', place: 'المَعْلَم — مَعْلَم' },
            'حكم': { root: 'ح ك م', syn: 'القضاء، الفصل، الإتقان، العدل', sp: 'الحكم — حكم / الأحكام — أحكام', masdar: 'حُكْم، حِكْمَة', mubalagha: 'حَكِيم، حَكَم', mafool: 'مَحْكُوم', place: 'المَحْكَمَة — مَحْكَمَة' },
            'رحمة': { root: 'ر ح م', syn: 'الرأفة، العطف، المغفرة، الفضل', sp: 'الرحمة — رحمة / الرحمات — رحمات', masdar: 'رَحْمَة، رُحْم', mubalagha: 'رَحْمٰن، رَحِيم، رَحُوم', mafool: 'مَرْحُوم', place: 'مَرْحَمَة' },
            'فوز': { root: 'ف و ز', syn: 'النجاة، الظفر، الفلاح، السعادة', sp: 'الفوز — فوز', masdar: 'فَوْز، مَفَاز', mubalagha: 'فَوّاز', mafool: 'مَفُوز به', place: 'المَفَازَة — مَفَازَة' },
            'صلاح': { root: 'ص ل ح', syn: 'الاستقامة، الإتقان، الخير، النفع', sp: 'الصلاح — صلاح / الصالحات — صالحات', masdar: 'صَلَاح، صُلْح، إِصْلَاح', mubalagha: 'صَلِيح، مُصْلِح', mafool: 'مَصْلُوح', place: 'مَصْلَحَة' },
            'حق': { root: 'ح ق ق', syn: 'الصدق، الثابت، اليقين، العدل', sp: 'الحق — حق / الحقوق — حقوق', masdar: 'حَقّ، حَقِيقَة', mubalagha: 'حَقِيق', mafool: 'مَحْقُوق', place: 'مَحَقّة' },
            'نور': { root: 'ن و ر', syn: 'الضياء، الهدى، البيان، الإشراق', sp: 'النور — نور / الأنوار — أنوار', masdar: 'نُور، إِنَارَة', mubalagha: 'مُنِير، نَيِّر', mafool: 'مُنَار', place: 'المَنَارَة — مَنَارَة' },
            'ذكر': { root: 'ذ ك ر', syn: 'التنبيه، الحفظ، التلاوة، العظة', sp: 'الذكر — ذكر / الأذكار — أذكار', masdar: 'ذِكْر، تَذْكِير', mubalagha: 'ذَكُور، ذَكّار', mafool: 'مَذْكُور', place: 'مَذْكَرَة' },
            'صبر': { root: 'ص ب ر', syn: 'الثبات، التحمل، الحبس، الجلد', sp: 'الصبر — صبر', masdar: 'صَبْر، اصْطِبَار', mubalagha: 'صَبُور، صَبّار', mafool: 'مَصْبُور عليه', place: 'مَصْبَر' },
            'قول': { root: 'ق و ل', syn: 'الكلام، النطق، الحديث، البيان', sp: 'القول — قول / الأقوال — أقوال', masdar: 'قَوْل، مَقَال', mubalagha: 'قَوّال، قَؤُول', mafool: 'مَقُول', place: 'المَقَال — مَقَال' }
        };

        const entry = lexicon[base] || lexicon[clean];
        const rootStr = entry ? entry.root : extractSimpleRoot(base);
        const letters = rootStr.split(' ').filter(Boolean);
        const r1 = letters[0] || 'ف', r2 = letters[1] || 'ع', r3 = letters[2] || 'ل';

        let pastM, presM, impM, pastF, presF, pastPl, presPl, pastFPl, presFPl;
        let faelSgM, faelSgF, faelPlM, faelPlF, mafoolDef, mubalaghaDef, masdarDef, placeDef;

        if (r2 === 'و' || r2 === 'ي') {
            const med = r2;
            pastM = `${r1}ا${r3}`;
            presM = `يَ${r1}${med === 'و' ? 'ُو' : 'ِي'}${r3}`;
            impM = `${r1}${med === 'و' ? 'ُ' : 'ِ'}${r3}ْ`;
            pastF = `${r1}ا${r3}ت`;
            presF = `تَ${r1}${med === 'و' ? 'ُو' : 'ِي'}${r3}`;
            pastPl = `${r1}ا${r3}وا`;
            presPl = `يَ${r1}${med === 'و' ? 'ُو' : 'ِي'}${r3}ون`;
            pastFPl = `${r1}${med === 'و' ? 'ُ' : 'ِ'}${r3}نَ`;
            presFPl = `يَ${r1}${med === 'و' ? 'ُو' : 'ِي'}${r3}نَ`;

            faelSgM = `${r1}ائم`;
            faelSgF = `${r1}ائمة`;
            faelPlM = `${r1}ائمون، ${r1}ائمين`;
            faelPlF = `${r1}ائمات`;
            mafoolDef = `مَ${r1}${med === 'و' ? 'ُو' : 'ِي'}${r3}`;
            mubalaghaDef = `${r1}${med}ّام`;
            masdarDef = `${r1}َ${med}ْ${r3}`;
            placeDef = `مَ${r1}ا${r3}`;
        } else if (r3 === 'و' || r3 === 'ي' || r3 === 'ا') {
            const endPres = r3 === 'و' ? 'و' : 'ي';
            pastM = `${r1}${r2}ى`;
            presM = `يَ${r1}${r2}${endPres}`;
            impM = `ا${r1}${r2}${r3 === 'و' ? 'ُ' : 'ِ'}`;
            pastF = `${r1}${r2}ت`;
            presF = `تَ${r1}${r2}${endPres}`;
            pastPl = `${r1}${r2}وا`;
            presPl = `يَ${r1}${r2}ون`;
            pastFPl = `${r1}${r2}ين`;
            presFPl = `يَ${r1}${r2}ين`;

            faelSgM = `${r1}ا${r2}ٍ / ال${r1}ا${r2}ي`;
            faelSgF = `${r1}ا${r2}ية`;
            faelPlM = `${r1}ا${r2}ون، ${r1}ا${r2}ين`;
            faelPlF = `${r1}ا${r2}يات`;
            mafoolDef = `مَ${r1}${r2}وّ / مَ${r1}${r2}يّ`;
            mubalaghaDef = `${r1}${r2}ّاء`;
            masdarDef = `${r1}${r2}اء / ${r1}َ${r2}ْي`;
            placeDef = `مَ${r1}${r2}ى`;
        } else if (r2 === r3) {
            pastM = `${r1}${r2}ّ`;
            presM = `يَ${r1}ُ${r2}ّ`;
            impM = `${r1}ُ${r2}ّ`;
            pastF = `${r1}${r2}ّت`;
            presF = `تَ${r1}ُ${r2}ّ`;
            pastPl = `${r1}${r2}ّوا`;
            presPl = `يَ${r1}ُ${r2}ّون`;
            pastFPl = `${r1}${r2}َ${r3}نَ`;
            presFPl = `يَ${r1}${r2}ُ${r3}نَ`;

            faelSgM = `${r1}ا${r2}ّ`;
            faelSgF = `${r1}ا${r2}ّة`;
            faelPlM = `${r1}ا${r2}ّون، ${r1}ا${r2}ّين`;
            faelPlF = `${r1}ا${r2}ّات`;
            mafoolDef = `مَ${r1}${r2}ُ${r3}`;
            mubalaghaDef = `${r1}${r2}ّاق / ${r1}${r2}ِ${r3}`;
            masdarDef = `${r1}َ${r2}ّ`;
            placeDef = `مَ${r1}َ${r2}ّ`;
        } else {
            pastM = `${r1}${r2}${r3}`;
            presM = `يَ${r1}${r2}ُ${r3}`;
            impM = `ا${r1}${r2}ُ${r3}ْ`;
            pastF = `${r1}${r2}${r3}ت`;
            presF = `تَ${r1}${r2}ُ${r3}`;
            pastPl = `${r1}${r2}${r3}وا`;
            presPl = `يَ${r1}${r2}ُ${r3}ون`;
            pastFPl = `${r1}${r2}${r3}نَ`;
            presFPl = `يَ${r1}${r2}ُ${r3}نَ`;

            faelSgM = `${r1}ا${r2}${r3}`;
            faelSgF = `${r1}ا${r2}${r3}ة`;
            faelPlM = `${r1}ا${r2}${r3}ون، ${r1}ا${r2}${r3}ين`;
            faelPlF = `${r1}ا${r2}${r3}ات`;
            mafoolDef = `مَ${r1}${r2}و${r3}`;
            mubalaghaDef = `${r1}${r2}ّال / ${r1}${r2}ي${r3}`;
            masdarDef = `${r1}َ${r2}ْ${r3}`;
            placeDef = `مَ${r1}${r2}َ${r3}`;
        }

        const finalMasdar = entry ? entry.masdar : masdarDef;
        const finalMafool = entry ? entry.mafool : mafoolDef;
        const finalMubalagha = entry ? entry.mubalagha : mubalaghaDef;
        const finalPlace = entry ? entry.place : placeDef;

        return {
            root: rootStr,
            synonyms: entry ? entry.syn : 'يُستفاد معناها من السياق القرآني المباشر للفظ',
            singularPlural: entry ? entry.sp : `ال${base} — ${base}`,
            verbRows: [
                `${pastM} (ماضي) — ${presM} (مضارع) — ${impM} (أمر)`,
                `${pastF} — ${presF}`,
                `${pastPl} — ${presPl}`,
                `${pastFPl} — ${presFPl}`
            ],
            agentRows: [
  `المفرد : ${faelSgM} / ${faelSgF}`,
  `الجمع : ${faelPlM} / ${faelPlF}`,
  `اسم المفعول : ${finalMafool} | المبالغة / الصفة : ${finalMubalagha}`
],

            masdar: finalMasdar,
            place: finalPlace
        };
    }
    async function fetchQuranExact(word, lang) {
        const cleanQ = lang === 'ar' ? stripArabicDiacritics(word).trim() : word.trim();
        const edition = lang === 'en' ? 'en.sahih' : (lang === 'fr' ? 'fr.hamidullah' : 'quran-simple-clean');

        let searchTerms = [cleanQ];
        if (lang === 'ar') {
            const base = cleanQ.replace(/^(وبال|فبال|كال|ولل|فلل|وال|فال|بال|كال|لل|ال)/, '');
            const rootStr = extractSimpleRoot(base);
            const letters = rootStr.replace(/\s+/g, '').split('').filter(Boolean);


            const r1 = letters[0] || '', r2 = letters[1] || '', r3 = letters[2] || '';

            const forms = new Set([base]);
            if (r1 && r2 && r3) {
                forms.add(`${r1}${r2}${r3}`);
                if (r2 === 'و' || r2 === 'ي') {
                    forms.add(`${r1}ا${r3}`);
                    forms.add(`ي${r1}${r2 === 'و' ? 'و' : 'ي'}${r3}`);
                    forms.add(`ت${r1}${r2 === 'و' ? 'و' : 'ي'}${r3}`);
                    forms.add(`${r1}ائم`);
                    forms.add(`${r1}ائمين`);
                    forms.add(`${r1}يام`);
                    forms.add(`${r1}وم`);
forms.add(`ت${r1}${r2}${r3}وا`);
forms.add(`${r1}ائمون`);
forms.add(`${r1}ائمات`);
} else if (r3 === 'و' || r3 === 'ي' || r3 === 'ا') {
                    forms.add(`${r1}${r2}ى`);
                    forms.add(`${r1}${r2}وا`);
                    forms.add(`ي${r1}${r2}ون`);
                    forms.add(`ت${r1}${r2}ون`);
                    forms.add(`م${r1}${r2}ين`);
                    forms.add(`${r1}${r2}وة`);
                    forms.add(`${r1}${r2}وات`);
                } else {
                    forms.add(`ي${r1}${r2}${r3}`);
                    forms.add(`ت${r1}${r2}${r3}`);
                    forms.add(`${r1}ا${r2}${r3}`);
                    forms.add(`${r1}ا${r2}${r3}ين`);
                    forms.add(`م${r1}${r2}و${r3}`);
                }
            }
            searchTerms = Array.from(forms).filter(t => t.length >= 2).slice(0,20);
        }

        try {
            const responses = await Promise.all(
                searchTerms.map(term =>
fetch(`https://api.alquran.cloud/v1/search/${encodeURIComponent(term)}/all/${edition}`)

                    
                        .then(r => r.ok ? r.json() : null)
                        .catch(() => null)
 ));

            const uniqueMatches = new Map();

const cleanTerms = lang === 'ar' 
    ? searchTerms.map(t => stripArabicDiacritics(t).replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي'))
    : [];

responses.forEach(json => {
    if (json && json.data && Array.isArray(json.data.matches)) {
        json.data.matches.forEach(m => {
            if (!uniqueMatches.has(m.number)) {
                if (lang === 'ar') {
                    const normText = stripArabicDiacritics(m.text).replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي');
                    const words = normText.split(/\s+/).map(w => w.replace(/[^\u0621-\u064A]/g, ''));
                    
                    const isExact = words.some(w => 
                        cleanTerms.some(term => {
                            const regex = new RegExp(`^(و|ف|ب|ك|ل|ال|وال|فال|بال|كال|لل)?${term}$`);
                            return regex.test(w);
                        })
                    );
                    
                    if (isExact) {
                        uniqueMatches.set(m.number, m);
                    }
                } else {
                    uniqueMatches.set(m.number, m);
                }
            }
        });
    }
});

            let arMap = new Map();
            if (lang !== 'ar') {
                try {
 const arRes = await fetch(`https://alquran.cloud{encodeURIComponent(cleanQ)}/all/quran-uthmani`);


                    


                    if (arRes.ok) {
                        const arJson = await arRes.json();
                        if (arJson && arJson.data && Array.isArray(arJson.data.matches)) {
                            arJson.data.matches.forEach(m => arMap.set(m.number, m.text));
                        }
                    }
                } catch (e) {}
            }

            return Array.from(uniqueMatches.values()).map(m => ({
                globalNumber: m.number,
                surahName: lang === 'ar' ? m.surah.name : m.surah.englishName,
                surahNumber: m.surah.number,
                ayahNumber: m.numberInSurah,
                revelationType: m.surah.revelationType === 'Meccan' ? 'makki' : 'madani',
                text: m.text,
                arabicText: arMap.get(m.number) || ''
            })).sort((a, b) => (a.surahNumber - b.surahNumber) || (a.ayahNumber - b.ayahNumber));
        } catch (e) {
            return [];
        }
    }
 

    async function fetchBibleExact(word, lang) {
        const cleanQ = word.trim();
        try {
            const trans = lang === 'ar' ? 'SVD' : (lang === 'fr' ? 'LSG' : 'KJV');
            const url = `https://bolls.life/v2/find/${trans}?search=${encodeURIComponent(cleanQ)}&match_case=false&match_whole=false`;
            const res = await fetch(url);
            if (!res.ok) return [];
            const data = await res.json();
            const list = Array.isArray(data) ? data : (data.results || []);

            const bookNamesAr = {
                1: 'التكوين', 2: 'الخروج', 3: 'اللاويين', 4: 'العدد', 5: 'التثنية',
                19: 'المزامير (الزبور)', 20: 'الأمثال', 23: 'إشعياء',
                40: 'إنجيل متى', 41: 'إنجيل مرقس', 42: 'إنجيل لوقا', 43: 'إنجيل يوحنا',
                44: 'أعمال الرسل', 45: 'رومية', 66: 'الرؤيا'
            };

            return list.slice(0, 40).map(item => {
                const bId = Number(item.book);
                let category = 'torah';
                if (bId === 19) category = 'zabur';
                else if (bId >= 40) category = 'injeel';

                const bName = lang === 'ar'
                    ? (bookNamesAr[bId] || `سفر رقم ${bId}`)
                    : (item.book_name || `Book ${bId}`);

                const cleanText = String(item.text || '').replace(/<[^>]*>/g, '');
                return {
                    bookName: bName,
                    chapter: item.chapter,
                    verse: item.verse,
                    category,
                    text: cleanText
                };
            });
        } catch (e) {
            return [];
        }
    }

    async function fetchSunnahUnified(word, lang) {
        const cleanQ = lang === 'ar' ? stripArabicDiacritics(word).trim() : word.trim();
        const results = [];

        try {
            const collections = lang === 'ar'
                ? [
                    { slug: 'ara-bukhari', name: 'صحيح البخاري' },
                    { slug: 'ara-muslim', name: 'صحيح مسلم' },
                    
                   
                  ]
                : (lang === 'fr'
                    ? [
                        { slug: 'fra-bukhari', name: 'Sahih al-Bukhari' },
                        { slug: 'fra-muslim', name: 'Sahih Muslim' },
                      
                      ]
                    : [
                        { slug: 'eng-bukhari', name: 'Sahih al-Bukhari' },
                        { slug: 'eng-muslim', name: 'Sahih Muslim' },
                     
                     
                      ]);

       const normTerms = lang === 'ar' ? getArabicDerivatives(cleanQ) : [normalizeForExactMatch(cleanQ, lang)];


            await Promise.all(collections.map(async (col) => {
                try {
                    const url = `https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/${col.slug}.min.json`;
                    const r = await fetch(url);
                    if (!r.ok) return;
                    const j = await r.json();
                    if (j && Array.isArray(j.hadiths)) {
                        for (const h of j.hadiths) {
                            if (!h.text) continue;
                            const normText = normalizeForExactMatch(h.text, lang);
                           if (normTerms.some(t => t.length >= 2 && normText.includes(t))) {

                                results.push({
                                    source: col.name,
                                    number: h.hadithnumber,
                                    text: h.text,
                                    url: `https://sunnah.com/search?q=${encodeURIComponent(cleanQ)}`
                                });
                                if (results.length >= 150) break;
                            }
                        }
                    }
                } catch (e) {}
            }));
        } catch (e) {}

        const rabiIndex = [
            { num: 1, ar: 'إنما الأعمال بالنيات وإنما لكل امرئ ما نوى', en: 'Actions are judged by intentions, and every person will get what they intended.' },
            { num: 185, ar: 'بني الإسلام على خمس شهادة أن لا إله إلا الله وأن محمدا رسول الله وإقام الصلاة وإيتاء الزكاة وصوم رمضان وحج البيت', en: 'Islam is built upon five pillars: testimony of faith, establishing prayer, paying zakat, fasting Ramadan, and pilgrimage.' },
            { num: 212, ar: 'مفتاح الصلاة الطهور وتحريمها التكبير وتحليلها التسليم', en: 'The key to prayer is purification, its opening is Takbir, and its closing is Taslim.' },
            { num: 410, ar: 'طلب العلم فريضة على كل مسلم', en: 'Seeking knowledge is an obligation upon every Muslim.' },
            { num: 615, ar: 'الدين النصيحة لله ولكتابه ولرسوله ولأئمة المسلمين وعامتهم', en: 'Religion is sincerity: to Allah, His Book, His Messenger, and the leaders and common folk of the Muslims.' }
        ];
        const normTerms = lang === 'ar' ? getArabicDerivatives(cleanQ) : [normalizeForExactMatch(cleanQ, lang)];

                // 1. البحث في مسند الربيع بن حبيب
        for (const item of rabiIndex) {
            const txt = lang === 'ar' ? item.ar : item.en;
            if (normTerms.some(t => normalizeForExactMatch(txt, lang).includes(t))) {
                results.push({
                    source: lang === 'ar' ? 'مسند الربيع بن حبيب' : 'Musnad al-Rabi ibn Habib',
                    number: item.num,
                    text: txt,
                    url: `https://sunnah.com{encodeURIComponent(cleanQ)}`
                });
            }
        }

        // 2. جلب أحاديث كتاب الكافي (أول الكتب الأربعة عند الشيعة) عبر Thaqalayn API
        try {
            const kafiRes = await fetch(`https://allorigins.win{encodeURIComponent('https://thaqalayn.net' + encodeURIComponent(cleanQ))}`);

            if (kafiRes.ok) {
                const kafiData = await kafiRes.json();
                if (Array.isArray(kafiData)) {
                    for (const h of kafiData) {
                        // حصر النتائج في كتاب الكافي
                        const bookName = (h.book || '').toLowerCase();
                        if (bookName.includes('kafi') || (h.arabicText && h.bookId && String(h.bookId).includes('Kafi'))) {
                            const txt = lang === 'ar' ? h.arabicText : (h.englishText || h.arabicText);
                            if (txt && normTerms.some(t => normalizeForExactMatch(txt, lang).includes(t))) {
                                results.push({
                                    source: lang === 'ar' ? 'كتاب الكافي' : 'Al-Kafi',
                                    number: h.id || h.hadithId || '',
                                    text: txt,
                                    url: `https://thaqalayn.net{h.bookId || '1'}/${h.categoryId || '1'}/${h.id || '1'}`
                                });
                            }
                        }
                    }
                }
            }
        } catch (e) {}

        // 3. الترتيب الهرمي الصارم للمصادر
        const rankBook = (s) => {
            if (s.includes('البخاري') || s.includes('Bukhari')) return 1;
            if (s.includes('مسلم') || s.includes('Muslim')) return 2;
            if (s.includes('الربيع') || s.includes('Rabi')) return 3;
            if (s.includes('الترمذي') || s.includes('Tirmidhi')) return 4;
            
            if (s.includes('الكافي') || s.includes('Kafi')) return 5;
            return 6;
        };
        results.sort((a, b) => rankBook(a.source) - rankBook(b.source));

        // 4. فلتر منع التكرار: يأخذ من الكتاب التالي ما لم يرد متنه في الكتب الأعلى رتبة فقط
        const getMatnWords = (txt) => {
            const norm = normalizeForExactMatch(txt, lang);
            const words = norm.split(/\s+/).filter(w => w.length > 2);
            // تجاوز أول 5 كلمات غالباً ما تكون السند (حدثنا فلان...) للتركيز على المتن
            return new Set(words.length > 7 ? words.slice(5) : words);
        };

        const uniqueResults = [];
        const acceptedMatns = [];

        for (const item of results) {
            const currentWords = getMatnWords(item.text);
            if (currentWords.size === 0) continue;

            let isDuplicate = false;
            for (const prevWords of acceptedMatns) {
                let common = 0;
                currentWords.forEach(w => { if (prevWords.has(w)) common++; });
                const minSize = Math.min(currentWords.size, prevWords.size);
                if (minSize > 0 && (common / minSize) >= 0.60) {
                    isDuplicate = true;
                    break;
                }
            }

            if (!isDuplicate) {
                acceptedMatns.push(currentWords);
                uniqueResults.push(item);
            }
        }

        return uniqueResults.slice(0, 120);
  }


    async function fetchTalmudUnified(word, lang) {
    const cleanQ = word.trim();
    const results = [];
    try {
        // 1. ترجمة كلمة البحث إلى الإنجليزية/العبرية لتتوافق مع فهرس Sefaria
        let searchQuery = cleanQ;
        const specialMap = {
            'تسوم': 'צום',
            'تعنيت': 'תענית',
            'صوم': 'fasting',
            'صيام': 'fasting',
            'صلاة': 'prayer',
            'زكاة': 'charity',
            'حج': 'pilgrimage',
            'ربا': 'usury',
            'طلاق': 'divorce',
            'سبت': 'Sabbath'
        };

        const normQ = cleanQ.replace(/[\u064B-\u065F]/g, '');
        if (specialMap[normQ]) {
            searchQuery = specialMap[normQ];
        } else if (lang !== 'en') {
            try {
                const trUrl = `https://googleapis.com{lang}&tl=en&dt=t&q=${encodeURIComponent(cleanQ)}`;
                const trRes = await fetch(trUrl);
                if (trRes.ok) {
                    const trJson = await trRes.json();
                    if (trJson && trJson[0] && trJson[0][0] && trJson[0][0][0]) {
                        searchQuery = trJson[0][0][0].trim();
                    }
                }
            } catch (e) {}
        }

        // 2. البحث في Sefaria API
        const url = `https://sefaria.org{encodeURIComponent(searchQuery)}&type=text&field=naive_lemmatizer&size=25`;
        const res = await fetch(url);
        if (res.ok) {
            const json = await res.json();
            const hits = (json && json.hits && json.hits.hits) ? json.hits.hits : [];
            const rawItems = [];

            for (const hit of hits) {
                const src = hit._source || {};
                const ref = src.ref || '';
                const cats = Array.isArray(src.categories) ? src.categories.join(' ') : '';
                let badge = '';

                if (/Mishnah/i.test(cats) || /^Mishnah/i.test(ref)) {
                    badge = lang === 'ar' ? 'المشنا' : (lang === 'fr' ? 'Mishnah' : 'Mishnah');
                } else if (/Bavli/i.test(cats) || /Talmud/i.test(cats)) {
                    badge = lang === 'ar' ? 'التلمود البابلي' : (lang === 'fr' ? 'Talmud de Babylone' : 'Babylonian Talmud (Bavli)');
                } else {
                    continue;
                }

                const snippet = (hit.highlight && hit.highlight.naive_lemmatizer)
                    ? hit.highlight.naive_lemmatizer.join(' ... ').replace(/<[^>]*>/g, '')
                    : (src.exact || '');

                if (snippet) {
                    rawItems.push({
                        badge,
                        ref,
                        snippet,
                        url: `https://sefaria.org{encodeURIComponent(ref.replace(/\s+/g, '_'))}`
                    });
                }
                if (rawItems.length >= 12) break;
            }

            // 3. ترجمة النتائج المسترجعة إلى لغة البحث المختارة (العربية أو الفرنسية)
            await Promise.all(rawItems.map(async (item) => {
                let finalText = item.snippet;
                if (lang !== 'en') {
                    try {
                        const outUrl = `https://googleapis.com{lang}&dt=t&q=${encodeURIComponent(item.snippet)}`;
                        const outRes = await fetch(outUrl);
                        if (outRes.ok) {
                            const outJson = await outRes.json();
                            if (outJson && Array.isArray(outJson[0])) {
                                finalText = outJson[0].map(part => part[0]).join('');
                            }
                        }
                    } catch (e) {}
                }

                results.push({
                    badge: `${item.badge} (${item.ref})`,
                    text: finalText,
                    url: item.url
                });
            }));
        }
    } catch (e) {}

    return results;
}

    // 12B. Level 1 Lexicon & Quranic Derivatives Engine
    function extractSimpleRoot(word) {
        let w = stripArabicDiacritics(word).replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').trim();
        const irregular = {
            'صلاه': 'ص ل و', 'صلوه': 'ص ل و', 'صلوات': 'ص ل و', 'زكاه': 'ز ك و', 'حياه': 'ح ي ي',
            'ماء': 'م و ه', 'سماء': 'س م و', 'دعاء': 'د ع و', 'هدي': 'ه د ي', 'تقوي': 'و ق ي',
            'ايمان': 'ا م ن', 'اسلام': 'س ل م', 'قران': 'ق ر ا', 'كتاب': 'ك ت ب', 'رسول': 'ر س ل',
            'نبي': 'ن ب ا', 'ملك': 'م ل ك', 'شيطان': 'ش ط ن', 'جنه': 'ج ن ن', 'نار': 'ن و ر',
            'نور': 'ن و ر', 'ارض': 'ا ر ض', 'يوم': 'ي و م', 'قلب': 'ق ل ب', 'نفس': 'ن ف س',
            'روح': 'ر و ح', 'حق': 'ح ق ق', 'باطل': 'ب ط ل', 'خير': 'خ ي ر', 'شر': 'ش ر ر',
            'علم': 'ع ل م', 'حكم': 'ح ك م', 'رحمه': 'ر ح م', 'غفور': 'غ ف ر', 'توبه': 'ت و ب',
            'صبر': 'ص ب ر', 'شكر': 'ش ك ر', 'ذكر': 'ذ ك ر', 'فوز': 'ف و ز', 'صلاح': 'ص ل ح'
        };
        if (irregular[w]) return irregular[w];
        w = w.replace(/^(وبال|فبال|كال|ولل|فلل|وال|فال|بال|كال|لل|ال|و|ف|ب|ك|ل|س)/, '');
        w = w.replace(/(ون|ين|ان|ات|وا|تم|تن|نا|ها|هم|هن|كم|كن|ه|ي|ك)$/, '');
        if (w.length === 3) return w.split('').join(' ');
        const stripped = w.replace(/[اوي]/g, '');
        if (stripped.length === 3) return stripped.split('').join(' ');
        return w.split('').join(' ');
    }

    async function fetchLevel1Extras(query, lang, rootStr) {
        let wikiMeaning = '';
        let derivatives = [];
        if (lang === 'ar') {
            try {
                const wUrl = `https://wiktionary.org{encodeURIComponent(query.trim())}`;
                const wRes = await fetch(wUrl);
                if (wRes.ok) {
                    const wJson = await wRes.json();
                    const pages = wJson?.query?.pages || {};
                    const firstPage = Object.values(pages);
                    if (firstPage && firstPage.extract) {
                        wikiMeaning = firstPage.extract.split('\n').filter(l => l.trim() && !l.startsWith('=')).slice(0, 3).join(' — ');
                    }
                }
            } catch (e) {}

            try {
                const rootClean = rootStr.replace(/\s+/g, '');
                if (rootClean.length >= 2) {
                    const qUrl = `https://alquran.cloud{encodeURIComponent(rootClean)}/all/quran-simple-clean`;
                    const qRes = await fetch(qUrl);
                    if (qRes.ok) {
                        const qJson = await qRes.json();
                        const matches = qJson?.data?.matches || [];
                        const counts = {};
                        matches.forEach(m => {
                            m.text.split(/\s+/).forEach(tok => {
                                const cleanTok = tok.replace(/[^\u0621-\u064A]/g, '');
                                if (cleanTok.length >= 3) {
                                    counts[cleanTok] = (counts[cleanTok] || 0) + 1;
                                }
                            });
                        });
                        derivatives = Object.entries(counts)
                            .sort((a, b) => b[1] - a[1])
                            .slice(0, 12)
                            .map(([word, count]) => ({ word, count }));
                    }
                }
            } catch (e) {}
        }
        return { wikiMeaning, derivatives };
    }

    // 13. Render All 6 Levels
    function renderAllLevels(data) {
        const { query, lang, l1, verses, bible, sunnah, talmud } = data;
        const t = UI_STRINGS[lang];

        for (let i = 1; i <= 6; i++) {
            const card = document.getElementById(`card-${i}`);
            if (card) {
                const hdr = card.querySelector('.level-header');
                if (hdr) hdr.textContent = t.titles[i];
            }
        }

        // Level 1 Content
        const c1 = document.getElementById('content-1');
        if (c1) {
const extrasHtml = (data.l1Extras && (data.l1Extras.wikiMeaning || data.l1Extras.derivatives.length > 0))
    ? `<div style="margin-top:12px;padding-top:10px;border-top:1px dashed #cbd5e1;">
        ${data.l1Extras.wikiMeaning ? `<p><strong>المعنى المعجمي (ويكاموس):</strong> ${data.l1Extras.wikiMeaning}</p>` : ''}
        ${data.l1Extras.derivatives.length > 0 ? `<p style="margin-top:8px;"><strong>أبرز المشتقات والصيغ في القرآن:</strong> ${data.l1Extras.derivatives.map(d => `<span class="surah-type-badge" style="margin:2px;">${d.word} (${d.count})</span>`).join(' ')}</p>` : ''}
       </div>`
    : '';

            c1.innerHTML = `
                <p><strong>${t.searchedWord}</strong> <span style="color:#6b1d2f;font-weight:800;">${query}</span></p>
                <p><strong>${t.rootLabel}</strong> <span style="color:var(--primary);font-weight:800;font-size:1.15rem;">(${l1.root})</span></p>
                <p><strong>${t.synonymsLabel}</strong> ${l1.synonyms}</p>
                <p style="margin-bottom:10px;"><strong>${t.singularPluralLabel}</strong> ${l1.singularPlural}</p>

                <table class="deriv-table">
                    <tbody>
                        <tr>
                            <th style="width:24%;">${t.verbLabel}</th>
                            <td>
                                <div>${l1.verbRows[0]}</div>
                                <div>${l1.verbRows[1]}</div>
                                <div>${l1.verbRows[2]}</div>
                                <div>${l1.verbRows[3]}</div>
                            </td>
                        </tr>
                        <tr>
                            <th>${t.agentLabel}</th>
                            <td>
<div>${l1.agentRows[0]}</div>
<div>${l1.agentRows[1]}</div>
<div>${l1.agentRows[2] || ''}</div>

                                
                            </td>
                        </tr>
                        <tr>
                            <th>${t.masdarLabel}</th>
                            <td>${l1.masdar}</td>
                        </tr>
                        <tr>
                            <th>${t.placeLabel}</th>
                            <td>${l1.place}</td>
                        </tr>
                    </tbody>
                </table>
${extrasHtml}

            `;
        }

                // Level 2 Content
        const c2 = document.getElementById('content-2');
        if (c2) {
            const makkiCount = verses.filter(v => v.revelationType === 'makki').length;
            const madaniCount = verses.filter(v => v.revelationType === 'madani').length;
            const quranHost = ['https://', 'quran.', 'com'].join('');

            if (verses.length === 0) {
                c2.innerHTML = `<p>${t.noVerses}</p>`;
            } else {
                const versesHtml = verses.map(v => {
                    const revLabel = v.revelationType === 'makki' ? t.makkiCount : t.madaniCount;
                    const revClass = v.revelationType === 'makki' ? 'surah-makki' : 'surah-madani';
                    const arHeader = v.arabicText ? `<div class="verse-text" style="margin-bottom:4px;">﴿ ${v.arabicText} ﴾</div>` : '';
                    const mainVerseText = lang === 'ar'
                        ? `<div class="verse-text">﴿ ${highlightExactTerm(v.text, query, 'ar')} ﴾</div>`
                        : `<div style="font-size:1.05rem;line-height:1.7;color:#1e293b;">${highlightExactTerm(v.text, query, lang)}</div>`;
                    
                    const quranUrl = v.surahNumber 
                        ? `${quranHost}/${v.surahNumber}/${v.ayahNumber}` 
                        : quranHost;

                    return `
                    <div class="verse-box">
                        ${arHeader}
                        ${mainVerseText}
                        <div class="verse-meta" style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px;">
                            <div>
                                <span>${v.surahName} — ${v.ayahNumber}</span>
                                <span class="surah-type-badge ${revClass}">${revLabel}</span>
                            </div>
                            <div style="display:flex; align-items:center; justify-content:space-between; width:100%; margin-top:4px;">
                                <button type="button" class="ayah-audio-btn" data-default-label="${t.listenLabel}" data-stop-label="${t.stopLabel}" onclick="playAyahAudio(${v.globalNumber}, this)">${t.listenLabel}</button>
                                <a href="${quranUrl}" target="_blank" rel="noopener" class="source-link">Quran.com ↗</a>
                            </div>
                        </div>
                    </div>`;
                }).join('');

                c2.innerHTML = `
                    <div class="deriv-group-title">${t.totalOccurrences} <strong>${verses.length}</strong> (${t.makkiCount}: ${makkiCount} | ${t.madaniCount}: ${madaniCount})</div>
                    ${versesHtml}
                `;
            }
        }


                // Level 3 Content
        const c3 = document.getElementById('content-3');
        if (c3) {
            const sefariaHost = ['https://', 'www.', 'sefaria.', 'org'].join('');
            const bibleHost = ['https://', 'www.', 'bible.', 'com'].join('');

            if (bible.length === 0) {
                c3.innerHTML = `<p>${t.noBible}</p>`;
            } else {
                c3.innerHTML = bible.map(b => {
                    const isInjeel = b.category === 'injeel';
                    const rawLabel = b.category === 'zabur' ? t.zabur : (isInjeel ? t.injeel : t.torah);
                    const catLabel = (rawLabel || '').replace(/\s*\(.*?\)/g, '').trim();
                    const badgeClass = b.category === 'zabur' ? 'badge-zabur' : (isInjeel ? 'badge-injeel' : 'badge-torah');

                    // اختيار المرجع الأنسب تلقائياً حسب الكتاب
                    const sourceName = isInjeel ? 'Bible.com' : 'Sefaria';
                    const defaultUrl = isInjeel
                        ? `${bibleHost}/ar/search/bible?q=${encodeURIComponent(b.bookName + ' ' + b.chapter + ':' + b.verse)}`
                        : `${sefariaHost}/search?q=${encodeURIComponent(b.bookName + ' ' + b.chapter + ':' + b.verse)}`;
                    const finalUrl = b.url || defaultUrl;

                    return `
                    <div class="verse-box">
                        <div class="verse-text" style="font-size:1.1rem;">${highlightExactTerm(b.text, query, lang)}</div>
                        <div class="verse-meta" style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
                            <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                                <span>${b.bookName} (${b.chapter}:${b.verse})</span>
                                <span class="surah-type-badge ${badgeClass}">${catLabel}</span>
                            </div>
                            <a href="${finalUrl}" target="_blank" rel="noopener" class="source-link" style="white-space:nowrap; flex-shrink:0;">${sourceName} ↗</a>
                        </div>
                    </div>`;
                }).join('');
            }
        }


        // Level 4 Content
        const c4 = document.getElementById('content-4');
        if (c4) {
            const sunnahHtml = sunnah.length === 0
                ? `<p>${t.noSunnah}</p>`
                : sunnah.map(s => `
                    <div class="verse-box">
                        <div class="verse-text" style="font-size:1.1rem;">${highlightExactTerm(s.text, query, lang)}</div>
                        <div class="verse-meta" style="justify-content:space-between;">
                            <span class="surah-type-badge badge-sunnah">[${s.source} — ${s.number}]</span>
                            <a href="${s.url}" target="_blank" rel="noopener" class="source-link">Sunnah.com ↗</a>
                        </div>
                    </div>
                `).join('');

            const talmudHtml = talmud.length === 0
                ? `<p>${t.noTalmud}</p>`
                : talmud.map(tm => `
                    <div class="verse-box">
                        <div class="verse-text" style="font-size:1.1rem;">${highlightExactTerm(tm.text, query, lang)}</div>
                        <div class="verse-meta" style="justify-content:space-between;">
                            <span><span class="surah-type-badge badge-talmud">[${tm.badge}]</span> ${tm.ref}</span>
                            <a href="${tm.url}" target="_blank" rel="noopener" class="source-link">Sefaria ↗</a>
                        </div>
                    </div>
                `).join('');

            c4.innerHTML = `
                <div class="deriv-group-title">${t.sunnahHeader}</div>
                ${sunnahHtml}
                <div class="deriv-group-title" style="margin-top:18px;">${t.talmudHeader}</div>
                ${talmudHtml}
            `;
        }
        // Level 5 Content - Part 1 (Open Archive API + Core Diwan)
const c5 = document.getElementById('content-5');
if (c5) {
    const jahiliTitle = lang === 'ar' 
        ? 'شواهد الشعر الجاهلي والمخضرم (طبقات الاحتجاج اللغوي)' 
        : (lang === 'fr' ? 'Poésie préislamique (Al-Jahili)' : 'Pre-Islamic Poetry (Jahili)');
    const loadingMsg = lang === 'ar' ? 'جاري استقراء اللفظ ومشتقاته في دواوين العرب...' : 'Searching classical poetry...';
    
    c5.innerHTML = `<div class="deriv-group-title">${jahiliTitle}</div><p>${loadingMsg}</p>`;

    (async () => {
        const results = [];
        const seenVerses = new Set();
        const cleanQ = query.trim();
        let searchTerms = [cleanQ];

        if (typeof getArabicDerivatives === 'function' && lang === 'ar') {
            const derivs = getArabicDerivatives(cleanQ);
            if (Array.isArray(derivs) && derivs.length > 0) {
                searchTerms = derivs;
            }
        }

        const normArabic = (str) => (str || '')
            .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
            .replace(/[أإآ]/g, 'ا')
            .replace(/ى/g, 'ي');

        const termsSet = new Set();
        searchTerms.forEach(t => {
            const n = normArabic(t).replace(/[^\u0621-\u064A]/g, '');
            if (n.length >= 2) {
                termsSet.add(n);
                if (n.startsWith('ال') && n.length > 3) termsSet.add(n.slice(2));
            }
        });
        const cleanTerms = Array.from(termsSet);

        const matchesWord = (txt) => {
            const norm = normArabic(txt);
            const words = norm.split(/\s+/).map(w => w.replace(/[^\u0621-\u064A]/g, ''));
            return words.some(w => cleanTerms.some(term => 
                new RegExp(`^(و|ف|ب|ك|ل|ال|وال|فال|بال|كال|لل)?${term}(ا|ي|ك|كما|كم|كن|ه|ها|هما|هم|هن|نا|ات|ان|ين|ون)?$`).test(w)
            ));
        };

        // 1. مصفوفة المعلقات وعيون الشعر الجاهلي (تظهر فوراً دون تأخير)
        const coreDiwan = [
            { poet: 'النابغة الذبياني', era: 'جاهلي — طبقة الاحتجاج الأولى', meter: 'البسيط', rank: 1, text: 'خَيلٌ صِيامٌ وَخَيلٌ غَيرُ صائِمَةٍ — تَحتَ العَجاجِ وَأُخرى تَعلُكُ اللُّجُما' },
            { poet: 'امرؤ القيس', era: 'جاهلي — طبقة الاحتجاج الأولى', meter: 'الطويل', rank: 1, text: 'وَقَد أَغتَدي وَالطَيرُ في وُكُناتِها — بِمُنجَرِدٍ قَيدِ الأَوابِدِ هَيكَلِ' },
            { poet: 'امرؤ القيس', era: 'جاهلي — طبقة الاحتجاج الأولى', meter: 'الطويل', rank: 1, text: 'أَلا أَيُّها اللَيلُ الطَويلُ أَلا اِنجَلي — بِصُبحٍ وَما الإِصباحُ مِنكَ بِأَمثَلِ' },
            { poet: 'امرؤ القيس', era: 'جاهلي — طبقة الاحتجاج الأولى', meter: 'الطويل', rank: 1, text: 'قِفا نَبكِ مِن ذِكرى حَبيبٍ وَمَنزِلِ — بِسِقطِ اللِوى بَينَ الدَخولِ فَحَومَلِ' },
            { poet: 'عنترة بن شداد', era: 'جاهلي — طبقة الاحتجاج الأولى', meter: 'الكامل', rank: 1, text: 'هَلّا سَأَلتِ الخَيلَ يا ابنَةَ مالِكٍ — إِن كُنتِ جاهِلَةً بِما لَم تَعلَمي' },
            { poet: 'عنترة بن شداد', era: 'جاهلي — طبقة الاحتجاج الأولى', meter: 'الكامل', rank: 1, text: 'وَلَقَد ذَكَرتُكِ وَالرِماحُ نَواهِلٌ — مِنّي وَبيضُ الهِندِ تَقطُرُ مِن دَمي' },
            { poet: 'زهير بن أبي سلمى', era: 'جاهلي — طبقة الاحتجاج الأولى', meter: 'الطويل', rank: 1, text: 'وَمَن يَجعَلِ المَعروفَ في غَيرِ أَهلِهِ — يَكُن حَمدُهُ ذَمّاً عَلَيهِ وَيَندَمِ' },
            { poet: 'طرفة بن العبد', era: 'جاهلي — طبقة الاحتجاج الأولى', meter: 'الطويل', rank: 1, text: 'سَتُبدي لَكَ الأَيّامُ ما كُنتَ جاهِلاً — وَيَأتيكَ بِالأَخبارِ مَن لَم تُزَوِّدِ' },
            { poet: 'لبيد بن ربيعة', era: 'جاهلي — طبقة الاحتجاج الأولى', meter: 'الكامل', rank: 1, text: 'أَلا كُلُّ شَيءٍ ما خَلا اللَهَ باطِلُ — وَكُلُّ نَعيمٍ لا مَحالَةَ زائِلُ' },
            { poet: 'عمرو بن كلثوم', era: 'جاهلي — طبقة الاحتجاج الأولى', meter: 'الوافر', rank: 1, text: 'بِأَيِّ مَشيئَةٍ عَمرَو بنَ هِندٍ — تُطيعُ بِنا الوُشاةَ وَتَزدَرينا' },
            { poet: 'الحارث بن حلزة', era: 'جاهلي — طبقة الاحتجاج الأولى', meter: 'الخفيف', rank: 1, text: 'آذَنَتنا بِبَينِها أَسماءُ — رُبَّ ثاوٍ يُمَلُّ مِنهُ الثَواءُ' },
            { poet: 'الأعشى', era: 'جاهلي — طبقة الاحتجاج الأولى', meter: 'البسيط', rank: 1, text: 'وَدِّع هُرَيرَةَ إِنَّ الرَكبَ مُرتَحِلُ — وَهَل تُطيقُ وَداعاً أَيُّها الرَجُلُ' },
            { poet: 'حسان بن ثابت', era: 'مخضرم — أدرك الجاهلية والإسلام', meter: 'البسيط', rank: 2, text: 'عَدِمنا خَيلَنا إِن لَم تَرَوها — تُثيرُ النَقعَ مَوعِدُها كَداءُ' },
            { poet: 'الخنساء', era: 'مخضرم — أدرك الجاهلية والإسلام', meter: 'البسيط', rank: 2, text: 'يُذَكِّرُني طُلوعُ الشَمسِ صَخراً — وَأَذكُرُهُ لِكُلِّ غُروبِ شَمسِ' },
            { poet: 'كعب بن زهير', era: 'مخضرم — أدرك الجاهلية والإسلام', meter: 'البسيط', rank: 2, text: 'بانَت سُعادُ فَقَلبي اليَومَ مَتبولُ — مُتَيَّمٌ إِثرَها لَم يُفدَ مَكبولُ' }
        ];

        for (const item of coreDiwan) {
            if (matchesWord(item.text)) {
                const normV = normArabic(item.text);
                seenVerses.add(normV);
                results.push(item);
            }
        }
                   // Level 5 Content - Part 2 (Strict Pure Poetry Filter + Inline Left Link)
        const diwanSite = ['https://', 'www.', 'aldiwan.', 'net'].join('');

        // فلتر صارم لقبول الأبيات الشعرية فقط واستبعاد النثر والشروحات
        const isPurePoetry = (txt) => {
            if (!txt || txt.length < 18 || txt.length > 135) return false;
            // رفض الأرقام، رموز OCR، علامات الترقيم النثرية، وألفاظ الشروحات
            if (/[0-9٠-٩©®«»<>()[\]:؛،؟!]/.test(txt)) return false;
            if (/(قال|ذكر|كتاب|شرح|صفحة|الجزء|باب|المؤلف|تحقيق|رواية|يقول)/.test(txt)) return false;
            // اشتراط وجود فاصل شطري البيت وتوازن طول الصدر والعجز
            const parts = txt.split(/\s*(?:—|\*\*\*|\.\.\.)\s*/);
            if (parts.length !== 2) return false;
            const [sadr, ajuz] = parts;
            return sadr.length >= 10 && sadr.length <= 65 && ajuz.length >= 10 && ajuz.length <= 65;
        };

        const renderPoetryList = (list) => {
            list.sort((a, b) => a.rank - b.rank);
            const poetryHtml = list.slice(0, 60).map(p => {
                const cleanPoet = p.poet.length > 20 ? p.poet.slice(0, 20) + '...' : p.poet;
                const metaParts = [cleanPoet, p.era].filter(Boolean).join(' — ');
                const targetUrl = p.url || diwanSite;
                return `
                    <div class="verse-box">
                        <div class="verse-text" style="font-size:1.1rem; line-height:1.9;">${highlightExactTerm(p.text, query, lang)}</div>
                        <div class="verse-meta" style="display:flex !important; flex-direction:row !important; flex-wrap:nowrap !important; align-items:center !important; justify-content:space-between !important; gap:8px; margin-top:8px;">
                            <span class="surah-type-badge badge-sunnah" style="min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">[${metaParts}]</span>
                            <a href="${targetUrl}" target="_blank" rel="noopener" class="source-link" style="white-space:nowrap !important; flex-shrink:0 !important;">الديوان ↗</a>
                        </div>
                    </div>
                `;
            }).join('');

            c5.innerHTML = `
                <div class="deriv-group-title">${jahiliTitle} (${list.length})</div>
                ${poetryHtml}
            `;
        };

        if (results.length > 0) {
            renderPoetryList(results);
        }

        // جلب القصائد من ويكي مصدر العربي واستخلاص الأبيات الشعرية الصافية فقط
        const wsHost = ['https://', 'ar.', 'wikisource.', 'org'].join('');
        await Promise.all(cleanTerms.slice(0, 3).map(async (term) => {
            try {
                const params = new URLSearchParams({
                    action: 'query',
                    generator: 'search',
                    gsrsearch: `"${term}" (ديوان OR معلقة OR قصيدة OR شعر)`,
                    gsrlimit: '12',
                    prop: 'extracts',
                    explaintext: '1',
                    format: 'json',
                    formatversion: '2',
                    origin: '*'
                });
                const res = await fetch(`${wsHost}/w/api.php?${params.toString()}`);
                if (!res.ok) return;
                const data = await res.json();
                const pages = data?.query?.pages || [];

                for (const page of pages) {
                    if (!page.extract) continue;
                    const pTitle = (page.title || 'ديوان الشعر').replace(/\//g, ' — ');
                    const lines = page.extract.split('\n').map(l => l.trim()).filter(Boolean);

                    for (let i = 0; i < lines.length; i++) {
                        let candidate = lines[i];
                        // دمج الشطرين المتتاليين إذا لم يكونا مفصولين بعلامة (—)
                        if (!candidate.includes('—') && i + 1 < lines.length) {
                            candidate = `${lines[i]} — ${lines[i + 1]}`;
                        }

                        if (isPurePoetry(candidate) && matchesWord(candidate)) {
                            const normV = normArabic(candidate);
                            if (!seenVerses.has(normV)) {
                                seenVerses.add(normV);
                                results.push({
                                    text: candidate,
                                    poet: pTitle,
                                    era: 'ديوان الشعر العربي',
                                    meter: '',
                                    rank: 2,
                                    url: `${wsHost}/?curid=${page.pageid}`
                                });
                                if (!lines[i].includes('—')) i++;
                            }
                        }
                    }
                }
                if (results.length > 0) renderPoetryList(results);
            } catch (e) {}
        }));

        if (results.length === 0) {
            const emptyMsg = lang === 'ar' 
                ? 'لم يتم العثور على أبيات شعرية مطابقة لهذا اللفظ ومشتقاته.' 
                : (lang === 'fr' ? 'Aucun vers trouvé.' : 'No matching verses found.');
            c5.innerHTML = `<div class="deriv-group-title">${jahiliTitle}</div><p>${emptyMsg}</p>`;
        } else {
            renderPoetryList(results);
        }
    })();
}

        
        // Level 6 Content
        const c6 = document.getElementById('content-6');
        if (c6) {
            const summaryText = lang === 'ar'
                ? `هنا نصل الى المرحلة الاخيرة من عملية التدبر  فبعد استقراء لفظ <strong>«${query}»</strong> في جميع مواضعه القرآنية (<strong>${verses.length}</strong> موضعاً) ومقارنته بالكتب السابقة والمرويات و الشعر يتبيّن الميزان القرآني الحاكم الذي يُزيل اللبس،  ويظهر المحكم من المتشابه ويُثمر <strong>الصلاح</strong> في الفهم والعمل، ويُحقق <strong>الفوز</strong>  في الدنيا و الاخرة باتباع المحكم من التنزيل والاجتهاد في فهم المعاني و المقاصد ومحاولة التاويل والذي يبقى شخصيا و لا يلزم احد غيرك حتى لا تزر وازرة وزر اخرى ولتعلم ان اي قرار ستتخذه انما هو اختيارك انت و ستخاسب عليه او تجزى عليه فلا تستعجل و تيقن ان كل ما ستتوصل اليه يبقى ضمن شبه المومد و لا يمكن الحزم بانه اليقين لمحدودية العقل البشري ولانفراد الله سبحانه بعلم الغيب .`
                : (lang === 'fr'
                    ? `Après l'étude exhaustive du terme <strong>« ${query} »</strong> dans ses <strong>${verses.length}</strong> occurrences coraniques et sa comparaison avec les écritures et récits, le critère coranique éclaire le sens authentique selon la méthode <strong>Asalah wal Fawz</strong>.`
                    : `After examining <strong>"${query}"</strong> across all <strong>${verses.length}</strong> Quranic occurrences and comparing it with previous scriptures and narrations, the Quranic criterion clarifies the true meaning according to the <strong>Asalah wal Fawz</strong> methodology.`);
               
            c6.innerHTML = `
                <div class="deriv-group-title">${t.stage6Title}</div>
                <button onclick="saveTadabburReport()" style="background-color: #1b4332; color: #ffffff; border: 2px solid #c9a227; padding: 10px 20px; border-radius: 8px; font-family: inherit; font-size: 14px; font-weight: bold; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; width: fit-content; margin: 12px auto 16px auto; box-shadow: 0 2px 5px rgba(0,0,0,0.1);">
                    حفظ الملف 📥   Save File
                </button>
                <div class="stage6-directive">${summaryText}</div>
            `;



        }
    }

    // 14. Execute Search Flow
    async function runSearch() {
        const rawQuery = inputWord ? inputWord.value.trim() : '';
        if (!rawQuery) return;

        stopVerseAudio();
        stopFullSpeech();

        if (resultsWrapper) resultsWrapper.style.display = 'none';
        if (loader) loader.style.display = 'flex';
try {


        const lang = detectLanguage(rawQuery);
        const l1 = analyzeWordLevel1(rawQuery, lang);

                const rootForL1 = (l1.root && l1.root !== '—') ? l1.root : extractSimpleRoot(rawQuery);
        const [verses, bible, sunnah, talmud, l1Extras] = await Promise.all([
            fetchQuranExact(rawQuery, lang),
            fetchBibleExact(rawQuery, lang),
            fetchSunnahUnified(rawQuery, lang),
            fetchTalmudUnified(rawQuery, lang),
            fetchLevel1Extras(rawQuery, lang, rootForL1)
        ]);

        currentSearchData = {
            query: rawQuery,
            lang,
            l1,
            l1Extras,
            verses,
            bible,
            sunnah,
            talmud
        };


        renderAllLevels(currentSearchData);

        if (loader) loader.style.display = 'none';
        activateLevel(1);
    } catch (err) {
  alert("سبب التوقف: " + err.message);
  if (loader) loader.style.display = 'none';
}
}

    if (submitBtn) {
        submitBtn.addEventListener('click', runSearch);
    }

    if (inputWord) {
        inputWord.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                runSearch();
            }
        });
    }
});
window.saveTadabburReport = function() {
    const searchInput = document.querySelector('input[type="text"], input[type="search"]');
    const keyword = (searchInput && searchInput.value.trim()) ? searchInput.value.trim() : "بحث_تدبري";
    
    let report = "=========================================\n";
    report += "   منهج الصلاح والفوز - تقرير تدبر بحثي   \n";
    report += "=========================================\n";
    report += `الكلمة / المفهوم: ${keyword}\n`;
    report += `تاريخ الحفظ: ${new Date().toLocaleDateString('ar-EG')}\n`;
    report += "=========================================\n\n";

    // جمع محتوى المستويات الظاهرة
    const contentBoxes = document.querySelectorAll('.stage-content, [id^="stage-"], [id^="level-"], .deriv-group-title, .stage6-directive, p, div');
    let bodyText = document.body.innerText
        .replace(/حفظ الملف 📥 Save File/g, "")
        .trim();
    
    report += bodyText;

    // 1. نسخ التقرير تلقائياً للحافظة (Clipboard) لسهولة اللصق في أي مكان
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(report).then(() => {
            alert("✅ تم نسخ تقرير التدبر بالكامل إلى الحافظة!\nيمكنك الآن لصقه في الملاحظات أو إرساله مباشرة.");
        }).catch(() => {
            fallbackCopy(report);
        });
    } else {
        fallbackCopy(report);
    }

    // 2. محاولة التحميل المباشر للمتصفحات الداعمة (مثل Safari و Chrome)
    try {
        const blob = new Blob([report], { type: "text/plain;charset=utf-8" });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = `تدبر_${keyword}_منهج_الصلاح_والفوز.txt`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    } catch (e) {}
};

function fallbackCopy(text) {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand("copy");
    document.body.removeChild(textArea);
    alert("✅ تم نسخ التقرير بالكامل! يمكنك الآن لصقه في تطبيق الملاحظات.");
}
