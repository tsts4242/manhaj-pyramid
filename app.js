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
    const searchCard = document.getElementById('main-search-card');

    if (inputWord && inputWord.placeholder && inputWord.placeholder.includes('Ar')) {
        inputWord.placeholder = inputWord.placeholder.replace(/\(.*?\)/, '(Ar / En / Fr / De / Es / It)');
    }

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
    if (btnBack1) btnBack1.addEventListener('click', hideAllTopBoxes);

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
    if (btnBack2) btnBack2.addEventListener('click', hideAllTopBoxes);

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
    if (btnBack3) btnBack3.addEventListener('click', hideAllTopBoxes);
    // 3A. Articles & Research (24 items across 2 pages x 12)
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
                        const paras = art.split('\n').filter(p => p.trim()).map(p => `\x3Cp>${p}\x3C/p>`).join('');
                        viewer.innerHTML = `\x3Ch3>المقال رقم ${i}\x3C/h3>${paras}`;
                    } else if (art && (art.content || art.text || art.body)) {
                        const rawText = art.content || art.text || art.body;
                        const paras = String(rawText).split('\n').filter(p => p.trim()).map(p => `\x3Cp>${p}\x3C/p>`).join('');
                        viewer.innerHTML = `\x3Ch3>${i}. ${art.title || 'مقال رقم ' + i}\x3C/h3>${paras}`;
                    } else {
                        viewer.innerHTML = `\x3Ch3>المقال رقم ${i}\x3C/h3>\x3Cp>هذا الموضع مهيأ لإضافة البحث والمقال رقم ${i} قريباً.\x3C/p>`;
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

        paginationBar.innerHTML = [
            `\x3Cbutton type="button" class="page-nav-btn" ${currentArticlePage === 1 ? 'disabled' : ''} id="prev-art-page">▶️ السابق\x3C/button>`,
            `\x3Cspan style="color: #114B82; font-size: 2rem; font-weight: bold; line-height: 1; display: inline-flex; align-items: center; align-self: center; margin-top: 12px;">⬇&#xFE0E;\x3C/span>`,
            `\x3Cbutton type="button" class="page-nav-btn" ${currentArticlePage === 2 ? 'disabled' : ''} id="next-art-page">التالي ◀️\x3C/button>`
        ].join('');

        document.getElementById('prev-art-page').addEventListener('click', () => {
            if (currentArticlePage > 1) { currentArticlePage--; renderArticlesGrid(); }
        });
        document.getElementById('next-art-page').addEventListener('click', () => {
            if (currentArticlePage < 2) { currentArticlePage++; renderArticlesGrid(); }
        });
     injectLangAudioBar(viewer, 'beforebegin');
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
                    const imgHtml = item.img ? `\x3Cimg src="${item.img}" alt="${item.title}" onerror="this.style.display='none'">` : '';
                    const paras = String(item.text || '').split('\n').filter(p => p.trim()).map(p => `\x3Cp>${p}\x3C/p>`).join('');
                    viewer.innerHTML = `${imgHtml}\x3Ch3>${item.title}\x3C/h3>${paras}`;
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

        infoPagBar.innerHTML = [
            `\x3Cbutton type="button" class="page-nav-btn" ${currentInfoPage === 1 ? 'disabled' : ''} id="prev-info-page">▶️ السابق\x3C/button>`,
            `\x3Cspan style="color: #114B82; font-size: 2rem; font-weight: bold; line-height: 1; display: inline-flex; align-items: center; align-self: center; margin-top: 12px;">↓\x3C/span>`,
            `\x3Cbutton type="button" class="page-nav-btn" ${currentInfoPage === 2 ? 'disabled' : ''} id="next-info-page">التالي ◀️\x3C/button>`
        ].join('');

        document.getElementById('prev-info-page').addEventListener('click', () => {
            if (currentInfoPage > 1) { currentInfoPage--; renderInfoGrid(); }
        });
        document.getElementById('next-info-page').addEventListener('click', () => {
            if (currentInfoPage < 2) { currentInfoPage++; renderInfoGrid(); }
        });
    injectLangAudioBar(grid, 'beforebegin');
}
    // 3C. 5-Language Instant Voice Translator Bar (EN, FR, DE, SP, IT)
    function injectLangAudioBar(targetEl, position) {
        if (!targetEl || !targetEl.parentNode) return;
        const barId = 'lang-tts-bar-' + targetEl.id;
        let bar = document.getElementById(barId);
        if (!bar) {
            bar = document.createElement('div');
            bar.id = barId;
           bar.style.cssText = 'display:flex; justify-content:space-between; align-items:center; gap:4px; margin:10px auto 12px auto; flex-wrap:nowrap; width:100%;';

            const langs = [
                { code: 'en', label: 'EN', tts: 'en-US' },
                { code: 'fr', label: 'FR', tts: 'fr-FR' },
                { code: 'de', label: 'DE', tts: 'de-DE' },
                { code: 'es', label: 'SP', tts: 'es-ES' },
                { code: 'it', label: 'IT', tts: 'it-IT' }
            ];
            bar.innerHTML = langs.map(l =>
                `\x3Cbutton type="button" class="lang-voice-btn" data-lang="${l.code}" data-tts="${l.tts}" data-label="${l.label}" 
style="background:#f8fafc; color:#114B82; border:1.5px solid #114B82; border-radius:8px; padding:4px 4px; font-weight:800; font-size:0.75rem; cursor:pointer; transition:0.2s; flex:1; white-space:nowrap;">🔊 ${l.label}\x3C/button>`
            ).join('');
            targetEl.insertAdjacentElement(position, bar);

            bar.querySelectorAll('.lang-voice-btn').forEach(btn => {
                btn.addEventListener('click', async () => {
                    const isPlaying = btn.classList.contains('playing');
                    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
                    document.querySelectorAll('.lang-voice-btn').forEach(b => {
                        b.classList.remove('playing');
                        b.style.background = '#f8fafc';
                        b.style.color = '#114B82';
                        b.textContent = '🔊 ' + b.dataset.label;
                    });
                    if (isPlaying) return;

                    const viewerBox = targetEl.id === 'article-viewer'
                        ? document.getElementById('article-viewer')
                        : document.getElementById('info-viewer');
                    const rawText = (viewerBox && viewerBox.style.display !== 'none' && viewerBox.innerText.trim())
                        ? viewerBox.innerText.trim()
                        : targetEl.innerText.trim();
                    if (!rawText) return;

                    btn.classList.add('playing');
                    btn.style.background = '#114B82';
                    btn.style.color = '#ffffff';
                    btn.textContent = '⏳ ' + btn.dataset.label;

                    const translated = await translateTextSilent(rawText.slice(0, 1500), btn.dataset.lang, 'ar');
                    if (!btn.classList.contains('playing')) return;

                    btn.textContent = '⏹ ' + btn.dataset.label;
                    const utter = new SpeechSynthesisUtterance(translated);
                    utter.lang = btn.dataset.tts;
                    utter.rate = 0.94;
                    utter.onend = utter.onerror = () => {
                        btn.classList.remove('playing');
                        btn.style.background = '#f8fafc';
                        btn.style.color = '#114B82';
                        btn.textContent = '🔊 ' + btn.dataset.label;
                    };
                    window.speechSynthesis.speak(utter);
                });
            });
        }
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
            activateLevel(Number(btn.dataset.lvl));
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
        const cdnHost = 'https://' + ['cdn', 'islamic', 'network'].join('.');
        const edition = editionMap[currentRiwayah] || 'ar.alafasy';
        const audioUrl = `${cdnHost}/quran/audio/64/${edition}/${globalAyahNumber}.mp3`;
        const fallbackUrl = `${cdnHost}/quran/audio/64/ar.alafasy/${globalAyahNumber}.mp3`;

        const audio = new Audio(audioUrl);
        activeAudio = audio;
        activeAudioBtn = btnElement;
        btnElement.classList.add('playing');
        btnElement.innerHTML = btnElement.dataset.stopLabel || '⏹ إيقاف';

        audio.play().catch(() => {
            audio.src = fallbackUrl;
            audio.play().catch(() => stopVerseAudio());
        });

        audio.onended = () => stopVerseAudio();
        audio.onerror = () => {
            if (audio.src !== fallbackUrl) {
                audio.src = fallbackUrl;
                audio.play().catch(() => stopVerseAudio());
            } else {
                stopVerseAudio();
            }
        };
    };
  

    // 7. Full Text Read Aloud & Card TTS (6 Languages)
    const TTS_LANG_MAP = {
        ar: 'ar-SA',
        en: 'en-US',
        fr: 'fr-FR',
        de: 'de-DE',
        es: 'es-ES',
        it: 'it-IT'
    };
    let cachedArabicVoice = null;
    function getBestArabicVoice() {
        if (cachedArabicVoice) return cachedArabicVoice;
        if (!('speechSynthesis' in window)) return null;
        const voices = window.speechSynthesis.getVoices() || [];
        const arVoices = voices.filter(v => v.lang && v.lang.toLowerCase().startsWith('ar'));
        if (arVoices.length === 0) return null;

        const preferred = arVoices.find(v => /enhanced|premium|neural|natural|maged|tarik|majed/i.test(v.name))
            || arVoices.find(v => !/compact/i.test(v.name))
            || arVoices[0];
        cachedArabicVoice = preferred;
        return preferred;
    }
    if ('speechSynthesis' in window) {
        window.speechSynthesis.onvoiceschanged = () => { cachedArabicVoice = null; getBestArabicVoice(); };
        getBestArabicVoice();
    }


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
            const curLang = currentSearchData ? currentSearchData.lang : 'ar';
            utter.lang = TTS_LANG_MAP[curLang] || 'ar-SA';
if (curLang === 'ar' && getBestArabicVoice()) utter.voice = getBestArabicVoice();

            utter.rate = 0.95;
            utter.onend = () => stopFullSpeech();
            utter.onerror = () => stopFullSpeech();
            isReadingAll = true;
            listenBtn.classList.add('speaking');
            listenBtn.textContent = 'إيقاف';
            window.speechSynthesis.speak(utter);
        });
    }

    window.playCardTTS = function(btn, encodedText) {
        if (!('speechSynthesis' in window)) return;
        const isPlaying = btn.classList.contains('playing');
        const curLang = currentSearchData ? currentSearchData.lang : 'ar';
        const t = UI_STRINGS[curLang] || UI_STRINGS.ar;

        window.speechSynthesis.cancel();
        document.querySelectorAll('.tts-card-btn').forEach(b => {
            b.classList.remove('playing');
            b.innerHTML = t.listenLabel;
        });
        if (isPlaying) return;

        const utterance = new SpeechSynthesisUtterance(decodeURIComponent(encodedText));
        utterance.lang = TTS_LANG_MAP[curLang] || 'ar-SA';
if (curLang === 'ar' && getBestArabicVoice()) utterance.voice = getBestArabicVoice();

        utterance.rate = 0.92;
        btn.classList.add('playing');
        btn.innerHTML = t.stopLabel;
        utterance.onend = () => {
            btn.classList.remove('playing');
            btn.innerHTML = t.listenLabel;
        };
        utterance.onerror = () => {
            btn.classList.remove('playing');
            btn.innerHTML = t.listenLabel;
        };
        window.speechSynthesis.speak(utterance);
    };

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

    // 9. Language Detection & UI Translations (Ar, En, Fr, De, Es, It)
        // 9. Smart Language Detection (Ar, En, Fr, De, Es, It)
    async function detectLanguage(text) {
        const clean = text.trim();
        if (/[\u0600-\u06FF]/.test(clean)) return 'ar';

        const supported = ['en', 'fr', 'de', 'es', 'it'];
        try {

            const host = 'https://' + ['translate', 'googleapis', 'com'].join('.');
const path = '/translate_a/single?client=gtx&sl=auto&tl=en&dt=t&q=';
            
            const res = await fetch(host + path + encodeURIComponent(clean));
            if (res.ok) {
                const data = await res.json();
                const detected = (data && data[2]) ? String(data[2]).toLowerCase().slice(0, 2) : '';
                if (supported.includes(detected)) return detected;
            }
        } catch (e) {}

        if (/[äöüß]/i.test(clean) || /(ung|heit|keit|schaft|ich|licht|friede|gott|gebet|fasten|buch|wissen|wahrheit)$/i.test(clean)) return 'de';
        if (/[ñ¿¡]/i.test(clean) || /(ción|sión|dad|tad|miento|dias|días|paz|dios|oración|ayuno|libro|verdad)$/i.test(clean)) return 'es';
        if (/[ìòù]/i.test(clean) || /(zione|sione|tà|ezza|storia|pace|dio|preghiera|digiuno|verità|anima|cuore)$/i.test(clean)) return 'it';
        if (/[éèêëàâîïôûüçœæ]/i.test(clean) || /(tion|ment|ance|ence|eur|euse|ique|isme|livre|paix|dieu|prière|jeûne)$/i.test(clean)) return 'fr';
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
            jahiliTitle: 'شواهد الشعر الجاهلي والمخضرم (طبقات الاحتجاج اللغوي)',
            noPoetry: 'لم يتم العثور على أبيات شعرية مطابقة لهذا اللفظ ومشتقاته.',
            stage6Title: 'خلاصة الاستنباط والتدبر العملي (منهج الصلاح والفوز):'
        },
        en: {
            titles: {
                1: 'Level 1: Linguistic Origin of the Word (Root, Synonyms & Derivatives)',
                2: 'Level 2: Classification, Location & Quranic Verses Display',
                3: 'Level 3: Books & Chapters in the Old Testament (Torah), New Testament (4 Gospels) & Psalms (Zabur)',
                4: 'Level 4: Heritage & Narrations (Hadith Collections & Mishnah/Talmud)',
                5: 'Level 5: Classical Pre-Islamic Poetry (Al-Jahili)',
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
            jahiliTitle: 'Pre-Islamic Poetry Evidences (Al-Jahili)',
            noPoetry: 'No matching poetry verses found for this term.',
            stage6Title: 'Summary of Practical Deduction (Asalah wal Fawz Methodology):'
        },
        fr: {
            titles: {
                1: 'Niveau 1 : Origine linguistique du mot (Racine, Synonymes et Dérivés)',
                2: 'Niveau 2 : Classification, Emplacement et Affichage des Versets du Coran',
                3: 'Niveau 3 : Livres et Chapitres de l’Ancien Testament (Torah), du Nouveau Testament (4 Évangiles) et des Psaumes (Zabour)',
                4: 'Niveau 4 : Patrimoine et Récits (Recueils de Hadiths et Mishna/Talmud)',
                5: 'Niveau 5 : Poésie préislamique classique (Al-Jahili)',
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
            jahiliTitle: 'Témoignages de la poésie préislamique (Al-Jahili)',
            noPoetry: 'Aucun vers de poésie correspondant trouvé.',
            stage6Title: 'Synthèse de la déduction pratique (Méthode Asalah wal Fawz) :'
        },
        de: {
            titles: {
                1: 'Stufe 1: Sprachlicher Ursprung des Wortes (Wurzel, Synonyme & Ableitungen)',
                2: 'Stufe 2: Klassifizierung, Fundort & Anzeige der Koranverse',
                3: 'Stufe 3: Bücher & Kapitel im Alten Testament (Thora), Neuen Testament (4 Evangelien) & Psalmen (Zabur)',
                4: 'Stufe 4: Überlieferungen & Erbe (Hadith-Sammlungen & Mischna/Talmud)',
                5: 'Stufe 5: Vorislamische klassische Dichtung (Al-Jahili)',
                6: 'Stufe 6: Schlussfolgerung, Ableitung & Auslegung (Ta’wil)'
            },
            searchedWord: 'Gesuchter Begriff:',
            rootLabel: 'Sprachwurzel:',
            synonymsLabel: 'Synonyme (nur zur Kenntnis):',
            singularPluralLabel: 'Singular & Plural:',
            verbLabel: 'Verb',
            agentLabel: 'Partizip Aktiv',
            masdarLabel: 'Verbalnomen',
            placeLabel: 'Ortsnomen',
            totalOccurrences: 'Gesamtvorkommen dieses Begriffs im Heiligen Koran:',
            makkiCount: 'Mekkanisch',
            madaniCount: 'Medinensisch',
            listenLabel: '🔊 Anhören',
            stopLabel: '⏹ Stopp',
            noVerses: 'Keine passenden Verse im Koran für diesen Begriff gefunden.',
            torah: 'Thora (Altes Testament)',
            zabur: 'Zabur (Psalmen)',
            injeel: 'Evangelium (Neues Testament)',
            noBible: 'Keine passenden Stellen in den früheren Schriften gefunden.',
            sunnahHeader: 'Erstens: Überlieferungen in der Sunnah',
            talmudHeader: 'Zweitens: Überlieferungen im Talmud',
            noSunnah: 'Keine passenden Überlieferungen in den Hadith-Sammlungen gefunden.',
            noTalmud: 'Keine passenden Stellen im Talmud und der Mischna gefunden.',
            jahiliTitle: 'Zeugnisse der vorislamischen Dichtung (Al-Jahili)',
            noPoetry: 'Keine passenden Gedichtverse gefunden.',
            stage6Title: 'Zusammenfassung der praktischen Ableitung (Asalah wal Fawz Methodik):'
        },
        es: {
            titles: {
                1: 'Nivel 1: Origen lingüístico de la palabra (Raíz, Sinónimos y Derivados)',
                2: 'Nivel 2: Clasificación, Ubicación y Visualización de Aleyas del Corán',
                3: 'Nivel 3: Libros y Capítulos en el Antiguo Testamento (Torá), Nuevo Testamento (4 Evangelios) y Salmos (Zabur)',
                4: 'Nivel 4: Patrimonio y Narraciones (Colecciones de Hadices y Mishná/Talmud)',
                5: 'Nivel 5: Poesía clásica preislámica (Al-Jahili)',
                6: 'Nivel 6: Conclusión, Deducción e Interpretación (Ta’wil)'
            },
            searchedWord: 'Término buscado:',
            rootLabel: 'Raíz lingüística:',
            synonymsLabel: 'Sinónimos (solo informativo):',
            singularPluralLabel: 'Singular y Plural:',
            verbLabel: 'Verbo',
            agentLabel: 'Participio activo',
            masdarLabel: 'Sustantivo verbal',
            placeLabel: 'Nombre de lugar',
            totalOccurrences: 'Total de apariciones de este término en el Sagrado Corán:',
            makkiCount: 'Mequí',
            madaniCount: 'Medinés',
            listenLabel: '🔊 Escuchar',
            stopLabel: '⏹ Detener',
            noVerses: 'No se encontraron aleyas coincidentes en el Corán para este término.',
            torah: 'Torá (Antiguo Testamento)',
            zabur: 'Zabur (Salmos)',
            injeel: 'Evangelio (Nuevo Testamento)',
            noBible: 'No se encontraron pasajes coincidentes en las escrituras anteriores.',
            sunnahHeader: 'Primero: Lo mencionado en la Sunnah',
            talmudHeader: 'Segundo: Lo mencionado en el Talmud',
            noSunnah: 'No se encontraron narraciones coincidentes en la Sunnah.',
            noTalmud: 'No se encontraron pasajes coincidentes en el Talmud y la Mishná.',
            jahiliTitle: 'Testimonios de la poesía preislámica (Al-Jahili)',
            noPoetry: 'No se encontraron versos poéticos coincidentes.',
            stage6Title: 'Síntesis de la deducción práctica (Metodología Asalah wal Fawz):'
        },
        it: {
            titles: {
                1: 'Livello 1: Origine linguistica della parola (Radice, Sinonimi e Derivati)',
                2: 'Livello 2: Classificazione, Posizione e Visualizzazione dei Versetti del Corano',
                3: 'Livello 3: Libri e Capitoli nell’Antico Testamento (Torah), Nuovo Testamento (4 Vangeli) e Salmi (Zabur)',
                4: 'Livello 4: Patrimonio e Narrazioni (Raccolte di Hadith e Mishnah/Talmud)',
                5: 'Livello 5: Poesia classica preislamica (Al-Jahili)',
                6: 'Livello 6: Conclusione, Deduzione e Interpretazione (Ta’wil)'
            },
            searchedWord: 'Termine cercato:',
            rootLabel: 'Radice linguistica:',
            synonymsLabel: 'Sinonimi (solo a scopo informativo):',
            singularPluralLabel: 'Singolare e Plurale:',
            verbLabel: 'Verbo',
            agentLabel: 'Participio attivo',
            masdarLabel: 'Nome verbale',
            placeLabel: 'Nome di luogo',
            totalOccurrences: 'Occorrenze totali di questo termine nel Sacro Corano:',
            makkiCount: 'Meccana',
            madaniCount: 'Medinese',
            listenLabel: '🔊 Ascolta',
            stopLabel: '⏹ Ferma',
            noVerses: 'Nessun versetto corrispondente trovato nel Corano per questo termine.',
            torah: 'Torah (Antico Testamento)',
            zabur: 'Zabur (Salmi)',
            injeel: 'Vangelo (Nuovo Testamento)',
            noBible: 'Nessun passaggio corrispondente trovato nelle scritture precedenti.',
            sunnahHeader: 'Primo: Ciò che è riportato nella Sunnah',
            talmudHeader: 'Secondo: Ciò che è riportato nel Talmud',
            noSunnah: 'Nessuna narrazione corrispondente trovata negli Hadith.',
            noTalmud: 'Nessun passaggio corrispondente trovato nel Talmud e nella Mishnah.',
            jahiliTitle: 'Testimonianze della poesia preislamica (Al-Jahili)',
            noPoetry: 'Nessun verso poetico corrispondente trovato.',
            stage6Title: 'Sintesi della deduzione pratica (Metodo Asalah wal Fawz):'
        }
    };

    // 10. Exact Word Normalization, Root & Highlighting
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
    function getArabicDerivatives(word) {
        const cleanQ = normalizeForExactMatch(word, 'ar');
        const forms = new Set([cleanQ]);
        const rootStr = extractSimpleRoot(cleanQ);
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
            const qRoot = extractSimpleRoot(normQuery);
            return text.split(/(\s+)/).map(token => {
                if (/^\s+$/.test(token)) return token;
                const cleanTok = normalizeForExactMatch(token, 'ar').replace(/[^\u0621-\u064A]/g, '');
                const coreTok = cleanTok.replace(/^(وال|بال|كال|فال|لل|ال|و|ف|ب|ل)/, '');
                const tokRoot = extractSimpleRoot(coreTok);
                if (derivs.some(d => cleanTok === d || coreTok === d || coreTok.includes(d)) || (tokRoot && tokRoot === qRoot)) {
                    return `\x3Cspan class="hl-term">${token}\x3C/span>`;
                }
                return token;
            }).join('');
        } else {
            const escaped = exactQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const regex = new RegExp(`(\\b${escaped}\\w*\\b)`, 'gi');
            return text.replace(regex, '\x3Cspan class="hl-term">$1\x3C/span>');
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
                `اسم المفعول : ${entry ? entry.mafool : mafoolDef} | المبالغة / الصفة : ${entry ? entry.mubalagha : mubalaghaDef}`
            ],
            masdar: entry ? entry.masdar : masdarDef,
            place: entry ? entry.place : placeDef
        };
    }

           // 12. Unified Data Fetchers (Arabic Direct + Non-Arabic via English & Silent Translation)
    const QURAN_EDITIONS = {
        ar: 'quran-simple-clean',
        en: 'en.sahih',
        fr: 'fr.hamidullah',
        de: 'de.bubenheim',
        es: 'es.cortes',
        it: 'it.piccardo'
    };

    const gTranslateHost = 'https://' + ['translate', 'googleapis', 'com'].join('.');
    const quranApiBase = 'https://' + ['api', 'alquran', 'cloud'].join('.') + '/v1';
    const bollsApiBase = 'https://' + ['bolls', 'life'].join('.') + '/v2/find/';

    async function translateTextSilent(text, targetLang, sourceLang = 'auto') {
        if (!text || targetLang === sourceLang) return text;
        try {
            const url = `${gTranslateHost}/translate_a/single?client=gtx&sl=${sourceLang}&tl=${targetLang}&dt=t&q=${encodeURIComponent(String(text).slice(0, 900))}`;
            const res = await fetch(url);
            if (res.ok) {
                const json = await res.json();
                if (json && json[0]) return json[0].map(p => p[0]).join('').trim();
            }
        } catch (e) {}
        return text;
    }

    async function translateBatchSilent(texts, targetLang, sourceLang = 'en') {
        if (!Array.isArray(texts) || texts.length === 0 || targetLang === sourceLang) return texts;
        return Promise.all(texts.map(txt => translateTextSilent(txt, targetLang, sourceLang)));
    }

    async function fetchQuranExact(word, lang, enSearchWord) {
        const cleanQ = lang === 'ar' ? stripArabicDiacritics(word).trim() : (enSearchWord || word).trim();

        if (lang === 'ar') {
            const searchTerms = getArabicDerivatives(cleanQ).slice(0, 20);
            try {
                const responses = await Promise.all(
                    searchTerms.map(term =>
                        fetch(`${quranApiBase}/search/${encodeURIComponent(term)}/all/quran-simple-clean`)
                            .then(r => r.ok ? r.json() : null)
                            .catch(() => null)
                    )
                );
                const uniqueMatches = new Map();
                const cleanTerms = searchTerms.map(t => stripArabicDiacritics(t).replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي'));

                responses.forEach(json => {
                    if (json && json.data && Array.isArray(json.data.matches)) {
                        json.data.matches.forEach(m => {
                            if (!uniqueMatches.has(m.number)) {
                                const normText = stripArabicDiacritics(m.text).replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي');
                                const words = normText.split(/\s+/).map(w => w.replace(/[^\u0621-\u064A]/g, ''));
                                const isExact = words.some(w =>
                                    cleanTerms.some(term => new RegExp(`^(و|ف|ب|ك|ل|ال|وال|فال|بال|كال|لل)?${term}$`).test(w))
                                );
                                if (isExact) uniqueMatches.set(m.number, m);
                            }
                        });
                    }
                });

                return Array.from(uniqueMatches.values()).map(m => ({
                    globalNumber: m.number,
                    surahName: m.surah.name,
                    surahNumber: m.surah.number,
                    ayahNumber: m.numberInSurah,
                    revelationType: m.surah.revelationType === 'Meccan' ? 'makki' : 'madani',
                    text: m.text,
                    arabicText: ''
                })).sort((a, b) => (a.surahNumber - b.surahNumber) || (a.ayahNumber - b.ayahNumber));
            } catch (e) {
                return [];
            }
        }

        try {
            const enRes = await fetch(`${quranApiBase}/search/${encodeURIComponent(cleanQ)}/all/en.sahih`)
                .then(r => r.ok ? r.json() : null)
                .catch(() => null);

            const matches = (enRes && enRes.data && Array.isArray(enRes.data.matches)) ? enRes.data.matches : [];
            if (matches.length === 0) return [];

            const limited = matches.slice(0, 30);
            const targetEdition = QURAN_EDITIONS[lang] || 'en.sahih';

            const detailed = await Promise.all(
                limited.map(async (m) => {
                    const [arData, trData] = await Promise.all([
                        fetch(`${quranApiBase}/ayah/${m.number}/quran-uthmani`).then(r => r.ok ? r.json() : null).catch(() => null),
                        lang === 'en'
                            ? Promise.resolve({ data: { text: m.text } })
                            : fetch(`${quranApiBase}/ayah/${m.number}/${targetEdition}`).then(r => r.ok ? r.json() : null).catch(() => null)
                    ]);
                    let finalVerseText = trData?.data?.text || '';
                    if (!finalVerseText && lang !== 'en') {
                        finalVerseText = await translateTextSilent(m.text, lang, 'en');
                    }
                    return {
                        globalNumber: m.number,
                        surahName: m.surah.englishName,
                        surahNumber: m.surah.number,
                        ayahNumber: m.numberInSurah,
                        revelationType: m.surah.revelationType === 'Meccan' ? 'makki' : 'madani',
                        text: finalVerseText || m.text,
                        arabicText: arData?.data?.text || ''
                    };
                })
            );

            return detailed.sort((a, b) => (a.surahNumber - b.surahNumber) || (a.ayahNumber - b.ayahNumber));
        } catch (e) {
            return [];
        }
    }

            async function fetchBibleExact(word, lang, enSearchWord) {
        let cleanQ = lang === 'ar' ? word.trim() : (enSearchWord || word).trim();
        if (lang !== 'ar') {
            cleanQ = cleanQ.replace(/^(to|at|the|a|an|in|on|of)\s+/i, '').trim();
        }
        const sefariaHost = 'https://' + ['www', 'sefaria', 'org'].join('.');
        const bollsHost = 'https://' + ['bolls', 'life'].join('.') + '/v2/find/';

        try {
            const trans = lang === 'ar' ? 'SVD' : 'KJV';
            const url = `${bollsHost}${trans}?search=${encodeURIComponent(cleanQ)}&match_case=false&match_whole=false&limit=25&page=1`;
            const res = await fetch(url);
            let rawItems = [];

            if (res.ok) {
                const data = await res.json();
                const list = Array.isArray(data) ? data : (data.results || []);
                const bookNamesAr = {
                    1: 'التكوين', 2: 'الخروج', 3: 'اللاويين', 4: 'العدد', 5: 'التثنية',
                    19: 'المزامير (الزبور)', 20: 'الأمثال', 23: 'إشعياء',
                    40: 'إنجيل متى', 41: 'إنجيل مرقس', 42: 'إنجيل لوقا', 43: 'إنجيل يوحنا',
                    44: 'أعمال الرسل', 45: 'رومية', 66: 'الرؤيا'
                };

                rawItems = list.slice(0, 20).map(item => {
                    const bId = Number(item.book);
                    let category = 'torah';
                    if (bId === 19) category = 'zabur';
                    else if (bId >= 40) category = 'injeel';
                    const bName = lang === 'ar' ? (bookNamesAr[bId] || `سفر رقم ${bId}`) : (item.book_name || `Book ${bId}`);
                    const cleanText = String(item.text || '')
                        .replace(/\x3C[^>]*>/g, '')
                        .replace(/([A-Za-z\u00C0-\u024F])\d+/g, '$1')
                        .replace(/\s+/g, ' ')
                        .trim();
                    return { bookName: bName, chapter: item.chapter, verse: item.verse, category, text: cleanText };
                });
            }

            if (rawItems.length === 0) {
                const sRes = await fetch(`${sefariaHost}/api/search-wrapper`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ query: cleanQ, type: 'text', size: 12, filters: ['Tanakh'] })
                });
                if (sRes.ok) {
                    const sData = await sRes.json();
                    const hits = sData?.hits?.hits || [];
                    rawItems = hits.map(hit => {
                        const src = hit._source || {};
                        const ref = src.ref || 'Torah';
                        const cleanText = (src.exact || src.naive_lemmatizer || '').replace(/\x3C[^>]+>/g, '').trim();
                        return {
                            bookName: ref,
                            chapter: '',
                            verse: '',
                            category: /psalms/i.test(ref) ? 'zabur' : 'torah',
                            text: cleanText,
                            url: `${sefariaHost}/${encodeURIComponent(ref.replace(/\s+/g, '_'))}`
                        };
                    }).filter(i => i.text);
                }
            }

            if (lang !== 'ar' && lang !== 'en' && rawItems.length > 0) {
                const translatedTexts = await translateBatchSilent(rawItems.map(i => i.text), lang, 'en');
                rawItems.forEach((item, idx) => { item.text = translatedTexts[idx] || item.text; });
            }
            return rawItems;
        } catch (e) {
            return [];
        }
    }


    async function fetchSunnahUnified(word, lang, enSearchWord) {
        const isAr = lang === 'ar';
        const cleanQ = isAr ? stripArabicDiacritics(word).trim() : (enSearchWord || word).trim();
        const searchLang = isAr ? 'ar' : 'en';
        const results = [];
        const normTerms = isAr ? getArabicDerivatives(cleanQ) : [normalizeForExactMatch(cleanQ, 'en')];
        const hadithCdnBase = 'https://' + ['cdn', 'jsdelivr', 'net'].join('.') + '/gh/fawazahmed0/hadith-api@1/editions/';
        const sunnahSearchUrl = 'https://' + ['sunnah', 'com'].join('.') + '/search?q=' + encodeURIComponent(cleanQ);

        try {
            const collections = isAr
                ? [{ slug: 'ara-bukhari', name: 'صحيح البخاري' }, { slug: 'ara-muslim', name: 'صحيح مسلم' }]
                : [{ slug: 'eng-bukhari', name: 'Sahih al-Bukhari' }, { slug: 'eng-muslim', name: 'Sahih Muslim' }];

            await Promise.all(collections.map(async (col) => {
                try {
                    const r = await fetch(`${hadithCdnBase}${col.slug}.min.json`);
                    if (!r.ok) return;
                    const j = await r.json();
                    if (j && Array.isArray(j.hadiths)) {
                        for (const h of j.hadiths) {
                            if (!h.text) continue;
                            const normText = normalizeForExactMatch(h.text, searchLang);
                            if (normTerms.some(t => t.length >= 2 && normText.includes(t))) {
                                results.push({
                                    source: col.name,
                                    number: h.hadithnumber,
                                    text: h.text,
                                    url: sunnahSearchUrl
                                });
                                if (results.length >= 50) break;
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

        for (const item of rabiIndex) {
            const txt = isAr ? item.ar : item.en;
            if (normTerms.some(t => normalizeForExactMatch(txt, searchLang).includes(t))) {
                results.push({
                    source: isAr ? 'مسند الربيع بن حبيب' : 'Musnad al-Rabi ibn Habib',
                    number: item.num,
                    text: txt,
                    url: sunnahSearchUrl
                });
            }
        }

        const finalSlice = results.slice(0, 20);
        if (!isAr && lang !== 'en' && finalSlice.length > 0) {
            const translatedHadiths = await translateBatchSilent(finalSlice.map(h => h.text), lang, 'en');
            finalSlice.forEach((h, idx) => { h.text = translatedHadiths[idx] || h.text; });
        }
        return finalSlice;
    }

    async function fetchTalmudUnified(word, lang, enSearchWord) {
        const cleanQ = word.trim();
        const results = [];
        const sefariaHost = 'https://' + ['www', 'sefaria', 'org'].join('.');
        try {
            let searchQuery = lang === 'en' ? cleanQ : (enSearchWord || cleanQ);
            const specialMap = {
                'صوم': 'fasting', 'صيام': 'fasting', 'صلاة': 'prayer',
                'زكاة': 'charity', 'حج': 'pilgrimage', 'ربا': 'usury',
                'طلاق': 'divorce', 'سبت': 'Sabbath'
            };
            const normQ = cleanQ.replace(/[\u064B-\u065F]/g, '');
            if (specialMap[normQ]) searchQuery = specialMap[normQ];

            const res = await fetch(`${sefariaHost}/api/search-wrapper`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ query: searchQuery, type: 'text', size: 8, filters: ['Talmud', 'Mishnah'] })
            });
            if (!res.ok) return results;
            const data = await res.json();
            const hits = data?.hits?.hits || [];

            for (const hit of hits.slice(0, 8)) {
                const src = hit._source || {};
                const ref = src.ref || 'Talmud';
                const rawText = (src.exact || src.naive_lemmatizer || '').replace(/\x3C[^>]+>/g, '').trim();
                if (!rawText) continue;

                const finalText = lang === 'en' ? rawText : await translateTextSilent(rawText.slice(0, 450), lang, 'en');
                results.push({
                    badge: `Sefaria (${ref})`,
                    ref: ref,
                    text: finalText,
                    url: `${sefariaHost}/${encodeURIComponent(ref.replace(/\s+/g, '_'))}`
                });
            }
        } catch (err) {}
        return results;
    }

    async function fetchLevel1Extras(query, lang, rootStr) {
        let wikiMeaning = '';
        let derivatives = [];
        if (lang === 'ar') {
            const wikiHost = 'https://' + ['ar', 'wiktionary', 'org'].join('.');
            try {
                const wUrl = `${wikiHost}/w/api.php?action=query&prop=extracts&explaintext=1&format=json&origin=*&titles=${encodeURIComponent(query.trim())}`;
                const wRes = await fetch(wUrl);
                if (wRes.ok) {
                    const wJson = await wRes.json();
                    const firstPage = Object.values(wJson?.query?.pages || {})[0];
                    if (firstPage && firstPage.extract) {
                        wikiMeaning = firstPage.extract.split('\n').filter(l => l.trim() && !l.startsWith('=')).slice(0, 3).join(' — ');
                    }
                }
            } catch (e) {}

            try {
                const rootClean = rootStr.replace(/\s+/g, '');
                if (rootClean.length >= 2) {
                    const qUrl = `${quranApiBase}/search/${encodeURIComponent(rootClean)}/all/quran-simple-clean`;
                    const qRes = await fetch(qUrl);
                    if (qRes.ok) {
                        const qJson = await qRes.json();
                        const counts = {};
                        (qJson?.data?.matches || []).forEach(m => {
                            m.text.split(/\s+/).forEach(tok => {
                                const cleanTok = tok.replace(/[^\u0621-\u064A]/g, '');
                                if (cleanTok.length >= 3) counts[cleanTok] = (counts[cleanTok] || 0) + 1;
                            });
                        });
                        derivatives = Object.entries(counts)
                            .sort((a, b) => b[1] - a[1])
                            .slice(0, 12)
                            .map(([w, count]) => ({ word: w, count }));
                    }
                }
            } catch (e) {}
        }
        return { wikiMeaning, derivatives };
    }


    // 13. Render All 6 Levels
    function renderAllLevels(data) {
        const { query, lang, l1, verses, bible, sunnah, talmud } = data;
        const t = UI_STRINGS[lang] || UI_STRINGS.ar;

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
                ? `\x3Cdiv style="margin-top:12px;padding-top:10px;border-top:1px dashed #cbd5e1;">
                    ${data.l1Extras.wikiMeaning ? `\x3Cp>\x3Cstrong>المعنى المعجمي (ويكاموس):\x3C/strong> ${data.l1Extras.wikiMeaning}\x3C/p>` : ''}
                    ${data.l1Extras.derivatives.length > 0 ? `\x3Cp style="margin-top:8px;">\x3Cstrong>أبرز المشتقات والصيغ في القرآن:\x3C/strong> ${data.l1Extras.derivatives.map(d => `\x3Cspan class="surah-type-badge" style="margin:2px;">${d.word} (${d.count})\x3C/span>`).join(' ')}\x3C/p>` : ''}
                   \x3C/div>`
                : '';

            c1.innerHTML = `
                \x3Cp>\x3Cstrong>${t.searchedWord}\x3C/strong> \x3Cspan style="color:#6b1d2f;font-weight:800;">${query}\x3C/span>\x3C/p>
                \x3Cp>\x3Cstrong>${t.rootLabel}\x3C/strong> \x3Cspan style="color:var(--primary);font-weight:800;font-size:1.15rem;">(${l1.root})\x3C/span>\x3C/p>
                \x3Cp>\x3Cstrong>${t.synonymsLabel}\x3C/strong> ${l1.synonyms}\x3C/p>
                \x3Cp style="margin-bottom:10px;">\x3Cstrong>${t.singularPluralLabel}\x3C/strong> ${l1.singularPlural}\x3C/p>
                \x3Ctable class="deriv-table">
                    \x3Ctbody>
                        \x3Ctr>
                            \x3Cth style="width:24%;">${t.verbLabel}\x3C/th>
                            \x3Ctd>
                                \x3Cdiv>${l1.verbRows[0]}\x3C/div>
                                \x3Cdiv>${l1.verbRows[1]}\x3C/div>
                                \x3Cdiv>${l1.verbRows[2]}\x3C/div>
                                \x3Cdiv>${l1.verbRows[3]}\x3C/div>
                            \x3C/td>
                        \x3C/tr>
                        \x3Ctr>
                            \x3Cth>${t.agentLabel}\x3C/th>
                            \x3Ctd>
                                \x3Cdiv>${l1.agentRows[0]}\x3C/div>
                                \x3Cdiv>${l1.agentRows[1]}\x3C/div>
                                \x3Cdiv>${l1.agentRows[2] || ''}\x3C/div>
                            \x3C/td>
                        \x3C/tr>
                        \x3Ctr>
                            \x3Cth>${t.masdarLabel}\x3C/th>
                            \x3Ctd>${l1.masdar}\x3C/td>
                        \x3C/tr>
                        \x3Ctr>
                            \x3Cth>${t.placeLabel}\x3C/th>
                            \x3Ctd>${l1.place}\x3C/td>
                        \x3C/tr>
                    \x3C/tbody>
                \x3C/table>
                ${extrasHtml}
            `;
        }

        // Level 2 Content
        const c2 = document.getElementById('content-2');
        if (c2) {
            const makkiCount = verses.filter(v => v.revelationType === 'makki').length;
            const madaniCount = verses.filter(v => v.revelationType === 'madani').length;
            const quranHost = 'https://quran.com';

            if (verses.length === 0) {
                c2.innerHTML = `\x3Cp>${t.noVerses}\x3C/p>`;
            } else {
                const versesHtml = verses.map(v => {
                    const revLabel = v.revelationType === 'makki' ? t.makkiCount : t.madaniCount;
                    const revClass = v.revelationType === 'makki' ? 'surah-makki' : 'surah-madani';
                    const arHeader = v.arabicText ? `\x3Cdiv class="verse-text" style="margin-bottom:4px;">﴿ ${v.arabicText} ﴾\x3C/div>` : '';
                    const mainVerseText = lang === 'ar'
                        ? `\x3Cdiv class="verse-text">﴿ ${highlightExactTerm(v.text, query, 'ar')} ﴾\x3C/div>`
                        : `\x3Cdiv style="font-size:1.05rem;line-height:1.7;color:#1e293b;">${highlightExactTerm(v.text, query, lang)}\x3C/div>`;
                    const quranUrl = v.surahNumber ? `${quranHost}/${v.surahNumber}/${v.ayahNumber}` : quranHost;

                    return `
                    \x3Cdiv class="verse-box">
                        ${arHeader}
                        ${mainVerseText}
                        \x3Cdiv class="verse-meta" style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px;">
                            \x3Cdiv>
                                \x3Cspan>${v.surahName} — ${v.ayahNumber}\x3C/span>
                                \x3Cspan class="surah-type-badge ${revClass}">${revLabel}\x3C/span>
                            \x3C/div>
                            \x3Cdiv style="display:flex; align-items:center; justify-content:space-between; width:100%; margin-top:4px;">
                                \x3Cbutton type="button" class="ayah-audio-btn" data-default-label="${t.listenLabel}" data-stop-label="${t.stopLabel}" onclick="playAyahAudio(${v.globalNumber}, this)">${t.listenLabel}\x3C/button>
                                \x3Ca href="${quranUrl}" target="_blank" rel="noopener" class="source-link">Quran.com ↗\x3C/a>
                            \x3C/div>
                        \x3C/div>
                    \x3C/div>`;
                }).join('');

                c2.innerHTML = `
                    \x3Cdiv class="deriv-group-title">${t.totalOccurrences} \x3Cstrong>${verses.length}\x3C/strong> (${t.makkiCount}: ${makkiCount} | ${t.madaniCount}: ${madaniCount})\x3C/div>
                    ${versesHtml}
                `;
            }
        }

        // Level 3 Content
        const c3 = document.getElementById('content-3');
        if (c3) {
            if (bible.length === 0) {
                c3.innerHTML = `\x3Cp>${t.noBible}\x3C/p>`;
            } else {
                c3.innerHTML = bible.map(b => {
                    const isInjeel = b.category === 'injeel';
                    const rawLabel = b.category === 'zabur' ? t.zabur : (isInjeel ? t.injeel : t.torah);
                    const catLabel = (rawLabel || '').replace(/\s*\(.*?\)/g, '').trim();
                    const badgeClass = b.category === 'zabur' ? 'badge-zabur' : (isInjeel ? 'badge-injeel' : 'badge-torah');
                    const sourceName = isInjeel ? 'Bible.com' : 'Sefaria';
                    const bibleLangPath = ['ar', 'en', 'fr', 'de', 'es', 'it'].includes(lang) ? lang : 'en';
                    const defaultUrl = isInjeel
                        ? `https://bible.com{bibleLangPath}/search/bible?q=${encodeURIComponent(b.bookName + ' ' + b.chapter + ':' + b.verse)}`
                        : `https://sefaria.org{encodeURIComponent(b.bookName + ' ' + b.chapter + ':' + b.verse)}`;
                    const finalUrl = b.url || defaultUrl;

                    return `
                    \x3Cdiv class="verse-box">
                        \x3Cdiv class="verse-text" style="font-size:1.1rem;">${highlightExactTerm(b.text, query, lang)}\x3C/div>
                        \x3Cdiv class="verse-meta" style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
                            \x3Cdiv style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                                \x3Cspan>${b.bookName} (${b.chapter}:${b.verse})\x3C/span>
                                \x3Cspan class="surah-type-badge ${badgeClass}">${catLabel}\x3C/span>
                            \x3C/div>
                            \x3Cdiv style="display:flex; align-items:center; gap:8px; flex-shrink:0;">
                                \x3Cbutton type="button" class="ayah-audio-btn tts-card-btn"onclick="playCardTTS(this)"
{encodeURIComponent(b.text)}')">${t.listenLabel}\x3C/button>
                                \x3Ca href="${finalUrl}" target="_blank" rel="noopener" class="source-link" style="white-space:nowrap;">${sourceName} ↗\x3C/a>
                            \x3C/div>
                        \x3C/div>
                    \x3C/div>`;
                }).join('');
            }
        }

        // Level 4 Content
        const c4 = document.getElementById('content-4');
        if (c4) {
            const sunnahHtml = sunnah.length === 0
                ? `\x3Cp>${t.noSunnah}\x3C/p>`
                : sunnah.map(s => `
                    \x3Cdiv class="verse-box">
                        \x3Cdiv class="verse-text" style="font-size:1.1rem;">${highlightExactTerm(s.text, query, lang)}\x3C/div>
                        \x3Cdiv class="verse-meta" style="justify-content:space-between;">
                            \x3Cspan class="surah-type-badge badge-sunnah">[${s.source} — ${s.number}]\x3C/span>
                            \x3Cdiv style="display:flex; align-items:center; gap:8px; flex-shrink:0;">
                                \x3Cbutton type="button" class="ayah-audio-btn tts-card-btn"onclick="playCardTTS(this)"
{encodeURIComponent(s.text)}')">${t.listenLabel}\x3C/button>
                                \x3Ca href="${s.url}" target="_blank" rel="noopener" class="source-link" style="white-space:nowrap;">Sunnah.com ↗\x3C/a>
                            \x3C/div>
                        \x3C/div>
                    \x3C/div>
                `).join('');

            const talmudHtml = talmud.length === 0
                ? `\x3Cp>${t.noTalmud}\x3C/p>`
                : talmud.map(tm => [
                    `\x3Cdiv class="verse-box">`,
                    `\x3Cdiv class="verse-text" style="font-size:1.1rem;">${highlightExactTerm(tm.text, query, lang)}\x3C/div>`,
                    `\x3Cdiv class="verse-meta" style="justify-content:space-between;">`,
                    `\x3Cspan>\x3Cspan class="surah-type-badge badge-talmud">[${tm.badge}]\x3C/span> ${tm.ref}\x3C/span>`,
                    `\x3Cdiv style="display:flex; align-items:center; gap:8px; flex-shrink:0;">`,
                    `\x3Cbutton type="button" class="ayah-audio-btn tts-card-btn" onclick="playCardTTS(this)"
{encodeURIComponent(tm.text)}')">${t.listenLabel}\x3C/button>`,
                    `\x3Ca href="${tm.url}" target="_blank" rel="noopener" class="source-link" style="white-space:nowrap;">Sefaria ↗\x3C/a>`,
                    `\x3C/div>\x3C/div>\x3C/div>`
                ].join('')).join('');

            c4.innerHTML = [
                `\x3Cdiv class="deriv-group-title">${t.sunnahHeader}\x3C/div>${sunnahHtml}`,
                `\x3Cdiv class="deriv-group-title" style="margin-top:18px;">${t.talmudHeader}\x3C/div>${talmudHtml}`,
                `\x3Cdiv style="margin-top: 16px; text-align: center; padding: 12px; background: rgba(212, 175, 55, 0.08); border-radius: 10px; border: 1px dashed rgba(212, 175, 55, 0.4);">`,
                `\x3Ca href="https://sefaria.org" target="_blank" rel="noopener" class="source-link" style="font-size: 0.95rem; font-weight: bold;">📚 Sefaria (Talmud & Mishnah) ↗\x3C/a>\x3C/div>`
            ].join('');
        }
        // Level 5 Content (Umm Al-Qura Poetry Encyclopedia + Core Diwan)
        const c5 = document.getElementById('content-5');
        if (c5) {
            const loadingMsg = lang === 'ar' ? 'جاري استقراء اللفظ ومشتقاته في دواوين العرب...' : 'Searching classical poetry...';
            c5.innerHTML = `\x3Cdiv class="deriv-group-title">${t.jahiliTitle}\x3C/div>\x3Cp>${loadingMsg}\x3C/p>`;

            (async () => {
                const results = [];
                const seenVerses = new Set();
                const cleanQ = query.trim();
                const uquPoetryUrl = 'https://uqu.edu.sa' + encodeURIComponent(cleanQ);
                let searchTerms = [cleanQ];

                if (lang === 'ar') {
                    const derivs = getArabicDerivatives(cleanQ);
                    if (Array.isArray(derivs) && derivs.length > 0) searchTerms = derivs;
                }

                const normArabic = (str) => (str || '')
                    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
                    .replace(/[أإآ]/g, 'ا')
                    .replace(/ى/g, 'ي');

                const termsSet = new Set();
                searchTerms.forEach(termItem => {
                    const n = normArabic(termItem).replace(/[^\u0621-\u064A]/g, '');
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
                        seenVerses.add(normArabic(item.text));
                        results.push(item);
                    }
                }

                const isPurePoetry = (txt) => {
                    if (!txt || txt.length < 18 || txt.length > 135) return false;
                    if (/[0-9٠-٩©®«»<>()[\]:؛،؟!]/.test(txt)) return false;
                    if (/(قال|ذكر|كتاب|شرح|صفحة|الجزء|باب|المؤلف|تحقيق|رواية|يقول)/.test(txt)) return false;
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
                        const targetUrl = p.url || uquPoetryUrl;
                        return [
                            `\x3Cdiv class="verse-box">`,
                            `\x3Cdiv class="verse-text" style="font-size:1.1rem; line-height:1.9;">${highlightExactTerm(p.text, query, lang)}\x3C/div>`,
                            `\x3Cdiv class="verse-meta" style="display:flex; flex-direction:row; flex-wrap:nowrap; align-items:center; justify-content:space-between; gap:8px; margin-top:8px;">`,
                            `\x3Cspan class="surah-type-badge badge-sunnah" style="min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">[${metaParts}]\x3C/span>`,
                            `\x3Cdiv style="display:flex; align-items:center; gap:8px; flex-shrink:0;">`,
                            `\x3Cbutton type="button" class="ayah-audio-btn tts-card-btn"onclick="playCardTTS(this)"
{encodeURIComponent(p.text)}')">${t.listenLabel}\x3C/button>`,
                            `\x3Ca href="${targetUrl}" target="_blank" rel="noopener" class="source-link" style="white-space:nowrap;">موسوعة الشعر ↗\x3C/a>`,
                            `\x3C/div>\x3C/div>\x3C/div>`
                        ].join('');
                    }).join('');

                    c5.innerHTML = `\x3Cdiv class="deriv-group-title">${t.jahiliTitle} (${list.length})\x3C/div>${poetryHtml}`;
                };

                if (results.length > 0) renderPoetryList(results);

                const nonJahiliBooks = /(الصواعق|الفتاوى|تفسير|صحيح|سنن|مسند|شرح|مجموع|كتاب|الرسالة|البداية|الكامل في التاريخ|تاريخ|طبقات|وفيات|الأغاني|العقد الفريد|البيان والتبيين|الحيوان|المستطرف|نهاية الأرب|صبح الأعشى|لسان العرب|تاج العروس|القاموس|المعجم)/;

                await Promise.all(cleanTerms.slice(0, 3).map(async (term) => {
                    try {
                        const params = new URLSearchParams({
                            action: 'query', generator: 'search',
                            gsrsearch: `"${term}" (ديوان OR معلقة) -تفسير -حديث -فتاوى -فقه`,
                            gsrlimit: '15', prop: 'extracts', explaintext: '1',
                            format: 'json', formatversion: '2', origin: '*'
                        });
                        const res = await fetch(`https://wikisource.org{params.toString()}`);
                        if (!res.ok) return;
                        const data = await res.json();
                        const pages = data?.query?.pages || [];

                        for (const page of pages) {
                            if (!page.extract) continue;
                            const rawTitle = page.title || '';
                            if (nonJahiliBooks.test(rawTitle)) continue;

                            const pTitle = rawTitle.replace(/\//g, ' — ');
                            const lines = page.extract
                                .split('\n')
                                .map(l => l.replace(/[\*\#\_\~\[\]\{\}]+/g, '').trim())
                                .filter(Boolean);

                            for (let i = 0; i < lines.length; i++) {
                                let candidate = lines[i];
                                if (!candidate.includes('—') && i + 1 < lines.length) {
                                    candidate = `${lines[i]} — ${lines[i + 1]}`;
                                }
                                if (isPurePoetry(candidate) && matchesWord(candidate)) {
                                    const normV = normArabic(candidate);
                                    if (!seenVerses.has(normV)) {
                                        seenVerses.add(normV);
                                        results.push({
                                            poet: pTitle,
                                            era: 'ديوان شعري (ويكي مصدر)',
                                            meter: '',
                                            rank: 3,
                                            text: candidate,
                                            url: 'https://wikisource.org' + encodeURIComponent(rawTitle)
                                        });
                                    }
                                }
                            }
                        }
                        if (results.length > 0) renderPoetryList(results);
                    } catch (e) {}
                }));

                if (results.length === 0) {
                    c5.innerHTML = `\x3Cdiv class="deriv-group-title">${t.jahiliTitle}\x3C/div>\x3Cp>${t.noPoetry}\x3C/p>`;
                } else {
                    renderPoetryList(results);
                }
            })();
        }

        // Level 6 Content (6 Languages)
        const c6 = document.getElementById('content-6');
        if (c6) {
            const stage6Summaries = {
                ar: `هنا نصل إلى المرحلة الأخيرة من عملية التدبر؛ فبعد استقراء لفظ \x3Cstrong>«${query}»\x3C/strong> في جميع مواضعه القرآنية (\x3Cstrong>${verses.length}\x3C/strong> موضعاً) ومقارنته بالكتب السابقة والمرويات والشعر، يتبيّن الميزان القرآني الحاكم الذي يُزيل اللبس، ويُظهر المحكم من المتشابه، ويُثمر \x3Cstrong>الصلاح\x3C/strong> في الفهم والعمل، ويُحقق \x3Cstrong>الفوز\x3C/strong> في الدنيا والآخرة باتباع المحكم من التنزيل والاجتهاد في فهم المعاني والمقاصد ومحاولة التأويل، والذي يبقى شخصياً ولا يُلزم أحداً غيرك حتى لا تزر وازرة وزر أخرى؛ ولتعلم أن أي قرار ستتخذه إنما هو اختيارك أنت وستُحاسَب عليه أو تُجزى عليه، فلا تستعجل وتيقّن أن كل ما ستتوصل إليه يبقى ضمن شبه المؤكد ولا يمكن الجزم بأنه اليقين لمحدودية العقل البشري ولانفراد الله سبحانه بعلم الغيب.`,
                en: `After examining \x3Cstrong>"${query}"\x3C/strong> across all \x3Cstrong>${verses.length}\x3C/strong> Quranic occurrences and comparing it with previous scriptures, narrations, and classical poetry, the governing Quranic criterion clarifies the unambiguous (Muhkam) from the allegorical (Mutashabih), cultivating \x3Cstrong>Asalah\x3C/strong> (righteousness) and achieving \x3Cstrong>Al-Fawz\x3C/strong> (ultimate success) through personal, responsible reflection.`,
                fr: `Après l'étude exhaustive du terme \x3Cstrong>« ${query} »\x3C/strong> dans ses \x3Cstrong>${verses.length}\x3C/strong> occurrences coraniques et sa comparaison avec les écritures, récits et poésies, le critère coranique éclaire le sens explicite (Muhkam) par rapport à l'allégorique (Mutashabih), favorisant \x3Cstrong>Asalah\x3C/strong> (la droiture) et \x3Cstrong>Al-Fawz\x3C/strong> (le succès) selon une réflexion personnelle responsable.`,
                de: `Nach der Untersuchung des Begriffs \x3Cstrong>„${query}“\x3C/strong> über alle \x3Cstrong>${verses.length}\x3C/strong> Koranstellen hinweg und dem Vergleich mit früheren Schriften, Überlieferungen und Dichtung klärt der koranische Maßstab das Eindeutige (Muhkam) vom Gleichnishaften (Mutashabih) und führt zu \x3Cstrong>Asalah\x3C/strong> (Rechtschaffenheit) und \x3Cstrong>Al-Fawz\x3C/strong> (Erfolg) in persönlicher Verantwortung.`,
                es: `Tras examinar el término \x3Cstrong>«${query}»\x3C/strong> en sus \x3Cstrong>${verses.length}\x3C/strong> apariciones coránicas y compararlo con las escrituras anteriores, narraciones y poesía, el criterio coránico distingue lo claro (Muhkam) de lo alegórico (Mutashabih), cultivando \x3Cstrong>Asalah\x3C/strong> (rectitud) y logrando \x3Cstrong>Al-Fawz\x3C/strong> (éxito) mediante una reflexión personal y responsable.`,
                it: `Dopo aver esaminato il termine \x3Cstrong>«${query}»\x3C/strong> in tutte le sue \x3Cstrong>${verses.length}\x3C/strong> occorrenze coraniche e averlo confrontato con le scritture precedenti, le narrazioni e la poesia, il criterio coranico distingue il chiaro (Muhkam) dall'allegorico (Mutashabih), coltivando \x3Cstrong>Asalah\x3C/strong> (rettitudine) e raggiungendo \x3Cstrong>Al-Fawz\x3C/strong> (successo) attraverso una riflessione personale e responsabile.`
            };

            const summaryText = stage6Summaries[lang] || stage6Summaries.ar;

            c6.innerHTML = [
                `\x3Cdiv class="deriv-group-title">${t.stage6Title}\x3C/div>`,
                `\x3Cbutton onclick="saveTadabburReport()" style="background-color: #1b4332; color: #ffffff; border: 2px solid #c9a227; padding: 10px 20px; border-radius: 8px; font-family: inherit; font-size: 14px; font-weight: bold; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; width: fit-content; margin: 12px auto 16px auto; box-shadow: 0 2px 5px rgba(0,0,0,0.1);">`,
                `حفظ الملف 📥   Save File\x3C/button>`,
                `\x3Cdiv class="stage6-directive">${summaryText}\x3C/div>`
            ].join('');
        }
    }

       // Safe fallback wrapper for playCardTTS against apostrophes in Fr/It/En
    const originalPlayCardTTS = window.playCardTTS;
    window.playCardTTS = function(btn, encodedText) {
        if (!btn) return;
        let textToSpeak = '';
        if (encodedText) {
            try { textToSpeak = decodeURIComponent(encodedText); } catch (e) { textToSpeak = encodedText; }
        }
        if (!textToSpeak) {
            const box = btn.closest('.verse-box');
            const vText = box ? box.querySelector('.verse-text') : null;
            textToSpeak = vText ? vText.innerText.trim() : '';
        }
        if (originalPlayCardTTS && textToSpeak) {
            originalPlayCardTTS(btn, encodeURIComponent(textToSpeak));
        }
    };

    // 14. Execute Search Flow
    async function runSearch() {
        const rawQuery = inputWord ? inputWord.value.trim() : '';
        if (!rawQuery) return;

        stopVerseAudio();
        stopFullSpeech();

        if (resultsWrapper) resultsWrapper.style.display = 'none';
        if (loader) loader.style.display = 'flex';

        try {
            const lang = await detectLanguage(rawQuery);
            const enSearchWord = (lang === 'ar' || lang === 'en')
                ? rawQuery
                : await translateTextSilent(rawQuery, 'en', lang);

            const l1 = analyzeWordLevel1(rawQuery, lang);
            const rootForL1 = (l1.root && l1.root !== '—') ? l1.root : extractSimpleRoot(rawQuery);

            const [verses, bible, sunnah, talmud, l1Extras] = await Promise.all([
                fetchQuranExact(rawQuery, lang, enSearchWord),
                fetchBibleExact(rawQuery, lang, enSearchWord),
                fetchSunnahUnified(rawQuery, lang, enSearchWord),
                fetchTalmudUnified(rawQuery, lang, enSearchWord),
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
            alert('سبب التوقف: ' + err.message);
            if (loader) loader.style.display = 'none';
        }
    }


    if (submitBtn) submitBtn.addEventListener('click', runSearch);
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
    const keyword = (searchInput && searchInput.value.trim()) ? searchInput.value.trim() : 'بحث_تدبري';

    let report = '=========================================\n';
    report += '   منهج الصلاح والفوز - تقرير تدبر بحثي   \n';
    report += '=========================================\n';
    report += `الكلمة / المفهوم: ${keyword}\n`;
    report += `تاريخ الحفظ: ${new Date().toLocaleDateString('ar-EG')}\n`;
    report += '=========================================\n\n';

    const bodyText = document.body.innerText
        .replace(/حفظ الملف 📥\s*Save File/g, '')
        .trim();
    report += bodyText;

    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(report).then(() => {
            alert('✅ تم نسخ تقرير التدبر بالكامل إلى الحافظة!\nيمكنك الآن لصقه في الملاحظات أو إرساله مباشرة.');
        }).catch(() => fallbackCopy(report));
    } else {
        fallbackCopy(report);
    }

    try {
        const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `تدبر_${keyword}_منهج_الصلاح_والفوز.txt`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    } catch (e) {}
};

function fallbackCopy(text) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand('copy');
    document.body.removeChild(textArea);
    alert('✅ تم نسخ التقرير بالكامل! يمكنك الآن لصقه في تطبيق الملاحظات.');
}
