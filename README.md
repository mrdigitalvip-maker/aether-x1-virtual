# AETHER X1 — AURA

Your personal AI operating system. Celular virtual isolado da AETHER Systems: tela de início, login direto, Home com relógio vivo, AURA, agente própria, no centro, Sim/Não em toda criação, notificações do próprio sistema, agenda/lembretes/notas salvos na máquina virtual local, e-mail pronto para só clicar enviar, tela de bloqueio com PIN e papel de parede trocável.

PWA instalável (web + Android/TWA-ready), offline básico via service worker. Sem custo de nuvem nesta versão: tudo local no aparelho. Kivryn fora do produto: ponte opcional (conexão dupla, desligada por padrão) só reaproveita login/conexões quando o usuário liga. A AURA tem voz única, memória local e action layer próprio.

## Publicação
Projeto Vercel `mr-digital/aether-x1-virtual`, conectado a este repo. O build gera os ícones PNG oficiais a partir de `scripts/build_icons.py`.

## Arquitetura — dois modos, um sistema vivo
Régua: Muse / ChatGPT / Kivryn. A pessoa tem dois celulares: o normal e o baixado (este). O sistema trabalha vivo sem levar o usuário para outro lugar.

- **Conexão dupla (opcional, desligada por padrão):** login/conexões Kivryn reaproveitados dentro do X1; quem comanda é a AURA.
- **Modo nativo vivo (padrão, sem conexão):** a AURA se vira sozinha e cria tudo aqui dentro — site, personalização, tarefas, arquivos, agenda, notas, lembretes, e-mail pronto — com o mesmo poder de criação do app nativo, salvo na máquina virtual local.
- Sem navegador embutido e sem vídeos de verificação de plataforma nesta camada: criação direta dentro do sistema. Nada de plugin fingido — conexão só aparece como ligada quando a integração real estiver plugada por API com a mesma conta.

## AURA v5
Agente nova e própria, voz única (speechSynthesis pt-BR, pitch/rate próprios), memória local da conta, action layer local completo com Sim/Não e planos X1 grátis (20 conversas/dia, 10 criações/mês), X2 US$12/mês (300/100), X3 US$24/mês (1000/500), X4 US$249/ano (5000/2000), limites aplicados no aparelho.

Backend opcional leve: `api/aura.js` (Vercel Serverless). Para ligar a inteligência OpenAI, colocar `OPENAI_API_KEY` nas Environment Variables do projeto Vercel `aether-x1-virtual` — pode ser a mesma chave já existente, sem criar outra e sem sobrecarregar o Supabase. Chave nunca no frontend. Sem a env, `/api/aura` responde 501 e o app usa o fallback local honesto.

## Voz da AURA (uso real)
- Backend `api/aura.js`, ação `tts`: OpenAI TTS (`OPENAI_TTS_MODEL`, padrão `gpt-4o-mini-tts`), voz `coral` (`AURA_VOICE` troca sem código), instruções de tom elegante/calmo/atraente em PT-BR natural.
- Chave: só `OPENAI_API_KEY` nas Environment Variables da Vercel (mesma chave existente serve). Nunca no frontend. Sem env: API responde 501 e o app usa fallback local `speechSynthesis`, sem fingir voz premium.
- Limites de voz por plano no app e no backend: X1 20 falas/dia (280 caracteres), X2 300 (600), X3 1000 (900), X4 5000 (1200). Frases curtas ficam em cache no aparelho; boca da mascote sincroniza pelo nível do áudio.

## v7 — duas vozes e base de comandos para uso real
- Vozes: feminina AURA elegante/atraente (`coral`) e AURA Voz Masculina grave/forte/de presença (`onyx`, escolhida sobre ash/ballad por peso e autoridade). Seleção em Configurações, menu e Live, troca imediata, botão Ouvir cada uma, comando por voz/texto ("voz masculina"/"voz feminina"). Backend aceita `voiceChoice: fem|masc` com allowlist; fallback local com pitch distinto (fem 0.86, masc 0.55). Env opcionais: `AURA_VOICE`, `AURA_VOICE_MASC`.
- Comandos naturais PT/EN/ES por texto/voz, Sim/Não em criação: tarefas, agendamento, lembretes, site/loja para vender (conteúdo, preço, WhatsApp, prévia dentro do app, editar, exportar HTML), rascunhos, legendas com hashtags, prompts prontos, notas, listas, e-mail pronto, personalização. Itens abrem de verdade, editam, copiam, concluem/reabrem, excluem e notificam.
- Cérebro: `/api/aura` OpenAI já configurada gera conversa e conteúdo por tipo (`kind`: legenda/prompt/rascunho/site/email/nota/lista/tarefa) com fallback local honesto de templates; action layer local executa e guarda tudo na máquina virtual, sem plugins/conexões. Limites por plano X1/X2/X3/X4 mantidos no app e backend.


## v9 — uso real completo (antes do APK)
- Loja de atalhos: WhatsApp, Instagram, YouTube, Gmail, Google, TikTok, Spotify, Telegram, Maps, Wikipedia, X, Facebook, Netflix, Drive e bancos. Sim instala na Home; janela interna quando o serviço permite, senão abre fora com aviso honesto. Login sempre do usuário.
- E-mail nativo grátis: botão Criar e-mail na entrada, nome/idade, nome@aetherx1.com como acesso único, recuperação por código, caixa dentro do app, envio preparado com um clique. Recebimento/envio reais: ligar domínio na Cloudflare (roteamento grátis) + Resend (`RESEND_API_KEY`, `EMAIL_FROM` nas envs da Vercel) via `api/email.js`; sem isso, 501 honesto.
- Galeria e Câmera Gcam X1 nativas na Home: importar com permissão, fotos internas (IndexedDB), frontal/traseira, lanterna, foto só vai à galeria do celular com Sim, filtros locais HDR/natural/rosto/riscos/2K custo zero.
- Home em páginas deslizando, localização com permissão + oportunidades, lista de compras contextual, briefing diário, chat único com anexo/câmera/galeria/áudio.
- Bloqueio: PIN, padrão 3x3, digital WebAuthn quando suportado, papel de parede Home e bloqueio separados.
- Idiomas globais: pt, en, es, fr, de, it, ja, ko, zh, hi, ar, ru — interface, AURA, comandos e voz no idioma selecionado desde o país inicial.
- Boas-vindas: ao entrar, AURA ativa no centro, pergunta como quer ser chamado e se quer contar sobre si, botão branco destacado, some em 3 minutos sem resposta; nome/perfil salvos na memória.
- Planos X1 grátis / X2 US$12/mês / X3 US$24/mês / X4 US$249/ano com botão Upgrade e limites; cobrança depois.

## v10 — Live limpa, voz humana e ícones nativos
- Live: só a AURA grande viva no centro e o botão Encerrar. Sem botões de voz/câmera/texto/fechar, sem relógio, dock ou atalhos atrás. Entra ouvindo, conversa por voz sem sair da tela, Encerrar desliga microfone, reconhecimento e voz. Boas-vindas seguem na mesma tela limpa: tocar nela abre a resposta; sem responder, some em 3 minutos.
- Voz humana: feminina `marin` (reserva `coral`) e masculina `cedar` (reserva `onyx`), as mais naturais do catálogo OpenAI, velocidade natural 1.0 e instruções detalhadas de atuação brasileira — respiração, micro-pausas, emoção contida, ritmo de conversa. Frontend prepara o texto para fala (sem símbolos/link/markdown), quebra em frases curtas, busca a próxima enquanto a atual toca, cache por frase e boca pelo nível real. Fallback local honesto sem pitch forçado, frase por frase.
- Ícones nativos próprios premium de Galeria (`icons/gallery-x1.svg`) e Câmera (`icons/camera-x1.svg`): preto/azul eclipse, luz ciano, estrela e reflexo no estilo X1, SVG detalhado embutido na Home, chat, bloqueio, painel Galeria e Gcam. Nenhum emoji genérico de galeria/câmera.

## v11
- Configurações premium em telas curtas por seção, sem rolagem grande.
- Navegação ida e volta nativa: pilha de telas, botão voltar do aparelho/gesto e botão Voltar sempre para a tela anterior.
- Tela inteira 100dvh com safe-area e fullscreen no primeiro toque quando o navegador permite.
- Cidade e clima reais na Home (Open-Meteo, grátis sem chave) quando a localização é permitida.
- Personalização explícita: cor, relógio, ícones, papel de parede e voz; botões Permitir/Não permitir fortes.
- AURA acima do meio quando ativa; hora e resto somem e voltam quando ela some. Live só ela + Encerrar, vozes marin/cedar.

## v12 — menu compacto e chat único organizado
- Menu AURA menor e premium, sem rolagem: opções de voz removidas do menu (ficam só nas Configurações), botão branco destacado **Chat principal** logo no topo do menu e campo "Fale com a AURA" enviando direto para ele.
- Chat único que se organiza sozinho: categorias automáticas (Conversa, Tarefas, Agenda, Criações, E-mail, Apps) com contadores, filtro por categoria, busca no histórico e mensagens salvas no aparelho já categorizadas.
- Todas as opções do menu revisadas e funcionando: Como posso ajudar (Live), Conversar/Chat principal, Executar tarefa, Agendar, Apps, E-mail, Notificações, Foco, campo de mensagem, engrenagem (Configurações) e fechar/voltar com navegação ida e volta.

## v13 — nome próprio do aparelho
- Hora pequena removida da linha do topo; fica só a hora principal da Home (e o relógio analógico).
- Tocar no nome no topo (AETHER X1) abre a opção de colocar nome próprio do aparelho/sistema: salva no aparelho, aparece no topo, menu, tela de bloqueio e título, troca quando quiser e pode voltar para AETHER X1. Também em Configurações → Personalização e por comando à AURA ("muda o nome do aparelho para ...").

## v15 — Gcam X1 filtros reais
Beleza forte natural (pele suave só onde há tom de pele, luz no rosto, cor saudável, nitidez de olhos/detalhe, sem deformar geometria), HDR por curva de tom, Rosto, Sem riscos por mediana, 2K com ampliação em etapas até 2048 no lado maior. Antes/depois com slider Comparar, força ajustável, Aplicar empilha, Desfazer volta, Guardar no X1 interno e Salvar no celular só com Sim.

## v15
- Navegação ida/volta corrigida na raiz: pilha de telas + guarda no histórico, voltar sempre à tela anterior e nunca sai do app (câmera→foto→voltar→câmera).
- Upgrade premium: botões só com nome e preço; limites de cada plano mais fortes.

## v16 — plano Personalizado
- Botão **✦ Personalizado US$499/ano** na grade de Upgrade (largura total, ouro/violeta) e em Configurações → Planos.
- Tela curta: o que recebe (voz do seu jeito, nome/cores próprios, funções sob medida, limites no topo acima do X4, atualização só na sua área) e como funciona (preenche, manda referência, envia com um clique, Bruno recebe/aprova/atualiza só a área do cliente).
- Formulário de personalização: nome/contato, voz (feminina/masculina/do meu jeito + descrição), nome do aparelho/agente, cores, funções, limites, referência por imagem (guardada no aparelho, prévia), link e texto/observações.
- Enviar: pedido guardado local (`x1_custom_plan_orders` + item nas criações), confirmação na tela e e-mail pronto com um clique para o Bruno (`mailto:`, sem cobrança nesta tela; imagem de referência pode ser anexada pelo cliente no e-mail).
- Limites CUSTOM no app e backend acima do X4. Navegação ida/volta v15 mantida (Upgrade → Personalizado → voltar → Upgrade).


## v17 — Home viva e motores

- Segurar ícone de app/criação entra em edição e arrasta para qualquer posição/página; posição salva no aparelho, troca com o ocupante do destino.
- Tocar no vazio da Home abre opções (nova área, criar atalho, personalização, mover ícones); duplo toque no vazio cria área em branco direto. Páginas deslizam com pontinhos.
- Botão + na Home abre a loja de atalhos com busca e atalho personalizado (nome + endereço, instala com Sim). Pedir à AURA por texto/voz (“instala o WhatsApp”, “cria atalho para site.com”, “nova área”, “move o Spotify para a área 2”) executa ou deixa pronto com Sim.
- Motores/memória: card em Configurações com cérebro AURA, armazenamento, proteção contra limpeza, criações/apps/áreas e notificações; memória persistente pedida na abertura.
- Navegação ida/volta da v15 mantida.

## v18 — notificações reais, voz em 2º plano, login/e-mail
- Notificações do aparelho via Service Worker `showNotification` com ícone/badge do X1, vibração, ações Sim/Não e `notificationclick` abrindo/focando o app em `?open=notificacoes`; folha Permitir/Não permitir estilo nativo após login; agenda/lembretes/criações notificam.
- Voz em segundo plano: áudio premium tocando continua ao minimizar, MediaSession (controles do sistema), retomada da síntese local e WakeLock quando visível. Limite honesto: navegador/PWA não garante escuta contínua com app fechado nem push sem servidor; isso é da APK nativa (serviço em 2º plano + FCM).
- Login valida e-mail/senha, confere senha do e-mail nativo, Gmail entra local e caixa abre no atalho Gmail com login do usuário; criar e-mail nativo exige 16+. Envio/recebimento reais do @aetherx1.com seguem dependentes de domínio+provedor (501 honesto sem env).

## v19 — plugins grátis funcionais (custo zero, sem Google/OAuth)
- Área **Plugins** no menu (e na loja de atalhos): ligar/desligar, testar agora, premium eclipse. Navegação ida/volta intacta (painel na pilha).
- Ligados de verdade, sem chave paga: **Clima** Open-Meteo, **Mapa e rota** OpenStreetMap/Nominatim + OSRM, **Wikipedia** pesquisa/resumo, **Câmbio** ExchangeRate-API aberto, **Tradução** MyMemory livre (tradutor do aparelho quando existe), **Notícias** BBC News Brasil RSS público. AURA usa por texto/voz (“clima hoje”, “rota até…”, “o que é…”, “quanto está o dólar”, “traduz … para inglês”, “notícias de hoje”) e responde com a fonte; cache local e intervalo mínimo respeitam os serviços grátis; falha vira aviso honesto, sem inventar.
- `api/plugins.js`: proxy leve sem chave só para RSS sem CORS e Nominatim identificado (allowlist notícias/lugar/reverso, cache na borda). Nada de Google: sem Drive/Docs/Agenda/Gmail OAuth, sem vídeo de verificação. Gmail segue só atalho vivo com login do usuário.
- **Conectar com login seu:** GitHub, Notion e Todoist entram como atalho instalado com Sim + login do usuário — sem OAuth fingido. Atalhos vivos WhatsApp/Instagram/YouTube/Spotify/Gmail na mesma área.
- **Navegação por voz na Live:** com a Live ativa, pedir já navega sem clicar — “abre configurações”, “vai pra galeria”, “abre plugins/planos/apps/e-mail/câmera/notificações/chat/menu”, “volta”, “fecha”, “home”, “encerra a live”. A AURA executa, confirma falando e continua ouvindo para o próximo pedido; Sim/Não por voz só nas ações fortes que já pedem confirmação.

## v20 — sistema vivo contínuo (fila de trabalhos)
- AURA contínua: mandar um trabalho não para a conversa. Chat e Live seguem respondendo enquanto ela trabalha; novos pedidos entram numa **fila visível** (menu → Trabalhos, pílula na Home) e executam **um a um**, sem se perder.
- Cada trabalho: `queued → awaiting (Sim/Não) → running (progresso/estágio) → done/failed/cancelled`, estado salvo no aparelho (`x1_jobs_v20`) a cada transição. Aprovação Sim/Não fica na frente da fila sem bloquear a conversa; Não cancela e a fila segue; falha fica registrada com **Tentar de novo**; cancelar funciona na fila e durante a execução.
- Sair e voltar: estado retomado ao reabrir — aprovação esperando reaparece, trabalho aprovado interrompido no meio volta a executar e o resultado é guardado uma única vez (id do item fixo por trabalho, sem duplicar).
- Notificações com ícone do X1: **Preciso do seu Sim** (ações Sim/Não na notificação do aparelho), **AURA trabalhando**, **Trabalho pronto** e falha. Tocar abre direto na aprovação (`?open=aprovacao&job=…`, com `decision=yes/no` vindo do botão da notificação), no resultado (`?open=resultado&job=…&item=…`) ou em Trabalhos. Cartões internos também têm Sim/Não e Abrir resultado.
- Comandos: “quais trabalhos / abre a fila” mostra a fila; “cancela o trabalho” cancela o último ativo. Pergunta/conversa, navegação por voz, plugins e comandos imediatos não viram trabalho.
- Limite honesto navegador/PWA: com o app totalmente fechado, o navegador pode congelar/matar o JavaScript — a fila não executa em segundo plano garantido nem recebe push sem servidor. O estado fica salvo, ela retoma ao reabrir e notifica aprovação/resultado assim que volta (ou enquanto a página/SW está vivo). Execução e push garantidos com app fechado são da APK nativa (serviço em 2º plano + FCM).


## v21 — chat fixo, ícones reais, agenda
Chat preto sólido bolha branca usuário / escura AURA, ícones reais via favicon oficial com fallback, Agenda dedicada, configurações polidas, botão + some sobre painéis/chat.

## v22 — ponte nativa Android
- `window.AetherNative.notify/keepAlive` quando rodando na APK: notificações nativas com Sim/Não e serviço em segundo plano; no navegador/PWA o comportamento anterior é mantido.
- Cache `aether-x1-v22`.


## v23 — nova mascote oficial AURA
Ser luminoso sentado da referência de Bruno, adaptado preto/azul/ciano eclipse em alta resolução, vivo com olhos/boca/piscar/respiração/olhar/estados e notebook transparente no colo no modo trabalho. Cache `aether-x1-v23`.

## v24 — Espaço Dual (conta dupla)
Clonar atalhos/apps web dentro do X1, estilo Dual Apps: menu **Espaço Dual**, loja com **＋ Outra conta** em app instalado, perfil **Pessoal/Trabalho** ou nome personalizado, confirmação Sim/Não, cópia na Home com **selo Dual** (2, 3...) e label próprio. Remover uma conta não toca a outra (principal ou cópia). AURA entende “clona o WhatsApp para trabalho”, “abre o WhatsApp trabalho/pessoal”, “abre o Espaço Dual” e “remove a conta trabalho do WhatsApp”. Dados em `x1_dual_accounts` no aparelho.
- **Isolamento real na janela interna:** a cópia abre com `sandbox` de origem opaca (sem `allow-same-origin`): cookies/armazenamento separados da conta principal. Alguns serviços pedem login de novo ao fechar ou bloqueiam a janela; o aviso na tela diz isso.
- **Honesto — abre fora:** WhatsApp/Instagram e quem bloqueia janela interna abre no navegador/app real; aí a sessão pode ser a mesma da outra conta. Não fingimos sessão separada fora do X1.
- **Não clona APK Android instalado** nem app de banco: clona atalho/app web dentro do celular virtual.
- **APK/WebView:** a APK atual é um único WebView/processo; `CookieManager` é global do app, então perfil WebView verdadeiramente separado exigiria processo próprio com `WebView.setDataDirectorySuffix(...)` antes de qualquer WebView (arquitetura multi-processo) ou APK/flavor separado. Documentado, não implementado nesta v24 web; o isolamento entregue é o da janela interna acima.
Cache `aether-x1-v24`.

## v25 — ícones reais retina em todo o sistema
Auditoria completa de ícones (plugins, apps, menu, configurações, atalhos/Home, Dual, chat, agenda, notificações, bloqueio, clima, criações): o favicon antigo vinha borrado (ex.: WhatsApp 23×23px esticado). Agora os serviços externos usam o **glifo oficial vetorial embutido** (SVG, nítido em qualquer tela/retina, funciona offline): WhatsApp, Instagram, YouTube, Gmail, Google, TikTok, Spotify, Telegram, Maps, Wikipedia, X, Facebook, Netflix, Drive, Nubank, GitHub, Notion e Todoist; **Inter** usa o logo SVG oficial do próprio site; Itaú/Bradesco viraram wordmark vetorial nítido sobre a cor da marca (favicon deles era 16px). Atalho personalizado busca favicon 256px com fallback de inicial. Funções internas ganharam conjunto próprio premium em SVG de traço (menu, configurações, plugins grátis, clima, chat, bloqueio, criações) — sem emoji feio na interface; bandeiras de país/idioma mantidas. Cache `aether-x1-v25`.

## v26 — auditoria corrigida (sem publicar nesta etapa)
Correções da auditoria reproduzida, mantendo ícones v25, mascote v23, Espaço Dual, fila de trabalhos e chat preto:
- **Agenda:** shadow de `items` corrigido (agenda abre), entra na pilha de navegação (voltar certo) e título/tipo escapados.
- **Bloqueio:** padrão ou digital sozinhos bloqueiam no boot; `tryUnlock` exige o método registrado (PIN → padrão → digital, com alternativas no PIN); padrão novo exige **7+ pontos** (padrão antigo de 4–6 continua abrindo para não travar quem já tinha); `unlock()` sem verificação não abre.
- **Deep link atrás do PIN espera:** `?open=camera/galeria/apps/email/notificacoes` só executa depois de desbloquear (câmera não liga atrás do bloqueio); banner, folha de permissão e aprovação Sim/Não nunca aparecem sobre splash/login/bloqueio.
- **XSS:** atalho personalizado sanitizado na criação e na carga (nome/ícone/bg escapados, URL só http/https, `javascript:` removido); escape também em agenda, foto, cidade/clima, item, anexo e localização.
- **Backend `api/aura`:** plano do cliente não libera limite alto — teto conservador do servidor por IP (150 conversas/dia, 300 falas/dia, 20/30 por minuto, 900 tokens, 900 caracteres de voz, mensagem até 2000) mesmo declarando CUSTOM; `AURA_TRUSTED_IPS`/`AURA_DAILY_*_CAP` sobem o teto do dono sem código. Validação de tipos/tamanhos, idioma allowlist, origem cruzada recusada e ação `status` sem gastar upstream.
- **`api/email`:** relay fechado até ter auth — sem provedor 501; com provedor exige origem própria + `EMAIL_RELAY_TOKEN`, um destinatário validado, limites por IP. Frontend segue no envio preparado (mailto).
- **Plano na UI:** tocar em X2/X3/X4/Personalizado só mostra os planos, sem ativar pago nem cobrar; plano já guardado no aparelho é mantido.
- **Voz:** parar invalida a sequência e aborta o fetch em voo; boas-vindas não fala duplicado nem repete em chamada dupla; ouvir a outra voz não troca a escolha salva.
- **Chat:** plugin/navegação/Dual mostram a bolha do usuário uma única vez; lista de compras persiste de verdade; áudio não duplica bolha.
- **Navegação:** app externo sem `appWin` fantasma na pilha; login fora da pilha; voltar do app interno funciona mesmo com o iframe roubando o histórico; folhas Dual/Home na pilha.
- **Fila/Dual:** aprovação pendente não é sobrescrita por outro pedido; remover cópia Dual (e principal) pede Sim; badge Dual não duplica após remoção; nota de bloqueio cross-origin não afirma bloqueio sem prova.
- **Câmera:** geração protege fechar/flipar durante a abertura (sem stream vazado); foto só com stream ativo; **Aplicar** não reaplica o filtro (base limpa, desfazer restaura filtro/força); slider de força com debounce.
- **Plugins:** câmbio pela ordem no texto (“reais em dólares” ≠ “dólares em reais”) e número com milhar pt-BR (1.000,50); timeout em todo fetch de plugin e no tradutor do aparelho.
- **Configurações:** card Motores só na página “Agente e versão”; status do cérebro sem POST vazio enganoso; textos de versão v26.
- **Service worker:** cache `aether-x1-v26`; `/api/` e cross-origin nunca entram no cache; só resposta ok do próprio app, com fallback de navegação offline.

## v27 — mascote, Configurações, chat e Evolução invisível (sem publicar nesta etapa)
- **Mascote:** olhos/boca recalibrados simétricos no rosto (centros 88/112, boca 100 no viewBox 200), piscar/fala/olhar proporcionais a cada tamanho, respiração natural sem balanço torto. Antes olhos estavam em 86/122 e y=57 (perto do queixo), boca deslocada para 104.
- **Configurações:** causa raiz era aninhamento — ao montar as páginas, a última (Sobre) engolia todas as anteriores, que ficavam dentro de página oculta com altura 0. Corrigido o laço de montagem + flex das páginas; as 12 áreas abrem e voltam à grade.
- **Chat:** fundo preto, bolha do usuário branca, bolha da AURA azul; mensagem normal responde só em texto (voz só na Live, áudio enviado ou botão 🔊 ligado); conversa natural para mensagens pequenas sem virar tarefa; campo textarea que cresce, Enter envia, Shift+Enter quebra linha; chat segue a visualViewport para o teclado não cobrir conversa nem campo. Divisões do chat único mantidas.
- **Evolução/Growth invisível:** sem tela principal. Folha de permissão no início (movimento + localização + notificações, dados no aparelho); passos por sensor de movimento com app aberto e serviço da APK segurando o processo minimizado (app morto pelo sistema não conta — limite honesto da web); marcos/recorde/meta, caminhada detectada, dia bom para passear pelo clima/cidade, água em dia quente, resumo da noite, alarme por comando, plano de academia organizado pela AURA (2x–6x) com treino de hoje. Controle discreto em Configurações > Localização. Comandos: "quantos passos", "bebi água", "meta 10000 passos", "alarme às 6:30", "monta meu plano de academia 3x", "liga/desliga a evolução".
- **Validação Chromium real (cliques de mouse, logado):** 74/74 checks — geometria do rosto, menu, 12 áreas de Configurações ida/volta + funções (toggle, tema, PIN, voz), chat/agenda/apps/Dual/e-mail/trabalhos/notificações/plugins/galeria/upgrade ida/volta, chat bolhas/teclado/conversa, Evolução passos/água/academia/alarme/permissão, Live abre/encerra. Zero erros JS. Cache `aether-x1-v27`.

## v28 — mascote AURA motor EYVA
Corpo simétrico novo sem orelha/rosto embutido, olhos/boca azuis centrados, motor spring de movimento (respiração, piscar aleatório, olhar, boca por nível de voz, estados pensando/trabalhando/sucesso/erro/dormindo) em todos os lugares.

## v29 — Apps dentro do X1 + Dual estilo Dual Apps
- **Área Apps limpa:** só ícone + nome + instalado/contas. Sem "ABRE FORA"/"JANELA INTERNA", sem textão. Instalar = Home do X1; instalado = abrir aqui dentro ou **Clonar Dual** (duas opções).
- **Tudo abre dentro:** janela interna tela cheia; quem bloqueia incorporação (WhatsApp/Instagram/Gmail/bancos etc.) abre na **janela nativa da APK** (WebView top-level do próprio X1, login normal lá dentro, voltar retorna ao X1) ou, no navegador, numa tela interna honesta com **Abrir aqui dentro**, **Leitura aqui dentro** (página pública via `api/reader.js`, allowlist, sem scripts/formulários/cookies — banco/WhatsApp/Gmail fora do proxy), clonar Dual e atalho. Nenhum caminho principal joga para o app original fora; botão "Abrir fora" removido.
- **Dual estilo Dual Apps:** primeira vez lista os **apps do celular** na APK (ponte `listInstalledApps`, visibilidade via `<queries>` MAIN/LAUNCHER, sem `QUERY_ALL_PACKAGES`) com **Duplicar** um toque; na web lista os instalados no X1. App com versão web vira cópia Dual que abre/faz login dentro; app sem versão web vira cópia hospedada no Dual/Home do X1 — honesto: Android não roda cópia de APK instalado dentro de outro app sem perfil de trabalho, e a sessão da janela nativa pode ser compartilhada (CookieManager global).
- **Atalho na tela do celular:** APK fixa atalho (ShortcutManager) abrindo o clone dentro do X1 (`?open=app&app=...`, deep link tratado após login/desbloqueio); PWA usa o prompt de instalação quando o navegador oferece, senão instrução + link copiado.
- AURA: "coloca o WhatsApp na tela do celular", "lê o Nubank aqui dentro", "apps do celular", além dos comandos Dual existentes.
- Cache `aether-x1-v29`. Publicação: `index.html`, `sw.js`, `README.md` na raiz + `api/reader.js` em `api/`.


## v30 — conexões/acessos dentro da máquina
- Estado de conexão por app/cópia Dual guardado no aparelho (`x1_connections_v30`): conectado, precisa entrar, instalado, desconectado. A AURA identifica na hora (“quais conexões?”, “estou conectado no WhatsApp?”) e reconecta inline abrindo o login na janela interna/nativa, sem mandar para Plugins nem para fora. “Conectei o X” confirma e ela lembra.
- Plugins grátis com teste real de saúde (clima/mapa/Wikipedia/câmbio/tradução/notícias), estado guardado e botão “Testar conexões e plugins agora” na área Plugins, com resumo das conexões do aparelho.
- APK v30: link externo da janela principal abre na janela nativa do X1 (não no navegador fora); janela de app com popups de login dentro, upload de arquivo, permissões de mídia/localização, download interno e voltar correto.
- Honesto: sem OAuth Google (verificação), banco/Meta podem bloquear incorporação — login só na janela nativa, sem fingir sessão.

- Mascote oficial v30: personagem branco de capuz azul e gema vermelha acenando, recortado com transparência, rosto/movimento/estados recalibrados em todos os lugares, notebook no modo trabalho.
- Navegador interno: página viva na janela interna/nativa do X1 (“abre o navegador”, “abre o site …”), voltar devolve à máquina. Steel/Obscura não ligados: exigiriam chave/custo/configuração própria; preparado honesto sem travar o resto.

## v31 — Navegador X1 (50 apps) + SEO + mascote limpa
- **Apps enxuto:** grade com os 50 apps úteis do dia a dia (9 categorias, busca, chips de categoria), tocar instala com Sim na Home e abre **dentro do sistema**; instalado pode **clonar no Dual** e ir para a tela do celular. Voltar sempre devolve à tela anterior.
- **Verificado nos cabeçalhos reais (2027-01-01):** 7 abrem em janela incorporada (Trello, Banco Central, Amazon Brasil, Maps, Moovit, Khan Academy, Wikipédia). Os outros 43 bloqueiam incorporação (X-Frame-Options/frame-ancestors) e abrem na **janela nativa da APK** com login normal lá dentro; na web, tela interna honesta com Abrir aqui dentro, **Leitura aqui dentro** (página pública via `api/reader.js`, allowlist ampliada só para páginas públicas — banco/Gov.br/saúde/login fora do proxy), Clonar Dual e atalho. Nada joga para o app original fora.
- **AURA abre pelo nome:** "abre o iFood", "abre os apps" — instalado abre, não instalado pede Sim e já abre.
- **Plugins limpos:** ícones reais em tile, texto curto, sem citações de fonte nas respostas; pedir e ela faz (clima, mapa, Wikipedia, câmbio, tradução, notícias + conectar GitHub/Notion/Todoist com login dentro).
- **Home cru Android:** tocar abre direto, segurar move/personaliza arrastando, sem seleção/copiar-colar nos ícones.
- **Sim/Não exato:** aprovação mostra nome exato da criação e horário do pedido; notificação "Preciso do seu Sim — <nome>" com Sim/Não na fila, no chat, no banner e na notificação do aparelho (APK).
- **Mascote oficial:** imagem do Bruno (branco, capuz azul, gema vermelha, acenando) recortada limpa, sem retângulo branco; boca alinhada ao rosto inclinado, viva em todos os lugares.
- **SEO/público:** `x1.kivryn.co` responde 200 público. Título/descrição/canonical/OpenGraph/Twitter/JSON-LD no HTML, linha visível na tela inicial, `robots.txt` (Allow /, Disallow /api/) e `sitemap.xml` na raiz, manifest atualizado. Cache `aether-x1-v31`.
- **APK v31:** versionCode 31, abre direto em `https://x1.kivryn.co/`, mesmo certificado (atualiza por cima).
- Publicação (pai): `index.html`, `sw.js`, `README.md`, `manifest.webmanifest`, `robots.txt`, `sitemap.xml` na raiz + `api/reader.js` em `api/`. Depois: Search Console (propriedade kivryn.co já verificada) enviar sitemap `https://x1.kivryn.co/sitemap.xml` e pedir indexação da URL.
- E-mail grátis no domínio real: `nome@x1.kivryn.co`, acesso único, caixa com boas-vindas da AURA, compor/enviar preparado com Sim; receber/enviar externos ligam com Cloudflare Email Routing + Resend no domínio (pai, no navegador logado) — sem fingir antes.
- Compartilhar: `og-image.png` 1200×630 azul vivo com a AURA (não fica preto), OpenGraph/Twitter apontando para ela.

## v32 — mascote alta qualidade + e-mail corrigido
- Mascote recriada 2048px a partir da referência (branco, capuz azul, gema vermelha, acenando), rosto em branco na base e olhos/boca animados simétricos por cima (olhos 84/116, boca centrada 100), sem anel/glow pesado, asset 1536px WebP q94 embutido. Motor base EYVA: respiração, piscar, olhar, boca pela voz, pensando/trabalhando (notebook no colo)/esperando/sucesso comemorando/erro/dormindo descanso, em todos os lugares.
- E-mail: causa raiz era z-index — painel (42) abria atrás da tela de login (50), clique parecia não funcionar. Painel 52, confirmação 62, validação campo a campo com foco, Enter cria, já tem e-mail abre a caixa, após criar vai direto para a caixa. Idade 16+.

## v32 checkpoint — login Kivryn (ponte segura, preparada)
- Botão "Entrar com minha conta Kivryn" no login + `api/kivryn-login.js`: Auth oficial Supabase no servidor, anon key só em env Vercel (`KIVRYN_SUPABASE_URL`, `KIVRYN_SUPABASE_ANON_KEY`), senha nunca gravada/logada, rate-limit, mesma origem, plano lido via RLS com token do próprio usuário (só leitura). Sem env: 501 honesto na tela, sem fingir. Ligar = colar as 2 envs na Vercel do X1 (clique do dono); benefícios/conexões/criações sincronizam depois dessa ligação, com autorização.

## v33 — voz/botões, Apps 3 colunas, mascote reta, atalho Kivryn
- Causa voz: Android WebView não tem SpeechRecognition (Live/mic mortos) e
  folhas de permissão (z999/998) cobriam Encerrar/botão central.
- Transcrição no servidor: `api/aura.js` action `stt` (base64 curto ->
  OpenAI transcriptions, chave só em env). Live sem SR grava segmentos com
  detecção de silêncio; mic do chat grava e transcreve no servidor.
- TTS: áudio destravado no primeiro toque (elemento compartilhado), Ouvir
  força mesmo com voz desligada nas configurações.
- Folhas de permissão escondem na Live/painéis/chat e sobem acima do dock.
- Apps: grade 3 colunas centralizada, sem rolagem horizontal, nomes completos.
- Mascote sem inclinação (rotate 0), centralizada.
- Atalho Kivryn no dock junto Galeria/Câmera (ícone K azul órbita), abre
  dentro (janela nativa na APK / janela interna na web), mesma conta.
- APK v33 (versionCode 33) mesmo certificado, atualiza por cima.
- Limite nativo honesto: casca Android é Java nativo (notificações, serviço,
  janela de apps, atalhos, permissões); sistema/50 apps web/Dual rodam em
  WebView porque são versões web atualizadas dentro do X1. Kotlin/Compose
  total exigiria reescrever todas as áreas e perderia os apps web dentro;
  loja exige AAB + chave de upload própria + ficha/política/teste fechado.

## v34 — EYVA oficial também no X1
- EYVA oficial do Kivryn (lilás felpuda, headset prateado, olhos ciano, bolha) copiada como asset, sem tocar no app Kivryn.
- Seletor AURA/EYVA no menu e em Configurações → Agente e versão, persistido em `x1_agent_choice`.
- Mesmos estados/movimentos do motor vivo: Live, chat, trabalho com notebook, comemoração, descanso, fala e olhar.

## v35 — mascotes alta qualidade AURA + EYVA (sem publicar nesta etapa)
- Folhas de estados 2048px geradas a partir das referências oficiais (AURA capuz azul/gema vermelha; EYVA lilás felpuda/headset prateado sem bolha): idle acenando, trabalho com notebook de vidro e mãos/pata visíveis, comemoração braços/pata levantados, descanso olhos fechados.
- Recorte transparente alinhado 1024px, WebP 768px embutido; mesma base de código/motor vivo para as duas (respiração, olhar, estados, crossfade de pose), seletor AURA/EYVA mantido.
- Área pública Google conferida: robots.txt, sitemap.xml, canonical/OpenGraph/Twitter/JSON-LD e og-image 1200x630 no projeto; Search Console já tinha sitemap enviado e indexação pedida na v31 (indexação depende do Google).

## v38 — correção Home/Gcam/voltar (vídeo do Bruno)
- Causa raiz: `store` usado pela mascote antes da declaração (TDZ) matava o script principal: relógio `--:--`, bateria `--%`, mascote vazia, navegação morta. Store movido para o topo.
- Bateria real via ponte nativa `AetherNative.batteryLevel()` (WebView não tem `navigator.getBattery`).
- Relógio analógico mais visível, digital sem corte, mascote acima do dock, toast sem cobrir a mascote, folhas de permissão escondidas na Gcam.
- Gcam: sem play gigante do WebView, `play()` explícito, fallback de constraints, erro fica na tela com dica.
- Voltar determinístico: botão/gesto pela pilha interna (`__x1Back`), APK chama a pilha em vez do histórico do WebView.
- Cache `aether-x1-v38`. Comparativo: `v38-web-vs-apk.png`.

## v39 — AURA viva, menu limpo, navegação reconciliada
- Só AURA (branca, capuz azul): EYVA oculta por enquanto, seletor removido do menu e das Configurações, padrão forçado AURA mesmo com escolha antiga salva.
- Pose nova `calm` (braço descansado, olhos abertos) como padrão; acena/comemora de vez em quando e volta ao descanso. Coordenação motora: transferência de peso, respiração, inclinação e aceno de cabeça sincronizado à voz.
- Menu sem mascote grande e sem campo inferior, compacto e sem rolagem (412×915 e 360×740 conferidos).
- Home: clique rápido no vazio não dispara nada; segurar ~650ms abre opções/área (ícone: segurar 600ms para mover).
- Navegação ida/volta reconciliada com as telas visíveis antes de voltar (pilha sem entradas mortas), voltar nativo `__x1Back` idem.
- Cache `aether-x1-v39`.

## v40 — badge real, Galeria/Câmera, designer forte, AURA viva sem bug
- Badge azul fixo (ex.: "3") removido na raiz: avisos informativos nunca eram marcados como lidos e contavam para sempre. Agora o badge (botão central e menu) só conta pendência real esperando decisão (Sim/Não, aprovação de trabalho, e-mail pronto), sem duplicar o mesmo pedido. Sem pendência: nenhum badge, menu limpo, "Tudo limpo". Com pendência: opção Notificações do menu destacada com badge e "N pendente(s) esperando você". Abrir Notificações marca os avisos informativos como lidos; a pendência continua até decidir.
- Galeria de verdade: importar várias fotos com orientação EXIF corrigida (`createImageBitmap` from-image), erro de formato avisado sem travar as outras, contagem de fotos, estado vazio profissional com ações, células com data/origem (Gcam), preview com papel de parede/salvar/compartilhar/excluir.
- Câmera de verdade: botão "Permitir câmera" quando a permissão é negada (retry na tela), grade de terços profissional, obturador com anel, salvar no X1 com recompressão se gigante e erro de espaço avisado (sem perder a foto da tela).
- Designer forte nas áreas: painéis com profundidade azul, cartões de vidro, botões premium, notificações e galeria em alto nível, sem quebrar menu sem rolagem.
- AURA viva verificada e corrigida: olhos/boca/olhar eram variáveis sem elemento (não piscava nem mexia a boca). Agora pálpebras reais alinhadas por pose (calm/work/idle/celebrate) piscam, boca abre com o nível real da voz (analisador reutilizado sem erro nos chunks), olhar desloca o rosto, respiração/peso/cabeça por spring, gesto acena de vez em quando e não comemora falando/no Live, modo trabalho com notebook de vidro e balanço de digitação, troca de pose sem flicker (poses pré-carregadas), timer de estado sem corrida (volta ao Live, não à Home), não dorme durante o Live.
- Cache `aether-x1-v40`. Validação Chromium 412×915: badge 3 infos = limpo, 1 pendência = badge 1 no centro e no menu, resolver = limpo; galeria importa/abre/ações; câmera fake 1920×1080, foto, filtro HDR, guardar e aparecer na galeria; mascote movimento amostrado (respiração/peso/cabeça/piscada variando), boca segue a voz e fecha, trabalho = pose notebook. Screenshots: `v40-menu-pendente.png`, `v40-galeria.png`, `v40-live-calm.png`, `v40-live-work.png`, `v40-blink-mouth.png`.
- Configurações sem overlap/corte (screenshot Brave): grade com `grid-auto-rows:max-content`, cartões com altura automática pelo conteúdo (Design/Localização crescem), linhas internas quebram sem cortar, título responsivo. Provado 412×780 e 360×740: 12/12 áreas abrem com conteúdo, 0 overlaps, 0 texto cortado, rolagem só quando a tela é curta. Screenshot: `v40-settings.png`.

## v41 — instalar discreto, só AURA, badge migrado
- Removido o texto gigante "X instalado na sua Home." (era o `say()` da AURA + notificação): ao confirmar Sim, o app aparece rápido na Home, volta para a Home, ícone novo ganha destaque curto (pop + anel) e só um toast pequeno "✓ X na Home" por 1,6s. Mesmo para cópia Dual.
- Só AURA branca: escolha antiga EYVA migrada para AURA na abertura, classe `is-eyva` removida, mascotes forçadas AURA. Cache novo `aether-x1-v41` + SW atualiza e recarrega uma vez para sair do cache antigo (EYVA/badge velho no Brave).
- Badge só pendência real com migração do estado antigo: avisos informativos viram lidos, confirmação de app já instalado/Dual já clonado sai como resolvida, duplicatas da mesma pendência ficam só a mais nova. Sim/Não de verdade continua contando.
- Validação Chromium 412×915 com estado antigo simulado (EYVA salvo + 5 notificações velhas): agente AURA, badge nenhum, 0 mascotes EYVA; instalar Trello: sem texto gigante, toast pequeno, ícone na Home com destaque, 0 erros JS. Screenshot: `v41-home-install.png`.

## v42 — sem agente visual, Live LED verde, apps todos dentro
- Agentes visuais removidos de todos os lugares (Home, menu, chat, Live, confirmação, notificações): botão central vira orbe limpo com ondas de voz. AURA continua existindo por voz/texto, sem mascote.
- Live sem mascote e tela livre: bordas da tela com LED verde suave sombreado (respiração lenta, relaxante, não incomoda) indicando ligado; relógio, dock, apps e painéis continuam visíveis e navegáveis durante a Live — navegar, trabalhar e conversar ao mesmo tempo (abrir Apps, voltar e ir para a Home não desligam a Live). Encerrar vira pílula pequena discreta no canto inferior direito, acima do dock. Voz desliga: "desliga", "tchau", "encerra a live", "para de ouvir" (só durante a Live).
- Apps todos dentro, botões com menos coisas: barra da janela do app só com Voltar. Na APK, os 50 apps abrem na janela nativa do X1 (top-level, login normal lá dentro, inclusive os que aceitam janela incorporada). Na web, abertura direta dentro na melhor rota real: 8 incorporados (Trello, Banco Central, Amazon, Maps, Moovit, Khan, Wikipédia, Waze), 32 em leitura pública dentro (YouTube, Spotify, Instagram, X, TikTok, Notion, Discord, Canva etc., leitor com allowlist ampliada) e 10 de login que o navegador bloqueia em janela incorporada (WhatsApp, Gmail, Meet, Drive, Docs, Planilhas, Agenda, Nubank, Uber, Meu SUS) com tela mínima de 1 botão principal "Abrir aqui dentro" + Clonar/Tela do celular pequenos. Nunca direciona para fora.
- Cache `aether-x1-v42` + SW recarrega uma vez. Validação Chromium 412×915: 0 mascotes no DOM, orbe central com 5 ondas, Live com LED aceso/dock/relógio visíveis/Encerrar 89×38 no canto, navegar Apps→voltar→Home mantendo a Live, voz "desliga" encerrando, ponte nativa simulada recebendo os 50 apps, rotas web 8/32/10, 0 erros JS. Screenshots: `v42-live-led.png`, `v42-home-sem-agente.png`. Limite honesto: login completo dos 10 bloqueados só na janela nativa da APK (segurança do navegador, sem proxy de senha); só o aparelho do Bruno prova login real, microfone e LED no uso.

## v43 — cor da Live pela voz (masculina azul, feminina verde)
- Bruno: "Na voz masculina usa cor azul". Feminina mantém o LED verde suave da v42 e o orbe central passa a verde; masculina troca LED das bordas, orbe central e pílula Encerrar para azul, com transição suave de cor.
- Troca em tempo real: mudar a voz nas Configurações, por comando de voz ("voz masculina"/"voz feminina") ou em outra aba reflete na hora, inclusive com a Live já ligada, sem reiniciar a Live.
- Botões de voz ganham ponto de cor (verde na feminina, azul na masculina).
- Cache `aether-x1-v43` + SW recarrega uma vez.

## v44 — voz e Live de verdade (correção raiz, sem publicar nesta etapa)
- Bruno: "a voz não tá funcionando e nem live". APIs de produção conferidas reais: status/chat/TTS feminina+masculina/STT 200 (áudio MPEG, transcrição correta).
- Causa 1 (Live): dependia de SpeechRecognition quando ele existe — no Brave o serviço não responde (erro em loop) e nunca caía para a transcrição no servidor. Agora a Live usa sempre MediaRecorder + STT no servidor (`/api/aura` action stt), igual à APK, com detecção de silêncio adaptativa (piso de ruído), espera a AURA terminar de falar antes de gravar (não se ouve), saudação falada "Tô ouvindo. Pode falar.", erros de permissão claros (bloqueado/ocupado/sem microfone) e sem toast em loop.
- Causa 2 (voz muda): o analisador de boca desviava o áudio para AudioContext mesmo suspenso — tocava sem som. Agora só desvia com contexto rodando, destravado no gesto; sem contexto, voz toca direto. Play bloqueado por autoplay pede toque e retoma no toque.
- Causa 3 (silêncio sem explicação): cota de voz era queimada antes de tocar e limite/falha eram silenciosos. Agora conta só depois que toca, limite avisa na tela e Ouvir (force) sempre fala (teto do servidor continua). Falha premium avisa e cai para voz do aparelho.
- LED mantido: feminina verde, masculina azul; Encerrar discreto e voz "desliga" seguem. Cache `aether-x1-v44`.

## v46 — precisão: conversa contínua fluida, criação Sim/Não, áreas firmes
- Bruno: "a AURA está descontrolada... conversa não funcionou de verdade, conversa contínua fluida, criação botão, câmera e outras áreas fracas".
- Causa raiz do descontrole: a Live esperava a voz terminar olhando só se o áudio já estava tocando; mas `say()` tinha 650ms de atraso e o TTS ainda buscava o áudio — nesse intervalo ela começava a gravar, ouvia a própria voz, transcrevia, respondia a si mesma e entrava em loop. Correção: estado de fala rastreado desde o pedido até o fim, `say()` imediato sem duplicar, Live com máquina de estados visível (Ouvindo/Pensando/Falando), interrupção por voz (falar por cima para ela), descarte de eco/frase própria e de transcrição repetida, conversa serializada sem sobreposição.
- Criação: frases naturais ("quero uma lista...", "me faz...") entram na fila; **Sim/Não por voz decide** o cartão aberto (antes "sim" virava conversa fiada); trabalho pronto avisa por voz na Live + nota no chat + notificação, guardado em Criações/Trabalhos, sem anúncio duplicado.
- Conversa natural: histórico curto (10 turnos validados) vai ao backend (`api/aura.js`) — ela lembra do fio ("meu cachorro se chama Rex" → responde o nome). Timeout do chat 20s.
- Áreas auditadas: menu, Configurações, Apps (59 células), Galeria, Gcam (câmera falsa 1920px, captura limitada a 1920 para filtro não congelar), Chat — todas abrem, 0 erros JS. Confirmação Sim/Não sempre na frente (z-index 90). Cache `aether-x1-v46`.
- Validação Chromium 412×915, mic/câmera falsos, APIs de produção via proxy: criar nota → Sim por voz → trabalho done + item guardado; Live com fala real transcreveu, enfileirou e abriu Sim/Não sem loop da própria voz; backend com histórico testado unitário. Só o aparelho do Bruno prova microfone/permissão reais e fluidez final. Publicar junto: `index.html`, `sw.js`, `README.md` e `api/aura.js`.

## v47 — apps cara de nativo, Dual separado de verdade, atalho direto (sem publicar nesta etapa)
- Bruno: apps na APK "mostram como se fosse WebView" — era a barra nativa (Voltar + título "dentro do X1" + recarregar) por cima do serviço. APK v47 remove a barra: tela cheia imersiva, splash nativo do app (ícone na cor do app + nome, some ao carregar, erro com "Tentar de novo"), progresso fino no topo, voltar flutuante discreto que esmaece (toque volta, segurar recarrega), gesto/botão voltar do aparelho, vídeo em tela cheia, popup de login dentro, upload galeria + câmera direta, download com cookies da sessão.
- Dual de verdade na APK: cada perfil (Trabalho/Pessoal/outro) roda em processo próprio (`:dual`/`:dual2`/`:dual3`) com `WebView.setDataDirectorySuffix` antes de qualquer WebView — cookies/localStorage/banco separados da conta principal. Duas contas do mesmo serviço logadas ao mesmo tempo sem misturar, igual Dual Apps. Limite: 3 perfis Dual; nome customizado cai no terceiro perfil.
- Atalho Home do celular: ícone desenhado do app (inicial na cor dele, selo "2" no Dual) abrindo direto na janela nativa com splash, sem passar pela Home do X1; voltar sai para a tela do celular. URL direta só para hosts conhecidos dos 50 apps + Kivryn; resto cai no deep link web seguro. Atalho na Home virtual segue igual (ícone com selo Dual).
- Web v47 chama a ponte nova (`openAppWindowV2`/`pinAppShortcut` com perfil/slot/inicial/cor) e cai para a ponte antiga sem APK v47; textos do Dual atualizados. Cache `aether-x1-v47`.
- APK: `~/workspace/your_files/aether-x1-v47-hibrida.apk`, versionCode 47, mesmo certificado (atualiza por cima). Publicar web junto: `index.html`, `sw.js`, `README.md`. Só o aparelho do Bruno prova login real nos apps, duas contas simultâneas, atalho fixado e visual final.
