# Mapa de calor GPON — Uberlândia

Painel de uma página (`index.html`) para estudo de POP, CTO e migração de circuitos.
Abra o arquivo direto no navegador ou sirva por `/gpon/` com o Next.js rodando.

Os dados são **simulados** por um gerador determinístico (semente fixa), para que o
mesmo cenário se repita a cada abertura. Nenhum cadastro real de cliente é usado.

## Como ligar na consulta real de circuitos

Substitua o bloco `CIRCUITOS` (seção 5 do script) por um `fetch` da consulta do
sistema. O painel espera uma lista de objetos com estes campos:

| campo | tipo | observação |
|---|---|---|
| `id` | string | identificador do circuito |
| `cliente` | string | razão social ou nome do contrato |
| `endereco` | string | logradouro e número |
| `bairro` | string | usado no filtro e nas tabelas |
| `lat`, `lng` | number | coordenada do ponto de atendimento |
| `tec` | `P2P` \| `GPON` \| `METRO` \| `EOC` | tecnologia de acesso |
| `banda` | number | Mbps contratados |
| `sla` | `Ouro` \| `Prata` \| `Bronze` | trava a consolidação quando `Ouro` |
| `pop` | string | id do POP de origem, casando com a lista `POPS` |
| `mrr` | number | receita mensal, usada nas somas por agrupamento |

Depois de carregar, derive os campos calculados com as funções já existentes:
`x`/`y` por `toXY`, `dPop` por `dist` até o POP de origem, `perda` por `perdaDb`,
`eleg` pela regra de elegibilidade e `fase` para a animação dos pontos.

A lista `POPS` segue o mesmo formato: `id`, `nome`, `lat`, `lng`, `portas`
(portas de OLT instaladas) e `endereco`.

## Premissas de engenharia

Ficam concentradas na constante `ENG`: 0,35 dB/km em 1490 nm, 2,0 dB de emendas e
conectores, orçamento de 28 dB (classe B+), perdas de splitter 1:8, 1:16 e 1:32,
fator de sinuosidade de 1,32 entre a linha reta e a rota real, e os custos de
lançamento de drop e feeder. Ajuste esses números ao padrão da operação antes de
levar qualquer número do painel para decisão.
