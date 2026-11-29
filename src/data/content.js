// Textos da página. Cada afirmação sobre o mundo aponta para uma fonte (cite) ou está marcada como hipótese.
import { D, FLOOR, H_BACK, DIV_X0, DIV_X1, RAMP, MOUTH_PIECE, SCOOP_DEG } from './engineering.js';

const SRC = [
  ['serra', 'Serra terá comedouros e bebedouros para cães de rua (A Gazeta, 2019)', 'https://www.agazeta.com.br/es/gv/serra-tera-comedouros-e-bebedouros-para-caes-de-rua-0919'],
  ['belem', 'Iniciativa leva água e comida a cães e gatos nas ruas de Belém (O Liberal, 2026)', 'https://www.oliberal.com/belem/iniciativa-leva-agua-e-comida-a-caes-e-gatos-nas-ruas-de-belem-1.1185825'],
  ['dias', 'Policiais ampliam projeto para alimentar animais de rua em Dias d’Ávila (BNews)', 'https://www.bnews.com.br/noticias/bnews-pet/apos-aumento-de-abandono-de-caes-e-gatos-policiais-ampliam-projeto-para-alimentar-animais-de-rua.html'],
  ['boavista', 'Pontos de alimentação para cães em Boa Vista (Folha BV, 2020)', 'https://www.folhabv.com.br/?p=63215'],
  ['poa', 'Projeto de Lei 177/2018, Câmara de Porto Alegre', 'https://www.camarapoa.rs.gov.br/draco/processos/135016/PLL_177-18_CLAUDIO_JANTA_autoriza_comedouros.docx'],
  ['sjc', 'Lei nº 10.940/2024, São José dos Campos', 'https://servicos.sjc.sp.gov.br/Legislacao/Arquivos/Leis/2024/LE_2024_00010940.pdf'],
  ['cnn', 'Quase 5 milhões de pets estão em situação de vulnerabilidade no Brasil (CNN Brasil, dados do Instituto Pet Brasil, 2024)', 'https://www.cnnbrasil.com.br/nacional/quase-5-milhoes-de-pets-estao-em-situacao-de-vulnerabilidade-no-brasil/'],
  ['guarulhos', 'Kit comedouro e bebedouro de PVC, lista de peças (projeto escolar, Guarulhos)', 'https://sdc.guarulhos.sp.gov.br/index.php/SDC/article/download/832/780/2416'],
  ['catalogo', 'Catálogo geral Brasilit: peso da telha de 1,53 × 1,10 m, 6 mm (20,4 kg)', 'https://www.brasilit.com.br/sites/brasilit.com.br/files/downloads/1/Catalogo_Geral.pdf'],
  ['filipeta', 'Filipeta da telha Ondulada Brasilit: beiral sem calha de 25 a 40 cm', 'https://www.brasilit.com.br/sites/brasilit.com.br/files/produto/arquivos/Filipeta_Ondulada.pdf'],
  ['catond', 'Catálogo da telha Ondulada Brasilit: inclinação mínima de 5° para 6 mm e apoio de 40 mm', 'https://www.brasilit.com.br/sites/brasilit.com.br/files/produto/arquivos/Cat%C3%A1logo%20Ondulada.pdf'],
  ['instr', 'Instrução de montagem das telhas onduladas Brasilit: corte com disco de vídea e recobrimento lateral', 'https://www.brasilit.com.br/sites/brasilit.com.br/files/downloads/1/Instru%C3%A7%C3%A3oDeMontagem-TelhasOnduladas-Brasilit_4.pdf'],
  ['abras', 'Manual de utilização do palete PBR-1 (ABRAS): 137 mm de altura, 8 tábuas de cima de 1,20 m × 95 mm, tacos de 125 × 125 × 80 mm, 27 kg e 1.200 kg com apoio contínuo nas bordas de 1,00 m', 'https://static.abras.com.br/pdf/manual-de-utilizacao-pbr-1.pdf'],
  ['gunn', 'Gunn e Kinzer (1949): velocidade final de gotas de chuva', 'https://doi.org/10.1175/1520-0469(1949)006%3C0243:TTVOFF%3E2.0.CO;2'],
  ['bsd', 'Chuva com vento: a gota cai na vertical e é levada de lado pelo vento (Building Science Corp., BSD-148)', 'https://www.buildingscience.com/documents/digests/bsd-148-wufi-simplified-driving-rain-prediction'],
  ['webmd', 'Tamanho da casinha: cerca de 25% maior que o cão do focinho ao flanco (WebMD)', 'https://www.webmd.com/pets/dogs/how-to-choose-a-dog-house'],
  ['hepper', 'Porta da casinha com cerca de 3/4 da altura do ombro (Hepper)', 'https://www.hepper.com/dog-house-sizing-guide/'],
  ['aca', 'Guia de cuidado de colônias (Alley Cat Allies): abrigo, porta, palha, piso elevado, comida longe do abrigo, água no frio', 'https://www.alleycat.org/wp-content/uploads/2014/10/ColonyCareGuide.pdf'],
  ['humane', 'Palha, não feno nem cobertor, em abrigo externo (Humane World for Animals)', 'https://humanepro.org/magazine/articles/fact-sheet-straw-outdoor-paws'],
  ['merck', 'Manual Merck Veterinário: fluidos de manutenção, 132 × massa^0,75 mL por dia para cães e 80 × massa^0,75 para gatos', 'https://www.merckvetmanual.com/emergency-medicine-and-critical-care/fluid-therapy/maintenance-fluid-plan-in-animals'],
  ['bermingham', 'Energy requirements of adult dogs: a meta-analysis (Bermingham et al., PLoS ONE, 2014): média de 142,8 kcal × massa^0,75 por dia', 'https://doi.org/10.1371/journal.pone.0109681'],
  ['repouso', 'Angle of repose (LibreTexts): materiais granulares param entre 25° e 40°', 'https://eng.libretexts.org/Bookshelves/Materials_Science/TLP_Library_I/33:_Granular_Materials/33.4:_Angle_of_Repose'],
  ['tamu', 'Cat Food for Thought (Texas A&M College of Veterinary Medicine): taurina, ácido araquidônico e ração de cão para gatos', 'https://vetmed.tamu.edu/news/pet-talk/cat-food-for-thought'],
  ['tufts', 'Cats are not small dogs: unique nutritional needs of cats (Tufts Cummings Veterinary Nutrition)', 'https://vetnutrition.tufts.edu/?p=9470'],
  ['petlove', 'Cachorro pode comer ração de gato ou vice-versa? (Petlove)', 'https://www.petlove.com.br/dicas/cachorro-pode-comer-racao-de-gato-ou-vice-versa'],
  ['wdj', 'The Best Dog Ramps (Whole Dog Journal): inclinação de 18 a 27° e superfície com tração', 'https://www.whole-dog-journal.com/lifestyle/dog-gear/the-best-dog-ramps/'],
  ['nasapower', 'NASA POWER, dados meteorológicos diários por ponto: reanálise MERRA-2 (GMAO), grade de 0,5° por 0,625°', 'https://power.larc.nasa.gov/docs/methodology/data/sources/'],
  ['bf', 'Cat Colony at Risk (Best Friends Animal Society): pontos de comida fora do caminho e escondidos da vista do público', 'https://bestfriends.org/node/547027'],
  ['hw', 'Good Colonies Make Good Neighbors (Humane World for Animals): ponto de alimentação fixo e discreto, sobras retiradas em 30 a 60 minutos', 'https://humanepro.org/magazine/articles/good-colonies-make-good-neighbors'],
  ['sac', 'How to Live With Cats (Cidade de Sacramento): abrigos escondidos mantêm os gatos seguros', 'https://www.cityofsacramento.gov/content/dam/portal/cdd/Animal-Care/pdf/How-To-Live-With-Cats.pdf'],
  ['ameaca', 'Addressing Violent Threats Against Cats (Alley Cat Allies): polícia, provas, câmera, cartazes e vizinhos', 'https://alleycat.org/community-cat-care/stop-violent-threats-against-cats'],
  ['veneno', 'Poison (Alley Cat Allies): prevenção e primeiros passos em caso de envenenamento', 'https://www.alleycat.org/Poison'],
  ['sansao', 'Cartilha de maus-tratos (Ministério Público do RS): Lei 14.064/2020, reclusão de 2 a 5 anos para maus-tratos a cães e gatos', 'https://www.mprs.mp.br/media/areas/ambiente/arquivos/2a_ed_nov_2021_cartilha_maus_tratos.pdf'],
  ['inmet', 'INMET: Normais Climatológicas 1991–2020 (temperatura, precipitação, vento)', 'https://portal.inmet.gov.br/normais'],
  ['nbr', 'Mapa de isopletas da NBR 6123: V0 é a rajada de 3 s excedida uma vez em 50 anos, a 10 m do solo (Loredo-Souza et al., SciELO)', 'https://www.scielo.br/j/riem/a/ZtLjhFT9DztgcCKzX66D7HD/'],
];
export const SOURCES = SRC.map(([, t, u]) => [t, u]);
/** Número da fonte na lista, a partir da chave. */
export const N = Object.fromEntries(SRC.map(([k], i) => [k, i + 1]));

export const PROOF = [
  { where: 'Serra (ES)', what: 'A Câmara aprovou em 2019 o projeto “Comedog”: comedouros e bebedouros de cano de PVC com capacidade de 4 kg de ração, abastecidos por voluntários e empresas que passam por entrevista e assinam termo de compromisso.', src: 'serra' },
  { where: 'Belém (PA)', what: 'Um grupo de amigos confecciona e instala comedouros e bebedouros de PVC e se mobiliza para abastecê-los. Em outubro de 2026 eram três pontos.', src: 'belem' },
  { where: 'Dias d’Ávila (BA)', what: 'Desde 2020, policiais mantêm dois tubos de PVC presos à parede, um com água e outro com comida, abertos 24 horas em seis locais. Gastam 50 kg de ração por mês.', src: 'dias' },
  { where: 'Boa Vista (RR)', what: 'Um empresário fabrica e instala kits de comedouro e bebedouro de PVC em pontos comerciais e residências.', src: 'boavista' },
  { where: 'Canoas (RS)', what: 'Desde 2017, o projeto “Estenda a Mão, Doe Ração” alimenta de 30 a 40 cães por mês numa praça, com comedouros de PVC. O projeto de lei 177/2018, de Porto Alegre, parte dele.', src: 'poa' },
  { where: 'São José dos Campos (SP)', what: 'A Lei 10.940/2024 pede placa “Pet Comunitário” com telefone do responsável, cadastro do tutor na prefeitura e casinhas que não atrapalhem pedestres e veículos. Não define medidas nem materiais.', src: 'sjc' },
];

/** Capítulos da página: cada um move a câmera do modelo 3D e mostra os rótulos do que está sendo lido. */
export const chaptersFor = (K) => {
  const sh = K.shelter, cm = (m) => Math.round(m * 100);
  return [
    { id: 'inicio', view: { cam: 'inicio' }, callouts: [] },
    { id: 'base', n: 'Base', spec: `Um palete PBR de 1,20 × 1,00 m sobre seis blocos de concreto deitados, mais uma faixa de ${cm(D.ext)} cm à direita, montada com peças de outro palete. O piso fica a ${cm(FLOOR)} cm do chão.`,
      why: ['A Alley Cat Allies indica abrigo elevado do chão e cita paletes descartados como boa opção', 'aca', '. O palete PBR tem medidas padronizadas pela ABRAS: tábuas de 1,20 m, tacos de 8 cm e 137 mm de altura', 'abras', '. A extensão repete essas camadas, então fica na mesma altura.'],
      view: { cam: 'base', dims: true }, callouts: [['piso', `Piso a ${cm(FLOOR)} cm do chão`, 'r'], ['bloco', 'Bloco de concreto deitado', 'l']] },
    { id: 'acesso', n: 'Rampa', spec: `${cm(RAMP.w)} cm de largura, na frente da porta e do compartimento. Sobe ${cm(RAMP.rise)} cm em ${cm(RAMP.run)} cm, a ${Math.round(RAMP.deg)}°, com um patamar de ${cm(RAMP.apron)} cm no chão.`,
      why: ['Guias de rampa para cães indicam de 18 a 27° e uma superfície com tração', 'wdj', `. As tábuas são as de cima do palete, de 1,20 m, a maior que um PBR dá. O ângulo sai da conta: altura do piso dividida pelo comprimento das oito tábuas. Que gatos, filhotes e animais idosos a usem bem é hipótese: ninguém mediu.`],
      view: { cam: 'acesso', dims: true }, callouts: [['rampa', `Rampa de ${Math.round(RAMP.deg)}°`, 'r'], ['rampaTopo', 'Topo na altura do piso', 'l']] },
    { id: 'abrigo', n: 'Abrigo', spec: `${cm(sh.w)} × ${cm(sh.d)} cm por dentro e ${cm(sh.h)} cm de altura, com palha seca no chão. Porta de ${cm(D.door.w)} × ${cm(D.door.h)} cm, ${cm(D.door.sill)} cm acima do piso, com cortina de tiras.`,
      why: ['Abrigo maior não é melhor: o calor escapa rápido', 'aca', '. As medidas seguem guias de casinha para cães, que não são norma: 25% maior que o animal', 'webmd', ' e porta com 3/4 da altura do ombro', 'hepper', '. Meça o maior animal que vai usar e ajuste. Para gatos, a Alley Cat Allies indica porta de 15 a 20 cm. Na cama, palha e não cobertor', 'humane', '.'],
      view: { cam: 'abrigo', inside: true }, callouts: [['palha', 'Palha seca no chão', 'r'], ['interior', `Por dentro: ${cm(sh.w)} × ${cm(sh.d)} cm`, 'r']] },
    { id: 'divisoria', n: 'Divisória', spec: 'Parede inteira, de frente a fundo, entre o abrigo e a comida.',
      why: ['Guias de cuidado de animais comunitários orientam que a comida não fique perto de onde os animais dormem', 'aca', '. A divisória põe essa distância dentro do mesmo volume. Que ela reduza brigas é hipótese: ninguém mediu.'],
      view: { cam: 'divisoria', inside: true }, callouts: [['divisoria', 'Divisória inteira', 'r']] },
    { id: 'comida', n: 'Comida e água', spec: `Compartimento fechado dos lados, atrás e em cima. Na frente, uma verga de ${cm(D.lintel)} cm para cima: o animal entra por baixo e pisa num piso de ${D.tray.boards} tábuas soltas.`,
      why: [`De lado a chuva não entra. De frente, só alcança a ração da ponta da colher com gotas inclinadas mais de ${Math.round(K.rainDeg)}°. As tábuas soltas fecham as frestas do palete e saem para lavar. Que as frestas de ${Math.round(D.tray.gap * 1000)} mm escoem a água é hipótese.`],
      view: { cam: 'comida', inside: true }, callouts: [['verga', 'Verga: fecha daqui para cima', 'l'], ['bandeja', 'Piso de tábuas soltas', 'r']] },
    { id: 'tubos', n: 'Tubos de PVC', spec: `Dois tubos de 100 mm × ${cm(D.pipe.len)} cm. A água desce até uma boca que sobe a 45°, cortada como uma colher. A ração desce até uma colher deitada de ${cm(D.scoop.len)} cm, cortada na diagonal.`,
      why: ['Comedouros e bebedouros de cano de PVC de 100 mm já são usados em vários municípios', 'guarulhos', `. Na água, o vácuo no alto do tubo segura o nível um pouco abaixo da borda: por isso o tampão azul nunca abre. A ração não sobe rampa: escorre só até o ângulo em que grãos param, entre 25° e 40°`, 'repouso', `. A colher desce ${Math.round(SCOOP_DEG)}°, menos que isso, e a ração para no meio dela, sem cair pela ponta.`],
      aviso: { t: 'Cada estação leva uma ração só, a do animal que ela atende.', href: '#cuidados', a: 'Qual ração pôr' },
      view: { cam: 'tubos', inside: true }, callouts: [['agua', 'Boca da água', 'l'], ['boca', 'Colher da ração', 'r'], ['enchaAgua', 'Tampão azul: fechado', 'l'], ['enchaRacao', 'Tampão marrom', 'r']] },
    { id: 'abastecer', n: 'Abastecer pela traseira', spec: `Os dois tubos ficam presos na tampa de trás. Gire as tramelas, levante a tampa ${cm(0.03)} cm pelos puxadores e puxe para trás: os dois saem juntos, em pé. Para trocar só um, abra as duas cintas dele.`,
      why: [`Um tubo cheio aberto embaixo derrama: a água não fica presa num furo de 96 mm. Por isso o tubo da água sai sempre com o bocal. Para encher, vire de cabeça para baixo, tire o bocal, encha, encaixe e desvire. A tampa cheia pesa cerca de ${Math.round(K.lidFullKg)} kg. A ideia é levar um conjunto já cheio e trocar pelo vazio, que vai para casa ser lavado. Que a tampa saia fácil e o tubo desvire sem derramar quase nada são hipóteses.`],
      view: { cam: 'abastecer', open: true }, callouts: [['puxador', 'Puxador', 'r'], ['tramela', 'Tramela', 'l'], ['enchaAgua', 'Tampão azul: fechado', 'l']] },
    { id: 'telhado', n: 'Telhado e placa', spec: `Duas telhas de 1,53 m, uma inteira e outra cortada com ${cm(D.roof.cutW)} cm, sobre duas terças, caindo ${K.roofDeg}° para o fundo. Na frente, a placa com cuidador, contato e a ração usada.`,
      why: ['A telha de 6 mm pede no mínimo 5° de inclinação', 'catond', '. A água cai atrás, longe da porta e da comida. A placa com contato segue o que a lei de São José dos Campos pede', 'sjc', '.'],
      view: { cam: 'telhado' }, callouts: [['beiral', `Beiral de ${cm(K.eave.front)} cm`, 'r'], ['queda', `Cai ${K.roofDeg}° para o fundo`, 'l'], ['placa', 'Placa do cuidador', 'r']] },
  ];
};

/**
 * Montagem em 3D, um passo por vez. `pieces` são as chaves da lista de materiais com a quantidade usada no passo.
 * O índice de cada passo é o mesmo de STEPS no modelo.
 */
export const assemblyFor = (K) => {
  const cm = (m) => Math.round(m * 100), trayW = D.box.x1 - D.box.t - DIV_X1, lidH = H_BACK - 0.04;
  return [
    { t: 'Nivele os blocos', d: `Seis blocos deitados, três sob cada borda de 1,00 m do palete, com o lado de 39 cm na direção do lado de 1,20 m. Os da direita ficam ${cm(D.ext)} cm para fora do palete: seguram a extensão. Confira o nível nos dois sentidos.`, pieces: [['bloco', '6']], tools: 'Trena, nível e uma enxada para firmar o chão.' },
    { t: 'Apoie o palete e monte a extensão', d: `Ponha o palete inteiro com as tábuas de cima no sentido do lado de 1,20 m. Na parte de fora de cada bloco da direita, monte as mesmas camadas do palete: um pedaço de ${cm(D.ext)} cm de tábua de baixo, um taco, uma tábua de ligação de 1,00 m por cima dos três tacos e oito pedaços de ${cm(D.ext)} cm de tábua de cima. O piso fica a ${cm(FLOOR)} cm do chão.`, pieces: [['palete', '1 inteiro e peças de outro']], tools: 'Pé de cabra para desmontar paletes, serrote, parafusadeira.' },
    { t: 'Levante as paredes', d: `Quatro prumos de caibro nos cantos: ${cm(D.box.hF)} cm na frente e ${cm(H_BACK)} cm no fundo. Feche com tábuas de cima de palete na horizontal, bem juntas: frente do abrigo com a porta de ${cm(D.door.w)} × ${cm(D.door.h)} cm a ${cm(D.door.sill)} cm do piso, laterais, fundo do abrigo e a divisória a ${cm(DIV_X0 - D.box.x0)} cm da esquerda. Na frente da comida, só a verga, de ${cm(D.lintel)} cm para cima. O fundo da comida fica aberto: é a tampa.`, pieces: [['caibro', '4 prumos'], ['palete', 'tábuas de cima']], tools: 'Serrote, esquadro, parafusadeira, parafusos de 4 cm.' },
    { t: 'Pisos, forro e cortina', d: `No compartimento da comida, deite ${D.tray.boards} tábuas soltas de ${cm(trayW)} cm, de frente a fundo: não parafuse, elas saem para lavar. No abrigo, o forro a ${cm(D.ceil)} cm do piso, a palha no chão e as tiras na porta.`, pieces: [['palete', 'tábuas de cima'], ['palha', 'à vontade'], ['cortina', '5 tiras']], tools: 'Serrote e grampeador para as tiras.' },
    { t: 'Rampa e patamar', d: `Corte quatro caibros na inclinação de ${Math.round(K.ramp.deg)}°, nas duas pontas: em cima encostam na frente do palete, embaixo apoiam no chão. Parafuse por cima oito tábuas de 1,20 m com ${Math.round(D.ramp.gap * 1000)} mm entre elas e quatro ripas de pegada. Deite cinco tábuas no chão na frente como patamar.`, pieces: [['caibro', '4'], ['palete', '13 tábuas de cima'], ['ripa', '4']], tools: 'Serrote, transferidor ou esquadro de ângulo.' },
    { t: 'Monte a tampa de trás', d: `Uma tampa de tábuas do tamanho do fundo da comida, ${cm(lidH)} cm de altura: sobra uma fresta de 4 cm embaixo da terça para ela subir e sair. Por dentro, parafuse dois tacos de palete na linha de cada tubo, a ${cm(D.holder.ys[0])} e ${cm(D.holder.ys[1])} cm do piso. Por fora, dois puxadores. Na estação, duas tramelas no alto e o ferrolho.`, pieces: [['palete', 'tábuas de cima e 4 tacos'], ['puxador', '2'], ['tramela', '2'], ['ferrolho', '1']], tools: 'Parafusadeira e parafusos de 6 cm para os tacos.' },
    { t: 'Corte e prenda os tubos', d: `Da barra de 3 m: dois tubos de ${cm(D.pipe.len)} cm, um pedaço de ${cm(D.mouth.straight)} cm, a boca da água com ${cm(MOUTH_PIECE)} cm e a colher da ração com ${cm(D.scoop.len)} cm. Água: cole joelho de 90°, o pedaço de ${cm(D.mouth.straight)} cm, joelho de 45° e a boca; com tudo montado, corte a boca num plano horizontal. Ração: cole a colher no joelho de 90° e corte na diagonal, do alto da ponta do joelho até o fundo da outra ponta. Lixe as bordas. Os tubos só encaixam nos joelhos, com anel, sem cola. Prenda cada tubo no seu par de tacos com duas cintas.`, pieces: [['tubo', '1 barra'], ['j90', '2'], ['j45', '1'], ['tampao', '2'], ['cinta', '4']], tools: 'Serra de arco, lixa, cola para PVC, caneta e fita para marcar o corte.' },
    { t: 'Telhado', d: `Parafuse um caibro em cima da parede da frente e outro em cima da do fundo. Corte a segunda telha com ${cm(D.roof.cutW)} cm de largura, com disco de vídea, de máscara e óculos. Parafuse as duas nas terças, na crista da onda, com 5 cm de recobrimento.`, pieces: [['caibro', '2 terças'], ['telha', '2'], ['parafuso', 'de telha']], tools: 'Serra circular com disco de vídea, máscara, óculos e luvas.' },
    { t: 'Placa, abastecimento e tampa no lugar', d: 'Preencha a placa: cuidador, contato e a ração usada. Ração pelo tampão marrom. Água: com o conjunto fora, vire de cabeça para baixo apoiado no tampão azul, tire o bocal, encha, encaixe e desvire. Ponha a tampa em pé atrás da estação, empurre, desça os 3 cm, gire as tramelas e feche o ferrolho.', pieces: [['placa', '1']], tools: 'Funil e um balde para a água.' },
  ];
};

export const ROUTINE = [
  ['Todo dia', 'Confira a água e a ração. A dois cães de 15 kg, a água dura menos de dois dias e a ração pouco mais de dois: veja a seção de contas. Recolha ração molhada ou espalhada.'],
  ['Toda semana', 'Leve o conjunto da água para casa e traga outro limpo e cheio. Lave o tubo com escova de cabo longo. Confira cintas, tramelas, ferrolho e a rampa. Tire as tábuas do piso e lave.'],
  ['Todo mês', 'Procure pregos soltos, farpas e tábuas podres, e confira os parafusos da telha.'],
  ['Sempre', 'Calçada livre para pedestres, nada de comida dentro do abrigo e contato da placa atualizado.'],
];

export const CONCEPTS = {
  cols: ['Estação simples', 'Módulos separados', 'Com eletrônica'],
  sub: ['esta página', 'versão 0.2', 'versões 0.2 e 0.3'],
  rows: [
    ['Ideia', 'Um volume do tamanho de um palete: abrigo de um lado, comida e água do outro.', 'Três módulos independentes: abrigo, água da chuva e alimentador. Cada um pode ser instalado sozinho ou ligado aos outros.', 'Alimentador que libera a ração em doses, com sensores e painel solar. Pode ser somado a qualquer um dos dois.'],
    ['Energia', 'Nenhuma.', 'Nenhuma no abrigo e na água. O alimentador depende do nível escolhido.', 'Painel solar de 20 W e bateria de 7 Ah, dimensionados no projeto.'],
    ['Comida', 'A ração desce pelo tubo conforme o animal come.', 'Nível A: balde de 20 L por gravidade.', 'Nível B: disco dosador movido por servo, Arduino Nano e sensores de presença, ultrassônico e infravermelho. Limite de doses em 24 h.'],
    ['Água', 'Tubo de PVC abastecido à mão, fora da estação. O vácuo segura o nível.', 'Telha própria capta a chuva, com descarte da primeira água, bombona de 50 L, bebedouro de boia e cloro.', 'Igual ao da combinação escolhida.'],
    ['A favor', 'Menos peças. Nada depende de energia. Cabe num palete.', 'Cada módulo é adotado sozinho. A chuva reduz as idas com água.', 'Controla a quantidade e pode reduzir o desperdício de ração.'],
    ['Contra', 'Alguém precisa abastecer a água e a ração. A água não vem da chuva.', 'Mais peças e mais manutenção. O tratamento da água precisa de verificação com laudo, que ainda não existe.', 'Mais coisas para falhar sem ninguém perceber. Consumo, umidade e bateria ainda precisam ser medidos.'],
    ['Estado', 'Projetada. Geometria conferida por teste automático. Nunca montada.', 'Projetada e simulada em 3D. Nunca montada. Tratamento de água sem validação.', 'Programa escrito, com a sintaxe verificada. Nunca rodou numa placa.'],
  ],
  why: 'A estação simples vem primeiro porque cada peça elétrica ou de tratamento de água é mais uma coisa a verificar em campo antes de confiar. É uma decisão de projeto, não resultado de teste. As colunas “A favor” e “Contra” são a avaliação do projeto, não medições.',
};

export const STATUS = [
  { k: 'pronto', t: 'Projeto da estação simples', d: 'Medidas, peças, montagem e contas. Testes automáticos conferem o modelo 3D: o palete segue o manual da ABRAS, nenhuma tábua passa de 1,20 m, nada flutua, nada fica na frente das bocas, a tampa sai sem bater e o ângulo de chuva é conferido com um raio.' },
  { k: 'falta', t: 'Primeira estação montada', d: 'Ninguém montou ainda. É a etapa que mais ensina: pesar a ração que cabe no tubo, ver até onde ela escorre na colher, tirar a tampa cheia e desvirar o tubo da água.' },
  { k: 'falta', t: 'Avaliação de um médico-veterinário', d: 'Tamanho do abrigo para os animais do lugar, tamanho da porta e rotina de limpeza.' },
  { k: 'falta', t: 'Valores marcados como estimativa', d: 'Densidade e energia da ração, ângulo em que ela para, peso da madeira e número de animais por estação. Cada um está marcado na tabela de contas.' },
  { k: 'depois', t: 'Módulos separados', d: 'Água da chuva com tratamento e módulos independentes. Só depois que a estação simples provar que funciona.' },
  { k: 'depois', t: 'Alimentador eletrônico', d: 'Dosador com Arduino, sensores e painel solar. Nunca rodou numa placa.' },
];

export const ROLES = [
  ['Protetor ou vizinho que já alimenta animais', 'monte a estação e seja o cuidador.'],
  ['Escola, curso técnico ou faculdade', 'monte como projeto de turma e meça o que está marcado como estimativa.'],
  ['Médico-veterinário', 'revise o tamanho do abrigo, da porta e a rotina de limpeza.'],
  ['Quem programa', 'melhore o modelo 3D e o código, que são abertos.'],
];

/** Seção "Qual ração pôr": para quem lê e para quem vai cuidar da estação. */
export const RACAO = {
  lead: 'Cada estação leva uma ração só, a do animal que ela atende. Ração feita para uma espécie pode não servir a outra: a de gato e a de cão, por exemplo, não são intercambiáveis.',
  pontos: [
    ['Cães', ['Ração de gato não é tóxica para o cão, mas o consumo constante desequilibra a dieta e engorda', 'petlove', '.']],
    ['Gatos', ['O gato não produz taurina nem ácido araquidônico e precisa deles na comida', 'tamu', '. Ração de cão pode não trazer o bastante, e o gato precisa de mais proteína que o cão', 'tufts', '. Um pouco, de vez em quando, provavelmente é seguro. Só ração de cão, por muito tempo, não.', 'tamu']],
    ['Outros animais', ['Use só a ração feita para a espécie, como diz a embalagem. Para qualquer outro animal, pergunte a um veterinário antes de abastecer. O projeto não define ração para outras espécies.']],
  ],
  cuidador: [
    ['Escolha antes de instalar', 'Veja quem aparece no lugar, cães, gatos ou outros animais, e decida com um veterinário ou uma ONG da região. Onde vêm espécies diferentes, o projeto não define qual ração usar.'],
    ['Escreva na placa', 'A placa tem a linha “Ração para:”. Quem passa e quem for abastecer no seu lugar vê qual é.'],
    ['Não misture', 'Troque a ração só esvaziando o tubo e a colher. Ração molhada ou estragada sai na hora.'],
    ['Abasteça só com a ração indicada', 'Quem quiser ajudar avisa o cuidador antes, em vez de pôr outra ração no tubo.'],
  ],
};

/** Seção "Onde instalar e como proteger". */
export const LOCAL = {
  lead: 'O lugar decide se a estação dura. Escolha um ponto onde os animais já estão, longe de risco e perto de quem vai cuidar.',
  onde: [
    ['Dentro do território dos animais', ['Uma estação fixa num lugar discreto dentro da área onde eles já vivem, como atrás de prédios ou no quintal, e não na frente das casas', 'hw', '. Se atrair gente que reclama, mover um pouco pode resolver.', 'hw']],
    ['Fora do caminho e da enxurrada', ['Fora da calçada e do trânsito de carros e pessoas. A lei de São José dos Campos pede casinhas que não atrapalhem pedestres e veículos', 'sjc', '. Terreno firme e plano, onde a água da chuva não escorre.']],
    ['Com permissão', ['Peça autorização do dono do terreno ou da prefeitura e confira a lei do município: há cidades que exigem cadastro do tutor e placa', 'sjc', '. Explique que os animais já estão ali e que alguém vai cuidar.', 'hw']],
    ['De costas para a chuva', ['Vire a frente para o lado oposto ao vento com chuva, como em Sua cidade.']],
  ],
  risco: 'Nenhum desenho impede que alguém ponha veneno na ração ou na água, porque a boca precisa estar aberta para o animal comer. O que reduz o risco é o lugar, a vigilância e o cuidado de quem abastece. Estas são medidas de guias de proteção de animais comunitários, não garantia.',
  seg: [
    ['Discreta para quem passa, visível para quem cuida', ['Pontos de comida e abrigos longe da vista do público ficam menos expostos', 'bf', 'sac', '. Ao mesmo tempo, esconder demais afasta os olhos que protegem: o ideal é um lugar que o cuidador e vizinhos de confiança vejam. A placa com contato é exigida em São José dos Campos', 'sjc', ' e dá transparência, mas chama atenção: pese conforme o lugar.']],
    ['Câmera, cartazes e vizinhos', ['Uma câmera registra e afasta quem se aproxima, cartazes avisam que ameaça é crime e que alguém vigia, e vizinhos informados reclamam menos', 'ameaca', '.']],
    ['Tampa de trás trancada', 'Os tubos só saem por trás, com o ferrolho aberto. Um cadeado no ferrolho impede levar os tubos, não impede quem joga algo pela boca. Ninguém testou.'],
    ['Olhe todo dia', ['O cuidador confere ração e água diariamente e retira sobras: manter o ponto limpo também ajuda a notar algo errado', 'hw', '. Ração com cheiro, cor ou aparência diferente, ou de outra marca, não vai para o animal: esvazie, lave o tubo e guarde uma amostra.']],
    ['Comida de gente não', ['O guia da Alley Cat Allies lista chocolate, cebola, alho, álcool e cafeína como tóxicos para gatos', 'veneno', '. Para outras espécies, pergunte a um veterinário. Peça que ninguém ponha restos de comida no tubo.']],
    ['Produtos fora do alcance', ['Mantenha produtos de limpeza, remédios e raticida fechados e longe dos animais. Rato envenenado também faz mal a quem o come', 'veneno', '.']],
  ],
  acao: [
    ['Ameaça ou maus-tratos', ['Maus-tratos a cães e gatos são crime, com reclusão de 2 a 5 anos, multa e proibição da guarda', 'sansao', '. Guarde mensagens e fotos e registre boletim de ocorrência na delegacia', 'ameaca', '. Não confronte quem parecer violento.']],
    ['Suspeita de envenenamento', ['Mantenha a calma e ligue para um veterinário ou hospital veterinário. Leve o animal e uma amostra ou a embalagem do que pode ter sido, de luvas. Só provoque vômito se o veterinário mandar', 'veneno', '. Sinais: baba, vômito, falta de apetite, tremores, apatia e convulsão; alguns venenos demoram dias.', 'veneno']],
  ],
};

/** Legendas das abas dos modelos 3D de "Outras ideias". */
export const IDEIAS_3D = {
  simples: { t: 'Estação simples', d: 'A que esta página mostra: abrigo, água e ração num volume só, sem eletricidade e sem bomba.', alt: 'Modelo 3D da estação simples desta página' },
  modulos: { t: 'Módulos separados', d: 'Três peças independentes: o abrigo, a água da chuva com telha própria, calha, descarte e bombona, e um alimentador de balde por gravidade.', alt: 'Modelo 3D dos três módulos separados: abrigo, água da chuva e alimentador por gravidade' },
  eletronica: { t: 'Com eletrônica', d: 'Alimentador com balde de 20 L, disco dosador com servo, Arduino Nano, três sensores, bateria de 7 Ah e painel solar de 20 W.', alt: 'Modelo 3D do alimentador eletrônico com balde, dosador, sensores, painel solar e bateria' },
};
