# AETHER X1 — KIVRYN

Your personal AI operating system. Celular virtual isolado da AETHER Systems: tela de início, login direto, Home com relógio vivo, EYVA única no centro, Sim/Não em toda criação, notificações do próprio sistema, agenda/lembretes/notas salvos na máquina virtual local, e-mail pronto para só clicar enviar, tela de bloqueio com PIN e papel de parede trocável.

PWA instalável (web + Android/TWA-ready), offline básico via service worker. Sem custo de nuvem nesta versão: tudo local no aparelho. Integração Kivryn é opcional nas Configurações e reaproveita conta/conexões existentes quando ligada.

## Publicação
Projeto Vercel `mr-digital/aether-x1-virtual`, conectado a este repo. O build gera os ícones PNG oficiais a partir de `scripts/build_icons.py`.

## Arquitetura — dois modos, um sistema vivo
Régua: Muse / ChatGPT / Kivryn. A pessoa tem dois celulares: o normal e o baixado (este). O sistema trabalha vivo sem levar o usuário para outro lugar.

- **Modo conectado (integração Kivryn ligada):** todas as conexões/plugins do Kivryn trabalhando dentro do celular virtual, reaproveitando conta, benefícios e integrações existentes — custo de nuvem praticamente zero além do que já existe.
- **Modo nativo seco/vivo (sem conexão):** a EYVA se vira sozinha e cria tudo aqui dentro — site, personalização, tarefas, arquivos, agenda, notas, lembretes, e-mail pronto — com o mesmo poder de criação do app nativo, salvo na máquina virtual local.
- Sem navegador embutido e sem vídeos de verificação de plataforma nesta camada: criação direta dentro do sistema. Nada de plugin fingido — conexão só aparece como ligada quando a integração real estiver plugada por API com a mesma conta.
