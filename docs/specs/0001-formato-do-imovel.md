# Spec 0001: formato do imóvel e dados fictícios

- **Status:** implementada
- **Issue:** #1
- **Decisão de base:** [ADR 0003](../adr/0003-formato-do-imovel.md)

## Objetivo

Dar aos dois sites um formato único de imóvel, validado no build, para que:

- o **mantenedor** edite um imóvel num arquivo só e saiba na hora, pelo build, qual arquivo e qual campo estão errados;
- as issues #2–#4 (Página do Corretor e Vitrine) tenham dados realistas para exibir;
- o **pacote 3** (painel com banco e API) reaproveite o mesmo contrato sem reescrever componentes.

Saberemos que deu certo quando os dois sites fizerem build com os dados fictícios e cada regra abaixo tiver um teste que a faça falhar.

## Comportamento

### Imóvel válido

- **Dado** `sites/<site>/src/imoveis/<codigo>/index.md` com a ficha no cabeçalho YAML, a descrição no corpo e as fotos na mesma pasta **quando** rodo `npm run build` **então** o build passa e a coleção `imoveis` expõe o imóvel com os campos tipados (preço em centavos, datas como `Date`, fotos como imagens otimizáveis do Astro).

### Regras de cada imóvel (esquema)

Cada regra quebra o build quando violada:

| Campo                           | Regra                                                                                                              |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `codigo`                        | obrigatório, formato de endereço (`^[a-z0-9]+(-[a-z0-9]+)*$`, ex.: `mq-014`) e **igual ao nome da pasta**          |
| `titulo`                        | texto de 10 a 80 caracteres                                                                                        |
| `tipo`                          | um de `casa`, `apartamento`, `terreno`, `sala-comercial`, `ponto-comercial`, `chacara`                             |
| `finalidade`                    | `venda` ou `aluguel`                                                                                               |
| `preco`                         | inteiro em centavos, > 0 (`38500000` = R$ 385.000)                                                                 |
| `condominio?`, `iptu?`          | inteiros em centavos, ≥ 0, **mensais** (para somar ao aluguel)                                                     |
| `bairro`                        | tem de estar na lista de bairros da marca                                                                          |
| `areaUtil`                      | número > 0, em m²                                                                                                  |
| `areaTerreno?`                  | número > 0, em m²                                                                                                  |
| `quartos`, `banheiros`, `vagas` | inteiros ≥ 0                                                                                                       |
| `suites`                        | inteiro ≥ 0 e **≤ `quartos`**                                                                                      |
| `caracteristicas`               | lista de textos não vazios, sem repetição (pode ser vazia)                                                         |
| `fotos`                         | pelo menos 1; cada uma com `arquivo` (existente na pasta), `alt` (não vazio), `credito`, `licenca` e `fonte` (URL) |
| `destaque`                      | booleano, padrão `false`                                                                                           |
| `status`                        | um de `disponivel`, `reservado`, `vendido`, `alugado`; padrão `disponivel`                                         |
| `publicadoEm`, `atualizadoEm`   | datas ISO (`2026-11-20`); `atualizadoEm` ≥ `publicadoEm`                                                           |

Regras entre campos: `vendido` só com `finalidade: venda` e `alugado` só com `aluguel`; `terreno` tem `quartos`, `suites` e `banheiros` iguais a 0, para não entrar no filtro de quartos.

Campos desconhecidos também quebram o build (esquema estrito), para um erro de digitação como `quarto:` não passar em silêncio.

### Regras entre imóveis (coleção)

- **Dado** um imóvel cujo `codigo` repete o de outro **quando** rodo o build **então** ele falha citando o arquivo e o campo. Como cada imóvel tem a sua pasta e o `codigo` tem de ser igual ao nome dela, um código repetido sempre aparece como código diferente da pasta; a verificação fica num carregador que envolve o `glob` do Astro, porque o esquema não enxerga o caminho do arquivo.

### Mensagem de erro

- **Dado** um imóvel inválido **quando** rodo o build **então** ele falha (código de saída ≠ 0) com uma mensagem que contém **o caminho do arquivo** e **o nome do campo**, em português quando a mensagem é nossa. Exemplos:
  - `sites/imobiliaria/src/imoveis/mq-014/index.md → bairro: "Jardim Europa" não está na lista de bairros da marca`
  - `sites/corretor/src/imoveis/ms-003/index.md → suites: não pode passar de quartos (suites: 3, quartos: 2)`
  - `fotos.0.alt: obrigatório` (erros do esquema saem no formato do Astro: coleção, imóvel e caminho do arquivo, com o campo abaixo)

### Configuração da marca

- **Dado** `sites/<site>/src/marca.ts` **quando** rodo o build **então** ele é validado por um esquema do `core` com: `nome`, `creci`, `whatsapp` (E.164 brasileiro, `^\+55\d{10,11}$`), `instagram` (nome de usuário, sem URL), `endereco`, `coordenadas` (`lat`, `lng` em graus válidos) e `bairros` (lista não vazia, sem repetição).
- O `core` não conhece nenhuma marca: recebe a lista de bairros da marca para montar o esquema do imóvel.

## Contrato

Sem API e sem telas nesta issue. O contrato é o formato dos arquivos:

```markdown
---
codigo: mq-014
titulo: Casa com quintal na Aldeia
tipo: casa
finalidade: venda
preco: 42000000
iptu: 85000
bairro: Aldeia
areaUtil: 120
areaTerreno: 300
quartos: 3
suites: 1
banheiros: 2
vagas: 2
caracteristicas: [Quintal, Área gourmet]
fotos:
  - arquivo: ./fachada.jpg
    alt: Fachada de casa térrea branca com portão de madeira
    credito: Nome do Autor
    licenca: Unsplash License
    fonte: https://unsplash.com/photos/...
destaque: true
status: disponivel
publicadoEm: 2026-11-20
atualizadoEm: 2026-12-15
---

Descrição em Markdown.
```

Exportado pelo `@sites/core`: o esquema da marca (`definirMarca`) e a fábrica do esquema do imóvel (recebe os bairros e o `image()` do Astro). O carregador que confere o código fica em `@sites/core/carregador`, separado para não levar código de build a scripts do navegador. Os tipos `Imovel` e `Marca` saem dos esquemas (`z.infer`), sem duplicar.

## Dados fictícios

- **Maria Sousa** (`sites/corretor`): 6 imóveis, todos à venda ou 5 venda + 1 aluguel, 2 em destaque; CRECI `CRECI-PA 00000-F`.
- **Muiraquitã Imóveis** (`sites/imobiliaria`): 30 imóveis, cerca de 20 venda e 10 aluguel, mistura de tipos, 4 em destaque e 2 com status `vendido`/`alugado` para a #4 tratar; CRECI `CRECI-PA 00000-J`.
- Bairros reais de Santarém: Aldeia, Centro, Santa Clara, Aparecida, Maracanã, Jardim Santarém, Santarenzinho, Liberdade, Diamantino, Aeroporto Velho e Salé (Muiraquitã usa todos; Maria Sousa, um subconjunto).
- Preços plausíveis: venda entre R$ 180 mil e R$ 1,2 milhão, média perto de R$ 420 mil; aluguel entre R$ 1.200 e R$ 3.500.
- Títulos e descrições inventados, sem endereço com número nem nome de condomínio real.

## Requisitos não funcionais

- **Peso:** banco de 18 fotos com no máximo 1280 px no lado maior e até ~300 KB cada (2,7 MB no total), reaproveitadas entre os imóveis; o Astro gera as versões menores no build (o peso servido é tema da #5).
- **Licença:** só fotos com licença livre (Unsplash License ou Pexels License), com crédito e fonte registrados.
- **Dados pessoais:** nenhum dado de lead real; o WhatsApp é o número comercial do mantenedor.
- **Tempo de build:** os dois sites juntos em menos de 60 s numa máquina comum com ~36 imóveis.

## Critérios de aceite

- [ ] Esquema Zod no `packages/core` com todos os campos e regras da tabela acima; preço, condomínio e IPTU em centavos inteiros.
- [ ] Teste no Vitest para **cada** regra (caso válido e caso que falha), incluindo código repetido, bairro fora da lista, foto sem `alt`, suítes > quartos, `atualizadoEm` < `publicadoEm`, campo desconhecido e `codigo` diferente da pasta.
- [ ] Esquema da marca no `core` com teste para WhatsApp fora do E.164, bairro repetido e coordenada inválida.
- [ ] Uma pasta por imóvel com as fotos ao lado; 6 imóveis da Maria Sousa e 30 da Muiraquitã.
- [ ] `marca.ts` em cada site com CRECI impossível (`00000-F` / `00000-J`).
- [ ] Prova de que um dado inválido quebra o build com arquivo e campo na mensagem (saída do terminal no PR).
- [ ] `npm run lint`, `check`, `test:coverage` (≥ 70%) e `build` verdes.
- [ ] **Não muda:** nenhuma página nova nem alterada além do necessário para o build passar; nada de hospedagem ou Lighthouse CI.

## Fora do escopo

- Telas, filtro, galeria e componentes de exibição (issues #2–#4).
- Otimização servida das imagens e Lighthouse CI (issue #5).
- Painel, banco e API (pacote 3).
- Coordenadas por imóvel (mapa por imóvel está fora do escopo do projeto).

## Decisões (2026-12-31)

1. **WhatsApp:** o mantenedor não tem número comercial. As duas marcas usam o número de mentira `+5593900000000`, que só serve para o build e o protótipo. Antes de apresentar a demo a um cliente, o número pode ser trocado pelo número comercial **público** desse cliente. **Pendência para a #2/#5:** não publicar com o número de mentira sem decidir o que o botão faz, porque não existe uma faixa de números fictícios reservada no Brasil e esse número pode ser de alguém.
2. **Fotos:** banco de 18 fotos do Unsplash reaproveitadas entre os imóveis. Uma cópia idêntica vira o mesmo blob no Git.
3. **Download:** autorizado. Fotos redimensionadas para no máximo 1280 px.
4. **Endereço das marcas:** só "Centro, Santarém-PA", com as coordenadas do centro da cidade.
5. **Instagram:** `mariasousa.demo` e `muiraquita.demo`, guardados só como texto e sem link nesta issue.
