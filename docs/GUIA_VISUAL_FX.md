# Guia do piloto de animação e torcida
- Só edite o seu arquivo em src-fx/ (e scripts seus em tools/fx_*). Nunca edite www/index.html à mão, src-dp/ ou creators/.
- Substitua funções globais por atribuição (ex.: drawRunLegs = function (...) {...}). Guarde a original e caia nela se der erro.
- Cada arquivo entra no mesmo <script> dos outros módulos: envolva em bloco/IIFE, sem nomes globais novos sem prefixo (fxRun*, fxCrowd*). Não use a sequência x(s) nem </script.
- Mesmo estilo do jogo: figuras vetoriais simples, mesmas proporções (unidade S), mesmas cores e acessórios (meias, chuteiras, tatuagens, luvas). Nada some.
- Só visual: não altere física, velocidade, colisão, placar, saves nem sorteios que mudem o resultado (não consuma o gerador aleatório do jogo).
- Desempenho: roda em celular fraco, 22+ jogadores a 60 fps. Sem gradientes ou alocações por figura/torcedor a cada quadro; meça antes e depois.
- Aplicar: python3 src-dp/build.py. Conferir: capturas quadro a quadro (tira com várias fases) antes e depois, e tools/smoke.py.
