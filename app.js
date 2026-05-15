/**
 * APRENDER JUNTOS — app.js
 * Módulos: Inicialização · Autenticação · Feed Principal
 *
 * Responsabilidades:
 *  1. Injetar dados iniciais (mock) no localStorage — primeiro acesso (RF10)
 *  2. Verificar sessão ativa e exibir a tela correta (RF02)
 *  3. Gerenciar formulário de login (RF02)
 *  4. Gerenciar formulário de cadastro (RF01)
 *  5. Formatar campo de telefone em tempo real
 *  6. Controlar alternância das abas Login / Criar Conta
 *  7. Renderizar Feed: boas-vindas, header com nome do usuário (RF04)
 *  8. Buscar vídeos na API do YouTube de forma assíncrona (RF03 · RNF04)
 *  9. Renderizar cards de vídeo com animação escalonada (RF04)
 * 10. Logout — limpa sessão e retorna à tela de auth
 * 11. openVideoPlayer — stub para o Passo 3
 */

"use strict";

/* ============================================================
   🎬 GUIA RÁPIDO: COMO ALTERAR VÍDEOS DO YOUTUBE
   ============================================================
   
   Este arquivo gerencia todo o conteúdo de vídeos educativos.
   Existem 3 formas principais de carregar vídeos:
   
   1️⃣  BUSCAS AUTOMÁTICAS (FEED_QUERIES - linha ~601)
       • Edite os termos de busca para obter novos vídeos
       • A API do YouTube retorna resultados automaticamente
       • Útil para descobrir conteúdo dinamicamente
   
   2️⃣  VÍDEOS FIXOS (renderMockVideos() - linha ~906)
       • Use quando a API key não está configurada
       • Adicione videoIds específicos do YouTube manualmente
       • Ideal para testes ou conteúdo garantido
   
   3️⃣  TÓPICOS NORTEADORES (PINNED_TOPICS - linha ~1074)
       • Comentário fixado que aparece em cada vídeo
       • Vinculado à categoria/badge do vídeo
       • Incentiva interação com a comunidade
   
   📝 FORMATO DO VIDEO_ID:
       URL: https://www.youtube.com/watch?v=dQw4w9WgXcQ
       ID:  dQw4w9WgXcQ (extrair após 'v=')
   
   🖼️  FORMATO DA THUMBNAIL:
       https://img.youtube.com/vi/{VIDEO_ID}/hqdefault.jpg
   
   ✅ Alterações são seguras! A estrutura está preparada para
      qualquer videoId do YouTube sem quebrar funcionalidade.
   
   ============================================================ */

"use strict";

/* ============================================================
   CONSTANTES — chaves do localStorage
   Prefixo "lt_" de "letramento" para evitar colisões.
   ============================================================ */
const KEYS = {
  INITIALIZED: "lt_initialized",
  USERS: "lt_users",
  SESSION: "lt_session",
  COMMENTS: "lt_comments",
  LEARNING_TRAIL: "lt_learning_trail",
};

/* ============================================================
   MOCK DATA
   Injetado UMA ÚNICA VEZ no primeiro acesso (RF10).
   Inclui:
   - Dois usuários fictícios para simular comunidade
   - Tópicos norteadores fixados (isPinned: true) para 5 vídeos
   - Comentários simulados com curtidas e respostas
   ============================================================ */
const MOCK_DATA = {
  users: [
    {
      id: "user-mock-001",
      phone: "11999990001",
      name: "Dona Maria",
      createdAt: "2025-01-10T10:00:00.000Z",
    },
    {
      id: "user-mock-002",
      phone: "11999990002",
      name: "Seu Antônio",
      createdAt: "2025-01-12T14:30:00.000Z",
    },
  ],

  /**
   * Comentários simulados por vídeo.
   *
   * Estrutura de cada objeto:
   *   id        — UUID único do comentário
   *   videoId   — ID do vídeo no YouTube ao qual pertence
   *   userId    — ID do autor. "system" = tópico norteador (RF09)
   *   parentId  — null = comentário raiz; string = resposta a outro comentário
   *   isPinned  — true somente no tópico norteador (RNF07)
   *   text      — conteúdo do comentário
   *   likes     — array de userIds que curtiram (RF07)
   *   createdAt — ISO 8601
   *
   * Os videoIds abaixo são os IDs reais de vídeos educativos
   * públicos sobre os temas do projeto. Serão substituídos
   * pelos resultados reais da API do YouTube na próxima etapa.
   */
  comments: [
    /* ────────────────────────────────────────────
       VÍDEO 1 · Tema: Como usar o WhatsApp
    ──────────────────────────────────────────── */
    {
      id: "cmt-v1-pinned",
      videoId: "VIDEO_WHATSAPP_ID",
      userId: "system",
      parentId: null,
      isPinned: true,
      text: "📌 Tópico da semana: Antes de existir o WhatsApp, como você combinava encontros e mandava notícias para quem morava longe? Conte para a gente — sua história é parte da nossa história! 💛",
      likes: [],
      createdAt: "2025-01-10T08:00:00.000Z",
    },
    {
      id: "cmt-v1-001",
      videoId: "VIDEO_WHATSAPP_ID",
      userId: "user-mock-001",
      parentId: null,
      isPinned: false,
      text: "Que vídeo bem explicado! Eu não sabia que dava para mandar áudio pelo WhatsApp. Aprendi hoje!",
      likes: ["user-mock-002"],
      createdAt: "2025-01-10T10:15:00.000Z",
    },
    {
      id: "cmt-v1-002",
      videoId: "VIDEO_WHATSAPP_ID",
      userId: "user-mock-002",
      parentId: null,
      isPinned: false,
      text: "Antes do WhatsApp eu mandava cartas para minha irmã que morava em Minas. Às vezes demorava duas semanas para a resposta chegar. Hoje falo com ela todo dia, é uma bênção!",
      likes: ["user-mock-001"],
      createdAt: "2025-01-10T11:00:00.000Z",
    },
    {
      id: "cmt-v1-003",
      videoId: "VIDEO_WHATSAPP_ID",
      userId: "user-mock-001",
      parentId: "cmt-v1-002",
      isPinned: false,
      text: "Que lindo, Seu Antônio! Carta cheirando a perfume da irmã devia ser muito especial 😊",
      likes: [],
      createdAt: "2025-01-10T11:30:00.000Z",
    },

    /* ────────────────────────────────────────────
       VÍDEO 2 · Tema: O que é o PIX e como usar
    ──────────────────────────────────────────── */
    {
      id: "cmt-v2-pinned",
      videoId: "VIDEO_PIX_ID",
      userId: "system",
      parentId: null,
      isPinned: true,
      text: "📌 Tópico da semana: O PIX mudou a forma de pagar. Mas você lembra como era pagar as contas antigamente? Ia pessoalmente ao banco, usava cheque, ou tinha outro jeito? Conta pra gente essa lembrança! 🏦",
      likes: [],
      createdAt: "2025-01-11T08:00:00.000Z",
    },
    {
      id: "cmt-v2-001",
      videoId: "VIDEO_PIX_ID",
      userId: "user-mock-002",
      parentId: null,
      isPinned: false,
      text: 'Eu pagava tudo com cheque. Tinha um talão sempre na carteira. Meu pai dizia que cheque era "dinheiro do futuro". Hoje em dia só uso o PIX, muito mais fácil!',
      likes: ["user-mock-001"],
      createdAt: "2025-01-11T09:00:00.000Z",
    },
    {
      id: "cmt-v2-002",
      videoId: "VIDEO_PIX_ID",
      userId: "user-mock-001",
      parentId: null,
      isPinned: false,
      text: "Minha dúvida: o PIX é seguro? Tenho medo de cair em golpe.",
      likes: [],
      createdAt: "2025-01-11T10:00:00.000Z",
    },
    {
      id: "cmt-v2-003",
      videoId: "VIDEO_PIX_ID",
      userId: "user-mock-002",
      parentId: "cmt-v2-002",
      isPinned: false,
      text: "Dona Maria, é seguro sim quando você usa o aplicativo oficial do seu banco. O vídeo explica isso bem no finalzinho, vale rever!",
      likes: ["user-mock-001"],
      createdAt: "2025-01-11T10:30:00.000Z",
    },

    /* ────────────────────────────────────────────
       VÍDEO 3 · Tema: Como se proteger de golpes no celular
    ──────────────────────────────────────────── */
    {
      id: "cmt-v3-pinned",
      videoId: "VIDEO_GOLPES_ID",
      userId: "system",
      parentId: null,
      isPinned: true,
      text: "📌 Tópico da semana: Golpistas de hoje mandam mensagem pelo celular. E antes? Você ou alguém que conhece já quase caiu num golpe à moda antiga — como o golpe do bilhete premiado ou do conto do vigário? A sabedoria de quem viveu muito pode ajudar a proteger todo mundo! 🛡️",
      likes: [],
      createdAt: "2025-01-12T08:00:00.000Z",
    },
    {
      id: "cmt-v3-001",
      videoId: "VIDEO_GOLPES_ID",
      userId: "user-mock-001",
      parentId: null,
      isPinned: false,
      text: "Meu vizinho quase caiu num golpe do WhatsApp clonado. O filho dele ligou a tempo. Esse vídeo deveria ser mostrado para todo mundo!",
      likes: ["user-mock-002"],
      createdAt: "2025-01-12T09:00:00.000Z",
    },
    {
      id: "cmt-v3-002",
      videoId: "VIDEO_GOLPES_ID",
      userId: "user-mock-002",
      parentId: null,
      isPinned: false,
      text: "Minha dica: sempre que chegar mensagem pedindo dinheiro, mesmo parecendo filho ou neto, LIGUE para a pessoa antes de fazer qualquer coisa. É o conselho de ouro!",
      likes: ["user-mock-001"],
      createdAt: "2025-01-12T10:00:00.000Z",
    },
  ],
};

/* ============================================================
   FUNÇÕES UTILITÁRIAS
   ============================================================ */

/**
 * Lê um item do localStorage e faz o parse de JSON.
 * Retorna null em caso de erro ou ausência.
 */
function lsGet(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/**
 * Serializa um valor para JSON e salva no localStorage.
 */
function lsSet(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

/**
 * Gera um ID único simples baseado em timestamp + random.
 * Suficiente para uso client-side sem backend.
 */
function generateId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Remove tudo que não for dígito de uma string.
 * Usado para normalizar telefones antes de salvar/comparar.
 */
function sanitizePhone(value) {
  return value.replace(/\D/g, "");
}

/**
 * Formata uma string de dígitos como telefone brasileiro.
 * Suporta celular (11 dígitos) e fixo (10 dígitos).
 * Ex: "11999990001" → "(11) 99999-0001"
 */
function formatPhone(digits) {
  const d = digits.slice(0, 11);
  if (d.length <= 2) return `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10)
    return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

/* ============================================================
   INICIALIZAÇÃO — Mock Data (RF10)
   Roda apenas no primeiro acesso ao site.
   ============================================================ */
function initializeMockData() {
  if (lsGet(KEYS.INITIALIZED)) return; // já inicializado — não faz nada

  // Injeta usuários simulados
  lsSet(KEYS.USERS, MOCK_DATA.users);

  // Injeta comentários e tópicos norteadores
  lsSet(KEYS.COMMENTS, MOCK_DATA.comments);

  // Inicia trilha de aprendizagem vazia
  lsSet(KEYS.LEARNING_TRAIL, []);

  // Garante que não há sessão ativa
  lsSet(KEYS.SESSION, { userId: null, loginAt: null });

  // Marca como inicializado para nunca mais sobrescrever os dados
  lsSet(KEYS.INITIALIZED, true);

  console.info("[Aprender Juntos] Mock data injetado com sucesso.");
}

/* ============================================================
   ROTEAMENTO DE TELAS
   Controla qual "página" (div) está visível.
   ============================================================ */
function showPage(pageId) {
  const pages = ["auth-page", "feed-page", "player-page"];
  pages.forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (id === pageId) {
      el.classList.remove("page-hidden");
      el.removeAttribute("aria-hidden");
    } else {
      el.classList.add("page-hidden");
      el.setAttribute("aria-hidden", "true");
    }
  });

  // Inicializa o feed toda vez que ele se torna visível
  if (pageId === "feed-page") {
    initFeed();
  }
}

/**
 * Verifica se há sessão ativa ao carregar a página.
 * Se sim, redireciona direto para o feed.
 */
function checkSession() {
  const session = lsGet(KEYS.SESSION);
  if (session?.userId) {
    showPage("feed-page");
  } else {
    showPage("auth-page");
  }
}

/* ============================================================
   ALTERNÂNCIA DE ABAS (Login / Criar Conta)
   Função global chamada pelo onclick no HTML.
   ============================================================ */
function switchTab(tab) {
  const tabs = {
    login: { btn: "tab-login", panel: "panel-login" },
    register: { btn: "tab-register", panel: "panel-register" },
  };

  Object.entries(tabs).forEach(([key, { btn, panel }]) => {
    const isActive = key === tab;
    const btnEl = document.getElementById(btn);
    const panelEl = document.getElementById(panel);

    // Atualiza aba
    btnEl.classList.toggle("auth-tab--active", isActive);
    btnEl.setAttribute("aria-selected", String(isActive));

    // Mostra/esconde painel
    panelEl.classList.toggle("auth-panel--hidden", !isActive);
    if (isActive) {
      panelEl.removeAttribute("hidden");
    } else {
      panelEl.setAttribute("hidden", "");
    }
  });

  // Limpa erros e foca o primeiro campo da aba ativada
  clearError(tab === "login" ? "login-error" : "register-error");
  const firstInput = document.querySelector(`#panel-${tab} .form-input`);
  firstInput?.focus();
}

/* ============================================================
   FEEDBACK DE ERRO E ESTADO DO BOTÃO
   ============================================================ */
function showError(errorId, wrapperId, message) {
  const errorEl = document.getElementById(errorId);
  const wrapperEl = document.getElementById(wrapperId);

  errorEl.textContent = message;
  errorEl.removeAttribute("hidden");

  if (wrapperEl) wrapperEl.classList.add("has-error");
}

function clearError(errorId, wrapperId) {
  const errorEl = document.getElementById(errorId);
  if (errorEl) {
    errorEl.textContent = "";
    errorEl.setAttribute("hidden", "");
  }
  if (wrapperId) {
    document.getElementById(wrapperId)?.classList.remove("has-error");
  }
}

function setButtonLoading(btnId, isLoading) {
  const btn = document.getElementById(btnId);
  const text = btn.querySelector(".btn-text");
  const loader = btn.querySelector(".btn-loader");

  btn.disabled = isLoading;
  if (isLoading) {
    text.style.opacity = "0.5";
    loader.removeAttribute("hidden");
  } else {
    text.style.opacity = "1";
    loader.setAttribute("hidden", "");
  }
}

/* ============================================================
   LÓGICA DE LOGIN (RF02)
   Busca o telefone digitado no array de usuários do localStorage.
   ============================================================ */
async function handleLogin(event) {
  event.preventDefault();

  const phone = document.getElementById("login-phone").value;
  clearError("login-error", null);

  // Validação: campo vazio
  if (!phone.trim()) {
    showError(
      "login-error",
      "login-phone",
      "Por favor, digite seu número de telefone para entrar."
    );
    document.getElementById("login-phone").focus();
    return;
  }

  const digits = sanitizePhone(phone);

  // Validação: mínimo de 10 dígitos (fixo) ou 11 (celular)
  if (digits.length < 10) {
    showError(
      "login-error",
      "login-phone",
      "Número de telefone incompleto. Verifique e tente de novo."
    );
    document.getElementById("login-phone").focus();
    return;
  }

  setButtonLoading("btn-login", true);

  // Simula um pequeno delay de "verificação" para melhor UX
  await delay(600);

  const users = lsGet(KEYS.USERS) || [];
  const found = users.find((u) => u.phone === digits);

  if (!found) {
    setButtonLoading("btn-login", false);
    showError(
      "login-error",
      "login-phone",
      "Não encontramos esse número. Verifique se digitou certo ou crie uma conta nova."
    );
    document.getElementById("login-phone").focus();
    return;
  }

  // Salva a sessão ativa
  lsSet(KEYS.SESSION, {
    userId: found.id,
    loginAt: new Date().toISOString(),
  });

  // Navega para o feed
  setButtonLoading("btn-login", false);
  showPage("feed-page");
}

/* ============================================================
   LÓGICA DE CADASTRO (RF01)
   Cria um novo usuário se o telefone ainda não estiver cadastrado.
   ============================================================ */
async function handleRegister(event) {
  event.preventDefault();

  const nameInput = document.getElementById("register-name");
  const phoneInput = document.getElementById("register-phone");
  clearError("register-error", null);

  const name = nameInput.value.trim();
  const digits = sanitizePhone(phoneInput.value);

  // Validação: nome obrigatório
  if (!name) {
    showError(
      "register-error",
      null,
      "Por favor, nos diga como gostaria de ser chamado(a)."
    );
    nameInput.focus();
    return;
  }

  // Validação: telefone
  if (digits.length < 10) {
    showError(
      "register-error",
      null,
      "Número de telefone incompleto. Verifique e tente de novo."
    );
    phoneInput.focus();
    return;
  }

  setButtonLoading("btn-register", true);
  await delay(600);

  const users = lsGet(KEYS.USERS) || [];

  // Verifica se o telefone já está cadastrado
  const exists = users.find((u) => u.phone === digits);
  if (exists) {
    setButtonLoading("btn-register", false);
    showError(
      "register-error",
      null,
      `Esse número já tem uma conta com o nome "${exists.name}". Tente entrar na aba "Entrar".`
    );
    phoneInput.focus();
    return;
  }

  // Cria o novo usuário
  const newUser = {
    id: generateId(),
    phone: digits,
    name: name,
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);
  lsSet(KEYS.USERS, users);

  // Cria a sessão imediatamente após o cadastro
  lsSet(KEYS.SESSION, {
    userId: newUser.id,
    loginAt: new Date().toISOString(),
  });

  // Navega para o feed
  setButtonLoading("btn-register", false);
  showPage("feed-page");
}

/* ============================================================
   FORMATAÇÃO DE TELEFONE EM TEMPO REAL
   Aplicada a todos os inputs de telefone da página.
   ============================================================ */
function attachPhoneMask(inputId) {
  const input = document.getElementById(inputId);
  if (!input) return;

  input.addEventListener("input", () => {
    const digits = sanitizePhone(input.value);
    input.value = formatPhone(digits);
  });

  // Permite apenas dígitos via teclado (exceto teclas de controle)
  input.addEventListener("keydown", (e) => {
    const allowed = [
      "Backspace",
      "Delete",
      "ArrowLeft",
      "ArrowRight",
      "Tab",
      "Home",
      "End",
    ];
    if (!allowed.includes(e.key) && !/^\d$/.test(e.key)) {
      e.preventDefault();
    }
  });
}

/* ============================================================
   UTILITÁRIO: delay não-bloqueante
   ============================================================ */
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/* ============================================================
   ██████████████████████████████████████████████████████
   PASSO 2 — FEED PRINCIPAL E INTEGRAÇÃO YOUTUBE (RF03·RF04)
   ██████████████████████████████████████████████████████
   ============================================================ */

/**
 * 🔑 CHAVE DA API DO YOUTUBE (RF03)
 *
 * IMPORTANTE: Esta chave permite buscas automáticas na API do YouTube.
 *
 * 📋 PARA HABILITAR BUSCAS AUTOMÁTICAS:
 *    1. Acesse: https://console.cloud.google.com
 *    2. Crie um novo projeto (ou use um existente)
 *    3. Ative a API: YouTube Data API v3
 *    4. Crie uma chave de API (API Key) em "Credenciais"
 *    5. Restrinja a chave a "Aplicações de navegador da web"
 *    6. Copie a chave e substitua a string abaixo
 *
 * ⚠️  SEGURANÇA:
 *    • NUNCA commite esta chave em repositórios públicos
 *    • Para produção, use variáveis de ambiente ou um proxy server
 *    • Se a chave vazar, desative-a e crie uma nova
 *
 * 💡 DICA: Se deixar como "SUA_CHAVE_AQUI", o site usará
 *    vídeos de demonstração (mocks) da função renderMockVideos()
 *    Perfeito para testes locais!
 */
const YOUTUBE_API_KEY = "SUA_CHAVE_AQUI";

/**
 * BASE URL da YouTube Data API v3.
 * Endpoint: search.list — busca vídeos por palavra-chave.
 */
const YOUTUBE_API_BASE = "https://www.googleapis.com/youtube/v3/search";

/**
 * 📚 CONSULTAS DE BUSCA DO FEED (RF03)
 *
 * Define todos os termos de busca automática da API do YouTube.
 * Cada entrada controla:
 *   query   — termo de busca enviado à API do YouTube
 *   section — seção do feed ("recommended" ou "trending")
 *   badge   — etiqueta exibida sobre cada thumbnail do card
 *   max     — máximo de resultados retornados pela API
 *
 * 🎯 COMO ALTERAR:
 *    Edite o campo "query" com novos termos de busca.
 *    A API retornará vídeos correspondentes automaticamente.
 *    Exemplo: query: "aprenda Excel online grátis"
 *
 * 🏷️  BADGES DISPONÍVEIS:
 *    Use qualquer nome que faça sentido para sua categoria.
 *    O badge aparecerá sobre o card do vídeo.
 *    Exemplos: "PIX", "Segurança", "WhatsApp", "Celular", "Banco"
 *
 * 📍 SEÇÕES:
 *    • "recommended" = Seção principal (3 cards)
 *    • "trending" = Carrossel lateral (6 cards + scroll)
 *
 * 💡 DICA: A separação entre sections cria curadoria editorial
 *    diferenciada mesmo sem um backend.
 */
const FEED_QUERIES = [
  // ═══════════════════════════════════════════════════════════
  // 🔍 BLOCO 1: Seção "Recomendados" - PIX
  // Edite "query" para buscar novos vídeos sobre PIX
  // ═══════════════════════════════════════════════════════════
  {
    query: "como usar o PIX tutorial passo a passo",
    section: "recommended",
    badge: "PIX",
    max: 3,
  },

  // ═══════════════════════════════════════════════════════════
  // 🔍 BLOCO 2: Seção "Recomendados" - Segurança
  // Edite "query" para buscar novos vídeos sobre segurança
  // ═══════════════════════════════════════════════════════════
  {
    query: "como evitar golpes WhatsApp idosos segurança",
    section: "recommended",
    badge: "Segurança",
    max: 3,
  },

  // ═══════════════════════════════════════════════════════════
  // 🔍 BLOCO 3: Seção "Em Alta" - Celular
  // Edite "query" para buscar novos vídeos sobre celular
  // ═══════════════════════════════════════════════════════════
  {
    query: "como salvar contatos no celular Android tutorial",
    section: "trending",
    badge: "Celular",
    max: 3,
  },

  // ═══════════════════════════════════════════════════════════
  // 🔍 BLOCO 4: Seção "Em Alta" - WhatsApp
  // Edite "query" para buscar novos vídeos sobre WhatsApp
  // ═══════════════════════════════════════════════════════════
  {
    query: "como usar WhatsApp chamada de vídeo tutorial fácil",
    section: "trending",
    badge: "WhatsApp",
    max: 3,
  },
];

/**
 * Cache de vídeos em memória.
 * Evita re-fetch durante a mesma sessão de navegação (RNF04).
 * Estrutura: { recommended: [...], trending: [...] }
 */
const videoCache = {
  recommended: [],
  trending: [],
};

/* ============================================================
   INTEGRAÇÃO COM A API DO YOUTUBE (RF03 · RNF04)
   ============================================================ */

/**
 * Busca vídeos para UMA query específica.
 * Usa fetch com async/await para não bloquear a UI (RNF04).
 *
 * @param {string} query   — Termo de busca
 * @param {number} maxResults — Limite de resultados
 * @returns {Promise<Array>} — Array de objetos de vídeo normalizados
 */
async function fetchYouTubeVideos(query, maxResults = 3) {
  // Constrói a URL com os parâmetros necessários
  const params = new URLSearchParams({
    part: "snippet",
    q: query,
    type: "video",
    maxResults: String(maxResults),
    // Prioriza vídeos em português do Brasil
    relevanceLanguage: "pt",
    regionCode: "BR",
    // Filtra apenas vídeos (não playlists ou canais)
    safeSearch: "strict",
    key: YOUTUBE_API_KEY,
  });

  const url = `${YOUTUBE_API_BASE}?${params.toString()}`;
  const response = await fetch(url);

  if (!response.ok) {
    // Lança um erro descritivo para ser tratado no chamador
    throw new Error(
      `YouTube API respondeu com status ${response.status}. ` +
        `Verifique se a YOUTUBE_API_KEY está configurada corretamente.`
    );
  }

  const data = await response.json();

  // Normaliza o retorno da API para o formato interno do app
  return (data.items || []).map((item) => ({
    videoId: item.id.videoId,
    title: item.snippet.title,
    channelTitle: item.snippet.channelTitle,
    description: item.snippet.description,
    publishedAt: item.snippet.publishedAt,
    // Preferência: thumbnail hqdefault (480×360) > mqdefault > default
    thumbnail:
      item.snippet.thumbnails?.high?.url ||
      item.snippet.thumbnails?.medium?.url ||
      item.snippet.thumbnails?.default?.url ||
      "",
  }));
}

/**
 * Orquestra todas as buscas do feed em paralelo (Promise.allSettled).
 * Usa allSettled em vez de all para que a falha de uma query
 * não cancele as demais — resiliência é essencial aqui.
 *
 * Popula videoCache.recommended e videoCache.trending.
 */
async function loadAllFeedVideos() {
  // Dispara todas as buscas ao mesmo tempo (RNF04)
  const promises = FEED_QUERIES.map((cfg) =>
    fetchYouTubeVideos(cfg.query, cfg.max).then((videos) => ({
      ...cfg,
      videos,
    }))
  );

  const results = await Promise.allSettled(promises);

  results.forEach((result) => {
    if (result.status === "fulfilled") {
      const { section, badge, videos } = result.value;
      // Anexa o badge a cada vídeo para uso na renderização
      const videosWithBadge = videos.map((v) => ({ ...v, badge }));
      videoCache[section].push(...videosWithBadge);
    } else {
      // Loga o erro mas continua — outras seções podem ter carregado
      console.warn("[Feed] Uma busca falhou:", result.reason?.message);
    }
  });
}

/* ============================================================
   RENDERIZAÇÃO DO FEED (RF04)
   ============================================================ */

/**
 * Ponto de entrada do feed.
 * Chamado por showPage('feed-page') após login/cadastro.
 *
 * Sequência:
 *  1. Preenche dados do usuário no header e boas-vindas
 *  2. Busca vídeos (com skeletons visíveis enquanto carrega)
 *  3. Renderiza os cards ou exibe erro amigável
 */
async function initFeed() {
  renderUserInfo();

  // Se a API key não foi configurada, exibe dados de demonstração
  if (!YOUTUBE_API_KEY || YOUTUBE_API_KEY === "SUA_CHAVE_AQUI") {
    console.warn(
      "[Feed] YOUTUBE_API_KEY não configurada. " +
        "Exibindo vídeos de demonstração (mock). " +
        "Substitua a constante YOUTUBE_API_KEY pelo valor real."
    );
    renderMockVideos();
    renderFavorites();
    return;
  }

  try {
    await loadAllFeedVideos();
    renderVideoGrid("grid-recommended", videoCache.recommended);
    renderVideoGrid("grid-trending", videoCache.trending);
    renderFavorites();
  } catch (err) {
    console.error("[Feed] Erro ao carregar vídeos:", err);
    renderSectionError("grid-recommended", "section-recommended");
    renderSectionError("grid-trending", "section-trending");
  }
}

/**
 * Preenche o chip do usuário no header e a saudação.
 * Lê a sessão ativa e busca o nome no array de usuários.
 */
function renderUserInfo() {
  const session = lsGet(KEYS.SESSION);
  if (!session?.userId) return;

  const users = lsGet(KEYS.USERS) || [];
  const user = users.find((u) => u.id === session.userId);
  if (!user) return;

  // Header: avatar com inicial + nome
  const avatarEl = document.getElementById("user-avatar-initial");
  const nameEl = document.getElementById("user-display-name");
  if (avatarEl) avatarEl.textContent = user.name.charAt(0).toUpperCase();
  if (nameEl) nameEl.textContent = user.name;

  // Boas-vindas: nome completo
  const welcomeEl = document.getElementById("welcome-name");
  if (welcomeEl) welcomeEl.textContent = user.name + "!";
}

/**
 * Renderiza um array de vídeos numa grade específica.
 * Aplica animação escalonada (animation-delay) em cada card.
 *
 * @param {string} gridId  — ID do elemento <div role="list">
 * @param {Array}  videos  — Array de objetos de vídeo normalizados
 */
function renderVideoGrid(gridId, videos) {
  const grid = document.getElementById(gridId);
  if (!grid) return;

  // Remove os skeletons
  grid.innerHTML = "";
  grid.setAttribute("aria-busy", "false");

  if (!videos || videos.length === 0) {
    grid.innerHTML = `
      <p style="color:var(--color-text-hint);font-size:var(--text-base);padding:var(--space-4) 0;">
        Nenhum vídeo encontrado por enquanto. Tente novamente mais tarde.
      </p>`;
    return;
  }

  videos.forEach((video, index) => {
    const card = createVideoCard(video, index);
    grid.appendChild(card);
  });

  // Após renderizar, inicializa os botões do carrossel se for a seção Em Alta
  if (gridId === "grid-trending") {
    // Escuta o scroll para atualizar botões em tempo real
    grid.addEventListener("scroll", updateCarouselButtons, { passive: true });
    // Estado inicial
    setTimeout(updateCarouselButtons, 100);
  }
}

/**
 * Cria e retorna um elemento <article> com o card de vídeo completo.
 * Inclui: thumbnail 16:9, badge, ícone de play, título, meta, botão.
 *
 * @param {Object} video  — Objeto de vídeo normalizado
 * @param {number} index  — Índice para calcular o animation-delay
 * @returns {HTMLElement}
 */
function createVideoCard(video, index) {
  const card = document.createElement("article");
  card.className = "video-card";
  card.setAttribute("role", "listitem");
  // Atraso escalonado: cada card entra 80ms após o anterior
  card.style.animationDelay = `${index * 80}ms`;

  // Formata a data de publicação de forma legível
  const publishDate = video.publishedAt
    ? formatPublishDate(video.publishedAt)
    : "";

  card.innerHTML = `
    <div class="video-card__thumb-wrapper">
      <img
        class="video-card__thumb"
        src="${escapeHtml(video.thumbnail)}"
        alt="Miniatura do vídeo: ${escapeHtml(video.title)}"
        loading="lazy"
        decoding="async"
        onerror="this.style.display='none'"
      />
      ${
        video.badge
          ? `<span class="video-card__badge" aria-label="Categoria: ${escapeHtml(
              video.badge
            )}">${escapeHtml(video.badge)}</span>`
          : ""
      }
      <div class="video-card__play-icon" aria-hidden="true">
        <div class="play-circle">&#9654;</div>
      </div>
    </div>

    <div class="video-card__body">
      <h3 class="video-card__title">${escapeHtml(video.title)}</h3>
      <div class="video-card__meta">
        <span class="video-card__meta-item">
          <span aria-hidden="true">&#127902;</span>
          ${escapeHtml(video.channelTitle)}
        </span>
        ${
          publishDate
            ? `
        <span class="video-card__meta-item">
          <span aria-hidden="true">&#128197;</span>
          ${publishDate}
        </span>`
            : ""
        }
      </div>
    </div>

    <div class="video-card__footer">
      <button
        class="btn-watch"
        onclick="openVideoPlayer('${escapeHtml(video.videoId)}')"
        aria-label="Assistir aula: ${escapeHtml(video.title)}"
      >
        <span class="btn-watch__icon" aria-hidden="true">&#9654;</span>
        <span>Assistir Aula</span>
      </button>
<button
        class="btn-favorite ${
          isFavorited(video.videoId) ? "btn-favorite--active" : ""
        }"
        data-fav-id="${escapeHtml(video.videoId)}"
        onclick="toggleFavorite('${escapeHtml(video.videoId)}')"
        aria-label="${
          isFavorited(video.videoId)
            ? "Remover dos favoritos"
            : "Adicionar aos favoritos"
        }"
        aria-pressed="${isFavorited(video.videoId)}"
        title="${
          isFavorited(video.videoId)
            ? "Remover dos favoritos"
            : "Favoritar este vídeo"
        }"
      >${isFavorited(video.videoId) ? "★" : "☆"}</button>
    </div>
  `;

  return card;
}

/**
 * 🎬 VÍDEOS DE DEMONSTRAÇÃO (Mocks)
 *
 * Renderiza vídeos fixos quando YOUTUBE_API_KEY = "SUA_CHAVE_AQUI"
 * (ou seja, a API key não foi configurada)
 *
 * 🎯 USE ESTE MODO PARA:
 *    ✓ Testes locais sem depender da API do YouTube
 *    ✓ Garantir conteúdo específico sempre disponível
 *    ✓ Desenvolver sem consumir quota da API
 *
 * 📝 COMO ADICIONAR UM NOVO VÍDEO:
 *    1. Copie o ID da URL: https://youtube.com/watch?v=dQw4w9WgXcQ
 *    2. Cole abaixo como novo objeto na array mockVideos
 *    3. Use este template:
 *
 *    {
 *      videoId: "dQw4w9WgXcQ",
 *      title: "Seu título aqui",
 *      channelTitle: "Nome do canal",
 *      publishedAt: "2026-04-22T10:00:00Z",
 *      thumbnail: "https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
 *      badge: "Sua categoria",
 *    },
 *
 * 🖼️  THUMBNAIL: A URL segue o padrão acima com o videoId
 * 📅 DATA: Use formato ISO 8601 (YYYY-MM-DDTHH:MM:SSZ)
 * 🏷️  BADGE: Pode ser qualquer nome de categoria
 *
 * ⚙️  DISTRIBUIÇÃO:
 *    • Primeiros 3 vídeos → Seção "Recomendados"
 *    • Próximos 6 vídeos → Seção "Em Alta" (carrossel)
 */
function renderMockVideos() {
  const mockVideos = [
    // ╔═══════════════════════════════════════════════════════════╗
    // ║        SEÇÃO "RECOMENDADOS" - Primeiros 3 vídeos        ║
    // ║  (Exibidos em grid 3x1 na seção principal do feed)       ║
    // ╚═══════════════════════════════════════════════════════════╝

    // 📍 VÍDEO 1.1: Recomendados - PIX
    // Para usar um vídeo diferente:
    // 1. Copie o videoId da URL: https://youtube.com/watch?v=SEU_ID
    // 2. Substitua todos os 3 campos (videoId, title, channelTitle)
    // 3. Atualize a thumbnail: https://img.youtube.com/vi/SEU_ID/hqdefault.jpg
    {
      videoId: "SWcB2W6uNAo",
      title:
        "Como usar o PIX de forma segura — Tutorial completo passo a passo",
      channelTitle: "Não Caia na Roubada",
      publishedAt: "2026-03-15T10:00:00Z",
      thumbnail: "https://img.youtube.com/vi/SWcB2W6uNAo/hqdefault.jpg",
      badge: "PIX",
    },

    // 📍 VÍDEO 1.2: Recomendados - Segurança
    // Para usar um vídeo diferente:
    // 1. Copie o videoId da URL: https://youtube.com/watch?v=SEU_ID
    // 2. Substitua todos os 3 campos (videoId, title, channelTitle)
    // 3. Atualize a thumbnail: https://img.youtube.com/vi/SEU_ID/hqdefault.jpg
    {
      videoId: "sdNMLVgU5R0",
      title: "Como identificar golpes pelo WhatsApp e se proteger",
      channelTitle: "Não Caia na Roubada",
      publishedAt: "2026-04-01T14:00:00Z",
      thumbnail: "https://img.youtube.com/vi/sdNMLVgU5R0/hqdefault.jpg",
      badge: "Segurança",
    },

    // 📍 VÍDEO 1.3: Recomendados - Celular
    // Para usar um vídeo diferente:
    // 1. Copie o videoId da URL: https://youtube.com/watch?v=SEU_ID
    // 2. Substitua todos os 3 campos (videoId, title, channelTitle)
    // 3. Atualize a thumbnail: https://img.youtube.com/vi/SEU_ID/hqdefault.jpg
    {
      videoId: "dbT2ifF4XiU",
      title: "Como salvar e organizar contatos no seu celular Android",
      channelTitle: "Jardel Bento",
      publishedAt: "2026-02-20T08:30:00Z",
      thumbnail: "https://img.youtube.com/vi/dbT2ifF4XiU/hqdefault.jpg",
      badge: "Celular",
    },

    // ╔═══════════════════════════════════════════════════════════╗
    // ║        SEÇÃO "EM ALTA" - Próximos 6 vídeos             ║
    // ║  (Exibidos em carrossel horizontal com scroll)           ║
    // ╚═══════════════════════════════════════════════════════════╝

    // 📍 VÍDEO 2.1: Em Alta - WhatsApp
    // Para usar um vídeo diferente:
    // 1. Copie o videoId da URL: https://youtube.com/watch?v=SEU_ID
    // 2. Substitua todos os 3 campos (videoId, title, channelTitle)
    // 3. Atualize a thumbnail: https://img.youtube.com/vi/SEU_ID/hqdefault.jpg
    {
      videoId: "iwGAwkfylkk",
      title: "Como fazer videochamada pelo WhatsApp — Tutorial fácil",
      channelTitle: "Simplificando Celular",
      publishedAt: "2026-05-10T16:00:00Z",
      thumbnail: "https://img.youtube.com/vi/iwGAwkfylkk/hqdefault.jpg",
      badge: "WhatsApp",
    },

    // 📍 VÍDEO 2.2: Em Alta - Celular
    // Para usar um vídeo diferente:
    // 1. Copie o videoId da URL: https://youtube.com/watch?v=SEU_ID
    // 2. Substitua todos os 3 campos (videoId, title, channelTitle)
    // 3. Atualize a thumbnail: https://img.youtube.com/vi/SEU_ID/hqdefault.jpg
    {
      videoId: "dOlH06gPGoM",
      title: "Como instalar e atualizar aplicativos na Google Play Store",
      channelTitle: "Memória Rã",
      publishedAt: "2025-06-05T12:00:00Z",
      thumbnail: "https://img.youtube.com/vi/dOlH06gPGoM/hqdefault.jpg",
      badge: "Celular",
    },

    // 📍 VÍDEO 2.3: Em Alta - Banco
    // Para usar um vídeo diferente:
    // 1. Copie o videoId da URL: https://youtube.com/watch?v=SEU_ID
    // 2. Substitua todos os 3 campos (videoId, title, channelTitle)
    // 3. Atualize a thumbnail: https://img.youtube.com/vi/SEU_ID/hqdefault.jpg
    {
      videoId: "Ns39dh9iU6o",
      title: "Como usar o internet banking com segurança no celular",
      channelTitle: "Não Caia na Roubada",
      publishedAt: "2025-07-18T09:00:00Z",
      thumbnail: "https://img.youtube.com/vi/Ns39dh9iU6o/hqdefault.jpg",
      badge: "Banco",
    },

    // 📍 VÍDEO 2.4: Em Alta - WhatsApp
    // Para usar um vídeo diferente:
    // 1. Copie o videoId da URL: https://youtube.com/watch?v=SEU_ID
    // 2. Substitua todos os 3 campos (videoId, title, channelTitle)
    // 3. Atualize a thumbnail: https://img.youtube.com/vi/SEU_ID/hqdefault.jpg
    {
      videoId: "eSr__PHXeo8",
      title: "Como mandar áudio no WhatsApp sem segurar o botão",
      channelTitle: "Rapidicas",
      publishedAt: "2025-08-12T10:00:00Z",
      thumbnail: "https://img.youtube.com/vi/eSr__PHXeo8/hqdefault.jpg",
      badge: "WhatsApp",
    },

    // 📍 VÍDEO 2.5: Em Alta - Celular
    // Para usar um vídeo diferente:
    // 1. Copie o videoId da URL: https://youtube.com/watch?v=SEU_ID
    // 2. Substitua todos os 3 campos (videoId, title, channelTitle)
    // 3. Atualize a thumbnail: https://img.youtube.com/vi/SEU_ID/hqdefault.jpg
    {
      videoId: "eEYJxQi_Mk0",
      title: "Memória cheia? Aprenda o que apagar no celular",
      channelTitle: "Teteu Tutors",
      publishedAt: "2025-09-20T14:00:00Z",
      thumbnail: "https://img.youtube.com/vi/eEYJxQi_Mk0/hqdefault.jpg",
      badge: "Celular",
    },

    // 📍 VÍDEO 2.6: Em Alta - Segurança
    // Para usar um vídeo diferente:
    // 1. Copie o videoId da URL: https://youtube.com/watch?v=SEU_ID
    // 2. Substitua todos os 3 campos (videoId, title, channelTitle)
    // 3. Atualize a thumbnail: https://img.youtube.com/vi/SEU_ID/hqdefault.jpg
    {
      videoId: "lIGfSqfY7Ws",
      title: "Como bloquear números desconhecidos e evitar spam",
      channelTitle: "Teteu Tutors",
      publishedAt: "2025-10-05T09:00:00Z",
      thumbnail: "https://img.youtube.com/vi/lIGfSqfY7Ws/hqdefault.jpg",
      badge: "Segurança",
    },
  ];

  // Separando os vídeos: 3 para recomendados, 6 para o carrossel (trending)
  videoCache.recommended = mockVideos.slice(0, 3);
  videoCache.trending = mockVideos.slice(3, 9);

  renderVideoGrid("grid-recommended", videoCache.recommended);
  renderVideoGrid("grid-trending", videoCache.trending);
  renderFavorites();
}

/**
 * Exibe um bloco de erro amigável no lugar dos cards.
 * Inclui botão de "Tentar de novo" para retry manual.
 *
 * @param {string} gridId    — ID da grade que receberá o erro
 * @param {string} sectionId — ID da section (para re-tentar o fetch)
 */
function renderSectionError(gridId, sectionId) {
  const grid = document.getElementById(gridId);
  if (!grid) return;

  grid.innerHTML = `
    <div class="feed-section-error" role="alert">
      <span class="feed-section-error__icon" aria-hidden="true">&#128268;</span>
      <div>
        <p class="feed-section-error__title">Não conseguimos carregar os vídeos agora</p>
        <p class="feed-section-error__sub">
          Isso pode ser uma instabilidade temporária na internet.
          Verifique sua conexão e tente novamente.
        </p>
        <button class="btn-retry" onclick="retrySection('${gridId}', '${sectionId}')">
          &#8635; Tentar de novo
        </button>
      </div>
    </div>
  `;
  grid.setAttribute("aria-busy", "false");
}

/**
 * Tenta recarregar uma seção específica após erro.
 * Reexibe os skeletons e refaz o fetch.
 */
async function retrySection(gridId, sectionId) {
  const grid = document.getElementById(gridId);
  if (!grid) return;

  // Reexibe skeletons
  grid.setAttribute("aria-busy", "true");
  grid.innerHTML = `
    <div class="video-skeleton" aria-hidden="true"><div class="skeleton-thumb"></div><div class="skeleton-line skeleton-line--title"></div><div class="skeleton-line skeleton-line--sub"></div></div>
    <div class="video-skeleton" aria-hidden="true"><div class="skeleton-thumb"></div><div class="skeleton-line skeleton-line--title"></div><div class="skeleton-line skeleton-line--sub"></div></div>
    <div class="video-skeleton" aria-hidden="true"><div class="skeleton-thumb"></div><div class="skeleton-line skeleton-line--title"></div><div class="skeleton-line skeleton-line--sub"></div></div>
  `;

  // Determina quais queries pertencem a esta seção
  const section =
    sectionId === "section-recommended" ? "recommended" : "trending";
  const queries = FEED_QUERIES.filter((q) => q.section === section);

  try {
    videoCache[section] = [];
    const promises = queries.map((cfg) =>
      fetchYouTubeVideos(cfg.query, cfg.max).then((videos) =>
        videos.map((v) => ({ ...v, badge: cfg.badge }))
      )
    );
    const results = await Promise.allSettled(promises);
    results.forEach((r) => {
      if (r.status === "fulfilled") videoCache[section].push(...r.value);
    });
    renderVideoGrid(gridId, videoCache[section]);
  } catch {
    renderSectionError(gridId, sectionId);
  }
}

/* ============================================================
   ██████████████████████████████████████████████████████
   PASSO 4 — FAVORITOS / TRILHA DE APRENDIZAGEM (RF05 · RF08)
   ██████████████████████████████████████████████████████
   ============================================================ */

/**
 * 📌 TÓPICOS NORTEADORES POR CATEGORIA (RF09)
 *
 * Define o comentário "fixado" que aparece automaticamente quando
 * um vídeo é aberto pela primeira vez.
 *
 * 🎯 COMO FUNCIONA:
 *    • Cada vídeo tem um "badge" (categoria)
 *    • Quando o vídeo é aberto, um comentário especial aparece fixado
 *    • Este comentário incentiva a interação e compartilhamento
 *    • Usa a cor âmbar especial (RNF07) para destaque
 *
 * 🏷️  PARA ADICIONAR UMA NOVA CATEGORIA:
 *    1. Adicione uma linha: NOVA_CATEGORIA: "texto aqui",
 *    2. Use no mesmo badge em renderMockVideos() ou FEED_QUERIES
 *    3. O tópico aparecerá automaticamente ao abrir aquele vídeo
 *
 * 💡 EXEMPLO DE USO:
 *    Se um vídeo tem badge: "Banco"
 *    Procure a chave "Banco" neste objeto
 *    O texto associado será exibido fixado
 *
 * ⚠️  IMPORTANTE:
 *    • As chaves devem corresponder EXATAMENTE aos badges usados
 *    • Se um badge não estiver mapeado, usa PINNED_DEFAULT
 *    • O texto pode incluir emojis e quebras de linha
 */
const PINNED_TOPICS = {
  // 🎯 Edite o texto entre as aspas para alterar o tópico que aparece
  // ═════════════════════════════════════════════════════════════
  PIX: "📌 O PIX mudou a forma de pagar. Mas você lembra como era pagar as contas antigamente? Ia pessoalmente ao banco, usava cheque, ou tinha outro jeito? Conta pra gente essa lembrança! 🏦",

  Segurança:
    "📌 Golpistas de hoje mandam mensagem pelo celular. Você já viu ou ouviu falar de um golpe à moda antiga — como o bilhete premiado ou o conto do vigário? A sabedoria de quem viveu muito pode ajudar a proteger todos! 🛡️",

  WhatsApp:
    "📌 Antes do WhatsApp, como você combinava encontros e mandava notícias para quem morava longe? Carta, telegrama, orelhão? Conte para a gente — sua história é parte da nossa história! 💛",

  Celular:
    "📌 A tecnologia muda rápido, né? O que você achava que nunca ia conseguir usar e hoje tira de letra? Compartilhe sua conquista com a turma! 🌟",

  // 📝 ADICIONE NOVAS CATEGORIAS AQUI:
  // "MeuBadge": "📌 Seu tópico aqui",

  Banco:
    "📌 O mundo das finanças mudou muito! Antes era necessário ir ao banco pessoalmente. Hoje você faz tudo pelo celular. Que mudança foi mais impactante na sua vida? Compartilhe! 💳",
};

/**
 * 📌 TÓPICO PADRÃO PARA CATEGORIAS NÃO MAPEADAS
 *
 * Se um vídeo tiver um badge que NÃO está mapeado acima,
 * este texto será usado automaticamente. Edite conforme necessário.
 */
const PINNED_DEFAULT =
  "📌 A tecnologia muda rápido, né? O que você achava que nunca ia conseguir usar e hoje tira de letra? Compartilhe sua conquista com a turma! 🌟";

/* ────────────────────────────────────────────────────────────
   FAVORITOS: leitura e escrita (RF05 · RF08)
──────────────────────────────────────────────────────────── */

/**
 * Retorna a trilha de aprendizagem do usuário logado.
 * Filtra pelo userId para suportar múltiplos usuários no mesmo browser.
 *
 * @returns {Array} Array de objetos { userId, videoId, title,
 *                  channelTitle, thumbnail, badge, addedAt, watched }
 */
function getTrail() {
  const session = lsGet(KEYS.SESSION);
  if (!session?.userId) return [];
  const trail = lsGet(KEYS.LEARNING_TRAIL) || [];
  return trail.filter((item) => item.userId === session.userId);
}

/**
 * Verifica se um vídeo já está nos favoritos do usuário logado.
 *
 * @param {string} videoId
 * @returns {boolean}
 */
function isFavorited(videoId) {
  return getTrail().some((item) => item.videoId === videoId);
}

/**
 * Adiciona ou remove um vídeo dos favoritos (RF05 · RF08).
 * Recebe apenas o videoId; busca os dados completos no videoCache
 * para evitar o problema de aspas em títulos ao passar objetos via onclick.
 *
 * @param {string} videoId — ID do vídeo no YouTube
 */
function toggleFavorite(videoId) {
  const session = lsGet(KEYS.SESSION);
  if (!session?.userId) return;

  // Busca os dados completos do vídeo no cache em memória
  const allCached = [...videoCache.recommended, ...videoCache.trending];
  // Também verifica a trilha existente (caso venha de #grid-favorites)
  const trail = lsGet(KEYS.LEARNING_TRAIL) || [];
  const userId = session.userId;

  const fromCache = allCached.find((v) => v.videoId === videoId);
  const fromTrail = trail.find(
    (item) => item.userId === userId && item.videoId === videoId
  );
  // Monta o objeto de vídeo — cache tem prioridade (dados mais frescos)
  const videoData =
    fromCache ||
    (fromTrail
      ? {
          videoId: fromTrail.videoId,
          title: fromTrail.title,
          channelTitle: fromTrail.channelTitle,
          thumbnail: fromTrail.thumbnail,
          badge: fromTrail.badge,
        }
      : null);

  if (!videoData) {
    console.warn("[Favoritos] Dados do vídeo não encontrados para:", videoId);
    return;
  }

  const idx = trail.findIndex(
    (item) => item.userId === userId && item.videoId === videoId
  );

  if (idx === -1) {
    // Adiciona — salva dados completos do vídeo
    trail.push({
      userId: userId,
      videoId: videoData.videoId,
      title: videoData.title || "",
      channelTitle: videoData.channelTitle || "",
      thumbnail: videoData.thumbnail || "",
      badge: videoData.badge || "",
      addedAt: new Date().toISOString(),
      watched: false,
    });
  } else {
    // Remove
    trail.splice(idx, 1);
  }

  lsSet(KEYS.LEARNING_TRAIL, trail);

  // Re-renderiza o botão de todos os cards que exibem este vídeo
  refreshFavoriteButtons(videoId);

  // Re-renderiza a seção Meus Favoritos
  renderFavorites();
}

/**
 * Atualiza o visual de TODOS os botões de favoritar que
 * correspondem a um videoId (o mesmo vídeo pode aparecer
 * em Recomendados e Em Alta simultaneamente).
 *
 * @param {string} videoId
 */
function refreshFavoriteButtons(videoId) {
  const active = isFavorited(videoId);
  document.querySelectorAll(`[data-fav-id="${videoId}"]`).forEach((btn) => {
    btn.classList.toggle("btn-favorite--active", active);
    btn.setAttribute("aria-pressed", String(active));
    btn.setAttribute(
      "aria-label",
      active ? "Remover dos favoritos" : "Adicionar aos favoritos"
    );
    btn.textContent = active ? "★" : "☆";
    // Dispara o pulso de confirmação
    btn.classList.remove("btn-favorite--pop");
    // Força reflow para reiniciar a animação
    void btn.offsetWidth;
    btn.classList.add("btn-favorite--pop");
  });
}

/**
 * Renderiza a seção "Meus Favoritos" no feed.
 * Mostra a seção somente se houver itens; oculta caso contrário.
 */
function renderFavorites() {
  const section = document.getElementById("section-favorites");
  const grid = document.getElementById("grid-favorites");
  if (!section || !grid) return;

  const trail = getTrail();

  if (trail.length === 0) {
    section.classList.remove("has-items");
    grid.innerHTML = "";
    return;
  }

  section.classList.add("has-items");
  grid.innerHTML = "";

  // Ordena do mais recentemente adicionado para o mais antigo
  const sorted = [...trail].sort(
    (a, b) => new Date(b.addedAt) - new Date(a.addedAt)
  );

  sorted.forEach((item, index) => {
    // Reconstrói o objeto de vídeo a partir dos dados salvos
    const video = {
      videoId: item.videoId,
      title: item.title,
      channelTitle: item.channelTitle,
      thumbnail: item.thumbnail,
      badge: item.badge,
      publishedAt: item.addedAt,
    };
    const card = createVideoCard(video, index);
    grid.appendChild(card);
  });
}

/* ============================================================
   ██████████████████████████████████████████████████████
   PASSO 3 — PLAYER, COMENTÁRIOS E TÓPICO FIXADO
   (RF05 · RF06 · RF07 · RF09 · RNF07)
   ██████████████████████████████████████████████████████
   ============================================================ */

/**
 * Variável de estado: ID do vídeo atualmente aberto no player.
 * Usada para associar comentários ao vídeo correto.
 */
let currentVideoId = null;

/**
 * Título do vídeo atual — preenchido a partir dos dados em cache.
 * Usado para preencher o h1 da página do player.
 */
let currentVideoTitle = "";

/* ============================================================
   ROTEAMENTO: ABRIR PLAYER (RF05 · RF06)
   ============================================================ */

/**
 * Abre a página do player para o vídeo indicado.
 *
 * Sequência:
 *  1. Guarda o videoId como estado global
 *  2. Navega para #player-page (oculta as demais)
 *  3. Injeta o iframe do YouTube no wrapper
 *  4. Preenche o título (busca no cache do feed)
 *  5. Configura o formulário de comentários
 *  6. Renderiza os comentários do vídeo
 *
 * @param {string} videoId — ID do vídeo no YouTube
 */
function openVideoPlayer(videoId) {
  currentVideoId = videoId;

  // Persiste em sessionStorage para resistir a F5
  sessionStorage.setItem("lt_current_video", videoId);

  // Navega para a tela do player
  showPage("player-page");

  // Injeta o iframe com autoplay e parâmetros de privacidade
  const wrapper = document.getElementById("player-embed-wrapper");
  if (wrapper) {
    wrapper.innerHTML = `
      <iframe
        src="https://www.youtube.com/embed/${escapeHtml(
          videoId
        )}?rel=0&modestbranding=1"
        title="Vídeo da aula"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowfullscreen
      ></iframe>`;
  }

  // Preenche o título — busca no cache do feed
  const titleEl = document.getElementById("player-video-title");
  if (titleEl) {
    const allVideos = [...videoCache.recommended, ...videoCache.trending];
    const found = allVideos.find((v) => v.videoId === videoId);
    currentVideoTitle = found?.title || "";
    titleEl.textContent = currentVideoTitle;
  }

  // ── RF09: Injeção dinâmica do tópico norteador fixado ──
  // Verifica se este vídeo já possui QUALQUER comentário no localStorage.
  // Se não tiver, injeta automaticamente o tópico norteador baseado
  // no badge (categoria) do vídeo antes de renderizar.
  injectPinnedTopicIfNeeded(videoId);

  // Configura o avatar do formulário de comentário com a inicial do usuário logado
  setupCommentForm();

  // Renderiza os comentários deste vídeo
  renderComments(videoId);

  // Scroll suave ao topo da página do player
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/**
 * Fecha o player e volta para o feed.
 * Limpa o iframe para interromper o vídeo imediatamente.
 */
function closeVideoPlayer() {
  // Limpa o iframe — para o áudio/vídeo imediatamente
  const wrapper = document.getElementById("player-embed-wrapper");
  if (wrapper) wrapper.innerHTML = "";

  currentVideoId = null;
  currentVideoTitle = "";
  sessionStorage.removeItem("lt_current_video");

  showPage("feed-page");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* ============================================================
   COMENTÁRIOS — RENDERIZAÇÃO (RF06 · RF09 · RNF07)
   ============================================================ */

/**
 * Carrega e renderiza todos os comentários de um vídeo.
 *
 * REGRA DO TÓPICO FIXADO (RF09):
 *   O comentário com isPinned === true SEMPRE aparece primeiro,
 *   isolado visualmente dos demais com destaque âmbar.
 *
 * @param {string} videoId — ID do vídeo a filtrar
 */
function renderComments(videoId) {
  const list = document.getElementById("comments-list");
  if (!list) return;

  // Remove skeletons
  list.innerHTML = "";

  const allComments = lsGet(KEYS.COMMENTS) || [];

  // Filtra somente os comentários-raiz deste vídeo
  const rootComments = allComments.filter(
    (c) => c.videoId === videoId && c.parentId === null
  );

  if (rootComments.length === 0) {
    list.innerHTML = `
      <div class="comments-empty" role="status">
        <span class="comments-empty__icon" aria-hidden="true">💬</span>
        <p class="comments-empty__title">Seja o primeiro a comentar!</p>
        <p class="comments-empty__sub">
          Compartilhe sua dúvida, elogio ou uma memória relacionada ao tema.
        </p>
      </div>`;
    return;
  }

  // Separa o tópico fixado dos comentários comuns
  const pinnedComment = rootComments.find((c) => c.isPinned);
  const regularComments = rootComments
    .filter((c) => !c.isPinned)
    // Ordena do mais recente para o mais antigo
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  // Renderiza o tópico fixado PRIMEIRO
  if (pinnedComment) {
    const pinnedEl = createCommentElement(pinnedComment, allComments, true);
    list.appendChild(pinnedEl);
  }

  // Renderiza comentários comuns com delay escalonado
  regularComments.forEach((comment, index) => {
    const el = createCommentElement(comment, allComments, false);
    el.style.animationDelay = `${index * 60}ms`;
    list.appendChild(el);
  });
}

/**
 * Cria o elemento DOM de um comentário (raiz ou fixado).
 * Inclui: avatar, cabeçalho, texto, ações (like + responder)
 * e a thread de respostas aninhadas.
 *
 * @param {Object}  comment     — Objeto do comentário
 * @param {Array}   allComments — Array completo do localStorage (para buscar respostas)
 * @param {boolean} isPinned    — Se deve aplicar o destaque de tópico fixado
 * @returns {HTMLElement}
 */
function createCommentElement(comment, allComments, isPinned) {
  const session = lsGet(KEYS.SESSION);
  const currentUserId = session?.userId;

  const users = lsGet(KEYS.USERS) || [];
  const author = users.find((u) => u.id === comment.userId);
  const authorName =
    comment.userId === "system" ? "Aprender Juntos" : author?.name || "Usuário";

  // Verifica se o usuário atual já curtiu
  const alreadyLiked = comment.likes.includes(currentUserId);
  const likeCount = comment.likes.length;

  // Cor do avatar baseada num hash simples do userId
  const avatarColor =
    comment.userId === "system"
      ? ""
      : `hsl(${simpleHash(comment.userId) % 360}, 55%, 42%)`;

  // Formata a data
  const dateStr = formatRelativeDate(comment.createdAt);

  // Busca as respostas diretas a este comentário
  const replies = allComments
    .filter((c) => c.parentId === comment.id)
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

  const el = document.createElement("div");
  el.className = `comment-item${isPinned ? " comment-item--pinned" : ""}`;
  el.setAttribute("role", "listitem");
  el.dataset.commentId = comment.id;

  el.innerHTML = `
    ${
      isPinned
        ? `
      <div style="width:100%;margin-bottom:var(--space-3)">
        <span class="comment-pinned-badge">
          📌 Tópico da Turma
        </span>
      </div>`
        : ""
    }

    <div class="comment-avatar ${
      comment.userId === "system" ? "comment-avatar--system" : ""
    }"
         style="${avatarColor ? `background:${avatarColor}` : ""}"
         aria-hidden="true">
      ${
        comment.userId === "system"
          ? "&#9734;"
          : escapeHtml(authorName.charAt(0).toUpperCase())
      }
    </div>

    <div class="comment-body">
      <div class="comment-header">
        <span class="comment-author">${escapeHtml(authorName)}</span>
        <time class="comment-date" datetime="${
          comment.createdAt
        }">${dateStr}</time>
      </div>

      <p class="comment-text">${escapeHtml(comment.text)}</p>

      ${
        !isPinned
          ? `
      <div class="comment-actions">
        <button
          class="comment-action-btn ${
            alreadyLiked ? "comment-action-btn--liked" : ""
          }"
          onclick="toggleLike('${comment.id}')"
          aria-label="${
            alreadyLiked ? "Remover curtida" : "Curtir comentário"
          } de ${escapeHtml(authorName)}"
          aria-pressed="${alreadyLiked}"
        >
          ${alreadyLiked ? "&#10084;" : "&#9825;"}
          <span class="like-count">${likeCount > 0 ? likeCount : ""}</span>
          ${
            likeCount > 0
              ? likeCount === 1
                ? "curtida"
                : "curtidas"
              : "Curtir"
          }
        </button>

        ${
          currentUserId
            ? `
        <button
          class="comment-action-btn"
          onclick="toggleReplyForm('${comment.id}')"
          aria-expanded="false"
          aria-controls="reply-form-${comment.id}"
        >
          &#8617; Responder
        </button>`
            : ""
        }

        ${
          currentUserId && currentUserId === comment.userId
            ? `
        <button
          class="comment-action-btn comment-action-btn--edit"
          onclick="startEditComment('${comment.id}')"
          aria-label="Editar meu comentário"
          title="Editar"
        >
          &#9998; Editar
        </button>
        <button
          class="comment-action-btn comment-action-btn--delete"
          onclick="deleteComment('${comment.id}')"
          aria-label="Excluir meu comentário"
          title="Excluir"
        >
          &#128465; Excluir
        </button>`
            : ""
        }
      </div>

      <!-- Formulário de resposta (oculto por padrão) -->
      ${
        currentUserId
          ? `
      <div class="reply-form-wrapper" id="reply-form-${comment.id}" role="region" aria-label="Responder ao comentário">
        <form class="reply-form" novalidate onsubmit="handleReplySubmit(event, '${comment.id}')">
          <div class="reply-avatar" aria-hidden="true" id="reply-avatar-${comment.id}"></div>
          <div style="flex:1">
            <label class="sr-only" for="reply-input-${comment.id}">Sua resposta</label>
            <textarea
              id="reply-input-${comment.id}"
              class="reply-input"
              placeholder="Escreva sua resposta…"
              rows="3"
              maxlength="400"
            ></textarea>
            <div class="reply-actions">
              <button type="button" class="btn-reply-cancel" onclick="toggleReplyForm('${comment.id}')">Cancelar</button>
              <button type="submit" class="btn-reply-submit">Responder</button>
            </div>
          </div>
        </form>
      </div>`
          : ""
      }
      `
          : ""
      }

      <!-- Respostas existentes -->
      ${
        replies.length > 0
          ? `
      <div class="comment-replies" role="list" aria-label="Respostas ao comentário">
        ${replies.map((r) => createReplyHTML(r, users)).join("")}
      </div>`
          : ""
      }

      <!-- Container onde novas respostas serão inseridas -->
      <div class="comment-replies-live" id="replies-live-${comment.id}"></div>
    </div>
  `;

  // Preenche o avatar do formulário de resposta com a inicial do usuário
  if (currentUserId) {
    const session2 = lsGet(KEYS.SESSION);
    const users2 = lsGet(KEYS.USERS) || [];
    const me = users2.find((u) => u.id === session2?.userId);
    const replyAv = el.querySelector(`#reply-avatar-${comment.id}`);
    if (replyAv && me) replyAv.textContent = me.name.charAt(0).toUpperCase();
  }

  return el;
}

/**
 * Gera o HTML de uma resposta (filho de um comentário-raiz).
 * Versão mais compacta — sem ações de like/responder aninhadas.
 *
 * @param {Object} reply — Objeto de comentário com parentId !== null
 * @param {Array}  users — Array de usuários do localStorage
 * @returns {string} HTML string
 */
function createReplyHTML(reply, users) {
  const author = users.find((u) => u.id === reply.userId);
  const name = author?.name || "Usuário";
  const color = `hsl(${simpleHash(reply.userId) % 360}, 55%, 42%)`;
  const date = formatRelativeDate(reply.createdAt);

  return `
    <div class="reply-item" role="listitem">
      <div class="comment-avatar" style="background:${color}" aria-hidden="true">
        ${escapeHtml(name.charAt(0).toUpperCase())}
      </div>
      <div class="comment-body">
        <div class="comment-header">
          <span class="comment-author">${escapeHtml(name)}</span>
          <time class="comment-date" datetime="${
            reply.createdAt
          }">${date}</time>
        </div>
        <p class="comment-text">${escapeHtml(reply.text)}</p>
      </div>
    </div>`;
}

/* ============================================================
   COMENTÁRIOS — INTERAÇÕES
   ============================================================ */

/**
 * RF09 — Injeção Dinâmica do Tópico Norteador Fixado
 *
 * Problema resolvido: os videoIds da API do YouTube são dinâmicos
 * e mudam a cada busca. Não é possível pré-vincular tópicos a IDs.
 *
 * Solução: ao abrir qualquer vídeo pela primeira vez (zero comentários
 * no localStorage para aquele videoId), o sistema injeta automaticamente
 * um comentário fixado (isPinned: true, userId: 'system') escolhido
 * de acordo com o badge/categoria do vídeo.
 *
 * Nas próximas aberturas do mesmo vídeo, o comentário já existe —
 * a função detecta isso e não faz nada.
 *
 * @param {string} videoId — ID do vídeo a verificar
 */
function injectPinnedTopicIfNeeded(videoId) {
  const allComments = lsGet(KEYS.COMMENTS) || [];

  // Verifica se já existe qualquer comentário para este vídeo
  const alreadyHasComments = allComments.some((c) => c.videoId === videoId);
  if (alreadyHasComments) return; // já foi inicializado — não faz nada

  // Descobre o badge do vídeo buscando no cache do feed
  const allVideos = [...videoCache.recommended, ...videoCache.trending];
  const videoData = allVideos.find((v) => v.videoId === videoId);
  const badge = videoData?.badge || "";

  // Seleciona o tópico pelo badge ou usa o padrão
  const topicText = PINNED_TOPICS[badge] || PINNED_DEFAULT;

  const pinnedComment = {
    id: `pinned-${videoId}`,
    videoId: videoId,
    userId: "system",
    parentId: null,
    isPinned: true,
    text: topicText,
    likes: [],
    createdAt: new Date().toISOString(),
  };

  allComments.push(pinnedComment);
  lsSet(KEYS.COMMENTS, allComments);

  console.info(
    `[RF09] Tópico norteador injetado para vídeo ${videoId} (badge: "${badge}")`
  );
}

/**
 * Configura o formulário principal de comentários:
 * - Preenche o avatar com a inicial do usuário logado
 * - Adiciona o contador de caracteres em tempo real
 * - Limpa o campo
 */
function setupCommentForm() {
  const session = lsGet(KEYS.SESSION);
  const users = lsGet(KEYS.USERS) || [];
  const me = users.find((u) => u.id === session?.userId);

  if (me) {
    const avatarEl = document.getElementById("comment-form-avatar");
    if (avatarEl) avatarEl.textContent = me.name.charAt(0).toUpperCase();
  }

  // Limpa o campo e o contador
  const textarea = document.getElementById("comment-input");
  const counter = document.getElementById("comment-char-count");
  if (textarea) {
    textarea.value = "";
    // Configura o contador de caracteres
    textarea.oninput = () => {
      const len = textarea.value.length;
      if (counter) {
        counter.textContent = `${len} / 600`;
        counter.classList.toggle("is-near-limit", len > 540);
      }
    };
  }

  // Limpa erros anteriores
  const errorEl = document.getElementById("comment-error");
  if (errorEl) {
    errorEl.textContent = "";
    errorEl.setAttribute("hidden", "");
  }
}

/**
 * Salva um novo comentário no localStorage e atualiza a lista (RF06 · RF08).
 */
function handleCommentSubmit(event) {
  event.preventDefault();

  const textarea = document.getElementById("comment-input");
  const errorEl = document.getElementById("comment-error");
  const submitBtn = document.getElementById("btn-comment-submit");
  const text = textarea?.value.trim();

  // Esconde erro anterior
  if (errorEl) {
    errorEl.textContent = "";
    errorEl.setAttribute("hidden", "");
  }

  if (!text) {
    if (errorEl) {
      errorEl.textContent = "Por favor, escreva algo antes de publicar.";
      errorEl.removeAttribute("hidden");
    }
    textarea?.focus();
    return;
  }

  if (!currentVideoId) return;

  const session = lsGet(KEYS.SESSION);
  if (!session?.userId) return;

  // Desabilita o botão enquanto salva
  if (submitBtn) submitBtn.disabled = true;

  const newComment = {
    id: generateId(),
    videoId: currentVideoId,
    userId: session.userId,
    parentId: null,
    isPinned: false,
    text: text,
    likes: [],
    createdAt: new Date().toISOString(),
  };

  // Persiste no localStorage
  const allComments = lsGet(KEYS.COMMENTS) || [];
  allComments.push(newComment);
  lsSet(KEYS.COMMENTS, allComments);

  // Limpa o formulário
  if (textarea) {
    textarea.value = "";
    const counter = document.getElementById("comment-char-count");
    if (counter) counter.textContent = "0 / 600";
  }

  // Re-renderiza a lista completa para refletir a mudança
  renderComments(currentVideoId);

  // Reabilita o botão
  if (submitBtn) submitBtn.disabled = false;

  // Foca a lista para o usuário ver o novo comentário
  document
    .getElementById("comments-list")
    ?.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

/**
 * Salva uma resposta a um comentário-raiz (RF07 · RF08).
 *
 * @param {Event}  event     — Evento do submit do formulário de resposta
 * @param {string} parentId  — ID do comentário-pai
 */
function handleReplySubmit(event, parentId) {
  event.preventDefault();

  const textarea = document.getElementById(`reply-input-${parentId}`);
  const text = textarea?.value.trim();

  if (!text) {
    textarea?.focus();
    return;
  }

  const session = lsGet(KEYS.SESSION);
  if (!session?.userId || !currentVideoId) return;

  const submitBtn = event.target.querySelector(".btn-reply-submit");
  if (submitBtn) submitBtn.disabled = true;

  const newReply = {
    id: generateId(),
    videoId: currentVideoId,
    userId: session.userId,
    parentId: parentId,
    isPinned: false,
    text: text,
    likes: [],
    createdAt: new Date().toISOString(),
  };

  const allComments = lsGet(KEYS.COMMENTS) || [];
  allComments.push(newReply);
  lsSet(KEYS.COMMENTS, allComments);

  // Fecha o formulário de resposta e re-renderiza a lista
  toggleReplyForm(parentId);
  renderComments(currentVideoId);
}

/**
 * Alterna curtida em um comentário (RF07 · RF08).
 * Se o usuário já curtiu, remove; se não, adiciona.
 *
 * @param {string} commentId — ID do comentário
 */
function toggleLike(commentId) {
  const session = lsGet(KEYS.SESSION);
  if (!session?.userId) return;

  const allComments = lsGet(KEYS.COMMENTS) || [];
  const comment = allComments.find((c) => c.id === commentId);
  if (!comment) return;

  const userId = session.userId;
  const likedIdx = comment.likes.indexOf(userId);

  if (likedIdx === -1) {
    comment.likes.push(userId); // adiciona curtida
  } else {
    comment.likes.splice(likedIdx, 1); // remove curtida
  }

  lsSet(KEYS.COMMENTS, allComments);

  // Re-renderiza para refletir o novo estado do botão
  renderComments(currentVideoId);
}

/**
 * Exclui um comentário após confirmação do usuário.
 * Remove do localStorage e re-renderiza a lista.
 *
 * @param {string} commentId
 */
function deleteComment(commentId) {
  const confirmed = window.confirm(
    "Tem certeza que quer apagar este comentário?\n\n" +
      "Esta ação não pode ser desfeita."
  );
  if (!confirmed) return;

  const allComments = lsGet(KEYS.COMMENTS) || [];
  // Remove o comentário E todas as suas respostas (limpeza em cascata)
  const filtered = allComments.filter(
    (c) => c.id !== commentId && c.parentId !== commentId
  );
  lsSet(KEYS.COMMENTS, filtered);
  renderComments(currentVideoId);
}

/**
 * Inicia o modo de edição de um comentário.
 * Substitui o <p class="comment-text"> por um <textarea> inline
 * com os botões "Salvar" e "Cancelar".
 *
 * @param {string} commentId
 */
function startEditComment(commentId) {
  // Busca o elemento do comentário no DOM pelo data-comment-id
  const el = document.querySelector(`[data-comment-id="${commentId}"]`);
  if (!el) return;

  const textEl = el.querySelector(".comment-text");
  if (!textEl) return;

  // Guarda o texto original para cancelamento
  const originalText = textEl.textContent;

  // Substitui o parágrafo por um textarea editável
  const editWrapper = document.createElement("div");
  editWrapper.className = "comment-edit-wrapper";
  editWrapper.innerHTML = `
    <label class="sr-only" for="edit-textarea-${commentId}">Editar comentário</label>
    <textarea
      id="edit-textarea-${commentId}"
      class="comment-edit-textarea"
      rows="4"
      maxlength="600"
      aria-describedby="edit-char-${commentId}"
    >${escapeHtml(originalText)}</textarea>
    <div class="comment-edit-footer">
      <span class="comment-char-count" id="edit-char-${commentId}"
            aria-live="polite">${originalText.length} / 600</span>
      <div class="comment-edit-actions">
        <button
          type="button"
          class="btn-edit-cancel"
          onclick="cancelEditComment('${commentId}', \`${originalText.replace(
    /`/g,
    "`"
  )}\`)"
        >Cancelar</button>
        <button
          type="button"
          class="btn-edit-save"
          onclick="saveEditComment('${commentId}')"
        >Salvar</button>
      </div>
    </div>`;

  textEl.replaceWith(editWrapper);

  // Foca o textarea e posiciona o cursor no fim
  const ta = document.getElementById(`edit-textarea-${commentId}`);
  if (ta) {
    ta.focus();
    ta.setSelectionRange(ta.value.length, ta.value.length);
    // Contador de caracteres em tempo real
    ta.addEventListener("input", () => {
      const count = document.getElementById(`edit-char-${commentId}`);
      if (count) {
        count.textContent = `${ta.value.length} / 600`;
        count.classList.toggle("is-near-limit", ta.value.length > 540);
      }
    });
  }

  // Desabilita os botões de ação enquanto está em modo edição
  el.querySelectorAll(".comment-action-btn").forEach((btn) => {
    btn.disabled = true;
    btn.style.opacity = "0.4";
  });
}

/**
 * Persiste o texto editado no localStorage e re-renderiza.
 *
 * @param {string} commentId
 */
function saveEditComment(commentId) {
  const ta = document.getElementById(`edit-textarea-${commentId}`);
  if (!ta) return;

  const newText = ta.value.trim();
  if (!newText) {
    ta.focus();
    ta.style.borderColor = "var(--color-error)";
    return;
  }

  const allComments = lsGet(KEYS.COMMENTS) || [];
  const comment = allComments.find((c) => c.id === commentId);
  if (!comment) return;

  comment.text = newText;
  comment.editedAt = new Date().toISOString(); // marca edição
  lsSet(KEYS.COMMENTS, allComments);

  renderComments(currentVideoId);
}

/**
 * Cancela a edição e restaura o texto original.
 *
 * @param {string} commentId
 * @param {string} originalText — Texto antes da edição
 */
function cancelEditComment(commentId, originalText) {
  renderComments(currentVideoId); // re-renderiza restaura o estado original
}

/**
 * Abre ou fecha o formulário de resposta de um comentário.
 *
 * @param {string} commentId — ID do comentário-pai
 */
function toggleReplyForm(commentId) {
  const wrapper = document.getElementById(`reply-form-${commentId}`);
  if (!wrapper) return;

  const isOpen = wrapper.classList.contains("is-open");
  wrapper.classList.toggle("is-open", !isOpen);

  // Atualiza aria-expanded no botão "Responder"
  const replyBtn = document.querySelector(
    `[aria-controls="reply-form-${commentId}"]`
  );
  if (replyBtn) replyBtn.setAttribute("aria-expanded", String(!isOpen));

  // Foca o textarea ao abrir
  if (!isOpen) {
    const textarea = document.getElementById(`reply-input-${commentId}`);
    textarea?.focus();
  }
}

/* ============================================================
   UTILITÁRIOS DE COMENTÁRIOS
   ============================================================ */

/**
 * Hash numérico simples de uma string.
 * Usado para gerar cores de avatar consistentes por userId.
 *
 * @param {string} str
 * @returns {number}
 */
function simpleHash(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0; // converte para int 32
  }
  return Math.abs(hash);
}

/**
 * Formata uma data ISO 8601 de forma relativa e amigável.
 * Ex: "há 2 dias", "há 3 horas", "agora mesmo"
 *
 * @param {string} isoString
 * @returns {string}
 */
function formatRelativeDate(isoString) {
  try {
    const diff = Date.now() - new Date(isoString).getTime();
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (mins < 1) return "agora mesmo";
    if (mins < 60) return `há ${mins} min`;
    if (hours < 24) return `há ${hours} hora${hours > 1 ? "s" : ""}`;
    if (days < 7) return `há ${days} dia${days > 1 ? "s" : ""}`;

    // Para datas mais antigas, exibe a data formatada
    return new Date(isoString).toLocaleDateString("pt-BR", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

/* ============================================================
   LOGOUT
   ============================================================ */

/**
 * Rola o carrossel "Em Alta" uma "página" para a esquerda ou direita.
 * Calcula o deslocamento baseado na largura visível do container,
 * garantindo que o scroll seja sempre proporcional ao que o usuário vê.
 *
 * Também atualiza o estado disabled dos botões de seta conforme
 * o carrossel chega nos limites (início ou fim).
 *
 * @param {'prev'|'next'} direction
 */
function scrollCarousel(direction) {
  const track = document.getElementById("grid-trending");
  if (!track) return;

  // Passo de scroll = largura visível do container (uma "página")
  const step = track.clientWidth * 0.85;

  track.scrollBy({
    left: direction === "next" ? step : -step,
    behavior: "smooth",
  });

  // Atualiza estado dos botões após o scroll terminar
  // requestAnimationFrame + delay empírico cobre o smooth scroll
  setTimeout(updateCarouselButtons, 400);
}

/**
 * Atualiza o estado disabled dos botões de seta.
 * Botão ← desabilitado quando está no início.
 * Botão → desabilitado quando está no fim.
 */
function updateCarouselButtons() {
  const track = document.getElementById("grid-trending");
  const prev = document.getElementById("carousel-prev");
  const next = document.getElementById("carousel-next");
  if (!track) return;

  const atStart = track.scrollLeft <= 4;
  const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;

  if (prev) prev.disabled = atStart;
  if (next) next.disabled = atEnd;
}

/**
 * Encerra a sessão ativa, limpa o estado da tela e retorna ao login.
 */
function handleLogout() {
  // Remove apenas a sessão — preserva usuários, comentários e trilha
  lsSet(KEYS.SESSION, { userId: null, loginAt: null });

  // Limpa os campos de login para a próxima vez
  const loginPhone = document.getElementById("login-phone");
  if (loginPhone) loginPhone.value = "";

  // Limpa o cache de vídeos em memória
  videoCache.recommended = [];
  videoCache.trending = [];

  // Oculta a seção de favoritos (pertence ao usuário que saiu)
  const favSection = document.getElementById("section-favorites");
  if (favSection) favSection.classList.remove("has-items");

  // Volta para a tela de autenticação
  showPage("auth-page");
  // Garante que a aba "Entrar" esteja ativa
  switchTab("login");
}

/* ============================================================
   CONFIGURAÇÕES DO USUÁRIO (Modal Settings)
   Gerencia:
   - Abas de navegação (Pessoal / Configurações)
   - Seleção de gênero (salvo em localStorage)
   - Slider de idade (salvo em localStorage)
   - Modo escuro toggle (salvo em localStorage)
   ============================================================ */

/**
 * Abre a modal de configurações e carrega os dados salvos.
 */
function openSettings() {
  const overlay = document.getElementById("settings-modal-overlay");
  if (overlay) {
    overlay.classList.remove("page-hidden");
    overlay.removeAttribute("aria-hidden");
    loadSettingsData();
  }
}

/**
 * Fecha a modal de configurações.
 */
function closeSettings(event) {
  // Se clicou no overlay, fecha; se clicou dentro do modal, ignora
  if (event && event.target.id !== "settings-modal-overlay") {
    return;
  }

  const overlay = document.getElementById("settings-modal-overlay");
  if (overlay) {
    overlay.classList.add("page-hidden");
    overlay.setAttribute("aria-hidden", "true");
  }
}

/**
 * Alterna entre as abas de configurações (Pessoal / Configurações).
 */
function switchSettingsTab(tabName) {
  // Atualiza os botões das abas
  document
    .querySelectorAll(".settings-tab")
    .forEach((btn) => btn.classList.remove("settings-tab--active"));
  document
    .querySelectorAll(".settings-tab")
    .forEach((btn) => btn.removeAttribute("aria-selected"));

  const activeTab = document.getElementById(`tab-${tabName}`);
  if (activeTab) {
    activeTab.classList.add("settings-tab--active");
    activeTab.setAttribute("aria-selected", "true");
  }

  // Esconde todos os painéis
  document.querySelectorAll(".settings-panel").forEach((panel) => {
    panel.classList.add("settings-panel--hidden");
    panel.setAttribute("hidden", "");
  });

  // Mostra o painel ativo
  const panelId = `panel-${tabName}`;
  const activePanel = document.getElementById(panelId);
  if (activePanel) {
    activePanel.classList.remove("settings-panel--hidden");
    activePanel.removeAttribute("hidden");
  }
}

/**
 * Carrega os dados salvos no localStorage e atualiza a UI.
 */
function loadSettingsData() {
  // Carrega gênero salvo
  const savedGender = lsGet("lt_user_gender") || "none";
  loadGenderSelection(savedGender);

  // Carrega idade salva
  const savedAge = lsGet("lt_user_age") || 18;
  updateAgeDisplay(savedAge);
  const ageSlider = document.getElementById("age-slider");
  if (ageSlider) {
    ageSlider.value = savedAge;
  }

  // Carrega preferência de modo escuro
  const darkModeEnabled = lsGet("lt_dark_mode_enabled") === true;
  const darkModeToggle = document.getElementById("dark-mode-toggle");
  if (darkModeToggle) {
    darkModeToggle.checked = darkModeEnabled;
  }
}

/**
 * Define o gênero selecionado e salva no localStorage.
 */
function setGender(gender) {
  // Salva no localStorage
  lsSet("lt_user_gender", gender);

  // Atualiza a UI
  loadGenderSelection(gender);
}

/**
 * Atualiza a seleção visual de gênero.
 */
function loadGenderSelection(gender) {
  // Remove seleção anterior
  document.querySelectorAll(".gender-option").forEach((btn) => {
    btn.classList.remove("active");
    btn.setAttribute("aria-pressed", "false");
  });

  // Seleciona a opção correta
  const selectedBtn = document.getElementById(`gender-${gender}`);
  if (selectedBtn) {
    selectedBtn.classList.add("active");
    selectedBtn.setAttribute("aria-pressed", "true");
  }
}

/**
 * Atualiza a exibição da idade no campo de texto.
 */
function updateAgeDisplay(value) {
  const ageDisplay = document.getElementById("age-value");
  if (ageDisplay) {
    ageDisplay.textContent = String(value);
  }
}

/**
 * Salva a idade quando o usuário soltar o slider.
 */
function saveAge(value) {
  lsSet("lt_user_age", parseInt(value, 10));
  updateAgeDisplay(value);
}

/**
 * Alterna o modo escuro e salva a preferência.
 */
function toggleDarkMode() {
  const toggle = document.getElementById("dark-mode-toggle");
  const isDarkMode = toggle ? toggle.checked : false;

  // Salva a preferência
  lsSet("lt_dark_mode_enabled", isDarkMode);

  // Aplica o modo escuro no documento
  applyDarkMode(isDarkMode);
}

/**
 * Aplica ou remove o modo escuro no documento.
 */
function applyDarkMode(isDarkMode) {
  const html = document.documentElement;

  if (isDarkMode) {
    html.setAttribute("data-theme", "dark");
  } else {
    html.removeAttribute("data-theme");
  }
}

/**
 * Carrega a preferência de modo escuro e aplica ao iniciar.
 * Executada no DOMContentLoaded.
 */
function initializeDarkMode() {
  const isDarkMode = lsGet("lt_dark_mode_enabled") === true;
  applyDarkMode(isDarkMode);

  // Se o toggle existe, sincroniza o estado
  const toggle = document.getElementById("dark-mode-toggle");
  if (toggle) {
    toggle.checked = isDarkMode;
  }
}

/* ============================================================
   UTILITÁRIOS DE RENDERIZAÇÃO
   ============================================================ */

/**
 * Escapa caracteres HTML para prevenir XSS ao injetar
 * conteúdo de APIs externas via innerHTML.
 */
function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Formata uma data ISO 8601 para exibição em português.
 * Ex: "2024-03-15T10:00:00Z" → "15 de mar. de 2024"
 */
function formatPublishDate(isoString) {
  try {
    return new Date(isoString).toLocaleDateString("pt-BR", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

/* ============================================================
   INICIALIZAÇÃO GERAL
   Executada quando o DOM estiver carregado.
   ============================================================ */
document.addEventListener("DOMContentLoaded", () => {
  // 1. Injeta mock data (somente no primeiro acesso)
  initializeMockData();

  // 2. Aplica máscara de telefone nos inputs
  attachPhoneMask("login-phone");
  attachPhoneMask("register-phone");

  // 3. Inicializa o modo escuro
  initializeDarkMode();

  // 4. Verifica sessão e exibe a tela correta
  //    Se sessão ativa → showPage chama initFeed automaticamente
  checkSession();

  console.info("[Aprender Juntos] App inicializado.");
});
