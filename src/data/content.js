// Textos da página. Cada afirmação sobre o mundo aponta para uma fonte (cite) ou está marcada como hipótese.
import { D, FLOOR, H_BACK, DIV_X0, PF, RAMP, MOUTH_PIECE } from './engineering.js';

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
  ['abras', 'Manual de utilização do palete PBR-1 (ABRAS): 1.200 kg com apoio nas bordas de 1,00 m', 'https://static.abras.com.br/pdf/manual-de-utilizacao-pbr-1.pdf'],
  ['gunn', 'Gunn e Kinzer (1949): velocidade final de gotas de chuva', 'https://doi.org/10.1175/1520-0469(1949)006%3C0243:TTVOFF%3E2.0.CO;2'],
  ['bsd', 'Chuva com vento: a gota cai na vertical e é levada de lado pelo vento (Building Science Corp., BSD-148)', 'https://www.buildingscience.com/documents/digests/bsd-148-wufi-simplified-driving-rain-prediction'],
  ['webmd', 'Tamanho da casinha: cerca de 25% maior que o cão do focinho ao flanco (WebMD)', 'https://www.webmd.com/pets/dogs/how-to-choose-a-dog-house'],
  ['hepper', 'Porta da casinha com cerca de 3/4 da altura do ombro (Hepper)', 'https://www.hepper.com/dog-house-sizing-guide/'],
  ['aca', 'Guia de cuidado de colônias (Alley Cat Allies): abrigo, porta, palha, piso elevado, comida longe do abrigo, água no frio', 'https://www.alleycat.org/wp-content/uploads/2014/10/ColonyCareGuide.pdf'],
  ['humane', 'Palha, não feno nem cobertor, em abrigo externo (Humane World for Animals)', 'https://humanepro.org/magazine/articles/fact-sheet-straw-outdoor-paws'],
  ['merck', 'Manual Merck Veterinário: fluidos de manutenção, 132 × massa^0,75 mL por dia para cães', 'https://www.merckvetmanual.com/emergency-medicine-and-critical-care/fluid-therapy/maintenance-fluid-plan-in-animals'],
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
    { id: 'base', n: 'Base', spec: `Um palete PBR de 1,20 × 1,00 m sobre seis blocos de concreto deitados, mais uma extensão de ${cm(D.ext)} cm do lado direito, para o piso da comida. O piso fica a ${cm(FLOOR)} cm do chão.`,
      why: ['A Alley Cat Allies indica abrigo elevado do chão e cita paletes descartados como boa opção', 'aca', '. O palete PBR aguenta 1.200 kg apoiado só nas duas bordas de 1,00 m', 'abras', '.'],
      view: { cam: 'base', dims: true }, callouts: [['piso', `Piso a ${cm(FLOOR)} cm do chão`, 'r'], ['bloco', 'Bloco de concreto deitado', 'l']] },
    { id: 'acesso', n: 'Rampa', spec: `Na frente da porta e do compartimento, ${cm(RAMP.w)} cm de largura. Sobe ${cm(RAMP.rise)} cm em ${cm(RAMP.run)} cm, a ${Math.round(RAMP.deg)}°. Oito tábuas de palete sobre quatro vigas, com ripas de pegada, e na frente um patamar plano de ${cm(RAMP.apron)} cm no chão. O topo fica na altura do piso de tábuas.`,
      why: ['Guias de rampa para cães indicam de 18 a 27° de inclinação e uma superfície com tração', 'wdj', `. Quanto mais longa, mais suave: o ângulo sai da conta, altura do piso dividida pelo comprimento das tábuas. As faixas valem para cães; que outros animais, filhotes e idosos a usem bem é hipótese de projeto: ninguém mediu.`],
      view: { cam: 'acesso', dims: true }, callouts: [['rampa', `Rampa de ${Math.round(RAMP.deg)}°`, 'r'], ['rampaTopo', 'Topo na altura do piso', 'l']] },
    { id: 'abrigo', n: 'Abrigo', spec: `Lado esquerdo. ${cm(sh.w)} × ${cm(sh.d)} cm por dentro e ${cm(sh.h)} cm de altura, com palha seca no chão. Porta de ${cm(D.door.w)} × ${cm(D.door.h)} cm, ${cm(D.door.sill)} cm acima do piso, com cortina de tiras.`,
      why: [`Abrigo maior não é melhor: o calor escapa rápido`, 'aca', `. As medidas seguem regras de guias de casinha para cães, que não são norma: 25% maior que o animal`, 'webmd', ` e porta com 3/4 da altura do ombro`, 'hepper', `. Valem para qualquer animal que a estação atenda: meça o maior que vai usar e ajuste o abrigo e a porta a ele. Para gatos, a Alley Cat Allies indica porta de 15 a 20 cm, para barrar animais maiores. Para a cama, use palha e não cobertor`, 'humane', ', como também orienta a Alley Cat Allies', 'aca', '.'],
      view: { cam: 'abrigo', inside: true }, callouts: [['palha', 'Palha seca no chão', 'r'], ['interior', `Por dentro: ${cm(sh.w)} × ${cm(sh.d)} cm`, 'r']] },
    { id: 'divisoria', n: 'Divisória', spec: 'Parede inteira, de frente a fundo, entre o abrigo e a comida.',
      why: ['Guias de cuidado de animais comunitários, como o da Alley Cat Allies, orientam que a comida não fique perto demais do abrigo onde os animais dormem', 'aca', '. A divisória põe essa distância dentro do mesmo volume, para qualquer animal. Que ela reduza brigas entre espécies é hipótese de projeto: ninguém mediu.'],
      view: { cam: 'divisoria', inside: true }, callouts: [['divisoria', 'Divisória inteira', 'r']] },
    { id: 'comida', n: 'Comida e água', spec: `Lado direito. Compartimento fechado dos lados, atrás e em cima. Na frente, uma verga de ${cm(D.lintel)} cm do palete para cima: o animal entra por baixo e pisa num piso de ${D.tray.boards} tábuas soltas. Água encostada na divisória e ração na parede direita, ${cm(D.tubeX.racao - D.tubeX.agua)} cm entre os tubos.`,
      why: [`Chuva de lado não entra: há parede dos dois lados. De frente, a chuva só alcança a boca acima de ${Math.round(K.rainDeg)}° de inclinação, calculado na engenharia. O piso de tábuas soltas fecha as frestas do palete: ração e respingos não caem por baixo, e cada tábua sai para lavar. Que as frestas de ${Math.round(D.tray.gap * 1000)} mm deixem a água escorrer é hipótese de projeto: ninguém mediu.`],
      view: { cam: 'comida', inside: true }, callouts: [['verga', 'Verga: a frente fecha daqui para cima', 'l'], ['bandeja', 'Piso de tábuas soltas', 'r']] },
    { id: 'tubos', n: 'Tubos de PVC', spec: `Cada um: tubo de 100 mm × ${cm(D.pipe.len)} cm e um bocal, que é o joelho de 90°, o pedaço de 6 cm, o joelho de 45° e a boca a 45°, colados. A boca é cortada na diagonal, como uma colher: a borda de baixo avança e a de cima é cortada, e o animal come ou bebe de cima, com a ração e a água à vista. O tubo só encaixa no bocal, com anel de borracha. Tampão azul na água, marrom na ração.`,
      why: ['Comedouros e bebedouros de cano de PVC de 100 mm já são usados em vários municípios', 'guarulhos', '. A ração desce conforme o animal come; na água, o vácuo no alto do tubo segura o nível na boca. Por isso o tampão azul não se abre: a água entra pela ponta de baixo, com o tubo de cabeça para baixo e o bocal tirado.'],
      aviso: { t: 'Ração feita para uma espécie pode não servir a outra. A estação leva uma só, a do animal que ela atende, escrita na placa.', href: '#racao', a: 'Qual ração pôr' },
      view: { cam: 'tubos', inside: true }, callouts: [['agua', 'Boca da água', 'l'], ['boca', 'Boca da ração', 'r'], ['enchaAgua', 'Tampão azul: fica fechado', 'l'], ['enchaRacao', 'Tampão marrom: ração', 'r']] },
    { id: 'abastecer', n: 'Abastecer', spec: `Tudo pela tampa de trás, que abre inteira para baixo e vira prateleira. O cuidador fica de pé, atrás, sem passar a mão pela frente. A ração entra pelo tampão marrom, a ${cm(K.capTop)} cm do chão, com ${cm(K.fillGap)} cm de folga até a telha. A água entra por baixo: o tubo sai, vira de cabeça para baixo e volta cheio.`,
      why: [`Na água, o vácuo só se forma com o tubo cheio e fechado em cima, e com a boca aberta a água só sobe até a altura da boca. Por isso o tubo sai com o bocal, apoiado de cabeça para baixo no tampão azul, que fica fechado. Tire o bocal, encha pela ponta aberta, que tem 96 mm e serve de funil, encaixe o bocal, vire e ponha no lugar. Cada tubo leva cerca de ${K.waterL.toFixed(1).replace('.', ',')} kg de água. Que o tubo cheio vire sem perder quase nada e que o bocal saia à mão são hipóteses de projeto: confira na primeira montagem.`],
      view: { cam: 'abastecer', inside: true, open: true }, callouts: [['dobradica', 'Tampa abre para baixo', 'r'], ['junta', 'Aqui o bocal sai do tubo', 'l'], ['enchaRacao', 'Ração: tampão marrom', 'r']] },
    { id: 'telhado', n: 'Telhado e placa', spec: `Duas telhas de 1,53 m, uma inteira e outra cortada com ${cm(D.roof.cutW)} cm, sobre duas terças, caindo ${K.roofDeg}° para o fundo. Na frente, a placa “Pet comunitário”, com cuidador, contato e a ração usada.`,
      why: ['A telha de 6 mm pede no mínimo 5° de inclinação', 'catond', '. A água cai atrás, longe da porta e da comida. A placa com contato segue o que a lei de São José dos Campos pede', 'sjc', '.'],
      view: { cam: 'telhado' }, callouts: [['beiral', `Beiral de ${cm(K.eave.front)} cm`, 'r'], ['queda', `Cai ${K.roofDeg}° para o fundo`, 'l'], ['placa', 'Placa do cuidador', 'r']] },
  ];
};

export const stepsFor = () => {
  const cm = (m) => Math.round(m * 100);
  return [
    ['Escolha o lugar e o cuidador', 'Fora da enxurrada e sem atrapalhar a calçada. Vire a frente para o lado oposto ao vento com chuva, como explica a seção Sua cidade. Veja a lei do seu município: em São José dos Campos há cadastro e placa obrigatórios. Confirme quem vai cuidar.'],
    ['Monte a base', `Nivele 6 blocos de concreto deitados, em três pares: um sob cada borda de 1,00 m do palete e um sob a ponta da extensão. Apoie o palete. Parafuse na lateral dele duas vigas de ${cm(D.ext)} cm, tiradas de um palete desmontado, apoie-as no último par de blocos e feche o piso com duas tábuas. O piso fica a ${cm(FLOOR)} cm do chão.`],
    ['Levante as paredes', `Prumos de caibro de ${cm(D.box.hF)} cm na frente e ${cm(H_BACK)} cm no fundo. Feche com tábuas de palete na horizontal, bem juntas: frente do abrigo com a porta de ${cm(D.door.w)} × ${cm(D.door.h)} cm, laterais, fundo do abrigo e a divisória a ${cm(DIV_X0 - D.box.x0)} cm da esquerda. Na frente do compartimento da comida, só a verga, de ${cm(D.lintel)} cm do palete para cima.`],
    ['Piso do compartimento e rampa', `No compartimento da comida, apoie ${D.tray.boards} tábuas de ${cm(D.tray.w)} cm lado a lado sobre o palete e a extensão: é um piso solto, a ${cm(PF)} cm acima do palete, que sai para lavar. Na frente, parafuse quatro vigas cortadas na inclinação e, sobre elas, oito tábuas de 1,40 m com ${Math.round(RAMP.gap * 1000)} mm entre elas e quatro ripas de pegada. Antes da rampa, deite cinco tábuas no chão como patamar. O topo da rampa fica na altura do piso de tábuas e ela sobe ${cm(RAMP.rise)} cm em ${cm(RAMP.run)} cm, a ${Math.round(RAMP.deg)}°.`],
    ['Forro e isolamento', `Forro do abrigo a ${cm(D.ceil)} cm do piso. Em lugar frio, isole paredes e base, e use palha seca no chão, não cobertor.`],
    ['Corte e monte os tubos', `Do tubo de 3 m saem 2 pedaços de ${cm(D.pipe.len)} cm, 2 de 6 cm e 2 de ${cm(MOUTH_PIECE)} cm. Cada bocal: joelho de 90°, pedaço de 6 cm, joelho de 45° e o trecho da boca, colados. Corte a ponta livre da boca com o bocal montado, num corte horizontal: como a boca sobe a 45°, ele sai a 45° do eixo e deixa a borda de baixo ${cm(D.pipe.od)} cm mais comprida que a de cima, como uma colher. Lixe a borda para não ferir o focinho. O tubo só encaixa no joelho de 90°, com anel de borracha, sem colar. Não cole o tampão de cima. Prenda os tubos com cintas de fecho rápido em duas travessas parafusadas na divisória e na parede direita.`],
    ['Tampa de trás e telhado', `O fundo do compartimento é uma tampa com 2 dobradiças embaixo e 1 ferrolho em cima. Parafuse um caibro em cima da parede da frente e outro em cima da do fundo. Corte a segunda telha com ${cm(D.roof.cutW)} cm de largura, com serra circular e disco de vídea, de máscara e óculos. Parafuse as duas nas terças, na crista da onda, com 5 cm de recobrimento.`],
    ['Abasteça e identifique', 'Abra a tampa de trás. Ração: pelo tampão marrom, só a da espécie que a estação atende. Água: solte as cintas, tire o tubo com o bocal, apoie de cabeça para baixo no tampão azul, tire o bocal, encha pela ponta aberta, encaixe o bocal, vire e ponha no lugar. Nunca abra o tampão azul. Feche o ferrolho e preencha a placa com o nome e o contato do cuidador e a ração usada.'],
  ];
};

export const ROUTINE = [
  ['Todo dia', 'Complete a água, escove a boca do bebedouro e confira a ração. Recolha ração molhada ou espalhada.'],
  ['Toda semana', 'Esvazie e lave o tubo de água com escova de cabo longo. Confira cintas, dobradiças, ferrolho e a rampa. Tire as tábuas do piso e lave.'],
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
    ['Água', 'Tubo de PVC abastecido à mão. O vácuo segura o nível.', 'Telha própria capta a chuva, com descarte da primeira água, bombona de 50 L, bebedouro de boia e cloro.', 'Igual ao da combinação escolhida.'],
    ['A favor', 'Menos peças. Nada depende de energia. Cabe num palete.', 'Cada módulo é adotado sozinho. A chuva reduz as idas com água.', 'Controla a quantidade e pode reduzir o desperdício de ração.'],
    ['Contra', 'Alguém precisa abastecer a água e a ração. A água não vem da chuva.', 'Mais peças e mais manutenção. O tratamento da água precisa de verificação com laudo, que ainda não existe.', 'Mais coisas para falhar sem ninguém perceber. Consumo, umidade e bateria ainda precisam ser medidos.'],
    ['Estado', 'Projetada. Geometria conferida por teste automático. Nunca montada.', 'Projetada e simulada em 3D. Nunca montada. Tratamento de água sem validação.', 'Programa escrito, com a sintaxe verificada. Nunca rodou numa placa.'],
  ],
  why: 'A estação simples vem primeiro porque cada peça elétrica ou de tratamento de água é mais uma coisa a verificar em campo antes de confiar. É uma decisão de projeto, não resultado de teste. As colunas “A favor” e “Contra” são a avaliação do projeto, não medições.',
};

export const STATUS = [
  { k: 'pronto', t: 'Projeto da estação simples', d: 'Medidas, lista de peças, montagem e contas. O modelo 3D é conferido por testes automáticos: nenhuma peça flutua ou atravessa outra, nada fica na frente das bocas e o ângulo de chuva é conferido com um raio no modelo.' },
  { k: 'falta', t: 'Primeira estação montada', d: 'Ninguém montou ainda. É a etapa que mais ensina: pesar a ração que cabe no tubo, medir a temperatura dentro do abrigo e ver quanto tempo a água fica limpa.' },
  { k: 'falta', t: 'Avaliação de um médico-veterinário', d: 'Tamanho do abrigo para os animais do lugar, tamanho da porta e rotina de limpeza.' },
  { k: 'falta', t: 'Valores marcados como estimativa', d: 'Densidade da ração, peso da estação montada e número de animais por estação. Cada um está marcado na tabela de engenharia.' },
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
    ['Não misture', 'Troque a ração só esvaziando o tubo. Ração molhada ou estragada sai na hora.'],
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
    ['Tampa de trás trancada', 'O compartimento só abre por trás, com ferrolho. Um cadeado no ferrolho é uma ideia de projeto: ele impede mexer nos tubos, não impede quem joga algo pela boca. Ninguém testou.'],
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
