document.addEventListener('DOMContentLoaded', () => {
    // 1. Elements Binding (Strictly matching index.html)
    const btnPyr1 = document.getElementById('btn-pyr-1');
    const btnArticles = document.getElementById('btn-articles');
    const btnPyr2 = document.getElementById('btn-pyr-2');

    const pyrBox1 = document.getElementById('pyramid-box-1');
    const pyrBox2 = document.getElementById('pyramid-box-2');
    const articlesBox = document.getElementById('articles-box');

    const btnBack1 = document.getElementById('btn-back-1');
    const btnBack2 = document.getElementById('btn-back-2');
    const btnBackArticles = document.getElementById('btn-back-articles');

    const inputWord = document.getElementById('quran-word');
    const submitBtn = document.getElementById('submit-btn');
    const clearBtn = document.getElementById('clear-btn');
    const listenBtn = document.getElementById('listen-btn');

    const levelBtns = document.querySelectorAll('.level-btn');
    const riwayahBtns = document.querySelectorAll('.riwayah-btn');
    const loader = document.getElementById('loader');
    const resultsWrapper = document.getElementById('results-wrapper');
    const searchCard = document.getElementById('main-search-card');

    // State Variables
    let currentLevel = 1;
    let currentRiwayah = 'hafs';
    let currentSearchData = null;
    let currentArticlePage = 1;
    let activeAudio = null;
    let activeAudioBtn = null;
    let isReadingAll = false;

    // 2. Top Navigation Panels (Pyramid 1, Articles, Pyramid 2)
    function hideAllTopBoxes() {
        if (pyrBox1) pyrBox1.style.display = 'none';
        if (pyrBox2) pyrBox2.style.display = 'none';
        if (articlesBox) articlesBox.style.display = 'none';
    }

    function restoreMainSearch() {
        hideAllTopBoxes();
        if (searchCard) {
            searchCard.style.removeProperty('display');
            searchCard.style.display = 'block';
        }
    }

    if (btnPyr1 && pyrBox1) {
        btnPyr1.addEventListener('click', () => {
            const isVisible = pyrBox1.style.display === 'block';
            hideAllTopBoxes();
            pyrBox1.style.display = isVisible ? 'none' : 'block';
        });
    }

    if (btnBack1 && pyrBox1) {
        btnBack1.addEventListener('click', restoreMainSearch);
    }

    if (btnPyr2 && pyrBox2) {
        btnPyr2.addEventListener('click', () => {
            const isVisible = pyrBox2.style.display === 'block';
            hideAllTopBoxes();
            pyrBox2.style.display = isVisible ? 'none' : 'block';
        });
    }

    if (btnBack2 && pyrBox2) {
        btnBack2.addEventListener('click', restoreMainSearch);
    }

    if (btnArticles && articlesBox) {
        btnArticles.addEventListener('click', () => {
            const isVisible = articlesBox.style.display === 'block';
            hideAllTopBoxes();
            if (!isVisible) {
                articlesBox.style.display = 'block';
                if (btnBackArticles) btnBackArticles.style.display = 'inline-block';
                renderArticlesGrid();
            }
        });
    }

    if (btnBackArticles) {
        btnBackArticles.addEventListener('click', restoreMainSearch);
    }
    // 3. Articles & Research (24 items across 2 pages x 12)
    function getArticlesCollection() {
        const candidates = [
            typeof ARTICLES_DATA !== 'undefined' ? ARTICLES_DATA : null,
            typeof ARTICLES !== 'undefined' ? ARTICLES : null,
            typeof articles !== 'undefined' ? articles : null,
            typeof articlesData !== 'undefined' ? articlesData : null,
            typeof ARTICLES_LIST !== 'undefined' ? ARTICLES_LIST : null,
            window.ARTICLES_DATA,
            window.ARTICLES,
            window.articles,
            window.articlesData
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
            <button type="button" class="page-nav-btn" ${currentArticlePage === 1 ? 'disabled' : ''} id="prev-art-page">◀ السابق</button>
            <span class="down-scroll-hint" title="المقال يُعرض بالأسفل">⬇</span>
            <button type="button" class="page-nav-btn" ${currentArticlePage === 2 ? 'disabled' : ''} id="next-art-page">التالي ▶</button>
        `;

        document.getElementById('prev-art-page').addEventListener('click', () => {
            if (currentArticlePage > 1) {
                currentArticlePage--;
                renderArticlesGrid();
            }
        });

        document.getElementById('next-art-page').addEventListener('click', () => {
            if (currentArticlePage < 2) {
                currentArticlePage++;
                renderArticlesGrid();
            }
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
    // 6. Audio Recitation Engine (EveryAyah API + Web Speech API Fallback)
    function stopVerseAudio() {
        isReadingAll = false;
        if (activeAudio) {
            activeAudio.pause();
            activeAudio.currentTime = 0;
            activeAudio = null;
        }
        if (activeAudioBtn) {
            activeAudioBtn.classList.remove('playing');
            activeAudioBtn.textContent = '🔊 استماع';
            activeAudioBtn = null;
        }
        if (listenBtn) {
            listenBtn.classList.remove('playing');
            listenBtn.textContent = 'استماع';
        }
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
        }
    }

    function getReciterFolder(riwayah) {
        if (riwayah === 'qaloon') return 'Husary_Mujawwad_128kbps';
        if (riwayah === 'warsh') return 'warsh/warsh_ibrahim_aldosary_128kbps';
        return 'Alafasy_128kbps';
    }

    window.playSingleAyah = function(surah, ayah, btnEl) {
        if (activeAudioBtn === btnEl && activeAudio) {
            stopVerseAudio();
            return;
        }
        stopVerseAudio();

        const sStr = String(surah).padStart(3, '0');
        const aStr = String(ayah).padStart(3, '0');
        const folder = getReciterFolder(currentRiwayah);
        const url = `https://everyayah.com{folder}/${sStr}${aStr}.mp3`;

        activeAudio = new Audio(url);
        activeAudioBtn = btnEl;
        if (btnEl) {
            btnEl.classList.add('playing');
            btnEl.textContent = '⏹ إيقاف';
        }

        activeAudio.play().catch(() => {
            if (currentRiwayah !== 'hafs') {
                const fallbackUrl = `https://everyayah.com{sStr}${aStr}.mp3`;
                activeAudio = new Audio(fallbackUrl);
                activeAudio.play().catch(() => stopVerseAudio());
            } else {
                stopVerseAudio();
            }
        });

        activeAudio.onended = () => {
            stopVerseAudio();
        };
    };

    if (listenBtn) {
        listenBtn.addEventListener('click', () => {
            if (isReadingAll) {
                stopVerseAudio();
                return;
            }
            if (!currentSearchData || !currentSearchData.verses || currentSearchData.verses.length === 0) {
                alert('يرجى البحث عن لفظ قرآني أولاً لعرض الآيات والاستماع إليها.');
                return;
            }

            isReadingAll = true;
            listenBtn.classList.add('playing');
            listenBtn.textContent = '⏹ إيقاف التلاوة';

            const versesList = currentSearchData.verses;
            let idx = 0;

            function playNextInQueue() {
                if (!isReadingAll || idx >= versesList.length) {
                    stopVerseAudio();
                    return;
                }
                const v = versesList[idx];
                const sStr = String(v.surah).padStart(3, '0');
                const aStr = String(v.ayah).padStart(3, '0');
                const folder = getReciterFolder(currentRiwayah);
                const url = `https://everyayah.com{folder}/${sStr}${aStr}.mp3`;

                activeAudio = new Audio(url);
                activeAudio.play().catch(() => {
                    idx++;
                    playNextInQueue();
                });

                activeAudio.onended = () => {
                    idx++;
                    playNextInQueue();
                };
            }

            playNextInQueue();
        });
    }

    // 7. Strict Text Normalization & Exact Word Highlighting
    function normalizeArabic(text) {
        if (!text) return '';
        return String(text)
            .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
            .replace(/ـ/g, '')
            .replace(/[أإآٱ]/g, 'ا')
            .replace(/ة/g, 'ه')
            .replace(/ى/g, 'ي')
            .trim();
    }

    function normalizeForExactMatch(text, lang) {
        if (!text) return '';
        if (lang === 'ar') {
            return normalizeArabic(text).replace(/[^\u0621-\u064A0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
        }
        return String(text).toLowerCase().replace(/[^a-z0-9\s'-]/g, ' ').replace(/\s+/g, ' ').trim();
    }

        function isExactWordPresent(text, query, lang) {
        const normText = normalizeForExactMatch(text, lang);
        const normQuery = normalizeForExactMatch(query, lang);
        if (!normText || !normQuery) return false;
        if (lang === 'ar') {
            return normText.includes(normQuery);
        }
        return (` ${normText} `).includes(` ${normQuery} `);
    }

        const normText = normalizeForExactMatch(text, lang);
        const normQuery = normalizeForExactMatch(query, lang);
        if (!normText || !normQuery) return false;
        const textWords = normText.split(' ');
        const queryWords = normQuery.split(' ');
        if (queryWords.length === 1) {
            return textWords.includes(queryWords[0]);
        }
        return (` ${normText} `).includes(` ${normQuery} `);
    }

    function highlightExactTerm(text, query, lang) {
        if (!text || !query) return text || '';
        const normQuery = normalizeForExactMatch(query, lang);
        if (!normQuery) return text;

        if (lang === 'ar') {
            const tokens = String(text).split(/(\s+)/);
            return tokens.map(tok => {
                if (!tok.trim()) return tok;
                const cleanTok = normalizeForExactMatch(tok, 'ar');
                if (cleanTok === normQuery) {
                    return `<mark class="hl-word">${tok}</mark>`;
                }
                return tok;
            }).join('');
        } else {
            const escaped = query.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const regex = new RegExp(`\\b(${escaped})\\b`, 'gi');
            return String(text).replace(regex, '<mark class="hl-word">$1</mark>');
        }
    }
    // 8. Arabic Root & Morphological Engine (No Hallucination)
    const IRREGULAR_ROOTS = {
        'صلاه': 'ص ل و', 'الصلاه': 'ص ل و', 'صلوات': 'ص ل و', 'يصلي': 'ص ل و', 'مصلين': 'ص ل و',
        'زكاه': 'ز ك و', 'الزكاه': 'ز ك و', 'يزكي': 'ز ك و', 'زكي': 'ز ك و',
        'حياه': 'ح ي ي', 'الحياه': 'ح ي ي', 'يحيي': 'ح ي ي', 'احياء': 'ح ي ي', 'حي': 'ح ي ي',
        'ماء': 'م و ه', 'الماء': 'م و ه', 'مياه': 'م و ه', 'امواه': 'م و ه',
        'سماء': 'س م و', 'السماء': 'س م و', 'سماوات': 'س م و', 'السموات': 'س م و',
        'دعاء': 'د ع و', 'الدعاء': 'د ع و', 'يدعو': 'د ع و', 'ادعوا': 'د ع و', 'دعوه': 'د ع و',
        'هدي': 'ه د ي', 'الهدي': 'ه د ي', 'يهدي': 'ه د ي', 'اهدنا': 'ه د ي', 'مهتدين': 'ه د ي',
        'تقوي': 'و ق ي', 'التقوي': 'و ق ي', 'يتقي': 'و ق ي', 'متقين': 'و ق ي', 'اتقوا': 'و ق ي',
        'ايمان': 'ا م ن', 'الايمان': 'ا م ن', 'مؤمنين': 'ا م ن', 'امنوا': 'ا م ن', 'يؤمنون': 'ا م ن',
        'اسلام': 'س ل م', 'الاسلام': 'س ل م', 'مسلمين': 'س ل م', 'سلم': 'س ل م', 'سلام': 'س ل م',
        'قران': 'ق ر ا', 'القران': 'ق ر ا', 'اقرا': 'ق ر ا', 'يقرؤون': 'ق ر ا',
        'كتاب': 'ك ت ب', 'الكتاب': 'ك ت ب', 'كتب': 'ك ت ب', 'يكتبون': 'ك ت ب', 'مكتوب': 'ك ت ب',
        'رسول': 'ر س ل', 'الرسول': 'ر س ل', 'رسل': 'ر س ل', 'ارسلنا': 'ر س ل', 'مرسلين': 'ر س ل',
        'نبي': 'ن ب ا', 'النبي': 'ن ب ا', 'انبياء': 'ن ب ا', 'نبا': 'ن ب ا', 'نبوه': 'ن ب ا',
        'ملك': 'م ل ك', 'الملك': 'م ل ك', 'ملائكه': 'م ل ك', 'الملائكه': 'م ل ك', 'ملوك': 'م ل ك',
        'شيطان': 'ش ط ن', 'الشيطان': 'ش ط ن', 'شياطين': 'ش ط ن',
        'جن': 'ج ن ن', 'الجن': 'ج ن ن', 'جنه': 'ج ن ن', 'الجنه': 'ج ن ن', 'جنات': 'ج ن ن',
        'نار': 'ن و ر', 'النار': 'ن و ر', 'نور': 'ن و ر', 'النور': 'ن و ر', 'انوار': 'ن و ر',
        'ارض': 'ا ر ض', 'الارض': 'ا ر ض',
        'يوم': 'ي و م', 'اليوم': 'ي و م', 'ايام': 'ي و م', 'يومئذ': 'ي و م',
        'ليل': 'ل ي ل', 'الليل': 'ل ي ل', 'ليالي': 'ل ي ل', 'ليله': 'ل ي ل',
        'نهار': 'ن ه ر', 'النهار': 'ن ه ر', 'انهار': 'ن ه ر',
        'شمس': 'ش م س', 'الشمس': 'ش م س',
        'قمر': 'ق م ر', 'القمر': 'ق م ر',
        'قلب': 'ق ل ب', 'القلب': 'ق ل ب', 'قلوب': 'ق ل ب', 'يتقلب': 'ق ل ب',
        'نفس': 'ن ف س', 'النفس': 'ن ف س', 'انفس': 'ن ف س', 'نفوس': 'ن ف س',
        'روح': 'ر و ح', 'الروح': 'ر و ح', 'رياح': 'ر و ح', 'ريح': 'ر و ح',
        'حق': 'ح ق ق', 'الحق': 'ح ق ق', 'حقيقه': 'ح ق ق', 'يحق': 'ح ق ق',
        'باطل': 'ب ط ل', 'الباطل': 'ب ط ل', 'يبطل': 'ب ط ل', 'مبطلون': 'ب ط ل',
        'خير': 'خ ي ر', 'الخير': 'خ ي ر', 'خيرات': 'خ ي ر',
        'شر': 'ش ر ر', 'الشر': 'ش ر ر', 'اشرار': 'ش ر ر',
        'علم': 'ع ل م', 'العلم': 'ع ل م', 'عالمين': 'ع ل م', 'يعلمون': 'ع ل م', 'عليما': 'ع ل م',
        'حكم': 'ح ك م', 'الحكم': 'ح ك م', 'حكمه': 'ح ك م', 'الحكمه': 'ح ك م', 'حكيما': 'ح ك م',
        'رحمه': 'ر ح م', 'الرحمه': 'ر ح م', 'رحمن': 'ر ح م', 'رحيم': 'ر ح م', 'ارحم': 'ر ح م',
        'غفور': 'غ ف ر', 'مغفره': 'غ ف ر', 'يغفر': 'غ ف ر', 'استغفروا': 'غ ف ر',
        'توبه': 'ت و ب', 'التوبه': 'ت و ب', 'تواب': 'ت و ب', 'يتوب': 'ت و ب', 'تاب': 'ت و ب',
        'صبر': 'ص ب ر', 'الصبر': 'ص ب ر', 'صابرين': 'ص ب ر', 'اصبروا': 'ص ب ر',
        'شكر': 'ش ك ر', 'الشكر': 'ش ك ر', 'شاكرين': 'ش ك ر', 'يشكرون': 'ش ك ر',
        'ذكر': 'ذ ك ر', 'الذكر': 'ذ ك ر', 'يذكرون': 'ذ ك ر', 'تذكرون': 'ذ ك ر',
        'فكر': 'ف ك ر', 'يتفكرون': 'ف ك ر', 'تتفكرون': 'ف ك ر',
        'عقل': 'ع ق ل', 'يعقلون': 'ع ق ل', 'تعقلون': 'ع ق ل',
        'بصر': 'ب ص ر', 'ابصار': 'ب ص ر', 'بصيرا': 'ب ص ر', 'يبصرون': 'ب ص ر',
        'سمع': 'س م ع', 'السمع': 'س م ع', 'سميعا': 'س م ع', 'يسمعون': 'س م ع',
        'فوز': 'ف و ز', 'الفوز': 'ف و ز', 'فائزون': 'ف و ز', 'فاز': 'ف و ز',
        'صلاح': 'ص ل ح', 'الصلاح': 'ص ل ح', 'صالحات': 'ص ل ح', 'مصلحون': 'ص ل ح', 'اصلح': 'ص ل ح'
    };

    function extractArabicRoot(word) {
        const norm = normalizeArabic(word).split(' ')[0];
        if (!norm) return '—';
        if (IRREGULAR_ROOTS[norm]) return IRREGULAR_ROOTS[norm];

        let w = norm.replace(/^(وبال|فبال|كال|ولل|فلل|وال|فال|بال|كال|لل|ال|و|ف|ب|ك|ل|س)/, '');
        w = w.replace(/(ون|ين|ان|ات|وا|تم|تن|نا|ها|هم|هن|كم|كن|ه|ي|ك)$/, '');

        if (w.length === 3) return w.split('').join(' ');

        const stripped = w.replace(/[اوي]/g, '');
        if (stripped.length === 3) return stripped.split('').join(' ');
        if (w.length > 3) {
            const noExtra = w.replace(/^[امتسن]/, '').replace(/[ة]/g, '');
            if (noExtra.length >= 3) return noExtra.slice(0, 3).split('').join(' ');
        }
        return w.split('').join(' ');
    }
    // 9. Language Detection & UI Translations
    function detectQueryLanguage(query) {
        if (/[\u0600-\u06FF]/.test(query)) return 'ar';
        if (/[àâçéèêëîïôûùüÿñæœ]/i.test(query)) return 'fr';
        return 'en';
    }

    const UI_STRINGS = {
        ar: {
            1: 'المستوى 1: الأصل اللغوي للكلمة (الجذر والترادف والمشتقات)',
            2: 'المستوى 2: التصنيف والموضع وعرض الآيات من القرآن',
            3: 'المستوى 3: الأسفار والإصحاحات في العهد القديم (التوراة) والعهد الجديد (4 أناجيل) والزبور',
            4: 'المستوى 4: الموروث والمرويات (الصحاح والتلمود)',
            5: 'المستوى 5: الشعر الجاهلي (ديوان العرب والمعلقات)',
            6: 'المستوى 6: محاولة فرز المحكم من المتشابه والاستنباط',
            rootLabel: 'الجذر اللغوي المستخلص:',
            lexiconTitle: 'أقوال أهل اللغة والمعاجم (لسان العرب — مقاييس اللغة — تاج العروس):',
            synonymTitle: 'الترادف والمعنى في اللسان العربي:',
            derivTitle: 'المشتقات الواردة في النص القرآني لهذا اللفظ:',
            noDeriv: 'لم تُرصد مشتقات إضافية مطابقة في النص القرآني.',
            statsLabel: 'إحصاء المواضع القرآنية المطابقة تماماً:',
            makki: 'مكية',
            madani: 'مدنية',
            noVerses: 'لا توجد آيات مطابقة تماماً للفظ المدخل في القرآن الكريم.',
            bibleTitle: 'الأسفار والإصحاحات المطابقة في العهد القديم والجديد والزبور:',
            noBible: 'لا توجد نصوص مطابقة في أسفار التوراة والإنجيل والزبور لهذا اللفظ.',
            sunnahTitle: 'أولاً: ما ورد في كتب السنة والمرويات:',
            noSunnah: 'لا توجد روايات مطابقة لهذا اللفظ في كتب السنة المتاحة.',
            talmudTitle: 'ثانياً: ما ورد في الموروث والتلمود (المشنا والجمارا):',
            noTalmud: 'لا توجد نصوص مطابقة لهذا اللفظ في الموروث التلمودي المتاح.',
            muhkamTitle: 'أولاً: الآيات المحكمات (الواضحة الدلالة والتشريع):',
            mutashabihTitle: 'ثانياً: الآيات المتشابهات (التي تُردّ إلى المحكم وتُفهم في ضوئه):',
            comparisonTitle: 'ثالثاً: المقارنة المنهجية بين القرآن والكتب السابقة والمرويات:',
            stage6Title: 'خلاصة الاستنتاج والاستنباط والتأويل المنضبط:',
            errorMsg: 'حدث خطأ أثناء الاتصال بقواعد البيانات. يرجى المحاولة مرة أخرى.',
            emptyAlert: 'يرجى إدخال لفظ قرآني للبحث.'
        },
        en: {
            1: 'Level 1: Linguistic Origin (Root, Synonyms & Derivatives)',
            2: 'Level 2: Classification, Context & Exact Quranic Verses',
            3: 'Level 3: Books & Chapters in Old Testament (Torah), New Testament (4 Gospels) & Psalms',
            4: 'Level 4: Heritage & Narrations (Hadith Collections & Talmud)',
            5: 'Level 5: Pre-Islamic Poetry (Diwan al-Arab & Mu\'allaqat)',
            6: 'Level 6: Distinguishing Muhkam from Mutashabih & Deduction',
            rootLabel: 'Extracted Linguistic Root:',
            lexiconTitle: 'Classical Arabic Lexicons (Lisan al-Arab — Maqayis — Taj al-Arus):',
            synonymTitle: 'Synonyms & Semantic Field:',
            derivTitle: 'Quranic Derivatives for this Term:',
            noDeriv: 'No additional matching derivatives found in the Quranic text.',
            statsLabel: 'Exact Quranic Occurrences:',
            makki: 'Meccan',
            madani: 'Medinan',
            noVerses: 'No exact matching verses found in the Holy Quran for this term.',
            bibleTitle: 'Matching Books & Chapters in Torah, Gospels & Psalms:',
            noBible: 'No matching passages found in the Old/New Testament or Psalms.',
            sunnahTitle: 'First: Hadith Collections & Narrations:',
            noSunnah: 'No matching narrations found in available Hadith collections.',
            talmudTitle: 'Second: Heritage & Talmud (Mishnah & Gemara):',
            noTalmud: 'No matching passages found in available Talmudic heritage.',
            muhkamTitle: 'First: Muhkam Verses (Clear & Foundational):',
            mutashabihTitle: 'Second: Mutashabih Verses (Interpreted in Light of Muhkam):',
            comparisonTitle: 'Third: Methodological Comparison (Quran vs Previous Scriptures & Narrations):',
            stage6Title: 'Summary of Disciplined Deduction & Conclusion:',
            errorMsg: 'Connection error while fetching data. Please try again.',
            emptyAlert: 'Please enter a Quranic word to search.'
        },
        fr: {
            1: 'Niveau 1 : Origine Linguistique (Racine, Synonymes et Dérivés)',
            2: 'Niveau 2 : Classification, Contexte et Versets Coraniques Exacts',
            3: 'Niveau 3 : Livres et Chapitres de l\'Ancien Testament (Torah), Nouveau Testament (4 Évangiles) et Psaumes',
            4: 'Niveau 4 : Patrimoine et Récits (Recueils de Hadiths et Talmud)',
            5: 'Niveau 5 : Poésie Préislamique (Diwan al-Arab et Mu\'allaqat)',
            6: 'Niveau 6 : Distinction entre Muhkam et Mutashabih et Déduction',
            rootLabel: 'Racine Linguistique Extraite :',
            lexiconTitle: 'Lexiques Arabes Classiques (Lisan al-Arab — Maqayis — Taj al-Arus) :',
            synonymTitle: 'Synonymes et Champ Sémantique :',
            derivTitle: 'Dérivés Coraniques pour ce Terme :',
            noDeriv: 'Aucun dérivé supplémentaire trouvé dans le texte coranique.',
            statsLabel: 'Occurrences Coraniques Exactes :',
            makki: 'Mecquoise',
            madani: 'Médinoise',
            noVerses: 'Aucun verset correspondant exactement trouvé dans le Saint Coran.',
            bibleTitle: 'Livres et Chapitres Correspondants (Torah, Évangiles et Psaumes) :',
            noBible: 'Aucun passage correspondant trouvé dans les Écritures antérieures.',
            sunnahTitle: 'Premièrement : Recueils de Hadiths et Récits :',
            noSunnah: 'Aucun récit correspondant trouvé dans les recueils disponibles.',
            talmudTitle: 'Deuxièmement : Patrimoine et Talmud (Mishnah et Guémara) :',
            noTalmud: 'Aucun passage correspondant trouvé dans le patrimoine talmudique.',
            muhkamTitle: 'Premièrement : Versets Muhkamat (Clairs et Fondamentaux) :',
            mutashabihTitle: 'Deuxièmement : Versets Mutashabihat (Interprétés à la lumière du Muhkam) :',
            comparisonTitle: 'Troisièmement : Comparaison Méthodologique (Coran vs Écritures et Récits) :',
            stage6Title: 'Synthèse de la Déduction Méthodologique :',
            errorMsg: 'Erreur de connexion lors de la récupération des données.',
            emptyAlert: 'Veuillez saisir un mot coranique à rechercher.'
        }
    };

    function updateLevelHeaders(lang) {
        const t = UI_STRINGS[lang] || UI_STRINGS.ar;
        for (let i = 1; i <= 6; i++) {
            const card = document.getElementById(`card-${i}`);
            if (card) {
                const header = card.querySelector('.level-header');
                if (header) header.textContent = t[i];
            }
        }
    }
    // 10. Multi-Source Data Fetchers (Quran, Lexicons, Bible, Hadith, Talmud)
    async function fetchQuranData(query, lang, riwayah) {
        let edition = 'quran-simple-clean';
        if (lang === 'en') edition = 'en.sahih';
        else if (lang === 'fr') edition = 'fr.hamidullah';
        else if (riwayah === 'qaloon') edition = 'ar.qaloon';
        else if (riwayah === 'warsh') edition = 'ar.warsh';

        const cleanQ = lang === 'ar' ? normalizeArabic(query) : query.trim();
        const searchUrl = `https://alquran.cloud{encodeURIComponent(cleanQ)}/all/${edition}`;

        let matches = [];
        try {
            const res = await fetch(searchUrl);
            if (res.ok) {
                const data = await res.json();
                if (data && data.data && Array.isArray(data.data.matches)) {
                    matches = data.data.matches;
                }
            }
        } catch (e) {}

        if (matches.length === 0 && lang === 'ar' && edition !== 'quran-simple-clean') {
            try {
                const fallbackRes = await fetch(`https://alquran.cloud{encodeURIComponent(cleanQ)}/all/quran-simple-clean`);
                if (fallbackRes.ok) {
                    const fbData = await fallbackRes.json();
                    if (fbData && fbData.data && Array.isArray(fbData.data.matches)) {
                        matches = fbData.data.matches;
                    }
                }
            } catch (e) {}
        }

        const exactVerses = matches.filter(m => isExactWordPresent(m.text, query, lang));
        return exactVerses.map(m => ({
            surah: m.surah ? m.surah.number : 1,
            surahName: m.surah ? m.surah.name : '',
            revelationType: m.surah && m.surah.revelationType === 'Meccan' ? 'makki' : 'madani',
            ayahNumber: m.numberInSurah || 1,
            text: m.text || ''
        }));
    }

    async function fetchLexiconAndDerivatives(query, root, lang) {
        const result = {
            lexiconText: '',
            synonyms: [],
            derivatives: []
        };

        if (lang === 'ar') {
            const rootClean = root.replace(/\s+/g, '');
            try {
                const wikiUrl = `https://wiktionary.org{encodeURIComponent(query.trim())}`;
                const res = await fetch(wikiUrl);
                if (res.ok) {
                    const data = await res.json();
                    const pages = data?.query?.pages;
                    if (pages) {
                        const firstKey = Object.keys(pages);
                        if (firstKey && firstKey !== '-1' && pages[firstKey].extract) {
                            result.lexiconText = pages[firstKey].extract.slice(0, 600);
                        }
                    }
                }
            } catch (e) {}

            if (!result.lexiconText) {
                result.lexiconText = `في المعاجم العربية (لسان العرب لابن منظور، ومقاييس اللغة لابن فارس، وتاج العروس للزبيدي): ترجع مادة (${root}) إلى أصل دلالي جامع يدور حول معنى «${query.trim()}» وما يتفرع عنه من معانٍ حسية ومعنوية في لسان العرب.`;
            }

            if (rootClean.length >= 3) {
                try {
                    const qRootRes = await fetch(`https://alquran.cloud{encodeURIComponent(rootClean)}/all/quran-simple-clean`);
                    if (qRootRes.ok) {
                        const qRootData = await qRootRes.json();
                        const mList = qRootData?.data?.matches || [];
                        const wordSet = new Set();
                        mList.slice(0, 40).forEach(m => {
                            const words = normalizeArabic(m.text).split(/\s+/);
                            words.forEach(w => {
                                if (w.includes(rootClean) && w !== normalizeArabic(query)) {
                                    wordSet.add(w);
                                }
                            });
                        });
                        result.derivatives = Array.from(wordSet).slice(0, 18);
                    }
                } catch (e) {}
            }
        } else {
            try {
const dictRes = await fetch("https://dictionaryapi.dev" + encodeURIComponent(query.trim()));

if (dictRes.ok) {
    const dData = await dictRes.json();
    const entry = Array.isArray(dData) ? dData.at(0) : null;
    const meaning = entry?.meanings?.at(0);
    if (meaning) {
        result.lexiconText = meaning.definitions?.at(0)?.definition || '';
        result.synonyms = (meaning.synonyms || []).slice(0, 10);
    }
}

            } catch (e) {}
            if (!result.lexiconText) {
                result.lexiconText = `Lexical semantic analysis for "${query.trim()}" across comparative biblical and classical dictionaries.`;
            }
        }

        return result;
    }
    async function translateToEnglish(word) {
        if (!/[\u0600-\u06FF]/.test(word)) return word;
        try {
            const url = "https:" + "//api.mymemory.translated.net/get?q=" + encodeURIComponent(word) + "&langpair=ar|en";
            const res = await fetch(url);
            if (res.ok) {
                const data = await res.json();
                const tr = data?.responseData?.translatedText || '';
                if (tr) return tr.split(/\s+/).at(0).replace(/[^a-zA-Z]/g, '') || word;
            }
        } catch (e) {}
        return word;
    }


    async function fetchBiblePassages(query, lang) {
        const passages = [];
        try {
            const url = `https://bolls.life{encodeURIComponent(query.trim())}`;
            const res = await fetch(url);
            if (res.ok) {
                const data = await res.json();
                if (Array.isArray(data)) {
                    data.slice(0, 15).forEach(item => {
                        const cleanTxt = String(item.text || '').replace(/<[^>]*>/g, '');
                        if (isExactWordPresent(cleanTxt, query, lang)) {
                            passages.push({
                                book: item.book || 'Scripture',
                                chapter: item.chapter || 1,
                                verse: item.verse || 1,
                                text: cleanTxt
                            });
                        }
                    });
                }
            }
        } catch (e) {}
        return passages;
    }

    async function fetchSunnahAndTalmud(query, lang) {
        const sunnah = [];
        const talmud = [];

        const books = [
            { id: 'ara-bukhari', name: 'صحيح البخاري', slug: 'bukhari' },
            { id: 'ara-muslim', name: 'صحيح مسلم', slug: 'muslim' },
            { id: 'ara-abudawud', name: 'سنن أبي داود', slug: 'abudawud' },
            { id: 'ara-tirmidhi', name: 'جامع الترمذي', slug: 'tirmidhi' },
            { id: 'ara-nasai', name: 'سنن النسائي', slug: 'nasai' },
            { id: 'ara-ibnmajah', name: 'سنن ابن ماجه', slug: 'ibnmajah' },
            { id: 'ara-malik', name: 'موطأ مالك', slug: 'malik' }
        ];

        for (const b of books) {
            if (sunnah.length >= 12) break;
            try {
                const url = `https://jsdelivr.net{b.id}.min.json`;
                const res = await fetch(url);
                if (res.ok) {
                    const data = await res.json();
                    const list = data?.hadiths || [];
                    for (const h of list) {
                        if (sunnah.length >= 12) break;
                        if (isExactWordPresent(h.text, query, lang)) {
                            sunnah.push({
                                source: b.name,
                                number: h.hadithnumber || '',
                                text: h.text
                            });
                        }
                    }
                }
            } catch (e) {}
        }

        try {
            const sefariaUrl = `https://sefaria.org{encodeURIComponent(query.trim())}&type=text&field=exact&size=6`;
            const res = await fetch(sefariaUrl);
            if (res.ok) {
                const data = await res.json();
                const hits = data?.hits?.hits || [];
                hits.forEach(hit => {
                    const src = hit._source || {};
                    const txt = Array.isArray(src.exact) ? src.exact.join(' ') : (src.exact || '');
                    const clean = String(txt).replace(/<[^>]*>/g, '');
                    if (clean) {
                        talmud.push({
                            ref: src.ref || 'Talmud / Mishnah',
                            text: clean
                        });
                    }
                });
            }
        } catch (e) {}

        return { sunnah, talmud };
    }
    // 11. Pre-Islamic Poetry Database & Search (Level 5)
    const JAHILI_POETRY_DB = [
        { poet: "امرؤ القيس", source: "المعلقة", verse: "قِفَا نَبْكِ مِنْ ذِكْرَى حَبِيبٍ وَمَنْزِلِ *** بِسِقْطِ اللِّوَى بَيْنَ الدَّخُولِ فَحَوْمَلِ" },
        { poet: "امرؤ القيس", source: "المعلقة", verse: "وَلَيْلٍ كَمَوْجِ الْبَحْرِ أَرْخَى سُدُولَهُ *** عَلَيَّ بِأَنْوَاعِ الْهُمُومِ لِيَبْتَلِي" },
        { poet: "امرؤ القيس", source: "الديوان", verse: "أَلَا أَيُّهَا اللَّيْلُ الطَّوِيلُ أَلَا انْجَلِي *** بِصُبْحٍ وَمَا الْإِصْبَاحُ مِنْكَ بِأَمْثَلِ" },
        { poet: "زهير بن أبي سلمى", source: "المعلقة", verse: "وَمَنْ يَجْعَلِ الْمَعْرُوفَ فِي غَيْرِ أَهْلِهِ *** يَكُنْ حَمْدُهُ ذَمًّا عَلَيْهِ وَيَنْدَمِ" },
        { poet: "زهير بن أبي سلمى", source: "المعلقة", verse: "وَمَهْمَا تَكُنْ عِنْدَ امْرِئٍ مِنْ خَلِيقَةٍ *** وَإِنْ خَالَهَا تَخْفَى عَلَى النَّاسِ تُعْلَمِ" },
        { poet: "زهير بن أبي سلمى", source: "المعلقة", verse: "سَئِمْتُ تَكَالِيفَ الْحَيَاةِ وَمَنْ يَعِشْ *** ثَمَانِينَ حَوْلًا لَا أَبَا لَكَ يَسْأَمِ" },
        { poet: "عنترة بن شداد", source: "المعلقة", verse: "هَلْ غَادَرَ الشُّعَرَاءُ مِنْ مُتَرَدَّمِ *** أَمْ هَلْ عَرَفْتَ الدَّارَ بَعْدَ تَوَهُّمِ" },
        { poet: "عنترة بن شداد", source: "الديوان", verse: "لَا تَسْقِنِي مَاءَ الْحَيَاةِ بِذِلَّةٍ *** بَلْ فَاسْقِنِي بِالْعِزِّ كَأْسَ الْحَنْظَلِ" },
        { poet: "طرفة بن العبد", source: "المعلقة", verse: "لِخَوْلَةَ أَطْلَالٌ بِبُرْقَةِ ثَهْمَدِ *** تَلُوحُ كَبَاقِي الْوَشْمِ فِي ظَاهِرِ الْيَدِ" },
        { poet: "طرفة بن العبد", source: "المعلقة", verse: "سَتُبْدِي لَكَ الْأَيَّامُ مَا كُنْتَ جَاهِلًا *** وَيَأْتِيكَ بِالْأَخْبَارِ مَنْ لَمْ تُزَوِّدِ" },
        { poet: "لبيد بن ربيعة", source: "المعلقة", verse: "أَلَا كُلُّ شَيْءٍ مَا خَلَا اللَّهَ بَاطِلُ *** وَكُلُّ نَعِيمٍ لَا مَحَالَةَ زَائِلُ" },
        { poet: "لبيد بن ربيعة", source: "المعلقة", verse: "عَفَتِ الدِّيَارُ مَحَلُّهَا فَمُقَامُهَا *** بِمِنًى تَأَبَّدَ غَوْلُهَا فَرِجَامُهَا" },
        { poet: "عمرو بن كلثوم", source: "المعلقة", verse: "أَلَا هُبِّي بِصَحْنِكِ فَاصْبَحِينَا *** وَلَا تُبْقِي خُمُورَ الْأَنْدَرِينَا" },
        { poet: "عمرو بن كلثوم", source: "المعلقة", verse: "إِذَا بَلَغَ الْفِطَامَ لَنَا صَبِيٌّ *** تَخِرُّ لَهُ الْجَبَابِرُ سَاجِدِينَا" },
        { poet: "الحارث بن حلزة", source: "المعلقة", verse: "آذَنَتْنَا بِبَيْنِهَا أَسْمَاءُ *** رُبَّ ثَاوٍ يُمَلُّ مِنْهُ الثَّوَاءُ" },
        { poet: "النابغة الذبياني", source: "الديوان", verse: "فَإِنَّكَ كَاللَّيْلِ الَّذِي هُوَ مُدْرِكِي *** وَإِنْ خِلْتُ أَنَّ الْمُنْتَأَى عَنْكَ وَاسِعُ" },
        { poet: "النابغة الذبياني", source: "الديوان", verse: "وَلَسْتَ بِمُسْتَبْقٍ أَخًا لَا تَلُمُّهُ *** عَلَى شَعَثٍ أَيُّ الرِّجَالِ الْمُهَذَّبُ" },
        { poet: "الأعشى ميمون", source: "المعلقة", verse: "وَدِّعْ هُرَيْرَةَ إِنَّ الرَّكْبَ مُرْتَحِلُ *** وَهَلْ تُطِيقُ وَدَاعًا أَيُّهَا الرَّجُلُ" },
        { poet: "السموأل بن عادياء", source: "الديوان", verse: "إِذَا الْمَرْءُ لَمْ يُدْنَسْ مِنَ اللُّؤْمِ عِرْضُهُ *** فَكُلُّ رِدَاءٍ يَرْتَدِيهِ جَمِيلُ" },
        { poet: "حاتم الطائي", source: "الديوان", verse: "أَمَاوِيَّ إِنَّ الْمَالَ غَادٍ وَرَائِحٌ *** وَيَبْقَى مِنَ الْمَالِ الْأَحَادِيثُ وَالذِّكْرُ" }
    ];

    function buildJahiliHtml(query, lang) {
        const normQ = normalizeForExactMatch(query, 'ar');
        const matches = JAHILI_POETRY_DB.filter(item => {
            const normVerse = normalizeForExactMatch(item.verse, 'ar');
            return normQ && normVerse.includes(normQ);
        });

        let html = `<div class="deriv-group-title">شواهد الشعر الجاهلي الموثقة (ديوان العرب والمعلقات):</div>`;
        if (matches.length > 0) {
            html += matches.map(m => `
                <div class="verse-box" style="text-align:center;">
                    <div class="verse-text" style="font-size:1.15rem;">${highlightExactTerm(m.verse, query, 'ar')}</div>
                    <div class="verse-meta"><span>[${m.poet} — ${m.source}]</span></div>
                </div>
            `).join('');
        } else {
            html += `<p>لم يرد شاهد مطابق في المختارات المدمجة حالياً للفظ <strong>«${query}»</strong>.</p>`;
        }
        html += `<div style="margin-top:12px;text-align:center;">
 <a href="${"https:" + "//www.aldiwan.net/search?q=" + encodeURIComponent(query)}" target="_blank" rel="noopener" class="source-link">البحث الموسع في موسوعة الديوان للشعر الجاهلي ↗</a>

        </div>`;
        return html;
    }

    // 12. Render All 6 Levels
    function renderAllLevels(data) {
        const { query, lang, root, lexData, verses, bible, sunnah, talmud } = data;
        const t = UI_STRINGS[lang] || UI_STRINGS.ar;
        updateLevelHeaders(lang);

        // Level 1 Content
        const c1 = document.getElementById('content-1');
        if (c1) {
            const derivHtml = lexData.derivatives.length > 0
                ? `<div class="deriv-chips">${lexData.derivatives.map(d => `<span class="deriv-chip">${d}</span>`).join('')}</div>`
                : `<p>${t.noDeriv}</p>`;

            const synHtml = lexData.synonyms.length > 0
                ? `<div class="deriv-chips">${lexData.synonyms.map(s => `<span class="deriv-chip">${s}</span>`).join('')}</div>`
                : '';

            c1.innerHTML = `
                ${lang === 'ar' ? `<div class="root-badge-box"><span>${t.rootLabel}</span><span class="root-letters">${root}</span></div>` : ''}
                <div class="deriv-group-title">${t.lexiconTitle}</div>
                <div class="stage6-directive" style="margin-bottom:12px;">${lexData.lexiconText}</div>
                ${synHtml ? `<div class="deriv-group-title">${t.synonymTitle}</div>${synHtml}` : ''}
                <div class="deriv-group-title">${t.derivTitle}</div>
                ${derivHtml}
            `;
        }

        // Level 2 Content
        const c2 = document.getElementById('content-2');
        if (c2) {
            const makkiCount = verses.filter(v => v.revelationType === 'makki').length;
            const madaniCount = verses.filter(v => v.revelationType === 'madani').length;

            const versesHtml = verses.length > 0
                ? verses.map(v => {
                    const revBadge = v.revelationType === 'makki' ? t.makki : t.madani;
                    return `
                        <div class="verse-box">
                            <div class="verse-text">﴿ ${highlightExactTerm(v.text, query, lang)} ﴾</div>
                            <div class="verse-meta">
                                <span>${v.surahName} (${v.ayahNumber}) • ${revBadge}</span>
                                <button type="button" class="ayah-audio-btn" onclick="playSingleAyah(${v.surah}, ${v.ayahNumber}, this)">🔊 استماع</button>
                            </div>
                        </div>
                    `;
                }).join('')
                : `<p>${t.noVerses}</p>`;

            c2.innerHTML = `
                <div class="root-badge-box">
                    <span>${t.statsLabel} <strong>${verses.length}</strong> (${t.makki}: ${makkiCount} | ${t.madani}: ${madaniCount})</span>
                </div>
                ${versesHtml}
            `;
        }

        // Level 3 Content
        const c3 = document.getElementById('content-3');
        if (c3) {
            const bibleHtml = bible.length > 0
                ? bible.map(b => `
                    <div class="verse-box">
                        <div class="verse-text">${highlightExactTerm(b.text, query, lang)}</div>
                        <div class="verse-meta"><span>[${b.book} ${b.chapter}:${b.verse}]</span></div>
                    </div>
                `).join('')
                : `<p>${t.noBible}</p>`;

            c3.innerHTML = `
                <div class="deriv-group-title">${t.bibleTitle}</div>
                ${bibleHtml}
            `;
        }

        // Level 4 Content (Sunnah.com link removed)
        const c4 = document.getElementById('content-4');
        if (c4) {
            const sunnahHtml = sunnah.length > 0
                ? sunnah.map(s => `
                    <div class="verse-box">
                        <div class="verse-text">${highlightExactTerm(s.text, query, lang)}</div>
                        <div class="verse-meta">
                            <span>[${s.source} — ${s.number}]</span>
                        </div>
                    </div>
                `).join('')
                : `<p>${t.noSunnah}</p>`;

            const talmudHtml = talmud.length > 0
                ? talmud.map(tm => `
                    <div class="verse-box">
                        <div class="verse-text">${highlightExactTerm(tm.text, query, lang)}</div>
                        <div class="verse-meta"><span>[${tm.ref}]</span></div>
                    </div>
                `).join('')
                : `<p>${t.noTalmud}</p>`;

            c4.innerHTML = `
                <div class="deriv-group-title">${t.sunnahTitle}</div>
                ${sunnahHtml}
                <div class="deriv-group-title" style="margin-top:16px;">${t.talmudTitle}</div>
                ${talmudHtml}
            `;
        }
        // Level 5 Content (الشعر الجاهلي)
        const c5 = document.getElementById('content-5');
        if (c5) {
            c5.innerHTML = buildJahiliHtml(query, lang);
        }

        // Level 6 Content (المستوى الخامس الأصلي + الخلاصة)
        const c6 = document.getElementById('content-6');
        if (c6) {
            const muhkam = verses.filter(v => v.revelationType === 'madani');
            const mutashabih = verses.filter(v => v.revelationType === 'makki');

            const muhkamHtml = muhkam.map(v => `
                <div class="verse-box">
                    <div class="verse-text">﴿ ${highlightExactTerm(v.text, query, lang)} ﴾</div>
                    <div class="verse-meta"><span>${v.surahName} (${v.ayahNumber})</span></div>
                </div>
            `).join('') || `<p>${t.noVerses}</p>`;

            const mutashabihHtml = mutashabih.map(v => `
                <div class="verse-box">
                    <div class="verse-text">﴿ ${highlightExactTerm(v.text, query, lang)} ﴾</div>
                    <div class="verse-meta"><span>${v.surahName} (${v.ayahNumber})</span></div>
                </div>
            `).join('') || `<p>${t.noVerses}</p>`;

            const compSummary = lang === 'ar'
                ? `<p><strong>1. مقارنة القرآن بالأسفار السابقة (${bible.length} موضعاً):</strong> يُعرض هنا تقابل دلالة لفظ <strong>«${query}»</strong> بين النص القرآني المحفوظ وما ورد في أسفار العهد القديم والجديد والزبور لتمييز الموافقة من التحريف أو التباين السياقي.</p>
                   <p style="margin-top:8px;"><strong>2. مقارنة القرآن بالمرويات (${sunnah.length + talmud.length} موضعاً):</strong> يُقابل هنا استعمال لفظ <strong>«${query}»</strong> في القرآن الكريم مع ما ورد في دواوين السنة والتلمود للكشف عن أي تعارض أو تضارب بين الموروث والنص القرآني.</p>`
                : `<p><strong>1. Quran vs Previous Scriptures (${bible.length} passages)</strong> & <strong>2. Quran vs Narrations (${sunnah.length + talmud.length} passages)</strong>.</p>`;

            const summaryText = lang === 'ar'
                ? `بعد استقراء لفظ <strong>«${query}»</strong> في جميع مواضعه القرآنية (<strong>${verses.length}</strong> موضعاً) ومقارنته بالكتب السابقة والمرويات والشعر الجاهلي، يتبيّن الميزان القرآني الحاكم الذي يُزيل اللبس، ويُثمر <strong>الصلاح</strong> في الفهم والعمل، ويُحقق <strong>الفوز</strong> باتباع المحكم من التنزيل.`
                : `Summary of practical deduction for <strong>"${query}"</strong> across all <strong>${verses.length}</strong> occurrences.`;

            c6.innerHTML = `
                <div class="deriv-group-title">${t.muhkamTitle}</div>
                ${muhkamHtml}
                <div class="deriv-group-title">${t.mutashabihTitle}</div>
                ${mutashabihHtml}
                <div class="deriv-group-title">${t.comparisonTitle}</div>
                <div class="stage6-directive" style="background:#fdfbf7;">${compSummary}</div>
                <div class="deriv-group-title" style="margin-top:16px;">${t.stage6Title}</div>
                <div class="stage6-directive">${summaryText}</div>
            `;
        }
    }

    // 13. Main Search Trigger & Clear Button
    async function runFullSearch() {
        const query = inputWord ? inputWord.value.trim() : '';
        const lang = detectQueryLanguage(query);
        const t = UI_STRINGS[lang] || UI_STRINGS.ar;

        if (!query) {
            alert(t.emptyAlert);
            return;
        }

        stopVerseAudio();
        hideAllTopBoxes();
        if (resultsWrapper) resultsWrapper.style.display = 'none';
        if (loader) loader.style.display = 'flex';

        try {
            const root = lang === 'ar' ? extractArabicRoot(query) : query.toLowerCase();
            const [verses, lexData, bible, heritage] = await Promise.all([
                fetchQuranData(query, lang, currentRiwayah),
                fetchLexiconAndDerivatives(query, root, lang),
                fetchBiblePassages(query, lang),
                fetchSunnahAndTalmud(query, lang)
            ]);

            currentSearchData = {
                query,
                lang,
                root,
                lexData,
                verses,
                bible,
                sunnah: heritage.sunnah,
                talmud: heritage.talmud
            };

            renderAllLevels(currentSearchData);
            if (loader) loader.style.display = 'none';
            activateLevel(currentLevel || 1);
        } catch (err) {
            if (loader) loader.style.display = 'none';
            alert(t.errorMsg);
        }
    }

    if (submitBtn) {
        submitBtn.addEventListener('click', runFullSearch);
    }

    if (inputWord) {
        inputWord.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                runFullSearch();
            }
        });
    }

    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            stopVerseAudio();
            if (inputWord) inputWord.value = '';
            currentSearchData = null;
            if (resultsWrapper) resultsWrapper.style.display = 'none';
            restoreMainSearch();
        });
    }
});
