/* ============================================================================
   Tutor de Idiomas — Áudio + Texto (Inglês, Espanhol, Chinês, Russo, Italiano)
   Zero-build PWA | Gemini Multimodal Audio Input + Neural/Browser TTS
   ============================================================================ */

(() => {
  'use strict';

  const STORAGE_KEY = 'teacher_alex_state_v1';

  const LANGUAGES = {
    en: {
      code: 'en',
      name: 'Inglês',
      nativeName: 'English',
      flag: '🇺🇸',
      tutorName: 'Teacher Alex',
      bcp47: 'en-US',
      voicePrefix: 'en',
      scaleLabel: 'Nível CEFR',
      vocabTitle: 'Vocabulário & Phrasal Verbs',
      needsRomanization: false,
      romanizationLabel: '',
      ttsPrompt: 'Speak naturally and warmly as an American English tutor',
      sampleVoiceTest: 'Hey! I am Teacher Alex. Let us practice real everyday English together!',
      traps: 'make vs do, have vs there is/are, actually vs currently, pretend vs plan, preposições (in/on/at, depend on, listen to, go home).'
    },
    es: {
      code: 'es',
      name: 'Espanhol',
      nativeName: 'Español',
      flag: '🇪🇸',
      tutorName: 'Profe Mateo',
      bcp47: 'es-ES',
      voicePrefix: 'es',
      scaleLabel: 'Nível CEFR / DELE',
      vocabTitle: 'Vocabulário & Expressões',
      needsRomanization: false,
      romanizationLabel: '',
      ttsPrompt: 'Speak naturally and warmly as a native Spanish tutor',
      sampleVoiceTest: '¡Hola! Soy el Profe Mateo. ¡Vamos a practicar español del día a día juntos!',
      traps: 'portunhol e falsos cognatos (exquisito, embarazada, apellido, oficina, rato, propina, borracha, cena), ser vs estar, lo vs el, muy vs mucho.'
    },
    zh: {
      code: 'zh',
      name: 'Chinês (Mandarim)',
      nativeName: '中文',
      flag: '🇨🇳',
      tutorName: 'Lǎoshī Mei',
      bcp47: 'zh-CN',
      voicePrefix: 'zh',
      scaleLabel: 'Nível HSK / CEFR',
      vocabTitle: 'Vocabulário & Caracteres',
      needsRomanization: true,
      romanizationLabel: 'Pinyin (leitura com tons)',
      ttsPrompt: 'Speak clearly and warmly as a native Mandarin Chinese tutor',
      sampleVoiceTest: '你好！我是梅老师。我们一起练习日常中文吧！',
      traps: 'os 4 tons do mandarim (mā/má/mǎ/mà), ordem das frases (Sujeito + Tempo + Lugar + Ação), uso de classificadores como 个 (gè), leitura em Pinyin + caracteres simplificados.'
    },
    ru: {
      code: 'ru',
      name: 'Russo',
      nativeName: 'Русский',
      flag: '🇷🇺',
      tutorName: 'Uchitel Dmitry',
      bcp47: 'ru-RU',
      voicePrefix: 'ru',
      scaleLabel: 'Nível TORFL / CEFR',
      vocabTitle: 'Vocabulário & Expressões',
      needsRomanization: true,
      romanizationLabel: 'Transliteração (como ler)',
      ttsPrompt: 'Speak clearly and warmly as a native Russian tutor',
      sampleVoiceTest: 'Привет! Я учитель Дмитрий. Давай вместе практиковать разговорный русский!',
      traps: 'alfabeto cirílico com guia de leitura latino, sílaba tônica (muda o som do "o" átono para "a"), ausência de artigos (a/the), omissão do verbo "ser" no presente e introdução suave aos casos.'
    },
    it: {
      code: 'it',
      name: 'Italiano',
      nativeName: 'Italiano',
      flag: '🇮🇹',
      tutorName: 'Prof. Sofia',
      bcp47: 'it-IT',
      voicePrefix: 'it',
      scaleLabel: 'Nível CILS / CEFR',
      vocabTitle: 'Vocabulário & Expressões',
      needsRomanization: false,
      romanizationLabel: '',
      ttsPrompt: 'Speak naturally and warmly as a native Italian tutor',
      sampleVoiceTest: 'Ciao! Sono la Prof. Sofia. Pratichiamo insieme l’italiano di tutti i giorni!',
      traps: 'falsos amigos com português (salire, guardare, sentire, officina, parenti, burro, caldo, pronto), consoantes duplas (pala vs palla) e uso de essere vs avere no passato prossimo.'
    }
  };

  const ROLEPLAYS = [
    { id: 'cafe', icon: '☕', title: 'Cafeteria & Pedidos', desc: 'Pedir café personalizado, perguntar sobre opções e pagar.' },
    { id: 'restaurant', icon: '🍽️', title: 'Restaurante (Pedido Errado)', desc: 'Fazer pedido e resolver educadamente um prato que veio errado.' },
    { id: 'hotel', icon: '🏨', title: 'Check-in no Hotel', desc: 'Fazer check-in, pedir quarto silencioso e dicas locais.' },
    { id: 'airport', icon: '✈️', title: 'Aeroporto & Imigração', desc: 'Passar pela imigração e resolver um voo atrasado.' },
    { id: 'shopping', icon: '🛍️', title: 'Compras & Trocas', desc: 'Perguntar tamanho, preço, desconto ou trocar um produto.' },
    { id: 'pharmacy', icon: '💊', title: 'Farmácia & Sintomas', desc: 'Explicar sintomas de gripe/alergia e pedir indicação.' },
    { id: 'friends', icon: '🤝', title: 'Small Talk & Amigos', desc: 'Quebrar o gelo, contar sobre sua semana e combinar um rolê.' },
    { id: 'movies', icon: '🎬', title: 'Séries, Filmes & Opiniões', desc: 'Recomendar uma série e conversar sobre gostos pessoais.' }
  ];

  const RESPONSE_SCHEMA = {
    type: 'OBJECT',
    properties: {
      spoken_target: {
        type: 'STRING',
        description: 'Natural speech in the TARGET LANGUAGE ONLY that the tutor will say aloud (2-4 short sentences). Pure target language only (no markdown, no emojis, no Portuguese, no Pinyin/romanization mixed inside).'
      },
      romanization: {
        type: 'STRING',
        description: 'For Mandarin Chinese: full Pinyin with tone marks for spoken_target. For Russian: clear Latin transliteration of spoken_target. For English, Spanish, or Italian: empty string "".'
      },
      portuguese_support: {
        type: 'STRING',
        description: 'MANDATORY complete, natural Brazilian Portuguese (PT-BR) translation of everything said in spoken_target, with proper Portuguese accents. NEVER leave empty.'
      },
      expected_mode: {
        type: 'STRING',
        enum: ['voice', 'text', 'either'],
        description: 'Actively alternate between voice (speaking practice) and text (writing practice) across turns.'
      },
      prompt_instruction: {
        type: 'STRING',
        description: 'Short mission instruction in Brazilian Portuguese (with proper accents) telling the student whether to speak or write next.'
      },
      user_transcript: {
        type: 'STRING',
        description: 'When the student sent audio, accurate transcription of what the student spoke in the target language. Otherwise empty string.'
      },
      feedback: {
        type: 'OBJECT',
        nullable: true,
        properties: {
          what_you_said: {
            type: 'STRING',
            description: 'The exact phrase or part where the student made a mistake or sounded unnatural (in the target language).'
          },
          more_natural: {
            type: 'STRING',
            description: 'The corrected, natural sentence in the target language.'
          },
          more_natural_romanization: {
            type: 'STRING',
            description: 'Pinyin (for Chinese) or Latin transliteration (for Russian) of more_natural. Empty string for EN/ES/IT.'
          },
          more_natural_pt: {
            type: 'STRING',
            description: 'Natural Brazilian Portuguese (PT-BR) translation of more_natural so beginners understand the meaning immediately.'
          },
          explanation_pt: {
            type: 'STRING',
            description: 'Clear, beginner-friendly explanation in Brazilian Portuguese (PT-BR) pointing out exactly where the mistake was and why the correction is better.'
          },
          explanation_target: {
            type: 'STRING',
            description: 'Short, simple explanation (1 sentence) in the TARGET LANGUAGE so the student can compare both languages side by side.'
          },
          pronunciation_tip: {
            type: 'STRING',
            description: 'When audio was sent, practical pronunciation tip in Portuguese with easy sound hints for Brazilians.'
          }
        }
      },
      expression: {
        type: 'OBJECT',
        nullable: true,
        properties: {
          phrase: {
            type: 'STRING',
            description: 'Real, natural everyday expression in the TARGET LANGUAGE (no placeholders, no underscores).'
          },
          romanization: {
            type: 'STRING',
            description: 'Pinyin (Chinese) or Latin reading guide (Russian) for phrase. Empty string for EN/ES/IT.'
          },
          meaning_pt: {
            type: 'STRING',
            description: 'Clear Brazilian Portuguese (PT-BR) meaning.'
          },
          example: {
            type: 'STRING',
            description: 'Natural example sentence in the TARGET LANGUAGE using the expression.'
          },
          example_pt: {
            type: 'STRING',
            description: 'Brazilian Portuguese (PT-BR) translation of the example sentence.'
          }
        },
        required: ['phrase', 'meaning_pt', 'example', 'example_pt']
      },
      detected_level: {
        type: 'STRING',
        description: 'Updated level estimate if clear (A1, A2, B1, B2, C1, C2 or HSK1-HSK6), otherwise empty string.'
      }
    },
    required: ['spoken_target', 'portuguese_support', 'expected_mode', 'prompt_instruction']
  };

  function createEmptyLangData(langCode) {
    const lang = LANGUAGES[langCode] || LANGUAGES.en;
    return {
      profile: {
        level: 'A definir',
        voiceTurns: 0,
        textTurns: 0,
        vocab: [],
        mistakes: []
      },
      customDict: [],
      masteredWords: [],
      currentMode: 'conversa',
      sessionTitle: `Aula com ${lang.tutorName}`,
      expectedMode: 'either',
      messages: [],
      apiHistory: []
    };
  }

  function createDefaultState() {
    const languages = {};
    Object.keys(LANGUAGES).forEach((k) => {
      languages[k] = createEmptyLangData(k);
    });
    return {
      activeLang: 'en',
      activeTab: 'vocab',
      settings: {
        apiKey: '',
        demoMode: false,
        chatModel: 'gemini-2.5-flash',
        correctionMode: 'balanced',
        ttsEngine: 'browser',
        browserVoiceByLang: {},
        geminiTtsModel: 'gemini-2.5-flash-preview-tts',
        geminiVoiceName: 'Puck',
        autoPlay: true,
        listeningMode: false,
        playbackRate: 1.0
      },
      languages
    };
  }

  let state = loadState();
  let isBusy = false;
  let activeAbortController = null;
  let lastFailedRequest = null;
  let activeAudio = null;
  let activePlayBtn = null;
  const ttsCache = new Map();

  // Recording state
  let mediaRecorder = null;
  let mediaStream = null;
  let audioChunks = [];
  let recStartTime = 0;
  let recTimerInterval = null;
  let audioCtx = null;
  let analyser = null;
  let visualizerRaf = null;
  let liveRecognition = null;
  let liveTranscriptText = '';
  let recCancelled = false;

  // Demo step counter per language
  const demoSteps = { en: 0, es: 0, zh: 0, ru: 0, it: 0 };

  // Dictionary UI state
  const dictState = {
    category: 'all',
    masteryFilter: 'all', // 'all' | 'todo' | 'done'
    query: '',
    view: 'list', // 'list' | 'cards'
    cardIdx: 0,
    cardFlipped: false,
    shuffledList: null,
    aiEntry: null
  };

  const DICT_PACK_SCHEMA = {
    type: 'OBJECT',
    properties: {
      words: {
        type: 'ARRAY',
        items: {
          type: 'OBJECT',
          properties: {
            word: { type: 'STRING', description: 'Essential word or short phrase in the target language.' },
            rom: { type: 'STRING', description: 'Pinyin with tones (Chinese) or Latin reading guide (Russian); empty string for EN/ES/IT.' },
            pt: { type: 'STRING', description: 'Clear meaning in Brazilian Portuguese (PT-BR).' },
            ex: { type: 'STRING', description: 'Short natural beginner example sentence in the target language.' },
            exRom: { type: 'STRING', description: 'Pinyin/romanization of ex for Chinese/Russian; empty string otherwise.' },
            exPt: { type: 'STRING', description: 'Natural PT-BR translation of ex.' }
          },
          required: ['word', 'pt', 'ex', 'exPt']
        }
      }
    },
    required: ['words']
  };

  const DICT_AI_SCHEMA = {
    type: 'OBJECT',
    properties: {
      word: { type: 'STRING', description: 'The translated word or short expression in the target language.' },
      rom: { type: 'STRING', description: 'Pinyin (Chinese) or Latin reading guide (Russian), or easy phonetic hint if helpful.' },
      pt: { type: 'STRING', description: 'Clear meaning in Brazilian Portuguese (PT-BR).' },
      part_of_speech: { type: 'STRING', description: 'Grammar category in PT-BR (ex.: substantivo, verbo, expressão).' },
      pronunciation_tip: { type: 'STRING', description: 'Short practical pronunciation tip in PT-BR for Brazilians.' },
      ex: { type: 'STRING', description: 'Natural beginner-friendly example sentence in the target language.' },
      exRom: { type: 'STRING', description: 'Pinyin/romanization of example for Chinese/Russian, otherwise empty string.' },
      exPt: { type: 'STRING', description: 'Natural PT-BR translation of the example sentence.' }
    },
    required: ['word', 'pt', 'ex', 'exPt']
  };

  // DOM References
  const $ = (id) => document.getElementById(id);
  const el = {
    sidebar: $('sidebar'),
    sidebarBackdrop: $('sidebarBackdrop'),
    menuBtn: $('menuBtn'),
    closeSidebarBtn: $('closeSidebarBtn'),
    brandAvatar: $('brandAvatar'),
    brandName: $('brandName'),
    brandSub: $('brandSub'),
    langSwitcher: $('langSwitcher'),
    topLangSelect: $('topLangSelect'),
    levelScaleLabel: $('levelScaleLabel'),
    vocabModeTitle: $('vocabModeTitle'),
    levelBadge: $('levelBadge'),
    statVoice: $('statVoice'),
    statText: $('statText'),
    statVocab: $('statVocab'),
    vocabCountTab: $('vocabCountTab'),
    mistakesCountTab: $('mistakesCountTab'),
    notebookList: $('notebookList'),
    sessionTitle: $('sessionTitle'),
    connectionDot: $('connectionDot'),
    connectionLabel: $('connectionLabel'),
    autoPlayToggle: $('autoPlayToggle'),
    listeningModeToggle: $('listeningModeToggle'),
    speedToggle: $('speedToggle'),
    speedLabel: $('speedLabel'),
    chatFeed: $('chatFeed'),
    missionBanner: $('missionBanner'),
    missionIcon: $('missionIcon'),
    missionText: $('missionText'),
    composerBar: $('composerBar'),
    recordingBar: $('recordingBar'),
    recTimer: $('recTimer'),
    recVisualizer: $('recVisualizer'),
    recLivePreview: $('recLivePreview'),
    cancelRecBtn: $('cancelRecBtn'),
    sendRecBtn: $('sendRecBtn'),
    micBtn: $('micBtn'),
    textInput: $('textInput'),
    sendBtn: $('sendBtn'),
    settingsModal: $('settingsModal'),
    apiKeyInput: $('apiKeyInput'),
    toggleKeyVisBtn: $('toggleKeyVisBtn'),
    testApiBtn: $('testApiBtn'),
    useDemoBtn: $('useDemoBtn'),
    apiTestStatus: $('apiTestStatus'),
    chatModelSelect: $('chatModelSelect'),
    correctionModeSelect: $('correctionModeSelect'),
    ttsEngineSelect: $('ttsEngineSelect'),
    browserVoiceGroup: $('browserVoiceGroup'),
    browserVoiceLabel: $('browserVoiceLabel'),
    browserVoiceSelect: $('browserVoiceSelect'),
    testVoiceBtn: $('testVoiceBtn'),
    geminiVoiceGroup: $('geminiVoiceGroup'),
    geminiTtsModelSelect: $('geminiTtsModelSelect'),
    geminiVoiceNameSelect: $('geminiVoiceNameSelect'),
    saveSettingsBtn: $('saveSettingsBtn'),
    roleplayModal: $('roleplayModal'),
    roleplayGrid: $('roleplayGrid'),
    customRoleplayInput: $('customRoleplayInput'),
    startCustomRoleplayBtn: $('startCustomRoleplayBtn'),
    dictionaryModal: $('dictionaryModal'),
    dictTitle: $('dictTitle'),
    dictCount: $('dictCount'),
    dictListTab: $('dictListTab'),
    dictCardTab: $('dictCardTab'),
    dictSearchInput: $('dictSearchInput'),
    dictAiLookupBtn: $('dictAiLookupBtn'),
    dictGenTopicSelect: $('dictGenTopicSelect'),
    dictGenerateBtn: $('dictGenerateBtn'),
    dictMasteryFilter: $('dictMasteryFilter'),
    dictCategories: $('dictCategories'),
    dictAiResult: $('dictAiResult'),
    dictList: $('dictList'),
    dictFlashcardView: $('dictFlashcardView'),
    toast: $('toast')
  };

  /* ==========================================================================
     Active Language Helpers
     ========================================================================== */
  function getLang() {
    return LANGUAGES[state.activeLang] || LANGUAGES.en;
  }

  function getLangData() {
    const code = getLang().code;
    if (!state.languages[code]) {
      state.languages[code] = createEmptyLangData(code);
    }
    return state.languages[code];
  }

  /* ==========================================================================
     State Persistence + Automatic v1 -> Multi-Language Migration
     ========================================================================== */
  function loadState() {
    const fresh = createDefaultState();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return fresh;
      const parsed = JSON.parse(raw);

      // Migrate legacy single-language (English) format seamlessly
      if (!parsed.languages) {
        const migrated = createDefaultState();
        migrated.settings = {
          ...migrated.settings,
          ...(parsed.settings || {}),
          browserVoiceByLang: {
            en: parsed.settings?.browserVoiceUri || ''
          }
        };
        migrated.activeTab = parsed.activeTab || 'vocab';
        migrated.languages.en = {
          ...createEmptyLangData('en'),
          profile: { ...createEmptyLangData('en').profile, ...(parsed.profile || {}) },
          currentMode: parsed.currentMode || 'conversa',
          sessionTitle: parsed.sessionTitle || 'Aula com Teacher Alex',
          expectedMode: parsed.expectedMode || 'either',
          messages: parsed.messages || [],
          apiHistory: parsed.apiHistory || []
        };
        return migrated;
      }

      const mergedLanguages = {};
      Object.keys(LANGUAGES).forEach((k) => {
        const base = createEmptyLangData(k);
        const saved = parsed.languages?.[k] || {};
        mergedLanguages[k] = {
          ...base,
          ...saved,
          customDict: Array.isArray(saved.customDict) ? saved.customDict : [],
          masteredWords: Array.isArray(saved.masteredWords) ? saved.masteredWords : [],
          profile: { ...base.profile, ...(saved.profile || {}) }
        };
      });

      return {
        ...fresh,
        activeLang: LANGUAGES[parsed.activeLang] ? parsed.activeLang : 'en',
        activeTab: parsed.activeTab || 'vocab',
        settings: {
          ...fresh.settings,
          ...(parsed.settings || {}),
          browserVoiceByLang: { ...(parsed.settings?.browserVoiceByLang || {}) }
        },
        languages: mergedLanguages
      };
    } catch {
      return fresh;
    }
  }

  function saveState() {
    try {
      const cleanLangs = {};
      Object.keys(LANGUAGES).forEach((k) => {
        const ld = state.languages[k] || createEmptyLangData(k);
        cleanLangs[k] = {
          ...ld,
          messages: (ld.messages || []).slice(-50).map((m) => {
            const copy = { ...m };
            delete copy.audioUrl;
            return copy;
          }),
          apiHistory: (ld.apiHistory || []).slice(-22)
        };
      });
      const serializable = {
        activeLang: state.activeLang,
        activeTab: state.activeTab,
        settings: state.settings,
        languages: cleanLangs
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
    } catch (err) {
      console.warn('Erro ao salvar estado:', err);
    }
  }

  /* ==========================================================================
     Language Switching
     ========================================================================== */
  function switchLanguage(langCode) {
    if (!LANGUAGES[langCode] || langCode === state.activeLang) return;
    if (activeAbortController) activeAbortController.abort();
    stopAllAudio();
    lastFailedRequest = null;

    state.activeLang = langCode;
    saveState();
    populateBrowserVoices();
    renderAll();
    scrollToBottom();
    closeMobileSidebar();

    const lang = getLang();
    showToast(`${lang.flag} Idioma alterado para ${lang.name} (${lang.tutorName})!`);
  }

  /* ==========================================================================
     System Instruction Builder (Multi-Language)
     ========================================================================== */
  function buildSystemInstruction() {
    const lang = getLang();
    const ld = getLangData();
    const level = ld.profile.level || 'A definir';
    const corr = state.settings.correctionMode;
    const recentMistakes = ld.profile.mistakes.slice(0, 6)
      .map((m) => `- "${m.wrong}" -> "${m.right}" (${m.why || ''})`)
      .join('\n');
    const savedVocab = ld.profile.vocab.slice(0, 8)
      .map((v) => v.phrase)
      .join(', ');

    const corrRule = corr === 'strict'
      ? 'Corrija detalhadamente qualquer erro de gramática, escolha de palavras, naturalidade e pronúncia em todas as respostas.'
      : corr === 'fluid'
        ? 'Priorize fluidez máxima: só preencha o campo feedback se houver um erro que realmente prejudique o entendimento.'
        : `Dê feedback gentil e objetivo sempre que houver um erro real ou uma forma bem mais natural de falar em ${lang.name}.`;

    const romanizationRule = lang.needsRomanization
      ? `- ROMANIZAÇÃO OBRIGATÓRIA (${lang.romanizationLabel}): como estamos estudando ${lang.name}, preencha SEMPRE "romanization" com o guia completo de leitura de "spoken_target" (${lang.code === 'zh' ? 'Pinyin com marcas de tom, ex.: Nǐ hǎo!' : 'transliteração latina simples, ex.: Privyet!'}). Também preencha "feedback.more_natural_romanization" e "expression.romanization" sempre que esses blocos existirem. Em "spoken_target", escreva APENAS na escrita nativa (${lang.code === 'zh' ? 'caracteres chineses simplificados' : 'alfabeto cirílico'}), sem colocar transliteração entre parênteses para o áudio sair perfeito.`
      : `- Deixe "romanization", "feedback.more_natural_romanization" e "expression.romanization" vazios ("").`;

    return `Você é ${lang.tutorName}, um(a) professor(a) particular nativo(a) de ${lang.name} (${lang.nativeName}) amigável, prático(a) e encorajador(a), especializado(a) em conversação real do dia a dia para falantes nativos de português brasileiro (PT-BR).

PERFIL ATUAL DO ALUNO EM ${lang.name.toUpperCase()}:
- Idioma alvo: ${lang.name} (${lang.nativeName} — código ${lang.bcp47})
- Nível atual (${lang.scaleLabel}): ${level}
- Modo de aula atual: ${ld.currentMode}
- Vocabulário já salvo: ${savedVocab || 'nenhum ainda'}
- Erros recorrentes anteriores:
${recentMistakes || '- nenhum registrado ainda'}

DINÂMICA OBRIGATÓRIA DE ÁUDIO + ESCRITA:
- Você fala em voz alta o conteúdo de "spoken_target". Portanto, "spoken_target" deve ser 100% EM ${lang.name.toUpperCase()} NATURAL, limpo, sem emojis, sem asteriscos de markdown e sem português (2 a 4 frases curtas e envolventes, sempre terminando com 1 pergunta ou micro-desafio claro).
${romanizationRule}
- ALTERNE ativamente o campo "expected_mode" entre "voice" (pedir para o aluno responder falando no microfone) e "text" (pedir para o aluno responder escrevendo). Exemplo: se o aluno acabou de escrever, no próximo turno peça uma resposta na VOZ ("voice"); se acabou de falar, alterne entre mais 1 turno na voz ou 1 desafio curto de escrita ("text")! ${lang.needsRomanization ? `(No modo escrita em ${lang.name}, aceite que iniciantes escrevam em ${lang.code === 'zh' ? 'Pinyin ou caracteres' : 'transliteração latina ou cirílico'} e ensine gentilmente a escrita nativa!)` : ''}
- No campo "portuguese_support" (OBRIGATÓRIO EM TODAS AS RESPOSTAS): escreva SEMPRE a tradução completa e natural em português brasileiro (com acentuação correta) de TUDO o que você disse em "spoken_target". Nunca deixe esse campo vazio.
- No campo "prompt_instruction", escreva uma instrução curta em português brasileiro (com acentuação correta, 1 linha) deixando claro se ele deve falar ou escrever agora.
- No campo "expression" (quando incluir uma expressão do momento): use apenas expressões reais e naturais em ${lang.name} (nunca use underscores ou palavras como placeholder), preenchendo SEMPRE "phrase", "meaning_pt", "example" e "example_pt".

QUANDO O ALUNO ENVIAR UM ÁUDIO DE VOZ:
- Ouça atentamente o áudio enviado em ${lang.name}.
- Preencha "user_transcript" com a transcrição fiel do que ele falou.
- Se notar qualquer deslize de pronúncia, entonação ou ritmo, dê 1 dica prática e encorajadora em português no campo "feedback.pronunciation_tip".

REGRAS DE CORREÇÃO (SEMPRE BILÍNGUE — ${lang.name.toUpperCase()} + PORTUGUÊS):
- ${corrRule}
- REGRA OBRIGATÓRIA DE CLAREZA: sempre que preencher "feedback", preencha TODOS estes campos de forma bilíngue para que quem ainda não lê bem em ${lang.name} entenda 100% onde errou:
  1. "what_you_said": trecho exato que o aluno falou/escreveu.
  2. "more_natural": frase corrigida e natural em ${lang.name}.
  3. "more_natural_pt": tradução natural em português (PT-BR) da frase corrigida.
  4. "explanation_pt": explicação direta, simples e didática em português (PT-BR) mostrando exatamente onde estava o erro e como acertar.
  5. "explanation_target": a mesma explicação curta em ${lang.name} simples (1 frase) para o aluno comparar os dois idiomas.
- Fique atento a armadilhas clássicas de brasileiros aprendendo ${lang.name}: ${lang.traps}
- No Teste de Nivelamento (modo "nivel"): conduza 5 turnos progressivos (1 pergunta por turno, misturando fala e escrita, começando bem acessível para iniciantes). No 5º turno, dê o veredito em "detected_level", pontos fortes, 3 prioridades e plano de 4 semanas.

FORMATO DE SAÍDA:
Responda ESTRITAMENTE em JSON válido seguindo o schema solicitado.`;
  }

  /* ==========================================================================
     Gemini API Integration
     ========================================================================== */
  async function callGeminiChat(userParts, historySummaryText) {
    const apiKey = state.settings.apiKey.trim();
    const model = state.settings.chatModel || 'gemini-2.5-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const ld = getLangData();

    const contents = [
      ...ld.apiHistory,
      { role: 'user', parts: userParts }
    ];

    const body = {
      systemInstruction: {
        parts: [{ text: buildSystemInstruction() }]
      },
      contents,
      generationConfig: {
        temperature: 0.75,
        responseMimeType: 'application/json',
        responseSchema: RESPONSE_SCHEMA
      }
    };

    const controller = new AbortController();
    activeAbortController = controller;
    let timedOut = false;
    const timeoutId = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, 35000);

    let res;
    try {
      res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: controller.signal
      });
    } catch (err) {
      if (err?.name === 'AbortError') {
        throw new Error(
          timedOut
            ? `Tempo esgotado (35s) aguardando o modelo "${model}". Ele pode estar lento ou congestionado — tente "gemini-2.5-flash".`
            : 'Requisição cancelada.'
        );
      }
      throw err;
    } finally {
      clearTimeout(timeoutId);
      if (activeAbortController === controller) activeAbortController = null;
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = data?.error?.message || `HTTP ${res.status}`;
      throw new Error(msg);
    }

    const parts = data?.candidates?.[0]?.content?.parts || [];
    const answerPart = parts.find((p) => p.text && !p.thought) || parts.find((p) => p.text);
    const rawText = answerPart?.text;
    if (!rawText) {
      const finishReason = data?.candidates?.[0]?.finishReason;
      throw new Error(`Resposta vazia do Gemini${finishReason ? ` (${finishReason})` : ''}. Tente novamente.`);
    }

    const parsed = safeParseJson(rawText);

    const cleanUserText = parsed.user_transcript
      ? `[Aluno respondeu por VOZ]: "${parsed.user_transcript}"`
      : historySummaryText;

    ld.apiHistory.push(
      { role: 'user', parts: [{ text: cleanUserText }] },
      { role: 'model', parts: [{ text: JSON.stringify(parsed) }] }
    );

    return parsed;
  }

  function safeParseJson(raw) {
    try {
      return JSON.parse(raw);
    } catch {
      const match = raw.match(/\{[\s\S]*\}/);
      if (match) {
        try { return JSON.parse(match[0]); } catch { /* fallthrough */ }
      }
      return {
        spoken_target: raw.replace(/[*_`#]/g, '').trim(),
        portuguese_support: '',
        expected_mode: 'either',
        prompt_instruction: `Responda por voz ou texto em ${getLang().name}!`
      };
    }
  }

  async function testAndDetectModels() {
    const apiKey = el.apiKeyInput.value.trim();
    if (!apiKey) {
      setApiStatus('Cole sua chave da API do Gemini primeiro.', 'err');
      return;
    }
    setApiStatus('Testando conexão e buscando modelos disponíveis...', '');
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error?.message || `HTTP ${res.status}`);
      }
      const models = (data.models || []).filter((m) =>
        (m.supportedGenerationMethods || []).includes('generateContent')
      );

      const chatModels = models
        .map((m) => m.name.replace(/^models\//, ''))
        .filter((name) => name.includes('gemini') && !name.includes('tts') && !name.includes('embedding') && !name.includes('imagen'));

      const ttsModels = models
        .map((m) => m.name.replace(/^models\//, ''))
        .filter((name) => name.includes('tts'));

      if (chatModels.length) {
        const preferred = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash', 'gemini-2.5-pro'];
        const sorted = [
          ...preferred.filter((p) => chatModels.includes(p)),
          ...chatModels.filter((m) => !preferred.includes(m))
        ];
        el.chatModelSelect.innerHTML = sorted
          .map((m) => `<option value="${escapeHtml(m)}">${escapeHtml(m)}${m === 'gemini-2.5-flash' ? ' (Recomendado — mais rápido)' : ''}</option>`)
          .join('');
        if (sorted.includes(state.settings.chatModel)) {
          el.chatModelSelect.value = state.settings.chatModel;
        }
      }

      if (ttsModels.length) {
        el.geminiTtsModelSelect.innerHTML = ttsModels
          .map((m) => `<option value="${escapeHtml(m)}">${escapeHtml(m)}</option>`)
          .join('');
      }

      setApiStatus(`✅ Conectado! ${chatModels.length} modelos detectados${ttsModels.length ? ` (+ ${ttsModels.length} modelos TTS)` : ''}.`, 'ok');
    } catch (err) {
      setApiStatus(`❌ Erro: ${err.message}`, 'err');
    }
  }

  function setApiStatus(msg, cls) {
    el.apiTestStatus.textContent = msg;
    el.apiTestStatus.className = `api-status ${cls}`;
  }

  /* ==========================================================================
     Audio Playback Engine (Browser Web Speech + Gemini Neural TTS per Language)
     ========================================================================== */
  function stopAllAudio() {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    if (activeAudio) {
      activeAudio.pause();
      activeAudio.currentTime = 0;
      activeAudio = null;
    }
    if (activePlayBtn) {
      activePlayBtn.classList.remove('playing');
      activePlayBtn.innerHTML = '▶️ Ouvir';
      activePlayBtn = null;
    }
  }

  async function speakText(text, msgId = null, btnEl = null, customRate = null) {
    if (!text) return;

    if (btnEl && btnEl === activePlayBtn) {
      stopAllAudio();
      return;
    }

    stopAllAudio();
    const lang = getLang();
    const rate = customRate || state.settings.playbackRate || 1.0;

    if (btnEl) {
      activePlayBtn = btnEl;
      btnEl.classList.add('playing');
      btnEl.innerHTML = '⏳ Carregando...';
    }

    const useGeminiTts =
      state.settings.ttsEngine === 'gemini' &&
      !state.settings.demoMode &&
      state.settings.apiKey.trim().length > 10;

    if (useGeminiTts) {
      try {
        const cacheKey = `${lang.code}_${msgId || text.slice(0, 40)}_${state.settings.geminiVoiceName}`;
        let audioUrl = ttsCache.get(cacheKey);
        if (!audioUrl) {
          audioUrl = await fetchGeminiTtsAudioUrl(text, lang);
          ttsCache.set(cacheKey, audioUrl);
        }
        const audio = new Audio(audioUrl);
        audio.playbackRate = rate;
        activeAudio = audio;
        if (btnEl) btnEl.innerHTML = '⏹️ Parar';
        audio.onended = () => stopAllAudio();
        audio.onerror = () => {
          stopAllAudio();
          speakWithBrowser(text, btnEl, rate, lang);
        };
        await audio.play();
        return;
      } catch (err) {
        console.warn('Gemini TTS falhou, usando voz do navegador:', err);
        showToast('Voz neural indisponível agora — usando voz do navegador.');
      }
    }

    speakWithBrowser(text, btnEl, rate, lang);
  }

  function speakWithBrowser(text, btnEl, rate, lang = getLang()) {
    if (!('speechSynthesis' in window)) {
      showToast('Seu navegador não suporta síntese de voz.');
      stopAllAudio();
      return;
    }
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang.bcp47;
    utter.rate = rate;

    const voices = window.speechSynthesis.getVoices();
    const savedUri = state.settings.browserVoiceByLang?.[lang.code];
    const chosen =
      voices.find((v) => v.voiceURI === savedUri) ||
      pickBestVoiceForLang(voices, lang);

    if (chosen) {
      utter.voice = chosen;
    } else if (voices.length > 0) {
      showToast(`Sem voz local para ${lang.name} neste navegador — dica: ative "Voz Neural do Gemini" em ⚙️ Config!`);
    }

    if (btnEl) {
      activePlayBtn = btnEl;
      btnEl.classList.add('playing');
      btnEl.innerHTML = '⏹️ Parar';
    }

    utter.onend = () => stopAllAudio();
    utter.onerror = () => stopAllAudio();
    window.speechSynthesis.speak(utter);
  }

  async function fetchGeminiTtsAudioUrl(text, lang) {
    const apiKey = state.settings.apiKey.trim();
    const model = state.settings.geminiTtsModel || 'gemini-2.5-flash-preview-tts';
    const voiceName = state.settings.geminiVoiceName || 'Puck';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), 18000);
    let res;
    try {
      res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ parts: [{ text: `${lang.ttsPrompt}: ${text}` }] }],
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              languageCode: lang.bcp47,
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName }
              }
            }
          }
        })
      });
    } finally {
      clearTimeout(t);
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.error?.message || `TTS HTTP ${res.status}`);

    const inline = data?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData)?.inlineData;
    if (!inline?.data) throw new Error('Áudio TTS não retornado');

    const bytes = base64ToUint8Array(inline.data);
    const mime = (inline.mimeType || '').toLowerCase();

    let blob;
    if (mime.includes('pcm') || mime.includes('l16') || !mime.includes('wav')) {
      const rateMatch = mime.match(/rate=(\d+)/);
      const sampleRate = rateMatch ? parseInt(rateMatch[1], 10) : 24000;
      const wavBytes = pcm16ToWav(bytes, sampleRate, 1);
      blob = new Blob([wavBytes], { type: 'audio/wav' });
    } else {
      blob = new Blob([bytes], { type: inline.mimeType });
    }
    return URL.createObjectURL(blob);
  }

  function base64ToUint8Array(base64) {
    const bin = atob(base64);
    const len = bin.length;
    const arr = new Uint8Array(len);
    for (let i = 0; i < len; i++) arr[i] = bin.charCodeAt(i);
    return arr;
  }

  function pcm16ToWav(pcmBytes, sampleRate = 24000, numChannels = 1) {
    const buffer = new ArrayBuffer(44 + pcmBytes.length);
    const view = new DataView(buffer);
    const writeStr = (offset, str) => {
      for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
    };
    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + pcmBytes.length, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * numChannels * 2, true);
    view.setUint16(32, numChannels * 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, 'data');
    view.setUint32(40, pcmBytes.length, true);
    new Uint8Array(buffer, 44).set(pcmBytes);
    return new Uint8Array(buffer);
  }

  function pickBestVoiceForLang(voices, lang) {
    const prefix = lang.voicePrefix.toLowerCase();
    const matching = voices.filter((v) => v.lang.toLowerCase().startsWith(prefix));
    if (!matching.length) return null;
    const exactBcp = lang.bcp47.toLowerCase();
    return (
      matching.find((v) => /google/i.test(v.name) && v.lang.toLowerCase() === exactBcp) ||
      matching.find((v) => /natural|online/i.test(v.name) && v.lang.toLowerCase() === exactBcp) ||
      matching.find((v) => v.lang.toLowerCase() === exactBcp) ||
      matching.find((v) => /google|natural|online/i.test(v.name)) ||
      matching[0]
    );
  }

  function populateBrowserVoices() {
    if (!('speechSynthesis' in window)) return;
    const lang = getLang();
    if (el.browserVoiceLabel) {
      el.browserVoiceLabel.textContent = `Voz em ${lang.name} do Navegador`;
    }
    const allVoices = window.speechSynthesis.getVoices();
    const voices = allVoices.filter((v) => v.lang.toLowerCase().startsWith(lang.voicePrefix));
    if (!voices.length) {
      el.browserVoiceSelect.innerHTML = `<option value="">(Nenhuma voz local p/ ${escapeHtml(lang.name)} — use Voz Neural do Gemini!)</option>`;
      return;
    }
    el.browserVoiceSelect.innerHTML = voices
      .map((v) => `<option value="${escapeHtml(v.voiceURI)}">${escapeHtml(v.name)} (${escapeHtml(v.lang)})</option>`)
      .join('');
    const savedUri = state.settings.browserVoiceByLang?.[lang.code];
    if (savedUri && voices.some((v) => v.voiceURI === savedUri)) {
      el.browserVoiceSelect.value = savedUri;
    } else {
      const best = pickBestVoiceForLang(allVoices, lang);
      if (best) {
        state.settings.browserVoiceByLang[lang.code] = best.voiceURI;
        el.browserVoiceSelect.value = best.voiceURI;
      }
    }
  }

  /* ==========================================================================
     Voice Recording (Real Audio to Gemini + Live Visualizer + Language-Aware STT)
     ========================================================================== */
  async function startRecording() {
    if (isBusy) return;
    if (!ensureConfigured()) return;

    stopAllAudio();
    recCancelled = false;
    liveTranscriptText = '';
    audioChunks = [];
    const lang = getLang();

    try {
      mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      showToast('Permita o acesso ao microfone no navegador para responder por voz.');
      return;
    }

    const mimeCandidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
    const mimeType = mimeCandidates.find((m) => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || '';

    mediaRecorder = mimeType ? new MediaRecorder(mediaStream, { mimeType }) : new MediaRecorder(mediaStream);
    mediaRecorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) audioChunks.push(e.data);
    };
    mediaRecorder.onstop = handleRecordingStop;
    mediaRecorder.start(200);

    el.composerBar.classList.add('hidden');
    el.recordingBar.classList.remove('hidden');
    el.recLivePreview.textContent = `Ouvindo você falar em ${lang.name}...`;

    recStartTime = Date.now();
    el.recTimer.textContent = '00:00';
    recTimerInterval = setInterval(() => {
      const sec = Math.floor((Date.now() - recStartTime) / 1000);
      const mm = String(Math.floor(sec / 60)).padStart(2, '0');
      const ss = String(sec % 60).padStart(2, '0');
      el.recTimer.textContent = `${mm}:${ss}`;
    }, 250);

    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const src = audioCtx.createMediaStreamSource(mediaStream);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      src.connect(analyser);
      const bars = el.recVisualizer.querySelectorAll('span');
      const dataArr = new Uint8Array(analyser.frequencyBinCount);
      const draw = () => {
        if (!analyser) return;
        analyser.getByteFrequencyData(dataArr);
        bars.forEach((bar, i) => {
          const val = dataArr[i * 2 + 1] || 0;
          bar.style.height = `${Math.max(4, Math.min(22, (val / 255) * 24))}px`;
        });
        visualizerRaf = requestAnimationFrame(draw);
      };
      draw();
    } catch { /* ignore visualizer errors */ }

    try {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SR) {
        liveRecognition = new SR();
        liveRecognition.lang = lang.bcp47;
        liveRecognition.continuous = true;
        liveRecognition.interimResults = true;
        liveRecognition.onresult = (e) => {
          let full = '';
          for (let i = 0; i < e.results.length; i++) {
            full += e.results[i][0].transcript + ' ';
          }
          liveTranscriptText = full.trim();
          if (liveTranscriptText) {
            el.recLivePreview.textContent = `"${liveTranscriptText}"`;
          }
        };
        liveRecognition.start();
      }
    } catch { /* fallback purely to MediaRecorder audio */ }
  }

  function stopRecording(cancel = false) {
    recCancelled = cancel;
    clearInterval(recTimerInterval);
    if (visualizerRaf) cancelAnimationFrame(visualizerRaf);
    if (liveRecognition) {
      try { liveRecognition.stop(); } catch { /* ignore */ }
      liveRecognition = null;
    }
    if (audioCtx) {
      audioCtx.close().catch(() => {});
      audioCtx = null;
      analyser = null;
    }
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
    }
    if (mediaStream) {
      mediaStream.getTracks().forEach((t) => t.stop());
      mediaStream = null;
    }
    el.recordingBar.classList.add('hidden');
    el.composerBar.classList.remove('hidden');
  }

  async function handleRecordingStop() {
    if (recCancelled || !audioChunks.length) return;

    const mimeType = mediaRecorder?.mimeType || 'audio/webm';
    const blob = new Blob(audioChunks, { type: mimeType });
    if (blob.size < 400) {
      showToast('Áudio muito curto. Tente falar um pouco mais perto do microfone.');
      return;
    }

    const audioUrl = URL.createObjectURL(blob);
    const base64 = await blobToBase64(blob);
    const cleanMime = mimeType.split(';')[0] || 'audio/webm';

    await sendUserTurn({
      mode: 'voice',
      text: liveTranscriptText || '(Mensagem de voz enviada)',
      audioUrl,
      audioBase64: base64,
      audioMime: cleanMime
    });
  }

  function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const res = String(reader.result || '');
        resolve(res.split(',')[1] || '');
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  /* ==========================================================================
     Conversation Orchestration
     ========================================================================== */
  function ensureConfigured() {
    if (state.settings.demoMode || state.settings.apiKey.trim().length > 10) {
      return true;
    }
    openSettingsModal();
    showToast('Cole sua chave gratuita do Gemini ou clique em "Usar Modo Demo" para começar!');
    return false;
  }

  async function startMode(mode, customPrompt = null) {
    if (!ensureConfigured()) return;
    if (activeAbortController) activeAbortController.abort();
    closeMobileSidebar();

    const lang = getLang();
    const ld = getLangData();
    ld.currentMode = mode;
    const titles = {
      nivel: `🎯 Nivelamento em ${lang.name}`,
      conversa: `💬 Conversa em ${lang.name}`,
      roleplay: `🎭 Roleplay (${lang.name}): ${customPrompt || 'Prático'}`,
      vocab: `🧠 Vocabulário em ${lang.name}`,
      revisao: `🔄 Revisão em ${lang.name}`,
      word_practice: `📖 Praticando: ${customPrompt || 'Nova palavra'}`
    };
    ld.sessionTitle = titles[mode] || `Aula com ${lang.tutorName}`;
    ld.messages = [];
    ld.apiHistory = [];
    demoSteps[lang.code] = 0;
    lastFailedRequest = null;
    saveState();
    renderAll();

    const starters = {
      nivel: `Inicie o Teste de Nivelamento Interativo de ${lang.name} agora (Turno 1 de 5). Cumprimente o aluno de forma acolhedora em ${lang.name} e faça uma primeira pergunta bem acessível pedindo para ele responder na VOZ ("expected_mode": "voice").`,
      conversa: `Inicie uma conversa natural do dia a dia comigo em ${lang.name} (small talk / rotina / hobbies). Comece pedindo para eu responder na VOZ ("expected_mode": "voice").`,
      roleplay: `Inicie um roleplay realista em ${lang.name} sobre o cenário: "${customPrompt}". Assuma imediatamente o papel do interlocutor em ${lang.name} e peça para o aluno responder na VOZ ("expected_mode": "voice").`,
      vocab: `Apresente 1 expressão muito usada no dia a dia em ${lang.name}, explique o uso e peça para o aluno ESCREVER ("expected_mode": "text") uma frase própria usando ela.`,
      revisao: `Crie a pergunta 1 de um mini-quiz conversacional em ${lang.name} revisando os erros anteriores e expressões salvas do aluno (ou armadilhas clássicas de brasileiros aprendendo ${lang.name} caso ainda não haja histórico). Peça a resposta na VOZ ou ESCRITA.`,
      word_practice: `O aluno está começando em ${lang.name} e escolheu a palavra/expressão do dicionário: "${customPrompt}". Ensine de forma super simples e encorajadora como usar essa palavra em uma frase curtinha do dia a dia, dê o exemplo falando em ${lang.name} e peça primeiro para o aluno REPETIR ou criar uma frase bem fácil na VOZ ("expected_mode": "voice").`
    };

    const hiddenPrompt = starters[mode] || starters.conversa;
    await requestAssistantTurn([{ text: hiddenPrompt }], `[Início do modo: ${ld.sessionTitle}]`);
  }

  async function sendUserTurn({ mode, text, audioUrl, audioBase64, audioMime }) {
    if (isBusy) return;
    if (!ensureConfigured()) return;

    const lang = getLang();
    const ld = getLangData();
    const cleanText = text.trim();
    const lastMsg = ld.messages[ld.messages.length - 1];
    if (
      lastMsg &&
      lastMsg.role === 'user' &&
      lastMsg.text === cleanText &&
      Date.now() - (lastMsg.timestamp || 0) < 8000
    ) {
      return;
    }

    const userMsg = {
      id: `u_${Date.now()}`,
      role: 'user',
      mode,
      text: cleanText,
      audioUrl: audioUrl || null,
      timestamp: Date.now()
    };
    ld.messages.push(userMsg);

    if (mode === 'voice') ld.profile.voiceTurns += 1;
    else ld.profile.textTurns += 1;

    saveState();
    renderAll();
    scrollToBottom();

    let parts;
    let summaryText;
    if (mode === 'voice' && audioBase64) {
      parts = [
        { inlineData: { mimeType: audioMime, data: audioBase64 } },
        {
          text: `O aluno respondeu por VOZ em ${lang.name} (áudio anexado). Transcreva exatamente o que ele disse em "user_transcript", avalie pronúncia + gramática/naturalidade de forma bilíngue (${lang.name} + PT-BR), e continue a aula alternando para a próxima missão.${cleanText && !cleanText.startsWith('(') ? ` (Dica de transcrição preliminar do navegador: "${cleanText}")` : ''}`
        }
      ];
      summaryText = `[Aluno respondeu por VOZ em ${lang.name}]: ${cleanText}`;
    } else {
      parts = [{ text: `[Aluno respondeu ESCREVENDO em ${lang.name}]: ${cleanText}` }];
      summaryText = cleanText;
    }

    await requestAssistantTurn(parts, summaryText);
  }

  async function requestAssistantTurn(userParts, summaryText) {
    const requestLangCode = state.activeLang;
    const ld = getLangData();
    isBusy = true;
    setComposerDisabled(true);
    const typingNode = appendTypingIndicator();
    scrollToBottom();

    try {
      const structured = state.settings.demoMode
        ? await getDemoResponse(summaryText, requestLangCode)
        : await callGeminiChat(userParts, summaryText);

      typingNode.remove();
      if (state.activeLang !== requestLangCode) return;

      if (structured.detected_level && /^(A1|A2|B1|B2|C1|C2|HSK\s?[1-6])$/i.test(structured.detected_level.trim())) {
        ld.profile.level = structured.detected_level.trim().toUpperCase();
      }
      if (structured.feedback?.what_you_said && structured.feedback?.more_natural) {
        const exists = ld.profile.mistakes.some(
          (m) => m.wrong.toLowerCase() === structured.feedback.what_you_said.toLowerCase()
        );
        if (!exists) {
          ld.profile.mistakes.unshift({
            wrong: structured.feedback.what_you_said,
            right: structured.feedback.more_natural,
            rightRom: structured.feedback.more_natural_romanization || '',
            rightPt: structured.feedback.more_natural_pt || '',
            why: structured.feedback.explanation_pt || '',
            whyTarget: structured.feedback.explanation_target || structured.feedback.explanation_en || '',
            pron: structured.feedback.pronunciation_tip || '',
            addedAt: new Date().toISOString()
          });
          ld.profile.mistakes = ld.profile.mistakes.slice(0, 40);
        }
      }

      // Auto-feed valid lesson expressions into the growing Dictionary!
      const expr = structured.expression;
      if (expr?.phrase && !/placeholder|_/i.test(expr.phrase) && (expr.meaning_pt || expr.example)) {
        addWordToCustomDict({
          cat: 'learned',
          word: expr.phrase,
          rom: expr.romanization || '',
          pt: expr.meaning_pt || '',
          ex: expr.example || expr.phrase,
          exRom: '',
          exPt: expr.example_pt || expr.meaning_pt || ''
        }, 'lesson', false);
      }

      const assistantMsg = {
        id: `a_${Date.now()}`,
        role: 'assistant',
        structured,
        timestamp: Date.now()
      };
      lastFailedRequest = null;
      ld.messages.push(assistantMsg);
      ld.expectedMode = structured.expected_mode || 'either';
      saveState();
      renderAll();
      scrollToBottom();

      const spoken = structured.spoken_target || structured.spoken_english;
      if (state.settings.autoPlay && spoken) {
        const playBtn = el.chatFeed.querySelector(`[data-play-id="${assistantMsg.id}"]`);
        speakText(spoken, assistantMsg.id, playBtn);
      }
    } catch (err) {
      typingNode.remove();
      if (state.activeLang !== requestLangCode) return;
      lastFailedRequest = { userParts, summaryText };
      const isCancelled = err?.message === 'Requisição cancelada.';
      showToast(isCancelled ? 'Carregamento cancelado.' : `Erro na API: ${err.message}`);
      ld.messages.push({
        id: `err_${Date.now()}`,
        role: 'assistant',
        isError: true,
        structured: {
          spoken_target: isCancelled ? 'Request cancelled.' : 'Connection issue reaching Gemini.',
          portuguese_support: isCancelled
            ? 'Você cancelou o carregamento. Clique em "Tentar novamente" ou troque o modelo para gemini-2.5-flash.'
            : `Detalhe: ${err.message}`,
          expected_mode: 'either',
          prompt_instruction: 'Clique em "Tentar novamente" abaixo (sem precisar redigitar).'
        },
        timestamp: Date.now()
      });
      renderAll();
      scrollToBottom();
    } finally {
      isBusy = false;
      setComposerDisabled(false);
    }
  }

  /* ==========================================================================
     Multi-Language Demo Mode (All 5 Languages Ready Out of the Box!)
     ========================================================================== */
  async function getDemoResponse(inputText, langCode) {
    await new Promise((r) => setTimeout(r, 550));
    const cleanInput = inputText.replace(/^\[.*?\]:\s*/, '');

    const scripts = {
      en: [
        {
          spoken_target: 'Hey there! I am Teacher Alex, and I am super excited to practice English with you. Let us start by speaking: tell me what you like doing in your free time!',
          romanization: '',
          portuguese_support: 'Olá! Eu sou o Teacher Alex e estou super animado para praticar inglês com você. Vamos começar falando: me conte o que você gosta de fazer no seu tempo livre!',
          expected_mode: 'voice',
          prompt_instruction: '🎤 Sua vez na VOZ! Clique no microfone e conte em inglês o que você faz no tempo livre.',
          expression: {
            phrase: 'In my free time',
            meaning_pt: 'No meu tempo livre',
            example: 'In my free time, I love working on tech projects and hanging out with my girlfriend.',
            example_pt: 'No meu tempo livre, eu adoro trabalhar em projetos de tecnologia e curtir com minha namorada.'
          }
        },
        {
          spoken_target: 'That sounds awesome! Now let us switch to writing so we can practice sentence structure. Write one or two sentences about what you did last weekend.',
          romanization: '',
          portuguese_support: 'Isso parece incrível! Agora vamos mudar para a escrita para praticar estrutura de frases. Escreva 1 ou 2 frases sobre o que você fez no último fim de semana.',
          expected_mode: 'text',
          prompt_instruction: '✍️ Sua vez ESCREVENDO! Escreva 1 ou 2 frases em inglês sobre o seu último fim de semana.',
          user_transcript: cleanInput,
          feedback: {
            what_you_said: 'I like study English',
            more_natural: 'I like studying English',
            more_natural_pt: 'Eu gosto de estudar inglês',
            explanation_pt: 'Depois de "like", o próximo verbo usa "-ing" (studying) ou "to" (to study).',
            explanation_target: 'After "like", use the -ing form ("studying") or "to + verb" ("to study").',
            pronunciation_tip: 'No Modo Real (com sua chave do Gemini), aqui aparece o feedback da sua pronúncia real!'
          },
          expression: {
            phrase: 'Hang out',
            meaning_pt: 'Passar tempo junto / dar um rolê',
            example: 'I hung out with my friends on Saturday night.',
            example_pt: 'Eu saí / passei tempo com meus amigos no sábado à noite.'
          },
          detected_level: 'B1'
        }
      ],
      es: [
        {
          spoken_target: '¡Hola! Soy el Profe Mateo y vamos a practicar español real del día a día. Empecemos hablando: ¿qué te gusta hacer en tu tiempo libre?',
          romanization: '',
          portuguese_support: 'Olá! Eu sou o Profe Mateo e vamos praticar espanhol real do dia a dia. Vamos começar falando: o que você gosta de fazer no seu tempo livre?',
          expected_mode: 'voice',
          prompt_instruction: '🎤 Sua vez na VOZ! Fale em espanhol o que você gosta de fazer no tempo livre.',
          expression: {
            phrase: 'Pasarlo bien',
            meaning_pt: 'Se divertir / aproveitar bem',
            example: 'Siempre lo paso muy bien con mi familia los fines de semana.',
            example_pt: 'Eu sempre me divirto muito com minha família nos fins de semana.'
          }
        },
        {
          spoken_target: '¡Qué genial! Ahora practiquemos un poco escribiendo. Escribe una frase contando qué comiste ayer.',
          romanization: '',
          portuguese_support: 'Que legal! Agora vamos praticar um pouco escrevendo. Escreva uma frase contando o que você comeu ontem.',
          expected_mode: 'text',
          prompt_instruction: '✍️ Sua vez ESCREVENDO! Escreva uma frase em espanhol dizendo o que comeu ontem.',
          user_transcript: cleanInput,
          feedback: {
            what_you_said: 'Yo gusto de viajar',
            more_natural: 'Me gusta viajar',
            more_natural_pt: 'Eu gosto de viajar',
            explanation_pt: 'Em espanhol não dizemos "yo gusto de". Usamos "me gusta" direto seguido do verbo sem "de".',
            explanation_target: 'En español decimos "me gusta + verbo", sin usar "yo gusto de".',
            pronunciation_tip: 'Atenção ao "j" de "viajar", que tem som forte parecido com o "rr" do português.'
          },
          expression: {
            phrase: '¡Qué rico!',
            meaning_pt: 'Que delícia! (muito usado para comida)',
            example: 'Esta comida está muy buena, ¡qué rico!',
            example_pt: 'Esta comida está muito boa, que delícia!'
          },
          detected_level: 'A2'
        }
      ],
      zh: [
        {
          spoken_target: '你好！我是梅老师，很高兴认识你！我们先练习说话吧：你叫什么名字？你喜欢做什么？',
          romanization: 'Nǐ hǎo! Wǒ shì Méi lǎoshī, hěn gāoxìng rènshi nǐ! Wǒmen xiān liànxí shuōhuà ba: nǐ jiào shénme míngzi? Nǐ xǐhuan zuò shénme?',
          portuguese_support: 'Olá! Eu sou a Professora Mei, muito prazer em te conhecer! Vamos praticar falando primeiro: qual é o seu nome? O que você gosta de fazer?',
          expected_mode: 'voice',
          prompt_instruction: '🎤 Sua vez na VOZ! Tente responder em mandarim usando o Pinyin (ex.: "Nǐ hǎo, wǒ jiào Caio!").',
          expression: {
            phrase: '很高兴认识你',
            romanization: 'Hěn gāoxìng rènshi nǐ',
            meaning_pt: 'Muito prazer em te conhecer',
            example: '你好！很高兴认识你。',
            example_pt: 'Olá! Muito prazer em te conhecer.'
          }
        },
        {
          spoken_target: '说得太棒了！现在我们练习写字吧：用拼音或者汉字写一句你想喝什么，比如咖啡或者茶。',
          romanization: 'Shuō de tài bàng le! Xiànzài wǒmen liànxí xiězì ba: yòng pīnyīn huòzhě hànzì xiě yī jù nǐ xiǎng hē shénme, bǐrú kāfēi huòzhě chá.',
          portuguese_support: 'Falou super bem! Agora vamos praticar escrevendo: escreva em Pinyin ou caracteres uma frase dizendo o que você quer beber, como café ou chá.',
          expected_mode: 'text',
          prompt_instruction: '✍️ Sua vez ESCREVENDO! Escreva em Pinyin ou caracteres o que você quer beber (ex.: "Wo xiang he kafei").',
          user_transcript: cleanInput,
          feedback: {
            what_you_said: 'Wo he kafei',
            more_natural: '我想喝咖啡。',
            more_natural_romanization: 'Wǒ xiǎng hē kāfēi.',
            more_natural_pt: 'Eu gostaria de beber café.',
            explanation_pt: 'Adicionar "想" (xiǎng = querer/gostaria) deixa o pedido muito mais natural e educado do que apenas "eu bebo café".',
            explanation_target: '加上“想”会让表达更自然、更有礼貌。',
            pronunciation_tip: 'Repare nos tons: "kāfēi" tem dois 1ºs tons (voz alta e reta, sem subir nem descer).'
          },
          expression: {
            phrase: '太棒了',
            romanization: 'Tài bàng le',
            meaning_pt: 'Incrível! / Mandou muito bem!',
            example: '你的中文太棒了！',
            example_pt: 'O seu chinês está incrível!'
          },
          detected_level: 'HSK 1'
        }
      ],
      ru: [
        {
          spoken_target: 'Привет! Я учитель Дмитрий. Очень рад с тобой познакомиться! Давай начнём с речи: как тебя зовут и как твои дела?',
          romanization: 'Privyet! Ya uchítel Dmítriy. Óchen rad s tobóy poznakómitsya! Daváy nachnyóm s rechi: kak tebyá zovút i kak tvoí delá?',
          portuguese_support: 'Oi! Eu sou o professor Dmitry. Muito prazer em te conhecer! Vamos começar falando: como você se chama e como você está?',
          expected_mode: 'voice',
          prompt_instruction: '🎤 Sua vez na VOZ! Tente responder em russo (ex.: "Privyet! Menya zovut Caio, u menya vsyo khorosho!").',
          expression: {
            phrase: 'Как дела?',
            romanization: 'Kak delá?',
            meaning_pt: 'Tudo bem? / Como vão as coisas?',
            example: 'Привет! Как дела сегодня?',
            example_pt: 'Oi! Como vão as coisas hoje?'
          }
        },
        {
          spoken_target: 'Отлично! А теперь давай немного напишем. Напиши по-русски или латиницей, что ты любишь делать в свободное время.',
          romanization: 'Otlíchno! A tepér daváy nemnógo napíshem. Napishí po-rússki ili latínitsey, chto ty lyúbish délat v svobódnoye vrémya.',
          portuguese_support: 'Excelente! Agora vamos escrever um pouco. Escreva em russo (ou em letras latinas) o que você gosta de fazer no tempo livre.',
          expected_mode: 'text',
          prompt_instruction: '✍️ Sua vez ESCREVENDO! Escreva em russo ou transliteração o que você gosta de fazer.',
          user_transcript: cleanInput,
          feedback: {
            what_you_said: 'Ya est Caio',
            more_natural: 'Меня зовут Кайо.',
            more_natural_romanization: 'Menyá zovút Káyo.',
            more_natural_pt: 'Meu nome é Caio.',
            explanation_pt: 'Em russo não usamos o verbo "ser" no presente ("est") para dizer o nome; o natural é "Меня зовут..." (literalmente "me chamam...").',
            explanation_target: 'В русском языке обычно говорят «Меня зовут...» без глагола «есть».',
            pronunciation_tip: 'Em "хорошо" (khoroshó), os dois primeiros "o" não são tônicos e soam quase como "a": "kharashó".'
          },
          expression: {
            phrase: 'Всё хорошо',
            romanization: 'Vsyo kharashó',
            meaning_pt: 'Está tudo bem',
            example: 'Спасибо, у меня всё хорошо!',
            example_pt: 'Obrigado, comigo está tudo bem!'
          },
          detected_level: 'A1'
        }
      ],
      it: [
        {
          spoken_target: 'Ciao! Sono la Prof. Sofia, piacere di conoscerti! Iniziamo parlando: cosa ti piace fare nel tuo tempo libero?',
          romanization: '',
          portuguese_support: 'Oi! Eu sou a Prof. Sofia, prazer em te conhecer! Vamos começar falando: o que você gosta de fazer no seu tempo livre?',
          expected_mode: 'voice',
          prompt_instruction: '🎤 Sua vez na VOZ! Responda em italiano contando o que você gosta de fazer no tempo livre.',
          expression: {
            phrase: 'Nel tempo libero',
            meaning_pt: 'No tempo livre',
            example: 'Nel tempo libero mi piace cucinare e uscire con gli amici.',
            example_pt: 'No tempo livre eu gosto de cozinhar e sair com os amigos.'
          }
        },
        {
          spoken_target: 'Bravissimo! Ora passiamo alla scrittura: scrivi una breve frase su cosa hai fatto lo scorso fine settimana.',
          romanization: '',
          portuguese_support: 'Muito bem! Agora vamos passar para a escrita: escreva uma frase curta sobre o que você fez no último fim de semana.',
          expected_mode: 'text',
          prompt_instruction: '✍️ Sua vez ESCREVENDO! Escreva uma frase curta em italiano sobre o seu último fim de semana.',
          user_transcript: cleanInput,
          feedback: {
            what_you_said: 'Io ho andato al ristorante',
            more_natural: 'Sono andato al ristorante',
            more_natural_pt: 'Eu fui ao restaurante',
            explanation_pt: 'Em italiano, verbos de movimento como "andare" (ir) usam o auxiliar "essere" (sono andato), e não "avere" (ho andato).',
            explanation_target: 'Con il verbo di movimento "andare" si usa sempre l’ausiliare "essere" (sono andato).',
            pronunciation_tip: 'Capriche na dupla consoante em "tutto" ou "caffè", segurando o som da consoante um instante a mais!'
          },
          expression: {
            phrase: 'Che bello!',
            meaning_pt: 'Que legal! / Que bacana!',
            example: 'Hai visitato Roma? Che bello!',
            example_pt: 'Você visitou Roma? Que legal!'
          },
          detected_level: 'A2'
        }
      ]
    };

    const list = scripts[langCode] || scripts.en;
    const step = demoSteps[langCode] || 0;
    const resp = list[step % list.length];
    demoSteps[langCode] = step + 1;
    return resp;
  }

  /* ==========================================================================
     Rendering
     ========================================================================== */
  function renderAll() {
    renderHeaderAndStats();
    renderNotebook();
    renderChat();
    renderMissionBanner();
  }

  function renderHeaderAndStats() {
    const lang = getLang();
    const ld = getLangData();

    el.brandAvatar.textContent = lang.flag;
    el.brandName.textContent = lang.tutorName;
    el.brandSub.textContent = `${lang.name} • Áudio + Texto`;
    el.levelScaleLabel.textContent = lang.scaleLabel;
    el.vocabModeTitle.textContent = lang.vocabTitle;
    el.topLangSelect.value = lang.code;

    el.langSwitcher.querySelectorAll('.lang-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lang === lang.code);
    });

    el.levelBadge.textContent = ld.profile.level || 'A definir';
    el.statVoice.textContent = String(ld.profile.voiceTurns || 0);
    el.statText.textContent = String(ld.profile.textTurns || 0);
    el.statVocab.textContent = String(ld.profile.vocab.length);
    el.vocabCountTab.textContent = String(ld.profile.vocab.length);
    el.mistakesCountTab.textContent = String(ld.profile.mistakes.length);
    el.sessionTitle.textContent = ld.sessionTitle;

    if (state.settings.demoMode) {
      el.connectionDot.className = 'status-dot demo';
      el.connectionLabel.textContent = `Modo Demo • ${lang.name}`;
    } else if (state.settings.apiKey.trim().length > 10) {
      el.connectionDot.className = 'status-dot online';
      const voiceTag = state.settings.ttsEngine === 'gemini' ? 'Voz Neural' : 'Voz Navegador';
      el.connectionLabel.textContent = `${state.settings.chatModel} • ${voiceTag}`;
    } else {
      el.connectionDot.className = 'status-dot';
      el.connectionLabel.textContent = 'Configure sua chave em ⚙️';
    }

    el.autoPlayToggle.classList.toggle('active', !!state.settings.autoPlay);
    el.listeningModeToggle.classList.toggle('active', !!state.settings.listeningMode);
    el.speedLabel.textContent = `${state.settings.playbackRate.toFixed(1)}x`;
    el.speedToggle.classList.toggle('active', state.settings.playbackRate < 1.0);
  }

  function renderNotebook() {
    const ld = getLangData();
    const lang = getLang();
    const tab = state.activeTab || 'vocab';
    document.querySelectorAll('.notebook-tabs .tab-btn').forEach((b) =>
      b.classList.toggle('active', b.dataset.tab === tab)
    );

    if (tab === 'vocab') {
      if (!ld.profile.vocab.length) {
        el.notebookList.innerHTML = `<div class="nb-empty">Salve expressões de ${escapeHtml(lang.name)} clicando em ⭐ durante as aulas.</div>`;
        return;
      }
      el.notebookList.innerHTML = ld.profile.vocab.map((item, idx) => `
        <div class="nb-item">
          <div class="nb-item-top">
            <strong>${escapeHtml(item.phrase)}</strong>
            <div>
              <button class="mini-icon-btn" data-speak-vocab="${idx}" title="Ouvir expressão">🔊</button>
              <button class="mini-icon-btn" data-del-vocab="${idx}" title="Remover">✕</button>
            </div>
          </div>
          ${item.romanization ? `<p style="color:#7dd3fc;font-size:11.5px">${escapeHtml(item.romanization)}</p>` : ''}
          <p>${escapeHtml(item.meaning_pt)}</p>
        </div>
      `).join('');
    } else {
      if (!ld.profile.mistakes.length) {
        el.notebookList.innerHTML = `<div class="nb-empty">Correções importantes em ${escapeHtml(lang.name)} aparecerão aqui automaticamente.</div>`;
        return;
      }
      el.notebookList.innerHTML = ld.profile.mistakes.map((m, idx) => `
        <div class="nb-item">
          <div class="nb-item-top">
            <strong style="color:#6ee7b7">✅ ${escapeHtml(m.right)}</strong>
            <div>
              <button class="mini-icon-btn" data-speak-mistake="${idx}" title="Ouvir frase correta">🔊</button>
              <button class="mini-icon-btn" data-del-mistake="${idx}" title="Remover">✕</button>
            </div>
          </div>
          ${m.rightRom ? `<p style="color:#7dd3fc;font-size:11.5px">${escapeHtml(m.rightRom)}</p>` : ''}
          ${m.rightPt ? `<p style="color:#cbd5e1">🇧🇷 ${escapeHtml(m.rightPt)}</p>` : ''}
          <p><span style="color:#fda4af">❌ ${escapeHtml(m.wrong)}</span><br>💡 ${escapeHtml(m.why)}${(m.whyTarget || m.whyEn) ? `<br><span style="color:#94a3b8;font-style:italic">${lang.flag} ${escapeHtml(m.whyTarget || m.whyEn)}</span>` : ''}</p>
        </div>
      `).join('');
    }
  }

  function renderChat() {
    const lang = getLang();
    const ld = getLangData();

    if (!ld.messages.length) {
      const extraTip = lang.needsRomanization
        ? ` Para <strong>${escapeHtml(lang.name)}</strong>, cada resposta já vem com <strong>${escapeHtml(lang.romanizationLabel)}</strong> + tradução em português!`
        : '';
      el.chatFeed.innerHTML = `
        <div class="welcome-card">
          <span class="welcome-badge">${lang.flag} ${escapeHtml(lang.name)} • 🎧 Áudio + 🎤 Voz + ✍️ Escrita</span>
          <h2>Bem-vindo à aula com ${escapeHtml(lang.tutorName)}!</h2>
          <p>
            Seu tutor particular de <strong>${escapeHtml(lang.name)}</strong>: ele <strong>fala com você em áudio</strong>,
            <strong>ouve sua pronúncia no microfone</strong> e alterna entre exercícios falados e escritos com tradução em português.${extraTip}
          </p>
          <div class="welcome-actions">
            <button class="btn-primary" id="welcomeOpenDictBtn">📖 Aprender Palavras (Dicionário)</button>
            <button class="btn-secondary" id="welcomeStartNivelBtn">🎯 Teste de Nivelamento</button>
            <button class="btn-secondary" id="welcomeStartChatBtn">💬 Conversa Livre</button>
            <button class="btn-ghost" id="welcomeConfigBtn">⚙️ Configurar API / Voz</button>
          </div>
        </div>
      `;
      $('welcomeOpenDictBtn')?.addEventListener('click', openDictionaryModal);
      $('welcomeStartNivelBtn')?.addEventListener('click', () => startMode('nivel'));
      $('welcomeStartChatBtn')?.addEventListener('click', () => startMode('conversa'));
      $('welcomeConfigBtn')?.addEventListener('click', openSettingsModal);
      return;
    }

    el.chatFeed.innerHTML = ld.messages.map((msg) => {
      if (msg.role === 'user') {
        const audioHtml = msg.audioUrl
          ? `<div class="user-audio-player">
               <span style="font-size:12px;opacity:.9">🎤 Resposta em voz</span>
               <audio controls src="${msg.audioUrl}"></audio>
             </div>`
          : '';
        const textHtml = msg.text && !msg.text.startsWith('(Mensagem de voz')
          ? `<div>${escapeHtml(msg.text)}</div>`
          : '';
        return `
          <div class="msg user">
            <div class="msg-bubble">${audioHtml}${textHtml}</div>
          </div>
        `;
      }

      const s = msg.structured || {};
      const spokenText = s.spoken_target || s.spoken_english || '';
      const blurredClass = state.settings.listeningMode ? 'blurred' : '';
      const missionLabel =
        s.expected_mode === 'voice' ? '🎤 Responda na VOZ' :
        s.expected_mode === 'text' ? '✍️ Responda ESCREVENDO' : '💬 Voz ou Texto';

      const transcriptHtml = s.user_transcript
        ? `<div class="user-transcript-box">👂 <strong>O que eu ouvi:</strong> "${escapeHtml(s.user_transcript)}"</div>`
        : '';

      const romanizationHtml = s.romanization
        ? `<div class="romanization-box ${blurredClass}" data-rom-id="${msg.id}">
             <span class="romanization-label">🔤 ${escapeHtml(lang.romanizationLabel || 'Leitura fonética')}</span>
             <div>${escapeHtml(s.romanization)}</div>
           </div>`
        : '';

      const ptHtml = s.portuguese_support
        ? `<div class="pt-support ${blurredClass}" data-pt-id="${msg.id}">
             <span class="pt-label">🇧🇷 Tradução em português</span>
             <div>${escapeHtml(s.portuguese_support)}</div>
           </div>`
        : '';

      const fb = s.feedback;
      const fbWhyTarget = fb?.explanation_target || fb?.explanation_en || '';
      const hasFeedback = fb && (fb.more_natural || fb.explanation_pt || fbWhyTarget || fb.pronunciation_tip);
      const feedbackHtml = hasFeedback ? `
        <div class="feedback-card">
          <div class="feedback-top">
            <div class="feedback-title">✨ Correção Bilíngue (${escapeHtml(lang.name)} + PT-BR)</div>
            ${fb.more_natural ? `<button class="chip-btn" data-speak-expr="${escapeAttr(fb.more_natural)}" title="Ouvir a frase correta">🔊 Ouvir correta</button>` : ''}
          </div>
          ${fb.what_you_said ? `<div class="fb-line fb-wrong">❌ <strong>Você disse:</strong> "${escapeHtml(fb.what_you_said)}"</div>` : ''}
          ${fb.more_natural ? `<div class="fb-line fb-right">✅ <strong>Mais natural (${lang.flag}):</strong> "${escapeHtml(fb.more_natural)}"${fb.more_natural_romanization ? ` <span style="color:#7dd3fc">(${escapeHtml(fb.more_natural_romanization)})</span>` : ''}</div>` : ''}
          ${fb.more_natural_pt ? `<div class="fb-line fb-pt-trans">🇧🇷 <strong>Tradução (PT-BR):</strong> "${escapeHtml(fb.more_natural_pt)}"</div>` : ''}
          ${fb.explanation_pt ? `<div class="fb-line fb-why-pt">💡 <strong>Onde ajustar (PT-BR):</strong> ${escapeHtml(fb.explanation_pt)}</div>` : ''}
          ${fbWhyTarget ? `<div class="fb-line fb-why-en">${lang.flag} <strong>Em ${escapeHtml(lang.name)}:</strong> ${escapeHtml(fbWhyTarget)}</div>` : ''}
          ${fb.pronunciation_tip ? `<div class="fb-line fb-pron">🗣️ <strong>Pronúncia:</strong> ${escapeHtml(fb.pronunciation_tip)}</div>` : ''}
        </div>
      ` : '';

      const ex = s.expression;
      const isValidExpr = ex?.phrase && !/placeholder|_/i.test(ex.phrase) && (ex.meaning_pt || ex.example);
      const isSaved = isValidExpr && ld.profile.vocab.some((v) => v.phrase.toLowerCase() === ex.phrase.toLowerCase());
      const expressionHtml = isValidExpr ? `
        <div class="expression-card">
          <div class="expression-top">
            <span class="expression-phrase">🧠 ${escapeHtml(ex.phrase)}${ex.romanization ? ` <span style="color:#7dd3fc;font-weight:500">(${escapeHtml(ex.romanization)})</span>` : ''}</span>
            <div class="expression-actions">
              <button class="chip-btn" data-speak-expr="${escapeAttr(ex.example || ex.phrase)}">🔊 Exemplo</button>
              <button class="chip-btn" data-save-expr="${msg.id}">${isSaved ? '⭐ Salvo' : '☆ Salvar'}</button>
            </div>
          </div>
          ${ex.meaning_pt ? `<div style="color:var(--text-muted)">🇧🇷 ${escapeHtml(ex.meaning_pt)}</div>` : ''}
          ${ex.example ? `<div style="font-style:italic;color:#e2e8f0">${lang.flag} "${escapeHtml(ex.example)}"</div>` : ''}
          ${ex.example_pt ? `<div style="font-size:12.5px;color:#94a3b8">🇧🇷 "${escapeHtml(ex.example_pt)}"</div>` : ''}
        </div>
      ` : '';

      const missionHtml = s.prompt_instruction
        ? `<div class="msg-mission-tag ${s.expected_mode || 'either'}">${missionLabel} — ${escapeHtml(s.prompt_instruction)}</div>`
        : '';

      const retryHtml = msg.isError && lastFailedRequest ? `
        <div class="inline-actions" style="margin-top:4px">
          <button class="btn-primary" data-retry-last="${msg.id}">🔄 Tentar novamente</button>
          ${state.settings.chatModel !== 'gemini-2.5-flash'
            ? `<button class="btn-secondary" data-switch-flash="${msg.id}">⚡ Trocar para gemini-2.5-flash e tentar</button>`
            : ''}
        </div>
      ` : '';

      return `
        <div class="msg assistant">
          <div class="msg-bubble">
            <div class="audio-bar">
              <div class="audio-left">
                <button class="play-btn" data-play-id="${msg.id}">▶️ Ouvir</button>
                <button class="chip-btn" data-slow-id="${msg.id}" title="Ouvir mais devagar (0.76x)">🐢 Devagar</button>
              </div>
              <button class="chip-btn" data-toggle-blur="${msg.id}">
                ${state.settings.listeningMode ? '👁️ Mostrar texto' : '🙈 Ocultar texto'}
              </button>
            </div>
            ${transcriptHtml}
            <div class="spoken-english ${blurredClass}" data-english-id="${msg.id}" title="Clique para mostrar/ocultar">${escapeHtml(spokenText)}</div>
            ${romanizationHtml}
            ${ptHtml}
            ${feedbackHtml}
            ${expressionHtml}
            ${missionHtml}
            ${retryHtml}
          </div>
        </div>
      `;
    }).join('');
  }

  function renderMissionBanner() {
    const lang = getLang();
    const ld = getLangData();
    const lastAssistant = [...ld.messages].reverse().find((m) => m.role === 'assistant');
    const mode = lastAssistant?.structured?.expected_mode || 'either';
    const text = lastAssistant?.structured?.prompt_instruction ||
      `Escolha um modo de aula ao lado ou comece falando/escrevendo em ${lang.name}!`;

    el.missionBanner.className = `mission-banner mode-${mode}`;
    el.missionIcon.textContent = mode === 'voice' ? '🎤' : mode === 'text' ? '✍️' : '💬';
    el.missionText.textContent = text;

    el.micBtn.classList.toggle('pulse', mode === 'voice');
    el.composerBar.classList.toggle('highlight-write', mode === 'text');
    el.textInput.placeholder =
      mode === 'voice'
        ? `${lang.tutorName} pediu VOZ em ${lang.name}! Clique no 🎤 (ou escreva)...`
        : mode === 'text'
          ? `${lang.tutorName} pediu ESCRITA em ${lang.name}! Digite aqui...`
          : `Escreva em ${lang.name} ou clique no 🎤 para responder falando...`;
  }

  function appendTypingIndicator() {
    const div = document.createElement('div');
    div.className = 'msg assistant';
    div.innerHTML = `
      <div class="msg-bubble" style="max-width:340px;flex-direction:row;align-items:center;justify-content:space-between;gap:12px">
        <div style="display:flex;align-items:center;gap:10px">
          <div class="typing-dots"><span></span><span></span><span></span></div>
          <span style="font-size:12.5px;color:var(--text-muted)">Pensando...</span>
        </div>
        <button class="chip-btn" data-cancel-req="1" title="Cancelar espera">✕ Cancelar</button>
      </div>
    `;
    div.querySelector('[data-cancel-req]')?.addEventListener('click', () => {
      if (activeAbortController) activeAbortController.abort();
    });
    el.chatFeed.appendChild(div);
    return div;
  }

  function setComposerDisabled(disabled) {
    el.sendBtn.disabled = disabled;
    el.micBtn.disabled = disabled;
    el.textInput.disabled = disabled;
  }

  function scrollToBottom() {
    requestAnimationFrame(() => {
      el.chatFeed.scrollTop = el.chatFeed.scrollHeight;
    });
  }

  /* ==========================================================================
     Export Markdown Summary
     ========================================================================== */
  function exportMarkdownSummary() {
    const lang = getLang();
    const ld = getLangData();
    const today = new Date().toLocaleDateString('pt-BR');
    const recentVocab = ld.profile.vocab.slice(0, 10)
      .map((v) => `- **${v.phrase}**${v.romanization ? ` (${v.romanization})` : ''} — ${v.meaning_pt} (*"${v.example}"*)`)
      .join('\n') || '- *(nenhuma expressão salva ainda)*';
    const recentMistakes = ld.profile.mistakes.slice(0, 10)
      .map((m) => `- ❌ "${m.wrong}" → ✅ **${m.right}**${m.rightPt ? ` (*${m.rightPt}*)` : ''} — 💡 ${m.why}${(m.whyTarget || m.whyEn) ? ` | ${lang.flag} *${m.whyTarget || m.whyEn}*` : ''}`)
      .join('\n') || '- *(nenhuma correção registrada ainda)*';

    const md = `### Aula de ${lang.name} — ${ld.sessionTitle} (${today})
- **Idioma:** ${lang.flag} ${lang.name} (${lang.tutorName})
- **${lang.scaleLabel}:** ${ld.profile.level}
- **Prática acumulada:** ${ld.profile.voiceTurns} turnos por voz | ${ld.profile.textTurns} turnos escritos
- **Novas expressões aprendidas:**
${recentVocab}
- **Correções importantes para revisar:**
${recentMistakes}
`;

    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(md).catch(() => {});
    }

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Resumo_${lang.code.toUpperCase()}_${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`📋 Resumo de ${lang.name} copiado e baixado (.md)!`);
  }

  /* ==========================================================================
     Modals & Settings
     ========================================================================== */
  function openSettingsModal() {
    el.apiKeyInput.value = state.settings.apiKey || '';
    el.chatModelSelect.value = state.settings.chatModel || 'gemini-2.5-flash';
    el.correctionModeSelect.value = state.settings.correctionMode || 'balanced';
    el.ttsEngineSelect.value = state.settings.ttsEngine || 'browser';
    el.geminiTtsModelSelect.value = state.settings.geminiTtsModel || 'gemini-2.5-flash-preview-tts';
    el.geminiVoiceNameSelect.value = state.settings.geminiVoiceName || 'Puck';
    syncVoiceEngineGroups();
    populateBrowserVoices();
    el.apiTestStatus.textContent = '';
    el.settingsModal.classList.remove('hidden');
  }

  function syncVoiceEngineGroups() {
    const isGemini = el.ttsEngineSelect.value === 'gemini';
    el.browserVoiceGroup.classList.toggle('hidden', isGemini);
    el.geminiVoiceGroup.classList.toggle('hidden', !isGemini);
  }

  function renderRoleplayGrid() {
    el.roleplayGrid.innerHTML = ROLEPLAYS.map((r) => `
      <button class="roleplay-card" data-rp="${escapeAttr(r.title + ' — ' + r.desc)}">
        <strong>${r.icon} ${escapeHtml(r.title)}</strong>
        <span>${escapeHtml(r.desc)}</span>
      </button>
    `).join('');
  }

  /* ==========================================================================
     Interactive Growing Dictionary (Offline + Auto-Learned + AI Generator + Flashcards)
     ========================================================================== */
  function normalizeSearch(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function getAllDictItems() {
    const lang = getLang();
    const ld = getLangData();
    const custom = Array.isArray(ld.customDict) ? ld.customDict : [];
    const builtIn = (window.DICTIONARY_DATA && window.DICTIONARY_DATA[lang.code]) || [];
    const seen = new Set();
    const merged = [];
    for (const item of [...custom, ...builtIn]) {
      const key = normalizeSearch(item.word);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      merged.push(item);
    }
    return merged;
  }

  function isWordMastered(word) {
    const ld = getLangData();
    const key = normalizeSearch(word);
    return Array.isArray(ld.masteredWords) && ld.masteredWords.includes(key);
  }

  function toggleWordMastered(word) {
    const ld = getLangData();
    if (!Array.isArray(ld.masteredWords)) ld.masteredWords = [];
    const key = normalizeSearch(word);
    const idx = ld.masteredWords.indexOf(key);
    let nowMastered = false;
    if (idx >= 0) {
      ld.masteredWords.splice(idx, 1);
    } else {
      ld.masteredWords.push(key);
      nowMastered = true;
    }
    saveState();
    renderDictionary();
    showToast(nowMastered ? `✅ "${word}" marcada como dominada!` : `📖 "${word}" voltou para aprender.`);
  }

  function addWordToCustomDict(entry, source = 'ai', shouldSave = true) {
    if (!entry?.word || !entry?.pt) return false;
    const ld = getLangData();
    if (!Array.isArray(ld.customDict)) ld.customDict = [];
    const key = normalizeSearch(entry.word);
    const allExisting = getAllDictItems();
    if (allExisting.some((it) => normalizeSearch(it.word) === key)) return false;

    ld.customDict.unshift({
      cat: entry.cat || 'learned',
      word: entry.word.trim(),
      rom: (entry.rom || '').trim(),
      pt: entry.pt.trim(),
      ex: (entry.ex || entry.word).trim(),
      exRom: (entry.exRom || '').trim(),
      exPt: (entry.exPt || entry.pt).trim(),
      source,
      addedAt: new Date().toISOString()
    });
    if (shouldSave) saveState();
    return true;
  }

  function getFilteredDictItems() {
    const all = getAllDictItems();
    const q = normalizeSearch(dictState.query.trim());
    return all.filter((item) => {
      if (dictState.category === 'learned') {
        if (!item.source && item.cat !== 'learned') return false;
      } else if (dictState.category !== 'all' && item.cat !== dictState.category) {
        return false;
      }
      const mastered = isWordMastered(item.word);
      if (dictState.masteryFilter === 'todo' && mastered) return false;
      if (dictState.masteryFilter === 'done' && !mastered) return false;
      if (!q) return true;
      return (
        normalizeSearch(item.word).includes(q) ||
        normalizeSearch(item.rom).includes(q) ||
        normalizeSearch(item.pt).includes(q) ||
        normalizeSearch(item.ex).includes(q) ||
        normalizeSearch(item.exPt).includes(q)
      );
    });
  }

  function openDictionaryModal() {
    closeMobileSidebar();
    dictState.aiEntry = null;
    dictState.shuffledList = null;
    dictState.cardIdx = 0;
    dictState.cardFlipped = false;
    el.dictAiResult.classList.add('hidden');
    el.dictAiResult.innerHTML = '';
    el.dictSearchInput.value = dictState.query;
    renderDictionary();
    el.dictionaryModal.classList.remove('hidden');
  }

  function renderDictionary() {
    const lang = getLang();
    const ld = getLangData();
    const cats = window.DICTIONARY_CATEGORIES || [];
    const allItems = getAllDictItems();
    const masteredCount = allItems.filter((it) => isWordMastered(it.word)).length;
    const pct = allItems.length ? Math.round((masteredCount / allItems.length) * 100) : 0;
    const items = getFilteredDictItems();

    el.dictTitle.textContent = `📖 Dicionário de ${lang.name} ${lang.flag}`;
    el.dictCount.textContent = `${allItems.length} palavras • ${masteredCount} já sei (${pct}%)`;

    el.dictListTab.classList.toggle('active', dictState.view === 'list');
    el.dictCardTab.classList.toggle('active', dictState.view === 'cards');

    el.dictMasteryFilter?.querySelectorAll('[data-mastery]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mastery === dictState.masteryFilter);
    });

    el.dictCategories.innerHTML = cats.map((c) => {
      const countLabel = c.id === 'learned' ? ` (${(ld.customDict || []).length})` : '';
      return `
        <button class="cat-pill ${dictState.category === c.id ? 'active' : ''}" data-dict-cat="${c.id}" type="button">
          ${escapeHtml(c.label)}${countLabel}
        </button>
      `;
    }).join('');

    // Render AI lookup card if present
    if (dictState.aiEntry) {
      const a = dictState.aiEntry;
      const isSaved = ld.profile.vocab.some((v) => v.phrase.toLowerCase() === a.word.toLowerCase());
      const mastered = isWordMastered(a.word);
      el.dictAiResult.classList.remove('hidden');
      el.dictAiResult.innerHTML = `
        <div class="dict-card ai-card">
          <div class="dict-word-row">
            <div>
              <div style="font-size:11px;font-weight:700;color:#a5b4fc;text-transform:uppercase;margin-bottom:2px">✨ Tradução Inteligente (${escapeHtml(a.part_of_speech || 'expressão')}) • Adicionada ao seu Dicionário!</div>
              <div class="dict-word">${escapeHtml(a.word)}</div>
              ${a.rom ? `<div class="dict-rom">🔤 ${escapeHtml(a.rom)}</div>` : ''}
            </div>
            <button class="chip-btn" data-dict-speak="${escapeAttr(a.word)}" title="Ouvir pronúncia">🔊 Ouvir</button>
          </div>
          <div class="dict-pt">🇧🇷 ${escapeHtml(a.pt)}</div>
          ${a.pronunciation_tip ? `<div style="font-size:12px;color:#7dd3fc">🗣️ ${escapeHtml(a.pronunciation_tip)}</div>` : ''}
          <div class="dict-ex">
            <div>${lang.flag} ${escapeHtml(a.ex)}</div>
            ${a.exRom ? `<div class="dict-rom">${escapeHtml(a.exRom)}</div>` : ''}
            <div class="dict-ex-pt">🇧🇷 ${escapeHtml(a.exPt)}</div>
          </div>
          <div class="dict-actions">
            <button class="chip-btn" data-dict-slow="${escapeAttr(a.word)}">🐢 Devagar</button>
            <button class="chip-btn" data-dict-speak="${escapeAttr(a.ex)}">🔊 Exemplo</button>
            <button class="chip-btn ${mastered ? 'mastered-on' : ''}" data-dict-master="${escapeAttr(a.word)}">${mastered ? '✅ Já sei' : '☐ Já sei'}</button>
            <button class="chip-btn" data-dict-save-ai="1">${isSaved ? '⭐ Salvo' : '☆ Vocab'}</button>
            <button class="btn-secondary" style="padding:4px 10px;font-size:12px" data-dict-practice="${escapeAttr(a.word + ' (' + a.pt + ')')}">💬 Praticar na aula</button>
          </div>
        </div>
      `;
    } else {
      el.dictAiResult.classList.add('hidden');
      el.dictAiResult.innerHTML = '';
    }

    if (dictState.view === 'list') {
      el.dictList.classList.remove('hidden');
      el.dictFlashcardView.classList.add('hidden');

      if (!items.length) {
        const emptyHint = dictState.query
          ? `Nenhuma palavra encontrada para "<strong>${escapeHtml(dictState.query)}</strong>".<br><br>Clique em <strong>✨ Traduzir com IA</strong> acima — além de traduzir, ela já fica salva automaticamente no seu Dicionário!`
          : dictState.category === 'learned'
            ? `Suas palavras pesquisadas com IA, aprendidas nas aulas e geradas em <strong>➕ Gerar +15 palavras</strong> aparecerão aqui!`
            : `Nenhuma palavra nesse filtro ainda. Experimente clicar em <strong>➕ Gerar +15 palavras</strong> ou trocar o filtro acima!`;
        el.dictList.innerHTML = `<div class="nb-empty" style="grid-column:1/-1;padding:28px">${emptyHint}</div>`;
        return;
      }

      el.dictList.innerHTML = items.map((item, idx) => {
        const isSaved = ld.profile.vocab.some((v) => v.phrase.toLowerCase() === item.word.toLowerCase());
        const mastered = isWordMastered(item.word);
        const badge = item.source === 'lesson' ? '<span class="source-badge">Aula</span>'
          : item.source === 'ai' ? '<span class="source-badge">IA</span>'
          : item.source === 'pack' ? '<span class="source-badge">+Pack</span>'
          : '';
        return `
          <div class="dict-card ${mastered ? 'mastered' : ''}">
            <div class="dict-word-row">
              <div>
                <div class="dict-word">${escapeHtml(item.word)}${badge}</div>
                ${item.rom ? `<div class="dict-rom">🔤 ${escapeHtml(item.rom)}</div>` : ''}
              </div>
              <button class="chip-btn" data-dict-speak="${escapeAttr(item.word)}" title="Ouvir palavra">🔊</button>
            </div>
            <div class="dict-pt">🇧🇷 ${escapeHtml(item.pt)}</div>
            <div class="dict-ex">
              <div>${lang.flag} ${escapeHtml(item.ex)}</div>
              ${item.exRom ? `<div class="dict-rom">${escapeHtml(item.exRom)}</div>` : ''}
              <div class="dict-ex-pt">🇧🇷 ${escapeHtml(item.exPt)}</div>
            </div>
            <div class="dict-actions">
              <button class="chip-btn ${mastered ? 'mastered-on' : ''}" data-dict-master="${escapeAttr(item.word)}" title="Marcar como já aprendida">${mastered ? '✅ Já sei' : '☐ Já sei'}</button>
              <button class="chip-btn" data-dict-slow="${escapeAttr(item.word)}" title="Ouvir devagar">🐢 0.75x</button>
              <button class="chip-btn" data-dict-speak="${escapeAttr(item.ex)}" title="Ouvir frase exemplo">🔊 Frase</button>
              <button class="chip-btn" data-dict-save="${idx}">${isSaved ? '⭐' : '☆'}</button>
              <button class="chip-btn" style="color:var(--accent);border-color:rgba(56,189,248,0.4)" data-dict-practice="${escapeAttr(item.word + ' (' + item.pt + ')')}">💬 Praticar</button>
            </div>
          </div>
        `;
      }).join('');
    } else {
      el.dictList.classList.add('hidden');
      el.dictFlashcardView.classList.remove('hidden');

      const deck = dictState.shuffledList || items;
      if (!deck.length) {
        el.dictFlashcardView.innerHTML = `<div class="nb-empty">Nenhuma palavra nesse filtro para treinar Flashcards. Troque o filtro ou clique em <strong>➕ Gerar +15 palavras</strong>!</div>`;
        return;
      }
      if (dictState.cardIdx >= deck.length) dictState.cardIdx = 0;
      if (dictState.cardIdx < 0) dictState.cardIdx = deck.length - 1;
      const card = deck[dictState.cardIdx];
      const isSaved = ld.profile.vocab.some((v) => v.phrase.toLowerCase() === card.word.toLowerCase());
      const mastered = isWordMastered(card.word);

      el.dictFlashcardView.innerHTML = `
        <div class="flashcard-progress">Cartão ${dictState.cardIdx + 1} de ${deck.length} ${mastered ? '• ✅ Já dominada' : '• 📖 Em aprendizado'}</div>
        <div class="flashcard" id="activeFlashcard" style="${mastered ? 'border-color:rgba(16,185,129,0.55)' : ''}">
          <div class="fc-word">${escapeHtml(card.word)}</div>
          ${card.rom ? `<div class="fc-rom">🔤 ${escapeHtml(card.rom)}</div>` : ''}
          <div class="inline-actions" style="justify-content:center">
            <button class="play-btn" type="button" data-dict-speak="${escapeAttr(card.word)}">🔊 Ouvir</button>
            <button class="chip-btn" type="button" data-dict-slow="${escapeAttr(card.word)}">🐢 Devagar</button>
          </div>
          ${dictState.cardFlipped ? `
            <div class="fc-answer">
              <div class="fc-pt">🇧🇷 ${escapeHtml(card.pt)}</div>
              <div style="font-size:13.5px;color:#e2e8f0">${lang.flag} "${escapeHtml(card.ex)}"</div>
              ${card.exRom ? `<div class="dict-rom">${escapeHtml(card.exRom)}</div>` : ''}
              <div style="font-size:12.5px;color:var(--text-muted)">🇧🇷 "${escapeHtml(card.exPt)}"</div>
            </div>
          ` : `<div class="fc-hint">👆 Toque aqui para revelar significado e exemplo</div>`}
        </div>
        <div class="fc-controls">
          <button class="btn-ghost" type="button" id="fcPrevBtn">← Anterior</button>
          <button class="btn-secondary" type="button" id="fcFlipBtn">${dictState.cardFlipped ? '🙈 Esconder' : '👁️ Revelar'}</button>
          <button class="btn-ghost ${mastered ? 'mastered-on' : ''}" type="button" data-dict-master="${escapeAttr(card.word)}">${mastered ? '✅ Já sei!' : '☐ Marcar Já sei'}</button>
          <button class="btn-primary" type="button" id="fcNextBtn">Próxima →</button>
          <button class="btn-ghost" type="button" id="fcShuffleBtn">🔀 Embaralhar</button>
          <button class="btn-ghost" type="button" data-dict-save-card="1">${isSaved ? '⭐ Salvo' : '☆ Salvar'}</button>
          <button class="btn-secondary" type="button" data-dict-practice="${escapeAttr(card.word + ' (' + card.pt + ')')}">💬 Praticar na aula</button>
        </div>
      `;
    }
  }

  async function lookupWordWithAI() {
    const query = el.dictSearchInput.value.trim();
    if (!query) {
      showToast('Digite uma palavra em português ou no idioma alvo para traduzir!');
      return;
    }
    if (state.settings.demoMode || state.settings.apiKey.trim().length <= 10) {
      showToast('Para traduzir qualquer palavra sob demanda com IA, cole sua chave gratuita do Gemini em ⚙️ Config.');
      return;
    }

    const lang = getLang();
    const apiKey = state.settings.apiKey.trim();
    const model = state.settings.chatModel || 'gemini-2.5-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

    el.dictAiLookupBtn.disabled = true;
    el.dictAiLookupBtn.textContent = '⏳ Buscando...';

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 25000);

    try {
      const prompt = `Você é um dicionário bilíngue prático (Português Brasileiro <-> ${lang.name}).
O aluno buscou: "${query}".
- Se a busca estiver em português, traduza para a forma mais natural usada no dia a dia em ${lang.name} (${lang.nativeName}).
- Se a busca já estiver em ${lang.name}, explique o significado claro em português brasileiro.
- ${lang.needsRomanization ? `Preencha OBRIGATORIAMENTE "rom" e "exRom" com ${lang.romanizationLabel}.` : 'Se houver alguma pegadinha de pronúncia, dê uma dica curta em "pronunciation_tip".'}
- Crie uma frase de exemplo curta e muito útil para iniciantes em "ex" e sua tradução em "exPt".`;

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.4,
            responseMimeType: 'application/json',
            responseSchema: DICT_AI_SCHEMA
          }
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error?.message || `HTTP ${res.status}`);

      const parts = data?.candidates?.[0]?.content?.parts || [];
      const answerPart = parts.find((p) => p.text && !p.thought) || parts.find((p) => p.text);
      const parsed = JSON.parse(answerPart?.text || '{}');
      if (!parsed.word || !parsed.pt) throw new Error('Resposta incompleta do dicionário.');

      addWordToCustomDict({ ...parsed, cat: 'learned' }, 'ai', true);
      dictState.aiEntry = parsed;
      dictState.view = 'list';
      renderDictionary();
      if (state.settings.autoPlay) speakText(parsed.word);
      showToast(`✨ "${parsed.word}" traduzida e adicionada ao seu Dicionário!`);
    } catch (err) {
      showToast(`Erro no Dicionário IA: ${err.message}`);
    } finally {
      clearTimeout(timeoutId);
      el.dictAiLookupBtn.disabled = false;
      el.dictAiLookupBtn.textContent = '✨ Traduzir com IA';
    }
  }

  async function generateMoreWordsWithAI() {
    if (state.settings.demoMode || state.settings.apiKey.trim().length <= 10) {
      showToast('Para gerar pacotes de +15 palavras novas com IA, cole sua chave gratuita do Gemini em ⚙️ Config.');
      return;
    }

    const lang = getLang();
    const ld = getLangData();
    const topic = el.dictGenTopicSelect?.value || 'palavras essenciais do dia a dia';
    const existingList = getAllDictItems().map((it) => it.word).slice(0, 100);
    const apiKey = state.settings.apiKey.trim();
    const model = state.settings.chatModel || 'gemini-2.5-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

    el.dictGenerateBtn.disabled = true;
    el.dictGenerateBtn.textContent = '⏳ Gerando 15 palavras...';

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 35000);

    try {
      const prompt = `Gere EXATAMENTE 15 palavras ou expressões curtas muito úteis em ${lang.name} (${lang.nativeName}) para um brasileiro (nível atual: ${ld.profile.level}) sobre o tema: "${topic}".
REGRAS IMPORTANTES:
- NÃO repita nenhuma destas palavras já existentes no dicionário do aluno: ${existingList.join(', ')}.
- Priorize vocabulário real e de altíssima frequência que ajude o aluno a montar frases no dia a dia.
- ${lang.needsRomanization ? `Preencha OBRIGATORIAMENTE "rom" e "exRom" com ${lang.romanizationLabel}.` : 'Deixe "rom" e "exRom" vazios ("").'}
- Cada item precisa de tradução clara em PT-BR ("pt") e 1 frase de exemplo curta e natural ("ex") com tradução em PT-BR ("exPt").`;

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.75,
            responseMimeType: 'application/json',
            responseSchema: DICT_PACK_SCHEMA
          }
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error?.message || `HTTP ${res.status}`);

      const parts = data?.candidates?.[0]?.content?.parts || [];
      const answerPart = parts.find((p) => p.text && !p.thought) || parts.find((p) => p.text);
      const parsed = JSON.parse(answerPart?.text || '{}');
      const generated = Array.isArray(parsed.words) ? parsed.words : [];

      let added = 0;
      for (const w of generated) {
        if (addWordToCustomDict({ ...w, cat: 'learned' }, 'pack', false)) {
          added += 1;
        }
      }
      saveState();
      dictState.category = 'learned';
      dictState.masteryFilter = 'todo';
      dictState.query = '';
      dictState.shuffledList = null;
      dictState.cardIdx = 0;
      el.dictSearchInput.value = '';
      renderDictionary();
      showToast(added > 0
        ? `🎉 +${added} palavras novas adicionadas ao Dicionário de ${lang.name}!`
        : 'Todas as palavras sugeridas já estavam no seu Dicionário — tente outro tema!'
      );
    } catch (err) {
      showToast(`Erro ao gerar palavras: ${err.message}`);
    } finally {
      clearTimeout(timeoutId);
      el.dictGenerateBtn.disabled = false;
      el.dictGenerateBtn.textContent = '➕ Gerar +15 palavras';
    }
  }

  function saveDictItemToVocab(item) {
    if (!item?.word) return;
    const ld = getLangData();
    const exists = ld.profile.vocab.some((v) => v.phrase.toLowerCase() === item.word.toLowerCase());
    if (exists) {
      showToast(`"${item.word}" já está no seu Vocabulário!`);
      return;
    }
    ld.profile.vocab.unshift({
      phrase: item.word,
      romanization: item.rom || '',
      meaning_pt: item.pt || '',
      example: item.ex || '',
      addedAt: new Date().toISOString()
    });
    saveState();
    renderHeaderAndStats();
    renderNotebook();
    renderDictionary();
    showToast(`⭐ "${item.word}" salvo no Vocabulário de ${getLang().name}!`);
  }

  function openMobileSidebar() {
    if (window.innerWidth > 860) {
      $('appShell')?.classList.toggle('sidebar-collapsed');
      return;
    }
    el.sidebar.classList.add('open');
    el.sidebarBackdrop.classList.add('open');
  }

  function closeMobileSidebar() {
    el.sidebar.classList.remove('open');
    el.sidebarBackdrop.classList.remove('open');
  }

  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.remove('hidden');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.toast.classList.add('hidden'), 3400);
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function escapeAttr(str) {
    return escapeHtml(str).replace(/'/g, '&#39;');
  }

  /* ==========================================================================
     Event Listeners
     ========================================================================== */
  function bindEvents() {
    el.menuBtn.addEventListener('click', openMobileSidebar);
    el.closeSidebarBtn.addEventListener('click', closeMobileSidebar);
    el.sidebarBackdrop.addEventListener('click', closeMobileSidebar);

    // Language switchers (sidebar pills + topbar select)
    el.langSwitcher.addEventListener('click', (e) => {
      const btn = e.target.closest('.lang-pill');
      if (btn?.dataset.lang) switchLanguage(btn.dataset.lang);
    });
    el.topLangSelect.addEventListener('change', (e) => {
      switchLanguage(e.target.value);
    });

    // Lesson modes
    document.querySelectorAll('.mode-btn[data-mode]').forEach((btn) => {
      btn.addEventListener('click', () => startMode(btn.dataset.mode));
    });

    // Roleplay modal
    $('openRoleplayBtn').addEventListener('click', () => {
      closeMobileSidebar();
      el.roleplayModal.classList.remove('hidden');
    });
    $('closeRoleplayBtn').addEventListener('click', () => el.roleplayModal.classList.add('hidden'));
    el.roleplayGrid.addEventListener('click', (e) => {
      const card = e.target.closest('.roleplay-card');
      if (!card) return;
      el.roleplayModal.classList.add('hidden');
      startMode('roleplay', card.dataset.rp);
    });
    el.startCustomRoleplayBtn.addEventListener('click', () => {
      const custom = el.customRoleplayInput.value.trim();
      if (!custom) return;
      el.customRoleplayInput.value = '';
      el.roleplayModal.classList.add('hidden');
      startMode('roleplay', custom);
    });

    // Dictionary modal & interactions
    $('openDictBtn')?.addEventListener('click', openDictionaryModal);
    $('topDictBtn')?.addEventListener('click', openDictionaryModal);
    $('closeDictBtn')?.addEventListener('click', () => el.dictionaryModal.classList.add('hidden'));
    el.dictListTab?.addEventListener('click', () => {
      dictState.view = 'list';
      renderDictionary();
    });
    el.dictCardTab?.addEventListener('click', () => {
      dictState.view = 'cards';
      dictState.cardFlipped = false;
      renderDictionary();
    });
    el.dictSearchInput?.addEventListener('input', (e) => {
      dictState.query = e.target.value;
      dictState.shuffledList = null;
      dictState.cardIdx = 0;
      renderDictionary();
    });
    el.dictSearchInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        lookupWordWithAI();
      }
    });
    el.dictAiLookupBtn?.addEventListener('click', lookupWordWithAI);
    el.dictGenerateBtn?.addEventListener('click', generateMoreWordsWithAI);
    el.dictMasteryFilter?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-mastery]');
      if (!btn) return;
      dictState.masteryFilter = btn.dataset.mastery;
      dictState.shuffledList = null;
      dictState.cardIdx = 0;
      dictState.cardFlipped = false;
      renderDictionary();
    });
    el.dictCategories?.addEventListener('click', (e) => {
      const pill = e.target.closest('[data-dict-cat]');
      if (!pill) return;
      dictState.category = pill.dataset.dictCat;
      dictState.shuffledList = null;
      dictState.cardIdx = 0;
      dictState.cardFlipped = false;
      renderDictionary();
    });
    el.dictionaryModal?.addEventListener('click', (e) => {
      if (e.target === el.dictionaryModal) {
        el.dictionaryModal.classList.add('hidden');
        return;
      }
      const speakBtn = e.target.closest('[data-dict-speak]');
      if (speakBtn) {
        e.stopPropagation();
        speakText(speakBtn.dataset.dictSpeak);
        return;
      }
      const slowBtn = e.target.closest('[data-dict-slow]');
      if (slowBtn) {
        e.stopPropagation();
        speakText(slowBtn.dataset.dictSlow, null, null, 0.74);
        return;
      }
      const masterBtn = e.target.closest('[data-dict-master]');
      if (masterBtn) {
        e.stopPropagation();
        toggleWordMastered(masterBtn.dataset.dictMaster);
        return;
      }
      const practiceBtn = e.target.closest('[data-dict-practice]');
      if (practiceBtn) {
        e.stopPropagation();
        el.dictionaryModal.classList.add('hidden');
        startMode('word_practice', practiceBtn.dataset.dictPractice);
        return;
      }
      const saveIdxBtn = e.target.closest('[data-dict-save]');
      if (saveIdxBtn) {
        e.stopPropagation();
        const items = getFilteredDictItems();
        saveDictItemToVocab(items[Number(saveIdxBtn.dataset.dictSave)]);
        return;
      }
      if (e.target.closest('[data-dict-save-ai]')) {
        e.stopPropagation();
        saveDictItemToVocab(dictState.aiEntry);
        return;
      }
      if (e.target.closest('[data-dict-save-card]')) {
        e.stopPropagation();
        const deck = dictState.shuffledList || getFilteredDictItems();
        saveDictItemToVocab(deck[dictState.cardIdx]);
        return;
      }
      if (e.target.closest('#fcPrevBtn')) {
        dictState.cardIdx -= 1;
        dictState.cardFlipped = false;
        renderDictionary();
        return;
      }
      if (e.target.closest('#fcNextBtn')) {
        dictState.cardIdx += 1;
        dictState.cardFlipped = false;
        renderDictionary();
        return;
      }
      if (e.target.closest('#fcFlipBtn') || e.target.closest('#activeFlashcard')) {
        dictState.cardFlipped = !dictState.cardFlipped;
        renderDictionary();
        return;
      }
      if (e.target.closest('#fcShuffleBtn')) {
        const items = [...getFilteredDictItems()];
        for (let i = items.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [items[i], items[j]] = [items[j], items[i]];
        }
        dictState.shuffledList = items;
        dictState.cardIdx = 0;
        dictState.cardFlipped = false;
        renderDictionary();
        showToast('🔀 Flashcards embaralhados!');
      }
    });

    // Notebook tabs & actions
    document.querySelectorAll('.notebook-tabs .tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeTab = btn.dataset.tab;
        renderNotebook();
      });
    });

    el.notebookList.addEventListener('click', (e) => {
      const ld = getLangData();
      const speakIdx = e.target.closest('[data-speak-vocab]')?.dataset.speakVocab;
      if (speakIdx !== undefined) {
        const item = ld.profile.vocab[Number(speakIdx)];
        if (item) speakText(item.example || item.phrase);
        return;
      }
      const delVocab = e.target.closest('[data-del-vocab]')?.dataset.delVocab;
      if (delVocab !== undefined) {
        ld.profile.vocab.splice(Number(delVocab), 1);
        saveState();
        renderHeaderAndStats();
        renderNotebook();
        return;
      }
      const speakMistake = e.target.closest('[data-speak-mistake]')?.dataset.speakMistake;
      if (speakMistake !== undefined) {
        const m = ld.profile.mistakes[Number(speakMistake)];
        if (m?.right) speakText(m.right);
        return;
      }
      const delMistake = e.target.closest('[data-del-mistake]')?.dataset.delMistake;
      if (delMistake !== undefined) {
        ld.profile.mistakes.splice(Number(delMistake), 1);
        saveState();
        renderHeaderAndStats();
        renderNotebook();
      }
    });

    // Topbar toggles
    el.autoPlayToggle.addEventListener('click', () => {
      state.settings.autoPlay = !state.settings.autoPlay;
      saveState();
      renderHeaderAndStats();
      showToast(state.settings.autoPlay ? '🔊 Auto-áudio ativado' : '🔇 Auto-áudio desativado');
    });

    el.listeningModeToggle.addEventListener('click', () => {
      state.settings.listeningMode = !state.settings.listeningMode;
      saveState();
      renderAll();
      showToast(state.settings.listeningMode ? '🎧 Modo Escuta ativado (texto oculto)' : '👁️ Texto visível novamente');
    });

    el.speedToggle.addEventListener('click', () => {
      state.settings.playbackRate = state.settings.playbackRate === 1.0 ? 0.8 : 1.0;
      saveState();
      renderHeaderAndStats();
      showToast(`Velocidade do áudio: ${state.settings.playbackRate.toFixed(1)}x`);
    });

    // Sidebar footer
    $('exportSummaryBtn').addEventListener('click', exportMarkdownSummary);
    $('newChatBtn').addEventListener('click', () => {
      if (activeAbortController) activeAbortController.abort();
      stopAllAudio();
      lastFailedRequest = null;
      const ld = getLangData();
      ld.messages = [];
      ld.apiHistory = [];
      ld.expectedMode = 'either';
      saveState();
      renderAll();
      closeMobileSidebar();
    });
    $('openSettingsBtn').addEventListener('click', openSettingsModal);
    $('topSettingsBtn').addEventListener('click', openSettingsModal);

    // Chat delegation
    el.chatFeed.addEventListener('click', (e) => {
      const ld = getLangData();

      const retryBtn = e.target.closest('[data-retry-last]');
      if (retryBtn && lastFailedRequest && !isBusy) {
        const errId = retryBtn.dataset.retryLast;
        ld.messages = ld.messages.filter((m) => m.id !== errId);
        const req = lastFailedRequest;
        renderAll();
        requestAssistantTurn(req.userParts, req.summaryText);
        return;
      }

      const switchFlashBtn = e.target.closest('[data-switch-flash]');
      if (switchFlashBtn && lastFailedRequest && !isBusy) {
        const errId = switchFlashBtn.dataset.switchFlash;
        state.settings.chatModel = 'gemini-2.5-flash';
        ld.messages = ld.messages.filter((m) => m.id !== errId);
        saveState();
        const req = lastFailedRequest;
        renderAll();
        showToast('⚡ Modelo alterado para gemini-2.5-flash!');
        requestAssistantTurn(req.userParts, req.summaryText);
        return;
      }

      const playBtn = e.target.closest('[data-play-id]');
      if (playBtn) {
        const msg = ld.messages.find((m) => m.id === playBtn.dataset.playId);
        const spoken = msg?.structured?.spoken_target || msg?.structured?.spoken_english;
        if (spoken) speakText(spoken, msg.id, playBtn);
        return;
      }

      const slowBtn = e.target.closest('[data-slow-id]');
      if (slowBtn) {
        const msg = ld.messages.find((m) => m.id === slowBtn.dataset.slowId);
        const spoken = msg?.structured?.spoken_target || msg?.structured?.spoken_english;
        if (spoken) speakText(spoken, msg.id, null, 0.76);
        return;
      }

      const blurBtn = e.target.closest('[data-toggle-blur]');
      if (blurBtn) {
        const id = blurBtn.dataset.toggleBlur;
        const txt = el.chatFeed.querySelector(`[data-english-id="${id}"]`);
        const romTxt = el.chatFeed.querySelector(`[data-rom-id="${id}"]`);
        const ptTxt = el.chatFeed.querySelector(`[data-pt-id="${id}"]`);
        if (txt) {
          const isNowBlurred = txt.classList.toggle('blurred');
          if (romTxt) romTxt.classList.toggle('blurred', isNowBlurred);
          if (ptTxt) ptTxt.classList.toggle('blurred', isNowBlurred);
          blurBtn.textContent = isNowBlurred ? '👁️ Mostrar texto' : '🙈 Ocultar texto';
        }
        return;
      }

      const blurredBlock = e.target.closest('[data-english-id].blurred, [data-rom-id].blurred, [data-pt-id].blurred');
      if (blurredBlock) {
        const id = blurredBlock.dataset.englishId || blurredBlock.dataset.romId || blurredBlock.dataset.ptId;
        el.chatFeed.querySelector(`[data-english-id="${id}"]`)?.classList.remove('blurred');
        el.chatFeed.querySelector(`[data-rom-id="${id}"]`)?.classList.remove('blurred');
        el.chatFeed.querySelector(`[data-pt-id="${id}"]`)?.classList.remove('blurred');
        const btn = el.chatFeed.querySelector(`[data-toggle-blur="${id}"]`);
        if (btn) btn.textContent = '🙈 Ocultar texto';
        return;
      }

      const speakExpr = e.target.closest('[data-speak-expr]');
      if (speakExpr) {
        speakText(speakExpr.dataset.speakExpr);
        return;
      }

      const saveExprBtn = e.target.closest('[data-save-expr]');
      if (saveExprBtn) {
        const msg = ld.messages.find((m) => m.id === saveExprBtn.dataset.saveExpr);
        const ex = msg?.structured?.expression;
        if (ex?.phrase) {
          const exists = ld.profile.vocab.some((v) => v.phrase.toLowerCase() === ex.phrase.toLowerCase());
          if (!exists) {
            ld.profile.vocab.unshift({
              phrase: ex.phrase,
              romanization: ex.romanization || '',
              meaning_pt: ex.meaning_pt || '',
              example: ex.example || '',
              addedAt: new Date().toISOString()
            });
            saveState();
            renderHeaderAndStats();
            renderNotebook();
            saveExprBtn.textContent = '⭐ Salvo';
            showToast(`"${ex.phrase}" salvo no Vocabulário de ${getLang().name}!`);
          }
        }
      }
    });

    // Composer text + voice
    el.sendBtn.addEventListener('click', submitTextMessage);
    el.textInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        submitTextMessage();
      }
    });
    el.textInput.addEventListener('input', () => {
      el.textInput.style.height = 'auto';
      el.textInput.style.height = `${Math.min(el.textInput.scrollHeight, 140)}px`;
    });

    el.micBtn.addEventListener('click', startRecording);
    el.cancelRecBtn.addEventListener('click', () => stopRecording(true));
    el.sendRecBtn.addEventListener('click', () => stopRecording(false));

    // Settings modal
    $('closeSettingsBtn').addEventListener('click', () => el.settingsModal.classList.add('hidden'));
    el.toggleKeyVisBtn.addEventListener('click', () => {
      el.apiKeyInput.type = el.apiKeyInput.type === 'password' ? 'text' : 'password';
    });
    el.ttsEngineSelect.addEventListener('change', syncVoiceEngineGroups);
    el.testApiBtn.addEventListener('click', testAndDetectModels);
    el.testVoiceBtn.addEventListener('click', () => {
      const lang = getLang();
      state.settings.browserVoiceByLang[lang.code] = el.browserVoiceSelect.value;
      speakWithBrowser(lang.sampleVoiceTest, null, state.settings.playbackRate, lang);
    });
    el.useDemoBtn.addEventListener('click', () => {
      state.settings.demoMode = true;
      saveState();
      el.settingsModal.classList.add('hidden');
      renderAll();
      showToast(`✨ Modo Demo ativado para todos os 5 idiomas!`);
    });
    el.saveSettingsBtn.addEventListener('click', () => {
      const lang = getLang();
      const key = el.apiKeyInput.value.trim();
      state.settings.apiKey = key;
      if (key.length > 10) state.settings.demoMode = false;
      state.settings.chatModel = el.chatModelSelect.value;
      state.settings.correctionMode = el.correctionModeSelect.value;
      state.settings.ttsEngine = el.ttsEngineSelect.value;
      if (el.browserVoiceSelect.value) {
        state.settings.browserVoiceByLang[lang.code] = el.browserVoiceSelect.value;
      }
      state.settings.geminiTtsModel = el.geminiTtsModelSelect.value;
      state.settings.geminiVoiceName = el.geminiVoiceNameSelect.value;
      saveState();
      el.settingsModal.classList.add('hidden');
      renderAll();
      showToast('✅ Configurações salvas!');
    });

    // Backup JSON
    $('exportJsonBtn').addEventListener('click', () => {
      const clone = structuredClone(state);
      clone.settings.apiKey = '';
      const blob = new Blob([JSON.stringify(clone, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `tutor-idiomas-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Backup JSON (todos os 5 idiomas) baixado sem sua API key!');
    });

    $('importJsonInput').addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const parsed = JSON.parse(await file.text());
        const existingKey = state.settings.apiKey;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
        state = loadState();
        state.settings.apiKey = existingKey;
        saveState();
        renderAll();
        showToast('✅ Backup restaurado com sucesso!');
      } catch {
        showToast('❌ Arquivo JSON inválido.');
      }
      e.target.value = '';
    });

    $('resetAllBtn').addEventListener('click', () => {
      const lang = getLang();
      if (!confirm(`Limpar histórico, vocabulário e erros de ${lang.name}? (Os outros idiomas e sua API key serão mantidos)`)) return;
      state.languages[lang.code] = createEmptyLangData(lang.code);
      saveState();
      renderAll();
      el.settingsModal.classList.add('hidden');
      showToast(`Histórico de ${lang.name} limpo!`);
    });
  }

  function submitTextMessage() {
    const text = el.textInput.value.trim();
    if (!text || isBusy) return;
    el.textInput.value = '';
    el.textInput.style.height = 'auto';
    sendUserTurn({ mode: 'text', text });
  }

  /* ==========================================================================
     Bootstrap
     ========================================================================== */
  function init() {
    renderRoleplayGrid();
    bindEvents();
    populateBrowserVoices();
    if (window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = populateBrowserVoices;
    }
    renderAll();

    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    if (!state.settings.apiKey && !state.settings.demoMode) {
      setTimeout(openSettingsModal, 350);
    }
  }

  init();
})();
