// Gera o mapa estático da Página do Corretor a partir de poucos tiles do OpenStreetMap
// (ADR 0001, spec 0002). Roda à mão, uma vez por mudança de endereço, e o resultado vai
// para o repositório: a página não faz nenhuma requisição ao OSM.
//
// Uso: node scripts/mapa-estatico.mjs <lat> <lng> <saida.png>
// Dados © colaboradores do OpenStreetMap (ODbL); a atribuição fica junto da imagem na página.
import sharp from "sharp";

const TAMANHO_DO_TILE = 256;
const ZOOM = 16;
const LARGURA = 800;
const ALTURA = 500;
const COR_DO_MARCADOR = "#A84B25";
// Política de uso dos tiles: identificar o cliente e não baixar em massa.
const USER_AGENT = "sites-imobiliarios-santarem/1.0 (mapa estatico gerado uma vez)";

function paraPixel(lat, lng, zoom) {
  const escala = TAMANHO_DO_TILE * 2 ** zoom;
  const seno = Math.sin((lat * Math.PI) / 180);
  return {
    x: ((lng + 180) / 360) * escala,
    y: (0.5 - Math.log((1 + seno) / (1 - seno)) / (4 * Math.PI)) * escala,
  };
}

async function baixarTile(x, y) {
  const url = `https://tile.openstreetmap.org/${ZOOM}/${x}/${y}.png`;
  const resposta = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
  if (!resposta.ok) throw new Error(`Falha ao baixar ${url}: HTTP ${resposta.status}`);
  return Buffer.from(await resposta.arrayBuffer());
}

function marcador() {
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="52" viewBox="0 0 40 52">
      <path d="M20 51C20 51 38 31 38 19A18 18 0 1 0 2 19C2 31 20 51 20 51Z"
        fill="${COR_DO_MARCADOR}" stroke="#fff" stroke-width="3"/>
      <circle cx="20" cy="19" r="7" fill="#fff"/>
    </svg>`,
  );
}

async function gerar(lat, lng, saida) {
  const centro = paraPixel(lat, lng, ZOOM);
  const esquerda = Math.round(centro.x - LARGURA / 2);
  const topo = Math.round(centro.y - ALTURA / 2);
  const primeiroX = Math.floor(esquerda / TAMANHO_DO_TILE);
  const primeiroY = Math.floor(topo / TAMANHO_DO_TILE);
  const ultimoX = Math.floor((esquerda + LARGURA - 1) / TAMANHO_DO_TILE);
  const ultimoY = Math.floor((topo + ALTURA - 1) / TAMANHO_DO_TILE);

  const camadas = [];
  for (let x = primeiroX; x <= ultimoX; x++) {
    for (let y = primeiroY; y <= ultimoY; y++) {
      camadas.push({
        input: await baixarTile(x, y),
        left: (x - primeiroX) * TAMANHO_DO_TILE,
        top: (y - primeiroY) * TAMANHO_DO_TILE,
      });
    }
  }

  const mosaico = await sharp({
    create: {
      width: (ultimoX - primeiroX + 1) * TAMANHO_DO_TILE,
      height: (ultimoY - primeiroY + 1) * TAMANHO_DO_TILE,
      channels: 3,
      background: "#ffffff",
    },
  })
    .composite(camadas)
    .png()
    .toBuffer();

  await sharp(mosaico)
    .extract({
      left: esquerda - primeiroX * TAMANHO_DO_TILE,
      top: topo - primeiroY * TAMANHO_DO_TILE,
      width: LARGURA,
      height: ALTURA,
    })
    .composite([{ input: marcador(), left: LARGURA / 2 - 20, top: ALTURA / 2 - 51 }])
    .png({ palette: true })
    .toFile(saida);

  console.log(`Mapa salvo em ${saida} (${camadas.length} tiles, zoom ${ZOOM}).`);
}

const [lat, lng, saida] = process.argv.slice(2);
if (!lat || !lng || !saida || Number.isNaN(Number(lat)) || Number.isNaN(Number(lng))) {
  console.error("Uso: node scripts/mapa-estatico.mjs <lat> <lng> <saida.png>");
  process.exit(1);
}
await gerar(Number(lat), Number(lng), saida);
