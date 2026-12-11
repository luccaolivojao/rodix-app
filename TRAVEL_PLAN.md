# Atualizações automáticas (8 a 22 de janeiro de 2027)

Tarefas agendadas abrem uma sessão nova do Claude nas datas marcadas. Cada sessão segue as regras abaixo.

## Regras permanentes do Lucca
- Responder sempre em português do Brasil.
- Não apagar artefatos do GitHub sem autorização.
- Sem risco de marca: nada de logos, nomes de marcas reais ou desenhos copiados em material novo.
- Nunca preencher declarações legais da Apple ou do Google (exportação, conteúdo, privacidade etc.).
- Nunca digitar senhas. Sem CI pago.
- Builds do TestFlight da Edição Creators (52–68 e 73) nunca vão para revisão. A loja usa só builds >= MINB em scripts/asc_v14.py.
- Não repetir ideias já recusadas: login diário, comemoração de gol, replay, rival, treino semanal, clima, desafios de moeda, decisão da semana, metas da temporada, prancheta, Superestrela, arte de loading, super chute, Central estilo Top-Tier, campeonato rápido, Liga online / Clube dos amigos, cortes de grama/listras novas no gramado, faixa de forma (V/E/D) no card da próxima partida, grade de blocos de tamanhos diferentes na tela inicial.
- Taças da Champholics: usar só nas competições autorizadas; não publicar o contrato.

## Fluxo de cada atualização
1. `git pull`; editar só `www/index.html` (fonte única).
2. `tools/release.sh N` (N = próximo número de build, ver rótulo em www/index.html) — gera a Edição Creators e roda o teste rápido.
3. Teste de regressão com Playwright: carreira nova, 1 temporada simulada (buildMatch/simulateWholeMatch/finishMatch/advanceWeek), sem erros de página.
4. Commit com atribuição, push. Os Creators recebem sozinhos (creators/version.json).
5. Disparar `android.yml` (AAB) e, se o segredo PLAY_SA_JSON existir, `play-upload.yml`.
6. Loja Apple: só nas datas de envio para lojas. Disparar `ios.yml` (loja), esperar o processamento e rodar `asc-v11.yml` com `mode=go`, depois de ajustar VS/MINB/WN em scripts/asc_v14.py. Se a versão anterior ainda estiver em revisão, não cancelar: esperar a próxima data.

## Escopo das mudanças
Pequenas, seguras e testadas. Prioridade: (1) bugs encontrados nos testes, (2) textos e traduções, (3) variedade de conteúdo do Rodix Social, notícias e cutscenes, (4) pequenos ajustes de equilíbrio. Nada de redesenho grande de telas sem o Lucca.

## Backlog sugerido
- Mais modelos de posts e comentários no Rodix Social (sem marcas reais).
- Mais frases de notícias de resultados e de mercado.
- Conferir textos em inglês/espanhol das telas novas (estaduais, placas, taças).
- Conferir desempenho em temporadas longas (10+ temporadas) e tamanho do save.
- Conferir artigos (do/da) em textos com nome de competição.
