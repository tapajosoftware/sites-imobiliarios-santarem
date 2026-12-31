# 0003. Formato dos dados do imóvel compatível com o pacote 3

- **Status:** aceita
- **Data:** 2026-12-31

## Contexto

- Nos pacotes 1 e 2, os imóveis ficam em arquivos no repositório.
- O pacote 3 ("Imobiliária com Painel", previsto para por volta de março de 2027) terá banco e API. O front e os dados precisam ser reaproveitados sem reescrita.
- Dado inválido precisa ser pego no build, e não pelo visitante.

## Decisão

- **Uma pasta por imóvel** (`imoveis/<codigo>/index.md`), com as fotos ao lado. A ficha fica no cabeçalho YAML e a descrição no corpo em Markdown.
- **Esquema único em Zod** no `packages/core`, usado pelas coleções de conteúdo do Astro. Um campo inválido quebra o build com mensagem clara.
- **Campos:**
  - `codigo`: único e estável, vira o endereço e a chave primária no pacote 3;
  - `titulo`;
  - `tipo` e `finalidade`: enums;
  - `preco`, `condominio?` e `iptu?`: **inteiros em centavos**;
  - `bairro`: tem de estar na lista da marca;
  - `areaUtil` e `areaTerreno?`;
  - `quartos`, `suites`, `banheiros` e `vagas`;
  - `caracteristicas`;
  - `fotos`: arquivo, `alt`, crédito, licença e fonte;
  - `destaque`;
  - `status`;
  - `publicadoEm` e `atualizadoEm`.
- A configuração da marca (nome, CRECI, WhatsApp E.164, Instagram, endereço, coordenadas, bairros) fica num arquivo por site.

## Alternativas

- **Um JSON por imóvel:** fica mais perto da API, mas é pior de editar à mão, e a descrição longa vira uma string com `\n`.
- **Um arquivo único com todos os imóveis:** gera conflitos de merge, e as fotos ficariam longe dos dados.
- **CMS headless:** traz custo, conta externa e dependência; não cabe nos pacotes 1 e 2.

## Consequências

- No pacote 3, cada campo vira uma coluna, cada enum vira um enum do banco e as fotos viram uma tabela filha. A API devolve o mesmo JSON que o esquema valida, então os componentes não mudam.
- Preço em centavos evita erro de ponto flutuante. A formatação para exibir fica no `core` (`formatarPreco`).
- Mudar o esquema passa a ser mudança de contrato: exige atualizar os dados dos dois sites e os testes no mesmo PR.
