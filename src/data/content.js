// Textos da página. Cada afirmação sobre o mundo aponta para uma fonte (cite) ou está marcada como hipótese.
import { D, FLOOR, H_BACK, DIV_X0 } from './engineering.js';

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
    { id: 'abrigo', n: 'Abrigo', spec: `Lado esquerdo. ${cm(sh.w)} × ${cm(sh.d)} cm por dentro e ${cm(sh.h)} cm de altura, com palha seca no chão. Porta de ${cm(D.door.w)} × ${cm(D.door.h)} cm, ${cm(D.door.sill)} cm acima do piso, com cortina de tiras.`,
      why: [`Abrigo maior não é melhor: o calor escapa rápido`, 'aca', `. O tamanho segue as regras de guias de casinha para cães, que não são norma: 25% maior que o animal`, 'webmd', ` e porta com 3/4 da altura do ombro`, 'hepper', `. Para gatos, a Alley Cat Allies indica porta de 15 a 20 cm, para barrar animais maiores: com gatos, reduza a porta. Para a cama, use palha e não cobertor`, 'humane', ', como também orienta a Alley Cat Allies', 'aca', '.'],
      view: { cam: 'abrigo', inside: true }, callouts: [['palha', 'Palha seca no chão', 'r'], ['interior', `Por dentro: ${cm(sh.w)} × ${cm(sh.d)} cm`, 'r']] },
    { id: 'divisoria', n: 'Divisória', spec: 'Parede inteira, de frente a fundo, entre o abrigo e a comida.',
      why: ['A Alley Cat Allies orienta que a comida não fique perto demais do abrigo onde os gatos dormem', 'aca', '. A divisória põe essa distância dentro do mesmo volume. Que ela reduza brigas entre espécies é hipótese de projeto: ninguém mediu.'],
      view: { cam: 'divisoria', inside: true }, callouts: [['divisoria', 'Divisória inteira', 'r']] },
    { id: 'comida', n: 'Comida e água', spec: `Lado direito. Compartimento fechado dos lados, atrás e em cima. Na frente, uma verga de ${cm(D.lintel)} cm do piso para cima: o animal entra por baixo. Água encostada na divisória e ração na parede direita, ${cm(D.tubeX.racao - D.tubeX.agua)} cm entre os tubos.`,
      why: [`Chuva de lado não entra: há parede dos dois lados. De frente, a chuva só alcança a boca acima de ${Math.round(K.rainDeg)}° de inclinação, calculado na engenharia.`],
      view: { cam: 'comida', inside: true }, callouts: [['verga', 'Verga: a frente fecha daqui para cima', 'l'], ['tampa', 'Tampa de trás: abasteça por aqui', 'r']] },
    { id: 'tubos', n: 'Tubos de PVC', spec: `Cada um: tubo de 100 mm × ${cm(D.pipe.len)} cm, joelho de 90°, joelho de 45° e boca de 12 cm a 45°. Tampão azul na água e marrom na ração. Abastecimento pela tampa de trás.`,
      why: ['Comedouros e bebedouros de cano de PVC de 100 mm já são usados em vários municípios', 'guarulhos', '. A ração desce conforme o animal come; na água, o vácuo no alto do tubo segura o nível na boca.'],
      view: { cam: 'tubos', inside: true }, callouts: [['agua', 'Boca da água', 'l'], ['boca', 'Boca da ração', 'r'], ['enchaAgua', 'Tampão azul: água', 'l'], ['enchaRacao', 'Tampão marrom: ração', 'r']] },
    { id: 'telhado', n: 'Telhado e placa', spec: `Duas telhas de 1,53 m, uma inteira e outra cortada com ${cm(D.roof.cutW)} cm, sobre duas terças, caindo ${K.roofDeg}° para o fundo. Na frente, a placa “Pet comunitário”.`,
      why: ['A telha de 6 mm pede no mínimo 5° de inclinação', 'catond', '. A água cai atrás, longe da porta e da comida. A placa com contato segue o que a lei de São José dos Campos pede', 'sjc', '.'],
      view: { cam: 'telhado' }, callouts: [['beiral', `Beiral de ${cm(K.eave.front)} cm`, 'r'], ['queda', `Cai ${K.roofDeg}° para o fundo`, 'l'], ['placa', 'Placa do cuidador', 'r']] },
  ];
};

export const stepsFor = () => {
  const cm = (m) => Math.round(m * 100);
  return [
    ['Escolha o lugar e o cuidador', 'Fora da enxurrada e sem atrapalhar a calçada. Vire a frente para o lado oposto ao vento com chuva, como explica a seção Sua cidade. Veja a lei do seu município: em São José dos Campos há cadastro e placa obrigatórios. Confirme quem vai cuidar.'],
    ['Monte a base', `Nivele 6 blocos de concreto deitados, em três pares: um sob cada borda de 1,00 m do palete e um sob a ponta da extensão. Apoie o palete. Parafuse na lateral dele duas vigas de ${cm(D.ext)} cm, tiradas do segundo palete, apoie-as no último par de blocos e feche o piso com duas tábuas. O piso fica a ${cm(FLOOR)} cm do chão.`],
    ['Levante as paredes', `Prumos de caibro de ${cm(D.box.hF)} cm na frente e ${cm(H_BACK)} cm no fundo. Feche com tábuas de palete na horizontal, bem juntas: frente do abrigo com a porta de ${cm(D.door.w)} × ${cm(D.door.h)} cm, laterais, fundo do abrigo e a divisória a ${cm(DIV_X0 - D.box.x0)} cm da esquerda. Na frente do compartimento da comida, só a verga, de ${cm(D.lintel)} cm do piso para cima.`],
    ['Forro e isolamento', `Forro do abrigo a ${cm(D.ceil)} cm do piso. Em lugar frio, isole paredes e base, e use palha seca no chão, não cobertor.`],
    ['Corte e monte os tubos', `Do tubo de 3 m saem 2 pedaços de ${cm(D.pipe.len)} cm, 2 de 6 cm e 2 de 12 cm. Cada conjunto: joelho de 90°, pedaço de 6 cm, joelho de 45° e boca de 12 cm. Não cole o tampão de cima. Prenda os tubos com fita perfurada em duas travessas parafusadas na divisória e na parede direita.`],
    ['Tampa de trás e telhado', `O fundo do compartimento é uma tampa com 2 dobradiças embaixo e 1 ferrolho em cima. Parafuse um caibro em cima da parede da frente e outro em cima da do fundo. Corte a segunda telha com ${cm(D.roof.cutW)} cm de largura, com serra circular e disco de vídea, de máscara e óculos. Parafuse as duas nas terças, na crista da onda, com 5 cm de recobrimento.`],
    ['Abasteça e identifique', 'Abra a tampa de trás. Água: tampe a boca, encha pelo tampão azul, feche bem e destampe a boca. Ração: pelo tampão marrom. Feche o ferrolho e ponha a placa com nome e contato do cuidador.'],
  ];
};

export const ROUTINE = [
  ['Todo dia', 'Complete a água, escove a boca do bebedouro e confira a ração. Recolha ração molhada ou espalhada.'],
  ['Toda semana', 'Esvazie e lave o tubo de água com escova de cabo longo. Confira fitas, dobradiças e ferrolho.'],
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
