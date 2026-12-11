/* ============================================================================
   Teacher Alex — Tutor Interativo de Inglês (Áudio + Texto)
   Zero-build PWA | Gemini Multimodal Audio Input + Neural/Browser TTS
   ============================================================================ */

(() => {
  'use strict';

  const STORAGE_KEY = 'teacher_alex_state_v1';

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
      spoken_english: {
        type: 'STRING',
        description: 'Natural English speech Teacher Alex will say aloud (2-4 sentences). Pure English only, no markdown, no emojis, no Portuguese.'
      },
      portuguese_support: {
        type: 'STRING',
        description: 'MANDATORY complete, natural Brazilian Portuguese (PT-BR) translation of everything said in spoken_english, with proper Portuguese accents. NEVER leave empty.'
      },
      expected_mode: {
        type: 'STRING',
        enum: ['voice', 'text', 'either'],
        description: 'Actively alternate between voice (speaking practice) and text (writing practice) across turns.'
      },
      prompt_instruction: {
        type: 'STRING',
        description: 'Short mission instruction in Portuguese telling the student whether to speak or write next, e.g. "Responda em voz alta contando o que você fez ontem".'
      },
      user_transcript: {
        type: 'STRING',
        description: 'When the student sent audio, accurate transcription of what the student spoke in English. Otherwise empty string.'
      },
      feedback: {
        type: 'OBJECT',
        nullable: true,
        properties: {
          what_you_said: {
            type: 'STRING',
            description: 'The exact phrase or part where the student made a mistake or sounded unnatural (in English).'
          },
          more_natural: {
            type: 'STRING',
            description: 'The corrected, natural English sentence.'
          },
          more_natural_pt: {
            type: 'STRING',
            description: 'Natural Brazilian Portuguese (PT-BR) translation of more_natural so beginners understand the meaning immediately.'
          },
          explanation_pt: {
            type: 'STRING',
            description: 'Clear, beginner-friendly explanation in Brazilian Portuguese (PT-BR) pointing out exactly where the mistake was and why the correction is better.'
          },
          explanation_en: {
            type: 'STRING',
            description: 'Short, simple English version of the same explanation (1 sentence) so the student can compare EN and PT-BR side by side.'
          },
          pronunciation_tip: {
            type: 'STRING',
            description: 'When audio was sent, practical pronunciation tip in Portuguese with easy sound hints for Brazilians (mentioning the English word).'
          }
        }
      },
      expression: {
        type: 'OBJECT',
        nullable: true,
        properties: {
          phrase: {
            type: 'STRING',
            description: 'Real, natural everyday English expression (no placeholders, no underscores).'
          },
          meaning_pt: {
            type: 'STRING',
            description: 'Clear Brazilian Portuguese (PT-BR) meaning.'
          },
          example: {
            type: 'STRING',
            description: 'Natural example sentence in English using the expression.'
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
        description: 'Updated CEFR level estimate if clear (A1, A2, B1, B2, C1, C2), otherwise empty string.'
      }
    },
    required: ['spoken_english', 'portuguese_support', 'expected_mode', 'prompt_instruction']
  };

  const DEFAULT_STATE = {
    settings: {
      apiKey: '',
      demoMode: false,
      chatModel: 'gemini-2.5-flash',
      correctionMode: 'balanced',
      ttsEngine: 'browser',
      browserVoiceUri: '',
      geminiTtsModel: 'gemini-2.5-flash-preview-tts',
      geminiVoiceName: 'Puck',
      autoPlay: true,
      listeningMode: false,
      playbackRate: 1.0
    },
    profile: {
      level: 'A definir',
      voiceTurns: 0,
      textTurns: 0,
      vocab: [],
      mistakes: []
    },
    currentMode: 'conversa',
    sessionTitle: 'Aula com Teacher Alex',
    activeTab: 'vocab',
    expectedMode: 'either',
    messages: [],
    apiHistory: []
  };

  let state = loadState();
  let isBusy = false;
  let activeAbortController = null;
  let lastFailedRequest = null;
  let activeAudio = null;
  let activePlayBtn = null;
  const ttsCache = new Map(); // msgId -> objectUrl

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

  // Demo counter
  let demoStep = 0;

  // DOM References
  const $ = (id) => document.getElementById(id);
  const el = {
    sidebar: $('sidebar'),
    sidebarBackdrop: $('sidebarBackdrop'),
    menuBtn: $('menuBtn'),
    closeSidebarBtn: $('closeSidebarBtn'),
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
    toast: $('toast')
  };

  /* ==========================================================================
     State Persistence
     ========================================================================== */
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return {
        ...structuredClone(DEFAULT_STATE),
        ...parsed,
        settings: { ...DEFAULT_STATE.settings, ...(parsed.settings || {}) },
        profile: { ...DEFAULT_STATE.profile, ...(parsed.profile || {}) }
      };
    } catch {
      return structuredClone(DEFAULT_STATE);
    }
  }

  function saveState() {
    try {
      const serializable = {
        ...state,
        messages: state.messages.slice(-60).map((m) => {
          const copy = { ...m };
          delete copy.audioUrl; // don't persist ephemeral blob URLs
          return copy;
        }),
        apiHistory: state.apiHistory.slice(-24)
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
    } catch (err) {
      console.warn('Erro ao salvar estado:', err);
    }
  }

  /* ==========================================================================
     System Instruction Builder
     ========================================================================== */
  function buildSystemInstruction() {
    const level = state.profile.level || 'A definir';
    const corr = state.settings.correctionMode;
    const recentMistakes = state.profile.mistakes.slice(0, 6)
      .map((m) => `- "${m.wrong}" -> "${m.right}" (${m.why || ''})`)
      .join('\n');
    const savedVocab = state.profile.vocab.slice(0, 8)
      .map((v) => v.phrase)
      .join(', ');

    const corrRule = corr === 'strict'
      ? 'Corrija detalhadamente qualquer erro de gramática, escolha de palavras, naturalidade e pronúncia em todas as respostas.'
      : corr === 'fluid'
        ? 'Priorize fluidez máxima: só preencha o campo feedback se houver um erro que realmente prejudique o entendimento.'
        : 'Dê feedback gentil e objetivo sempre que houver um erro real ou uma forma bem mais natural de falar em inglês.';

    return `Você é Teacher Alex, um professor particular de inglês americano amigável, prático e encorajador, especializado em conversação real do dia a dia para falantes nativos de português brasileiro (PT-BR).

PERFIL ATUAL DO ALUNO:
- Nível CEFR atual: ${level}
- Modo de aula atual: ${state.currentMode}
- Vocabulário já salvo: ${savedVocab || 'nenhum ainda'}
- Erros recorrentes anteriores:
${recentMistakes || '- nenhum registrado ainda'}

DINÂMICA OBRIGATÓRIA DE ÁUDIO + ESCRITA:
- Você fala em voz alta o conteúdo de "spoken_english". Portanto, "spoken_english" deve ser 100% EM INGLÊS NATURAL, limpo, sem emojis, sem asteriscos de markdown e sem português (2 a 4 frases curtas e envolventes, sempre terminando com 1 pergunta ou micro-desafio claro).
- ALTERNE ativamente o campo "expected_mode" entre "voice" (pedir para o aluno responder falando no microfone) e "text" (pedir para o aluno responder escrevendo para treinar grafia e estrutura). Exemplo: se o aluno acabou de escrever, no próximo turno peça uma resposta na VOZ ("voice"); se acabou de falar, alterne entre mais 1 turno na voz ou 1 desafio curto de escrita ("text")!
- No campo "portuguese_support" (OBRIGATÓRIO EM TODAS AS RESPOSTAS): escreva SEMPRE a tradução completa e natural em português brasileiro (com acentuação correta) de TUDO o que você disse em "spoken_english". Nunca deixe esse campo vazio, em nenhum nível, para que o aluno consiga ler em inglês e conferir em português na hora.
- No campo "prompt_instruction", escreva uma instrução curta em português brasileiro (com acentuação correta, 1 linha) deixando claro se ele deve falar ou escrever agora.
- No campo "expression" (quando incluir uma expressão do momento): use apenas expressões reais e naturais em inglês (nunca use underscores ou palavras como placeholder), preenchendo SEMPRE "phrase", "meaning_pt", "example" e "example_pt" (tradução do exemplo em PT-BR).

QUANDO O ALUNO ENVIAR UM ÁUDIO DE VOZ:
- Ouça atentamente o áudio enviado.
- Preencha "user_transcript" com a transcrição fiel do que ele falou.
- Se notar qualquer deslize de pronúncia, entonação ou ritmo, dê 1 dica prática e encorajadora em português no campo "feedback.pronunciation_tip" (ex.: som do "th", final "-ed", sílaba tônica), citando a palavra em inglês.

REGRAS DE CORREÇÃO (SEMPRE BILÍNGUE — INGLÊS + PORTUGUÊS):
- ${corrRule}
- REGRA OBRIGATÓRIA DE CLAREZA: sempre que preencher "feedback", preencha TODOS estes campos de forma bilíngue para que quem ainda não lê bem em inglês entenda 100% onde errou:
  1. "what_you_said": trecho exato que o aluno falou/escreveu em inglês.
  2. "more_natural": frase corrigida e natural em inglês.
  3. "more_natural_pt": tradução natural em português (PT-BR) da frase corrigida.
  4. "explanation_pt": explicação direta, simples e didática em português (PT-BR) mostrando exatamente onde estava o erro e como acertar.
  5. "explanation_en": a mesma explicação curta em inglês simples (1 frase) para o aluno comparar os dois idiomas.
- Fique atento a armadilhas clássicas de brasileiros: make vs do, have vs there is/are, actually vs currently, pretend vs plan, preposições (in/on/at, depend on, listen to, go home).
- Quando fizer sentido (sem exagerar), inclua 1 expressão natural do dia a dia em "expression".
- No Teste de Nivelamento (modo "nivel"): conduza 5 turnos progressivos (1 pergunta por turno, misturando fala e escrita). No 5º turno, dê o veredito CEFR em "detected_level", pontos fortes, 3 prioridades e plano de 4 semanas.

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

    const contents = [
      ...state.apiHistory,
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

    // Save lightweight text turn to conversation history (avoid re-uploading old audio blobs)
    const cleanUserText = parsed.user_transcript
      ? `[Aluno respondeu por VOZ]: "${parsed.user_transcript}"`
      : historySummaryText;

    state.apiHistory.push(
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
        spoken_english: raw.replace(/[*_`#]/g, '').trim(),
        portuguese_support: '',
        expected_mode: 'either',
        prompt_instruction: 'Responda por voz ou texto em inglês!'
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
     Audio Playback Engine (Browser Web Speech + Gemini Neural TTS)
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

    // Toggle off if clicking the same active play button
    if (btnEl && btnEl === activePlayBtn) {
      stopAllAudio();
      return;
    }

    stopAllAudio();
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
        const cacheKey = `${msgId || text.slice(0, 40)}_${state.settings.geminiVoiceName}`;
        let audioUrl = ttsCache.get(cacheKey);
        if (!audioUrl) {
          audioUrl = await fetchGeminiTtsAudioUrl(text);
          ttsCache.set(cacheKey, audioUrl);
        }
        const audio = new Audio(audioUrl);
        audio.playbackRate = rate;
        activeAudio = audio;
        if (btnEl) btnEl.innerHTML = '⏹️ Parar';
        audio.onended = () => stopAllAudio();
        audio.onerror = () => {
          stopAllAudio();
          speakWithBrowser(text, btnEl, rate);
        };
        await audio.play();
        return;
      } catch (err) {
        console.warn('Gemini TTS falhou, usando voz do navegador:', err);
        showToast('Voz neural indisponível agora — usando voz do navegador.');
      }
    }

    speakWithBrowser(text, btnEl, rate);
  }

  function speakWithBrowser(text, btnEl, rate) {
    if (!('speechSynthesis' in window)) {
      showToast('Seu navegador não suporta síntese de voz.');
      stopAllAudio();
      return;
    }
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-US';
    utter.rate = rate;

    const voices = window.speechSynthesis.getVoices();
    const chosen =
      voices.find((v) => v.voiceURI === state.settings.browserVoiceUri) ||
      pickBestEnglishVoice(voices);
    if (chosen) utter.voice = chosen;

    if (btnEl) {
      activePlayBtn = btnEl;
      btnEl.classList.add('playing');
      btnEl.innerHTML = '⏹️ Parar';
    }

    utter.onend = () => stopAllAudio();
    utter.onerror = () => stopAllAudio();
    window.speechSynthesis.speak(utter);
  }

  async function fetchGeminiTtsAudioUrl(text) {
    const apiKey = state.settings.apiKey.trim();
    const model = state.settings.geminiTtsModel || 'gemini-2.5-flash-preview-tts';
    const voiceName = state.settings.geminiVoiceName || 'Puck';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: `Speak naturally and warmly as an American English tutor: ${text}` }] }],
        generationConfig: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName }
            }
          }
        }
      })
    });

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
    view.setUint16(20, 1, true); // PCM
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

  function pickBestEnglishVoice(voices) {
    const en = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
    return (
      en.find((v) => /google us english/i.test(v.name)) ||
      en.find((v) => /natural|online/i.test(v.name) && /en-us/i.test(v.lang)) ||
      en.find((v) => /en-us/i.test(v.lang)) ||
      en[0] ||
      null
    );
  }

  function populateBrowserVoices() {
    if (!('speechSynthesis' in window)) return;
    const voices = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('en'));
    if (!voices.length) return;
    el.browserVoiceSelect.innerHTML = voices
      .map((v) => `<option value="${escapeHtml(v.voiceURI)}">${escapeHtml(v.name)} (${escapeHtml(v.lang)})</option>`)
      .join('');
    if (state.settings.browserVoiceUri && voices.some((v) => v.voiceURI === state.settings.browserVoiceUri)) {
      el.browserVoiceSelect.value = state.settings.browserVoiceUri;
    } else {
      const best = pickBestEnglishVoice(voices);
      if (best) {
        state.settings.browserVoiceUri = best.voiceURI;
        el.browserVoiceSelect.value = best.voiceURI;
      }
    }
  }

  /* ==========================================================================
     Voice Recording (Real Audio to Gemini + Live Visualizer + Optional STT Preview)
     ========================================================================== */
  async function startRecording() {
    if (isBusy) return;
    if (!ensureConfigured()) return;

    stopAllAudio();
    recCancelled = false;
    liveTranscriptText = '';
    audioChunks = [];

    try {
      mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (err) {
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

    // Visual UI
    el.composerBar.classList.add('hidden');
    el.recordingBar.classList.remove('hidden');
    el.recLivePreview.textContent = 'Ouvindo você falar em inglês...';

    recStartTime = Date.now();
    el.recTimer.textContent = '00:00';
    recTimerInterval = setInterval(() => {
      const sec = Math.floor((Date.now() - recStartTime) / 1000);
      const mm = String(Math.floor(sec / 60)).padStart(2, '0');
      const ss = String(sec % 60).padStart(2, '0');
      el.recTimer.textContent = `${mm}:${ss}`;
    }, 250);

    // Real audio visualizer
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

    // Optional live browser SpeechRecognition preview
    try {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SR) {
        liveRecognition = new SR();
        liveRecognition.lang = 'en-US';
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
    closeMobileSidebar();

    state.currentMode = mode;
    const titles = {
      nivel: '🎯 Teste de Nivelamento (Voz + Escrita)',
      conversa: '💬 Conversa do Dia a Dia',
      roleplay: `🎭 Roleplay: ${customPrompt || 'Prático'}`,
      vocab: '🧠 Vocabulário & Phrasal Verbs',
      revisao: '🔄 Revisão Inteligente'
    };
    state.sessionTitle = titles[mode] || 'Aula com Teacher Alex';
    state.messages = [];
    state.apiHistory = [];
    demoStep = 0;
    renderAll();

    const starters = {
      nivel: 'Inicie o Teste de Nivelamento Interativo agora (Etapa 1 de 5). Cumprimente o aluno de forma acolhedora e faça a primeira pergunta simples pedindo para ele responder na VOZ ("expected_mode": "voice").',
      conversa: 'Inicie uma conversa natural do dia a dia comigo em inglês (small talk / rotina / hobbies). Comece pedindo para eu responder na VOZ ("expected_mode": "voice").',
      roleplay: `Inicie um roleplay realista sobre o cenário: "${customPrompt}". Assuma imediatamente o papel do interlocutor em inglês e peça para o aluno responder na VOZ ("expected_mode": "voice").`,
      vocab: 'Apresente 1 expressão muito usada no dia a dia em inglês (phrasal verb ou idiom), explique o uso e peça para o aluno ESCREVER ("expected_mode": "text") uma frase própria usando ela.',
      revisao: 'Crie a pergunta 1 de um mini-quiz conversacional revisando os erros anteriores e expressões salvas do aluno (ou armadilhas clássicas de brasileiros caso ainda não haja histórico). Peça a resposta na VOZ ou ESCRITA.'
    };

    const hiddenPrompt = starters[mode] || starters.conversa;
    await requestAssistantTurn([{ text: hiddenPrompt }], `[Início do modo: ${state.sessionTitle}]`);
  }

  async function sendUserTurn({ mode, text, audioUrl, audioBase64, audioMime }) {
    if (isBusy) return;
    if (!ensureConfigured()) return;

    const cleanText = text.trim();
    const lastMsg = state.messages[state.messages.length - 1];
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
    state.messages.push(userMsg);

    if (mode === 'voice') state.profile.voiceTurns += 1;
    else state.profile.textTurns += 1;

    saveState();
    renderAll();
    scrollToBottom();

    let parts;
    let summaryText;
    if (mode === 'voice' && audioBase64) {
      parts = [
        { inlineData: { mimeType: audioMime, data: audioBase64 } },
        {
          text: `O aluno respondeu por VOZ (áudio anexado). Transcreva exatamente o que ele disse em "user_transcript", avalie pronúncia + gramática/naturalidade, e continue a aula alternando para a próxima missão.${text && !text.startsWith('(') ? ` (Dica de transcrição preliminar do navegador: "${text}")` : ''}`
        }
      ];
      summaryText = `[Aluno respondeu por VOZ]: ${text}`;
    } else {
      parts = [{ text: `[Aluno respondeu ESCREVENDO]: ${text}` }];
      summaryText = text;
    }

    await requestAssistantTurn(parts, summaryText);
  }

  async function requestAssistantTurn(userParts, summaryText) {
    isBusy = true;
    setComposerDisabled(true);
    const typingNode = appendTypingIndicator();
    scrollToBottom();

    try {
      const structured = state.settings.demoMode
        ? await getDemoResponse(summaryText)
        : await callGeminiChat(userParts, summaryText);

      typingNode.remove();

      // Apply detected CEFR level & auto-collect mistakes
      if (structured.detected_level && /^(A1|A2|B1|B2|C1|C2)$/i.test(structured.detected_level.trim())) {
        state.profile.level = structured.detected_level.trim().toUpperCase();
      }
      if (structured.feedback?.what_you_said && structured.feedback?.more_natural) {
        const exists = state.profile.mistakes.some(
          (m) => m.wrong.toLowerCase() === structured.feedback.what_you_said.toLowerCase()
        );
        if (!exists) {
          state.profile.mistakes.unshift({
            wrong: structured.feedback.what_you_said,
            right: structured.feedback.more_natural,
            rightPt: structured.feedback.more_natural_pt || '',
            why: structured.feedback.explanation_pt || '',
            whyEn: structured.feedback.explanation_en || '',
            pron: structured.feedback.pronunciation_tip || '',
            addedAt: new Date().toISOString()
          });
          state.profile.mistakes = state.profile.mistakes.slice(0, 40);
        }
      }

      const assistantMsg = {
        id: `a_${Date.now()}`,
        role: 'assistant',
        structured,
        timestamp: Date.now()
      };
      lastFailedRequest = null;
      state.messages.push(assistantMsg);
      state.expectedMode = structured.expected_mode || 'either';
      saveState();
      renderAll();
      scrollToBottom();

      // Auto-play Teacher Alex audio
      if (state.settings.autoPlay && structured.spoken_english) {
        const playBtn = el.chatFeed.querySelector(`[data-play-id="${assistantMsg.id}"]`);
        speakText(structured.spoken_english, assistantMsg.id, playBtn);
      }
    } catch (err) {
      typingNode.remove();
      lastFailedRequest = { userParts, summaryText };
      const isCancelled = err?.message === 'Requisição cancelada.';
      showToast(isCancelled ? 'Carregamento cancelado.' : `Erro na API: ${err.message}`);
      state.messages.push({
        id: `err_${Date.now()}`,
        role: 'assistant',
        isError: true,
        structured: {
          spoken_english: isCancelled
            ? 'Request cancelled. Ready whenever you want to try again!'
            : 'Oops! I had trouble getting a response from Gemini.',
          portuguese_support: isCancelled
            ? 'Você cancelou o carregamento. Clique em "Tentar novamente" ou troque o modelo para gemini-2.5-flash (mais rápido).'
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
     Demo Mode (Lets the user test Audio + Voice + Writing immediately without API Key)
     ========================================================================== */
  async function getDemoResponse(inputText) {
    await new Promise((r) => setTimeout(r, 650));
    const script = [
      {
        spoken_english: 'Hey there! I am Teacher Alex, and I am super excited to practice English with you. Let us start by speaking: tell me what you like doing in your free time!',
        portuguese_support: 'Olá! Eu sou o Teacher Alex e estou super animado para praticar inglês com você. Vamos começar falando: me conte o que você gosta de fazer no seu tempo livre!',
        expected_mode: 'voice',
        prompt_instruction: '🎤 Sua vez na VOZ! Clique no microfone e conte em inglês o que você faz no tempo livre.',
        expression: {
          phrase: 'In my free time',
          meaning_pt: 'No meu tempo livre',
          example: 'In my free time, I love working on tech projects and hanging out with my girlfriend.',
          example_pt: 'No meu tempo livre, eu adoro trabalhar em projetos de tecnologia e sair/curtir com a minha namorada.'
        }
      },
      {
        spoken_english: 'That sounds awesome! Now let us switch to writing so we can practice sentence structure. Write one or two sentences about what you did last weekend.',
        portuguese_support: 'Isso parece incrível! Agora vamos mudar para a escrita para praticarmos a estrutura das frases. Escreva uma ou duas frases sobre o que você fez no último fim de semana.',
        expected_mode: 'text',
        prompt_instruction: '✍️ Sua vez ESCREVENDO! Escreva 1 ou 2 frases em inglês sobre o seu último fim de semana.',
        user_transcript: inputText.replace(/^\[.*?\]:\s*/, ''),
        feedback: {
          what_you_said: 'I like study English',
          more_natural: 'I like studying English',
          more_natural_pt: 'Eu gosto de estudar inglês',
          explanation_pt: 'Em inglês, depois do verbo "like", o próximo verbo precisa ficar com "-ing" (studying) ou usar "to" antes (to study). Não usamos dois verbos diretos juntos como no português.',
          explanation_en: 'After the verb "like", use the -ing form ("studying") or "to + verb" ("to study").',
          pronunciation_tip: 'No Modo Real (com sua chave gratuita do Gemini), aqui aparece o feedback real da sua pronúncia!'
        },
        expression: {
          phrase: 'Hang out',
          meaning_pt: 'Passar tempo junto / dar um rolê',
          example: 'I hung out with my friends on Saturday night.',
          example_pt: 'Eu saí / passei tempo com meus amigos no sábado à noite.'
        },
        detected_level: 'B1'
      },
      {
        spoken_english: 'Great job writing! Notice how alternating speaking and writing makes new phrases stick much faster. Now speak again: imagine you are at a coffee shop in New York. Order your favorite drink!',
        portuguese_support: 'Ótimo trabalho escrevendo! Repare como alternar fala e escrita faz as novas frases fixarem muito mais rápido. Agora fale novamente: imagine que você está em uma cafeteria em Nova York. Peça sua bebida favorita!',
        expected_mode: 'voice',
        prompt_instruction: '🎤 Sua vez na VOZ! Peça sua bebida favorita em inglês como se estivesse numa cafeteria.',
        expression: {
          phrase: 'Can I get...?',
          meaning_pt: 'Pode me ver / Eu queria... (muito natural em pedidos)',
          example: 'Hi! Can I get an iced latte with oat milk, please?',
          example_pt: 'Oi! Pode me ver um café com leite gelado e leite de aveia, por favor?'
        }
      }
    ];
    const resp = script[demoStep % script.length];
    demoStep += 1;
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
    el.levelBadge.textContent = state.profile.level || 'A definir';
    el.statVoice.textContent = String(state.profile.voiceTurns || 0);
    el.statText.textContent = String(state.profile.textTurns || 0);
    el.statVocab.textContent = String(state.profile.vocab.length);
    el.vocabCountTab.textContent = String(state.profile.vocab.length);
    el.mistakesCountTab.textContent = String(state.profile.mistakes.length);
    el.sessionTitle.textContent = state.sessionTitle;

    if (state.settings.demoMode) {
      el.connectionDot.className = 'status-dot demo';
      el.connectionLabel.textContent = 'Modo Demo (Voz do navegador)';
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
    const tab = state.activeTab || 'vocab';
    document.querySelectorAll('.tab-btn').forEach((b) =>
      b.classList.toggle('active', b.dataset.tab === tab)
    );

    if (tab === 'vocab') {
      if (!state.profile.vocab.length) {
        el.notebookList.innerHTML = `<div class="nb-empty">Salve expressões clicando em ⭐ durante as aulas.</div>`;
        return;
      }
      el.notebookList.innerHTML = state.profile.vocab.map((item, idx) => `
        <div class="nb-item">
          <div class="nb-item-top">
            <strong>${escapeHtml(item.phrase)}</strong>
            <div>
              <button class="mini-icon-btn" data-speak-vocab="${idx}" title="Ouvir expressão">🔊</button>
              <button class="mini-icon-btn" data-del-vocab="${idx}" title="Remover">✕</button>
            </div>
          </div>
          <p>${escapeHtml(item.meaning_pt)}</p>
        </div>
      `).join('');
    } else {
      if (!state.profile.mistakes.length) {
        el.notebookList.innerHTML = `<div class="nb-empty">Correções importantes das suas aulas aparecerão aqui automaticamente.</div>`;
        return;
      }
      el.notebookList.innerHTML = state.profile.mistakes.map((m, idx) => `
        <div class="nb-item">
          <div class="nb-item-top">
            <strong style="color:#6ee7b7">✅ ${escapeHtml(m.right)}</strong>
            <div>
              <button class="mini-icon-btn" data-speak-mistake="${idx}" title="Ouvir frase correta">🔊</button>
              <button class="mini-icon-btn" data-del-mistake="${idx}" title="Remover">✕</button>
            </div>
          </div>
          ${m.rightPt ? `<p style="color:#cbd5e1">🇧🇷 ${escapeHtml(m.rightPt)}</p>` : ''}
          <p><span style="color:#fda4af">❌ ${escapeHtml(m.wrong)}</span><br>💡 ${escapeHtml(m.why)}${m.whyEn ? `<br><span style="color:#94a3b8;font-style:italic">🇺🇸 ${escapeHtml(m.whyEn)}</span>` : ''}</p>
        </div>
      `).join('');
    }
  }

  function renderChat() {
    if (!state.messages.length) {
      el.chatFeed.innerHTML = `
        <div class="welcome-card">
          <span class="welcome-badge">🎧 Áudio + 🎤 Voz + ✍️ Escrita</span>
          <h2>Bem-vindo ao Teacher Alex!</h2>
          <p>
            Seu tutor particular de inglês: ele <strong>fala com você em áudio</strong>,
            <strong>ouve sua pronúncia no microfone</strong> e alterna naturalmente entre
            exercícios falados e escritos do dia a dia.
          </p>
          <div class="welcome-actions">
            <button class="btn-primary" id="welcomeStartNivelBtn">🎯 Fazer Teste de Nivelamento</button>
            <button class="btn-secondary" id="welcomeStartChatBtn">💬 Começar Conversa Livre</button>
            <button class="btn-ghost" id="welcomeConfigBtn">⚙️ Configurar API / Voz</button>
          </div>
        </div>
      `;
      $('welcomeStartNivelBtn')?.addEventListener('click', () => startMode('nivel'));
      $('welcomeStartChatBtn')?.addEventListener('click', () => startMode('conversa'));
      $('welcomeConfigBtn')?.addEventListener('click', openSettingsModal);
      return;
    }

    el.chatFeed.innerHTML = state.messages.map((msg) => {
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
      const blurredClass = state.settings.listeningMode ? 'blurred' : '';
      const missionLabel =
        s.expected_mode === 'voice' ? '🎤 Responda na VOZ' :
        s.expected_mode === 'text' ? '✍️ Responda ESCREVENDO' : '💬 Voz ou Texto';

      const transcriptHtml = s.user_transcript
        ? `<div class="user-transcript-box">👂 <strong>O que eu ouvi:</strong> "${escapeHtml(s.user_transcript)}"</div>`
        : '';

      const ptHtml = s.portuguese_support
        ? `<div class="pt-support ${blurredClass}" data-pt-id="${msg.id}">
             <span class="pt-label">🇧🇷 Tradução em português</span>
             <div>${escapeHtml(s.portuguese_support)}</div>
           </div>`
        : '';

      const fb = s.feedback;
      const hasFeedback = fb && (fb.more_natural || fb.explanation_pt || fb.explanation_en || fb.pronunciation_tip);
      const feedbackHtml = hasFeedback ? `
        <div class="feedback-card">
          <div class="feedback-top">
            <div class="feedback-title">✨ Correção Bilíngue (EN + PT-BR)</div>
            ${fb.more_natural ? `<button class="chip-btn" data-speak-expr="${escapeAttr(fb.more_natural)}" title="Ouvir a frase correta em inglês">🔊 Ouvir correta</button>` : ''}
          </div>
          ${fb.what_you_said ? `<div class="fb-line fb-wrong">❌ <strong>Você disse:</strong> "${escapeHtml(fb.what_you_said)}"</div>` : ''}
          ${fb.more_natural ? `<div class="fb-line fb-right">✅ <strong>Mais natural (EN):</strong> "${escapeHtml(fb.more_natural)}"</div>` : ''}
          ${fb.more_natural_pt ? `<div class="fb-line fb-pt-trans">🇧🇷 <strong>Tradução (PT-BR):</strong> "${escapeHtml(fb.more_natural_pt)}"</div>` : ''}
          ${fb.explanation_pt ? `<div class="fb-line fb-why-pt">💡 <strong>Onde ajustar (PT-BR):</strong> ${escapeHtml(fb.explanation_pt)}</div>` : ''}
          ${fb.explanation_en ? `<div class="fb-line fb-why-en">🇺🇸 <strong>In English:</strong> ${escapeHtml(fb.explanation_en)}</div>` : ''}
          ${fb.pronunciation_tip ? `<div class="fb-line fb-pron">🗣️ <strong>Pronúncia:</strong> ${escapeHtml(fb.pronunciation_tip)}</div>` : ''}
        </div>
      ` : '';

      const ex = s.expression;
      const isValidExpr = ex?.phrase && !/placeholder|_/i.test(ex.phrase) && (ex.meaning_pt || ex.example);
      const isSaved = isValidExpr && state.profile.vocab.some((v) => v.phrase.toLowerCase() === ex.phrase.toLowerCase());
      const expressionHtml = isValidExpr ? `
        <div class="expression-card">
          <div class="expression-top">
            <span class="expression-phrase">🧠 ${escapeHtml(ex.phrase)}</span>
            <div class="expression-actions">
              <button class="chip-btn" data-speak-expr="${escapeAttr(ex.example || ex.phrase)}">🔊 Exemplo</button>
              <button class="chip-btn" data-save-expr="${msg.id}">${isSaved ? '⭐ Salvo' : '☆ Salvar'}</button>
            </div>
          </div>
          ${ex.meaning_pt ? `<div style="color:var(--text-muted)">🇧🇷 ${escapeHtml(ex.meaning_pt)}</div>` : ''}
          ${ex.example ? `<div style="font-style:italic;color:#e2e8f0">🇺🇸 "${escapeHtml(ex.example)}"</div>` : ''}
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
                <button class="chip-btn" data-slow-id="${msg.id}" title="Ouvir mais devagar (0.78x)">🐢 Devagar</button>
              </div>
              <button class="chip-btn" data-toggle-blur="${msg.id}">
                ${state.settings.listeningMode ? '👁️ Mostrar texto' : '🙈 Ocultar texto'}
              </button>
            </div>
            ${transcriptHtml}
            <div class="spoken-english ${blurredClass}" data-english-id="${msg.id}" title="Clique para mostrar/ocultar">${escapeHtml(s.spoken_english || '')}</div>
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
    const lastAssistant = [...state.messages].reverse().find((m) => m.role === 'assistant');
    const mode = lastAssistant?.structured?.expected_mode || 'either';
    const text = lastAssistant?.structured?.prompt_instruction ||
      'Escolha um modo de aula ao lado ou comece falando/escrevendo em inglês!';

    el.missionBanner.className = `mission-banner mode-${mode}`;
    el.missionIcon.textContent = mode === 'voice' ? '🎤' : mode === 'text' ? '✍️' : '💬';
    el.missionText.textContent = text;

    el.micBtn.classList.toggle('pulse', mode === 'voice');
    el.composerBar.classList.toggle('highlight-write', mode === 'text');
    el.textInput.placeholder =
      mode === 'voice'
        ? 'Teacher Alex pediu VOZ! Clique no 🎤 (ou escreva se preferir)...'
        : mode === 'text'
          ? 'Teacher Alex pediu ESCRITA! Digite sua resposta em inglês aqui...'
          : 'Escreva em inglês ou clique no 🎤 para responder falando...';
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
     Export Markdown Summary for Drive Notebook
     ========================================================================== */
  function exportMarkdownSummary() {
    const today = new Date().toLocaleDateString('pt-BR');
    const recentVocab = state.profile.vocab.slice(0, 10)
      .map((v) => `- **${v.phrase}** — ${v.meaning_pt} (*"${v.example}"*)`)
      .join('\n') || '- *(nenhuma expressão salva ainda)*';
    const recentMistakes = state.profile.mistakes.slice(0, 10)
      .map((m) => `- ❌ "${m.wrong}" → ✅ **${m.right}**${m.rightPt ? ` (*${m.rightPt}*)` : ''} — 💡 ${m.why}${m.whyEn ? ` | 🇺🇸 *${m.whyEn}*` : ''}`)
      .join('\n') || '- *(nenhuma correção registrada ainda)*';

    const md = `### Aula — ${state.sessionTitle} (${today})
- **Nível CEFR atual:** ${state.profile.level}
- **Prática acumulada:** ${state.profile.voiceTurns} turnos por voz | ${state.profile.textTurns} turnos escritos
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
    a.download = `Resumo_Aula_Ingles_${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('📋 Resumo copiado e baixado (.md) — pronto para colar no seu Caderno de Progresso!');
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
    showToast._t = setTimeout(() => el.toast.classList.add('hidden'), 3200);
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
    // Mobile sidebar
    el.menuBtn.addEventListener('click', openMobileSidebar);
    el.closeSidebarBtn.addEventListener('click', closeMobileSidebar);
    el.sidebarBackdrop.addEventListener('click', closeMobileSidebar);

    // Lesson mode buttons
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

    // Notebook tabs & actions
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeTab = btn.dataset.tab;
        renderNotebook();
      });
    });

    el.notebookList.addEventListener('click', (e) => {
      const speakIdx = e.target.closest('[data-speak-vocab]')?.dataset.speakVocab;
      if (speakIdx !== undefined) {
        const item = state.profile.vocab[Number(speakIdx)];
        if (item) speakText(item.example || item.phrase);
        return;
      }
      const delVocab = e.target.closest('[data-del-vocab]')?.dataset.delVocab;
      if (delVocab !== undefined) {
        state.profile.vocab.splice(Number(delVocab), 1);
        saveState();
        renderHeaderAndStats();
        renderNotebook();
        return;
      }
      const speakMistake = e.target.closest('[data-speak-mistake]')?.dataset.speakMistake;
      if (speakMistake !== undefined) {
        const m = state.profile.mistakes[Number(speakMistake)];
        if (m?.right) speakText(m.right);
        return;
      }
      const delMistake = e.target.closest('[data-del-mistake]')?.dataset.delMistake;
      if (delMistake !== undefined) {
        state.profile.mistakes.splice(Number(delMistake), 1);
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
      state.messages = [];
      state.apiHistory = [];
      state.expectedMode = 'either';
      saveState();
      renderAll();
      closeMobileSidebar();
    });
    $('openSettingsBtn').addEventListener('click', openSettingsModal);
    $('topSettingsBtn').addEventListener('click', openSettingsModal);

    // Chat delegation (play, slow, blur toggle, save expression, retry)
    el.chatFeed.addEventListener('click', (e) => {
      const retryBtn = e.target.closest('[data-retry-last]');
      if (retryBtn && lastFailedRequest && !isBusy) {
        const errId = retryBtn.dataset.retryLast;
        state.messages = state.messages.filter((m) => m.id !== errId);
        const req = lastFailedRequest;
        renderAll();
        requestAssistantTurn(req.userParts, req.summaryText);
        return;
      }

      const switchFlashBtn = e.target.closest('[data-switch-flash]');
      if (switchFlashBtn && lastFailedRequest && !isBusy) {
        const errId = switchFlashBtn.dataset.switchFlash;
        state.settings.chatModel = 'gemini-2.5-flash';
        state.messages = state.messages.filter((m) => m.id !== errId);
        saveState();
        const req = lastFailedRequest;
        renderAll();
        showToast('⚡ Modelo alterado para gemini-2.5-flash!');
        requestAssistantTurn(req.userParts, req.summaryText);
        return;
      }

      const playBtn = e.target.closest('[data-play-id]');
      if (playBtn) {
        const msg = state.messages.find((m) => m.id === playBtn.dataset.playId);
        if (msg?.structured?.spoken_english) {
          speakText(msg.structured.spoken_english, msg.id, playBtn);
        }
        return;
      }

      const slowBtn = e.target.closest('[data-slow-id]');
      if (slowBtn) {
        const msg = state.messages.find((m) => m.id === slowBtn.dataset.slowId);
        if (msg?.structured?.spoken_english) {
          speakText(msg.structured.spoken_english, msg.id, null, 0.76);
        }
        return;
      }

      const blurBtn = e.target.closest('[data-toggle-blur]');
      if (blurBtn) {
        const id = blurBtn.dataset.toggleBlur;
        const txt = el.chatFeed.querySelector(`[data-english-id="${id}"]`);
        const ptTxt = el.chatFeed.querySelector(`[data-pt-id="${id}"]`);
        if (txt) {
          const isNowBlurred = txt.classList.toggle('blurred');
          if (ptTxt) ptTxt.classList.toggle('blurred', isNowBlurred);
          blurBtn.textContent = isNowBlurred ? '👁️ Mostrar texto' : '🙈 Ocultar texto';
        }
        return;
      }

      const blurredBlock = e.target.closest('[data-english-id].blurred, [data-pt-id].blurred');
      if (blurredBlock) {
        const id = blurredBlock.dataset.englishId || blurredBlock.dataset.ptId;
        el.chatFeed.querySelector(`[data-english-id="${id}"]`)?.classList.remove('blurred');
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
        const msg = state.messages.find((m) => m.id === saveExprBtn.dataset.saveExpr);
        const ex = msg?.structured?.expression;
        if (ex?.phrase) {
          const exists = state.profile.vocab.some((v) => v.phrase.toLowerCase() === ex.phrase.toLowerCase());
          if (!exists) {
            state.profile.vocab.unshift({
              phrase: ex.phrase,
              meaning_pt: ex.meaning_pt || '',
              example: ex.example || '',
              addedAt: new Date().toISOString()
            });
            saveState();
            renderHeaderAndStats();
            renderNotebook();
            saveExprBtn.textContent = '⭐ Salvo';
            showToast(`"${ex.phrase}" salvo no seu Vocabulário!`);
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

    // Settings modal events
    $('closeSettingsBtn').addEventListener('click', () => el.settingsModal.classList.add('hidden'));
    el.toggleKeyVisBtn.addEventListener('click', () => {
      el.apiKeyInput.type = el.apiKeyInput.type === 'password' ? 'text' : 'password';
    });
    el.ttsEngineSelect.addEventListener('change', syncVoiceEngineGroups);
    el.testApiBtn.addEventListener('click', testAndDetectModels);
    el.testVoiceBtn.addEventListener('click', () => {
      state.settings.browserVoiceUri = el.browserVoiceSelect.value;
      speakWithBrowser('Hey! I am Teacher Alex. Let us practice real everyday English together!', null, state.settings.playbackRate);
    });
    el.useDemoBtn.addEventListener('click', () => {
      state.settings.demoMode = true;
      saveState();
      el.settingsModal.classList.add('hidden');
      renderAll();
      showToast('✨ Modo Demo ativado! Teste falar e escrever com o Teacher Alex.');
    });
    el.saveSettingsBtn.addEventListener('click', () => {
      const key = el.apiKeyInput.value.trim();
      state.settings.apiKey = key;
      if (key.length > 10) state.settings.demoMode = false;
      state.settings.chatModel = el.chatModelSelect.value;
      state.settings.correctionMode = el.correctionModeSelect.value;
      state.settings.ttsEngine = el.ttsEngineSelect.value;
      state.settings.browserVoiceUri = el.browserVoiceSelect.value;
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
      clone.settings.apiKey = ''; // never export API key in plaintext backups
      const blob = new Blob([JSON.stringify(clone, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `teacher-alex-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Backup JSON baixado (sem incluir sua API key por segurança).');
    });

    $('importJsonInput').addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const parsed = JSON.parse(await file.text());
        const existingKey = state.settings.apiKey;
        state = {
          ...structuredClone(DEFAULT_STATE),
          ...parsed,
          settings: { ...DEFAULT_STATE.settings, ...(parsed.settings || {}), apiKey: existingKey }
        };
        saveState();
        renderAll();
        showToast('✅ Backup restaurado com sucesso!');
      } catch {
        showToast('❌ Arquivo JSON inválido.');
      }
      e.target.value = '';
    });

    $('resetAllBtn').addEventListener('click', () => {
      if (!confirm('Apagar histórico, vocabulário e erros salvos? (Sua API key será mantida)')) return;
      const key = state.settings.apiKey;
      state = structuredClone(DEFAULT_STATE);
      state.settings.apiKey = key;
      saveState();
      renderAll();
      el.settingsModal.classList.add('hidden');
      showToast('Histórico limpo!');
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

    // Prompt setup on first visit if neither API key nor Demo Mode is active
    if (!state.settings.apiKey && !state.settings.demoMode) {
      setTimeout(openSettingsModal, 350);
    }
  }

  init();
})();
