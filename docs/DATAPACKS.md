# Como criar um DataPack (Rodix Football 1.4)

Um DataPack é um `.zip` que personaliza o que o jogo mostra. Use apenas conteúdo seu ou que você tenha autorização para usar.

## Estrutura
Os arquivos ficam na raiz do zip (não dentro de uma pasta). Só `manifest.json` é obrigatório, junto de pelo menos uma alteração.

    manifest.json
    teams.json
    players.json
    competitions.json
    stadiums.json
    cover.png
    badges/  kits/  competition_logos/

## manifest.json
    {"id":"pack.meu-pacote","name":"Meu Pacote","author":"Você","description":"…","version":"1.0",
     "gameVersions":["1.4"],"created":"2026-12-21","cover":"cover.png"}

`name`, `version` e `gameVersions` são obrigatórios. Aceita `"1.4"` ou `"1.x"`.

## IDs permanentes
- Clube: `club.` + nome interno sem acentos, com hífens. Ex.: `club.atletico-arau`
- Jogador: `<id do clube>:<posição>:<número>`. Ex.: `club.atletico-arau:ATA:1`
- Campeonato: código do jogo, ex.: `BRA1`, `ENG1`, `UCL`, `WC`

A forma mais fácil de descobrir os IDs: no jogo, DataPacks > Criar DataPack, altere o que quiser e exporte.

## teams.json
    [{"id":"club.atletico-arau","name":"Aurora do Vale","short":"AUV","colors":["#123a6b","#ffd23f"],
      "badge":"badges/aurora.png","stadium":"Arena Aurora",
      "kits":{"home":{"shirt":"#123a6b","detail":"#ffd23f","shorts":"#ffd23f","socks":"#123a6b"},
              "away":{"shirt":"#f4f4f4","detail":"#123a6b","shorts":"#123a6b","socks":"#f4f4f4"}}}]

## players.json
    {"edits":[{"id":"club.atletico-arau:ATA:1","firstName":"Caio","lastName":"Buriti","nat":"BRA"}],
     "transfers":[{"id":"club.atletico-arau:MEI:1","to":"club.sport-canauba"}],
     "squads":{"club.atletico-arau":[{"firstName":"Davi","lastName":"Jangada","pos":"GOL","ovr":78,"age":24,"nat":"BRA"}]}}

Posições: GOL, ZAG, LAT, VOL, MEI, PON, ATA. Overall de 35 a 97; idade de 16 a 42.

## competitions.json e stadiums.json
    [{"id":"BRA1","name":"Liga do Vale","logo":"competition_logos/liga.png"}]
    [{"team":"club.atletico-arau","name":"Arena Aurora"}]

## O que vale em cada carreira
| Alteração | Carreiras já iniciadas | Carreiras novas |
|---|---|---|
| Nomes, siglas, escudos, cores, uniformes, estádios, campeonatos | Sim | Sim |
| Nome e nacionalidade de jogador (`edits`) | Sim | Sim |
| Elencos, transferências, posição, overall e idade | Não | Sim |

Com mais de um pacote ativo, o ativado por último tem prioridade.

## Limites
- Zip até 15 MB; 40 MB descompactado; 2 MB por arquivo; 1.500 arquivos.
- Imagens PNG, JPG ou WEBP de até 2048×2048. O jogo as reduz (escudos para 160 px).
- A pasta `kits/` é aceita e preservada, mas o uniforme em campo usa as cores, não a imagem.
- Qualquer outro tipo de arquivo (incluindo SVG, HTML e JS) faz o pacote ser recusado.

## Para desenvolvedores
Código em `src-dp/`. Depois de editar, rode `python3 src-dp/build.py`, `tools/release.sh N` e `python3 tools/test_datapacks.py`.
`src-dp/names.js` guarda os nomes exibidos dos clubes: não regerar depois de publicar. `patch.py` já foi aplicado; não rodar de novo.
