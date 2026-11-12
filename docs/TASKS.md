# Checklist de entrega

- [x] P0: PRD e arquitetura antes do código.
- [x] P0: domínio, máquina de estados e testes.
- [x] P0: Authentication e Firestore com regras privadas.
- [x] P1: interface, parâmetros, ocorrências, relatórios e histórico.
- [x] P1: build e testes locais.
- [x] P2: Projeto Firebase, Firestore em São Paulo, regras e índices publicados.
- [x] P2: Authentication e e-mail/senha confirmados pela API e pelo cadastro real.
- [x] P2: validação Firebase real em duas sessões independentes de navegador.
- [ ] P2: aceite em dois dispositivos físicos e recebimento do e-mail de recuperação.
- [x] P2: preview final Vercel READY com build remoto aprovado.
      Conclusão exige evidência em TEST_PLAN e DEPLOY_VERCEL, não apenas existência de código.

- [ ] P2: definir remoto GitHub e publicar o código. Repositório local inicializado; nenhum remoto informado.

## Revisão solicitada: mapa, trechos e cards

- [x] Mapa Leaflet/OpenStreetMap, caminhão e armazéns em SVG.
- [x] Estados/cidades IBGE e geocodificação Photon por município e UF.
- [x] Percurso OSRM com pontos intermediários e distâncias aplicadas ao orçamento.
- [x] Movimento por trecho, progresso persistido e bloqueios operacionais.
- [x] Cards de orientação em todas as vinte etapas.
- [x] 18 testes locais, quatro testes de regras e build.
- [x] Teste ponta a ponta final com APIs externas e Firebase reais.
- [x] Preview geográfico publicado READY: https://geevheitacademy-pc3hiy1n5-geevheits-projects.vercel.app

## Assinaturas e administração — 27/10/2026
- [x] Remover inclinação do quadro de exemplo.
- [x] Criar área administrativa protegida e configuração de preço, período e Pix.
- [x] Criar solicitação de conferência e aprovação transacional da assinatura.
- [x] Aplicar restrição de assinatura na interface e nas regras de gravação de missões.
- [x] Identificar e conceder ao proprietário o primeiro acesso administrativo no Firebase.
- [x] Publicar regras/aplicação e confirmar conta administrativa e domínio em produção (28/10/2026).
- [ ] Proprietário configurar valores/chave Pix e conferir o primeiro recebimento real.
- [x] Build de produção e 19 testes da aplicação aprovados.
- [x] Navegador com emuladores: alinhamento, configuração administrativa, bloqueio do aluno, Pix e liberação; capturas em `docs/qa/billing-*.png`.
- [x] Permissão administrativa para `getuliopedromoreirafilho@gmail.com` concedida e confirmada por leitura no Firebase após cadastro pelo proprietário.

## Transportadora com 40 processos e administração exclusiva — 27/10/2026
- [x] Restringir administração ao e-mail do proprietário com permissão de UID; impedir concessão para outro e-mail.
- [x] Ampliar novas missões para 40 processos com registros, responsáveis e orientações.
- [x] Vincular preço, crédito, capacidade, prazo e baixa financeira às decisões do aluno.
- [x] Preservar missões antigas com 20 etapas, checklists e orientações originais.
- [x] Ajustar viagem, comprovante, pontuação, dashboard e comunicação pública.
- [x] Permitir replanejamento antes da saída, invalidando registros posteriores.
- [x] Testes: 24 da aplicação e 8 de regras; ciclo completo de 40 processos, retomada em outro navegador, Pix, administração exclusiva e mobile sem overflow.
- [x] Publicar regras e aplicação no site principal (28/10/2026).

## Conversa simulada na negociação — 27/10/2026
- [x] Abrir janela na etapa de negociação com cliente e representante comercial.
- [x] Oferecer defesa de preço, desconto e contraproposta com proteção da margem.
- [x] Salvar o acordo no registro da etapa e no frete da missão.
- [x] Manter mapa e controles normais durante o transporte.
- [x] Build e 26 testes da aplicação aprovados; navegador confirmou diálogo desktop/mobile, preço inválido bloqueado, acordo salvo e recuperado, fechar/reabrir com Escape, mapa na etapa de transporte e conclusão das 40 etapas.

## correcao.md e central do administrador geral — 28/10/2026
- [x] Ler e implementar modalidades comercial (12), transporte (10) e completa (40).
- [x] Aplicar desafios por dificuldade e precificação configurável.
- [x] Criar demonstração animada com contador de km, pausa e preferência por movimento reduzido.
- [x] Criar manual, apresentação comercial, teste de 3 dias e cancelamento.
- [x] Confirmar no Firebase a conta e a permissão exclusiva do proprietário.
- [x] Criar central com indicadores, alunos, acessos, plano/Pix, pagamentos e auditoria.
- [x] Proteger liberação manual, bloqueio e manutenção no servidor.
- [x] Validar 31 testes da aplicação e 14 de regras.
- [x] Navegador integrado: modos comercial avançado e transporte, operação completa de 40 processos, negociação, trial, cancelamento, pagamento Pix, liberação/bloqueio administrativo, manutenção, auditoria e celular sem overflow.
- [x] Central publicada no domínio principal, Vercel READY, regra ativa idêntica à validada e proprietário confirmado no Firebase. Evidência: `docs/qa/admin-production-verification.json`.


## Correções 01 — 06/11/2026 (local)

- [x] Exclusão de aluno: remover perfil e assinatura, manter bloqueio persistente e marcador de teste para impedir retorno ao treinamento.
- [x] Impedir aprovação de pagamento para aluno bloqueado nas regras e na transação administrativa.
- [x] Permitir desativar contratação mesmo sem preço/chave configurados.
- [x] Substituir codificador QR próprio por biblioteca; testar decodificação independente do payload.
- [x] Exibir QR ao abrir a assinatura; ocultar novo QR enquanto há pagamento em conferência.
- [x] Corrigir texto que prometia liberação imediata: aprovação permanece manual.
- [x] Ajustar alinhamento, quebra de textos e campos responsivos.
- [x] Preservar consulta IBGE por UF e adicionar filtro de cidade sem distinção de acentos.
- [x] Detalhar manual com início da missão, solução de problemas e 40 processos derivados do fluxo real.
- [x] PDF gerado em `public/manual-treinamento.pdf`; manual sem overflow em 1440px e 390px (Chromium).
- [x] Aplicação: 36 testes passaram; regras: 16 testes passaram em emulador demo.
- [x] Publicação autorizada em 06/11/2026: frontend READY, domínio principal promovido e regras Firebase ativas conferidas iguais às locais.

A exclusão no painel remove o cadastro operacional e bloqueia treinamentos/novos pagamentos. Não apaga a identidade Firebase Authentication nem históricos de auditoria e de missões. Excluir identidades requer backend privilegiado, inexistente neste frontend; não são expostas credenciais administrativas ao navegador.


### Auditoria — limite e busca
- [x] Exibir no máximo 5 registros, mais recentes primeiro.
- [x] Buscar por ação, descrição ou conta em páginas antigas, mantendo até 5 resultados visíveis.
- [x] Limpar busca retorna aos últimos 5; histórico de pagamentos mantém paginação própria.
- [x] Teste de regressão cobre filtro sem acentos, consulta a páginas antigas, limite e limpeza da busca (37 testes da aplicação).

## melhorias.md — cenas didáticas (11/11/2026, local)

- [x] Adicionar cenas SVG locais com oito ambientes da rotina de uma transportadora.
- [x] Relacionar título, setor, orientação e conferências aos 40 processos atuais.
- [x] Preservar orientações e conferências próprias das 20 etapas antigas.
- [x] Oferecer ampliar/reduzir a cena com botão acessível, sem alterar registros.
- [x] Preservar mapa, negociação, formulários e regras de avanço; liberar rolagem da coluna visual.
- [x] Testes locais: `npm test` — 12 arquivos e 40 testes aprovados; `npm run build` — aprovado.
- [ ] Aceite em celulares físicos e PWA instalada (não realizado nesta entrega).

As cenas são ilustrações educativas, não reproduções fotográficas nem comprovação de execução da etapa. A conferência permanece nos controles existentes. Alterações locais, sem publicação e sem gravações no Firebase. QA visual isolada reproduzível: `npm run dev -- --port 5178` e `node scripts/process-scenes-qa.mjs`.

- [x] Chromium, QA isolada: 60 etapas × 6 larguras (320, 360, 390, 430, 768 e 1440 px), ampliar/reduzir, sem overflow e sem erros JavaScript. Capturas em `docs/qa/process-scenes/loading-*.png`. Essa verificação não substitui o fluxo autenticado completo nem teste em aparelho físico.

## Operação compacta — 11/11/2026 (local)

- [x] Separar cena e mapa/negociação em visualizações alternadas, sem empilhamento.
- [x] No computador, manter apoio visual ao lado do formulário, com uma única rolagem da página.
- [x] No celular, iniciar pelo preenchimento e alternar entre etapa, cena e mapa sem desmontar os campos digitados.
- [x] Manter negociação inicial e selecionar o mapa durante o transporte.
- [x] Recolher resumo de valores/modalidade e orientações; manter acesso aos conteúdos.
- [x] Mostrar controles de viagem nas etapas de transporte e manter avanço próximo aos campos.
- [x] Ao avançar, trazer a próxima etapa para o início do painel.
- [x] Testes: 42 aprovados; build de produção aprovada.
- [ ] Aceite em celular físico/PWA instalada.
- [x] QA isolada Chromium: 40 formulários × 4 larguras (320, 390, 768, 1366 px); alternância das visualizações, preservação do preenchimento, ausência de overflow horizontal e acesso ao botão de avançar. Missões sintéticas, sem gravações no Firebase; fundo de mapa bloqueado propositalmente no teste.
