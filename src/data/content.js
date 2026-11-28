// Textos da página que viram listas. Números de engenharia vêm de engineering.js.

export const PROOF = [
  { where: 'Serra (ES)', what: 'A prefeitura aprovou pontos de alimentação com comedouros de cano de PVC adaptado para 4 kg de ração, abastecidos por “padrinhos” voluntários e empresas.', src: 1 },
  { where: 'Belém (PA)', what: 'Um grupo de voluntários confecciona e instala comedouros e bebedouros de PVC e se organiza para abastecer com ração e água.', src: 2 },
  { where: 'Dias d’Ávila (BA)', what: 'Dois tubos de PVC presos à parede, um com água e outro com comida, ficam disponíveis 24 horas nos bairros.', src: 3 },
  { where: 'Boa Vista (RR)', what: 'Um kit com comedouro e bebedouro de PVC sai em média por R$ 65.', src: 4 },
  { where: 'Canoas (RS)', what: 'O projeto “Estenda a Mão, Doe Ração” criou o comedouro de cano de PVC que inspirou um projeto de lei em Porto Alegre.', src: 5 },
  { where: 'São José dos Campos (SP)', what: 'A Lei 10.940/2024 regula casinhas e pontos para animais comunitários, com placa “Pet Comunitário” e contato de um responsável.', src: 6 },
];

export const PARTS = [
  { n: 'Abrigo', focus: 'casa', spec: 'Lado esquerdo do volume: 67 × 96 cm por dentro, forro a 72 cm do piso, porta de 30 × 40 cm a 8 cm do piso, com cortina de tiras. Piso do palete a 28 cm do chão, sobre 4 blocos.', why: 'Espaço só um pouco maior que o animal guarda o calor do corpo. A porta fica longe da comida, do outro lado da divisória.' },
  { n: 'Divisória', focus: 'nicho', spec: 'Parede inteira de frente a fundo, até as terças, entre o abrigo e o compartimento da comida.', why: 'Animais de rua disputam comida. Com a divisória, quem chega para comer não fica na porta de quem está dormindo, e o cheiro de ração não fica dentro do abrigo.' },
  { n: 'Comida e água', focus: 'racao', spec: 'Lado direito: compartimento de 47 cm de largura, fechado dos lados, atrás e em cima. Na frente, verga de 60 cm do piso para cima; o animal entra por baixo. Tubo da água encostado na divisória, tubo da ração na parede direita, 27 cm entre eles.', why: 'Chuva de lado não entra: há parede dos dois lados. Chuva de frente só chega à boca acima do ângulo calculado na seção de engenharia, e a boca da ração ainda tem uma capa.' },
  { n: 'Tubos de PVC', focus: 'agua', spec: 'Cada um: tubo de 100 mm × 55 cm, joelho de 90°, joelho de 45° e boca de 12 cm a 45°. Tampão azul na água, marrom na ração. Abastecimento pela tampa de trás.', why: 'A ração desce conforme o animal come. Na água, o vácuo no alto do tubo segura o nível na boca. Água fechada e opaca cria menos limo e larva de mosquito do que pote aberto.' },
  { n: 'Telhado e placa', focus: 'telhado', spec: 'Duas telhas de 1,53 m (uma inteira e outra cortada com 40 cm) sobre duas terças, caindo 10° para o fundo. Na frente, a placa “Pet comunitário”.', why: 'A água do telhado cai atrás, longe da porta e da comida. A placa mostra que o ponto tem responsável, como pedem várias leis municipais.' },
];

export const STEPS = [
  ['Escolha o lugar e o cuidador', 'Sombra, fora da enxurrada, sem atrapalhar a calçada. Vire a frente para o lado de onde o vento com chuva vem menos no seu lugar. Combine com os vizinhos e confirme quem vai cuidar todo dia.'],
  ['Monte a base', 'Nivele 4 blocos de concreto deitados, dois sob cada borda de 1,00 m do palete, e apoie o palete por cima. O piso fica a 28 cm do chão.'],
  ['Levante as paredes', 'Cantos de caibro: 104 cm na frente e 87 cm no fundo. Feche com tábuas de palete sobrepostas como escamas: frente do abrigo com a porta de 30 × 40 cm a 8 cm do piso, laterais, fundo do abrigo e a divisória a 70 cm da esquerda. Na frente do compartimento, só a verga, de 60 cm do piso para cima.'],
  ['Forro e isolamento', 'Forro do abrigo a 72 cm do piso. Em lugar frio, isopor por dentro das paredes, coberto por tábuas para o animal não morder, e palha seca no chão em vez de cobertor.'],
  ['Corte e monte os tubos', 'Do tubo de 3 m saem 2 pedaços de 55 cm, 2 de 6 cm e 2 de 12 cm. Cada conjunto: joelho de 90°, pedaço de 6 cm, joelho de 45° e boca de 12 cm. Não cole o tampão de cima. Prenda os tubos com fita perfurada em duas travessas parafusadas na divisória e na parede direita.'],
  ['Tampa de trás e telhado', 'O fundo do compartimento é uma tampa com 2 dobradiças embaixo e 1 ferrolho em cima. Parafuse um caibro 5 × 5 em cima da parede da frente e outro em cima da do fundo. Corte a segunda telha com 40 cm de largura, com serra circular e disco de vídea, de máscara e óculos. Parafuse as duas nas terças, na crista da onda, com 5 cm de recobrimento entre elas.'],
  ['Abasteça e identifique', 'Abra a tampa de trás. Água: tampe a boca, encha pelo tampão azul, feche bem e destampe a boca. Ração: pelo tampão marrom. Feche o ferrolho e ponha a placa com nome e contato do cuidador.'],
];

export const ROUTINE = [
  ['Todo dia', 'Complete a água com água de torneira, passe a escova na boca do bebedouro e confira a ração. Recolha a ração molhada ou espalhada.'],
  ['Toda semana', 'Esvazie e lave o tubo de água com escova de cabo longo. Confira as fitas, a capa, as dobradiças e o ferrolho.'],
  ['Todo mês', 'Lave o tapete do abrigo, procure pregos soltos, farpas e tábuas podres, e confira os parafusos da telha.'],
  ['Sempre', 'Calçada livre para pedestres, nada de comida dentro do abrigo e o contato da placa atualizado.'],
];

export const STATUS = [
  { k: 'pronto', t: 'Projeto do ponto', d: 'Medidas, lista de materiais, montagem e contas desta página. Modelo 3D conferido por testes automáticos: nenhuma peça flutua ou atravessa outra, nada fica na frente das bocas e o ângulo de chuva é conferido com um raio no modelo.' },
  { k: 'falta', t: 'Primeiro ponto montado', d: 'Ninguém montou ainda. É a etapa que mais falta e a que mais ensina: medir a ração por tubo, a temperatura dentro do abrigo e quanto tempo o pote fica limpo.' },
  { k: 'falta', t: 'Avaliação de um veterinário', d: 'Tamanho do abrigo para o porte dos animais do lugar e rotina de limpeza.' },
  { k: 'depois', t: 'Versão 2: água da chuva', d: 'Telha que enche uma bombona, com descarte da primeira água, filtro de areia, vela de cerâmica e cloro. Projetada, nunca testada. Só faz sentido onde já existe um cuidador de confiança.' },
  { k: 'depois', t: 'Versão 3: ração por proximidade', d: 'Dosador com Arduino, sensor e painel solar, que libera porções e evita desperdício. O programa existe, mas nunca rodou numa placa. Fica para depois que o ponto simples provar que funciona.' },
];

export const ROLES = [
  ['Protetor ou vizinho que já alimenta animais', 'monte o ponto e seja o cuidador.'],
  ['Escola, curso técnico ou faculdade', 'monte como projeto de turma e meça tudo durante um mês.'],
  ['Médico-veterinário', 'revise o tamanho do abrigo e a rotina de limpeza.'],
  ['Quem programa', 'melhore o modelo 3D e o código, que são abertos.'],
];

export const SOURCES = [
  ['Prefeitura da Serra terá comedouros e bebedouros para cães de rua (A Gazeta, 2019)', 'https://www.agazeta.com.br/es/gv/serra-tera-comedouros-e-bebedouros-para-caes-de-rua-0919'],
  ['Iniciativa leva água e comida a cães e gatos nas ruas de Belém (O Liberal, 2026)', 'https://www.oliberal.com/belem/iniciativa-leva-agua-e-comida-a-caes-e-gatos-nas-ruas-de-belem-1.1185825'],
  ['Policiais ampliam projeto para alimentar animais de rua em Dias d’Ávila (BNews)', 'https://www.bnews.com.br/noticias/bnews-pet/apos-aumento-de-abandono-de-caes-e-gatos-policiais-ampliam-projeto-para-alimentar-animais-de-rua.html'],
  ['Pontos de alimentação para cães em Boa Vista (Folha BV)', 'https://www.folhabv.com.br/?p=63215'],
  ['Projeto de Lei 177/2018, Câmara de Porto Alegre', 'https://www.camarapoa.rs.gov.br/draco/processos/135016/PLL_177-18_CLAUDIO_JANTA_autoriza_comedouros.docx'],
  ['Lei nº 10.940/2024, São José dos Campos', 'https://servicos.sjc.sp.gov.br/Legislacao/Arquivos/Leis/2024/LE_2024_00010940.pdf'],
  ['Quase 5 milhões de pets estão em situação de vulnerabilidade no Brasil (CNN Brasil, dados do Instituto Pet Brasil)', 'https://www.cnnbrasil.com.br/nacional/quase-5-milhoes-de-pets-estao-em-situacao-de-vulnerabilidade-no-brasil/'],
  ['Catálogo geral Brasilit: peso da telha (1,53 × 1,10 m, 6 mm: 20,4 kg)', 'https://www.brasilit.com.br/sites/brasilit.com.br/files/downloads/1/Catalogo_Geral.pdf'],
  ['Filipeta da telha Ondulada Brasilit: beiral sem calha de 25 a 40 cm', 'https://www.brasilit.com.br/sites/brasilit.com.br/files/produto/arquivos/Filipeta_Ondulada.pdf'],
  ['Tubo de esgoto 100 mm × 3 m Tigre (Telhanorte)', 'https://www.telhanorte.com.br/tubo-de-esgoto-primario-3m-100mm-tigre-170275/p'],
  ['Joelho 90° de esgoto 100 mm Tigre (Telhanorte)', 'https://www.telhanorte.com.br/joelho-90-de-esgoto-100mm-tigre-22594/p'],
  ['Joelho 45° de esgoto 100 mm Tigre (Telhanorte)', 'https://www.telhanorte.com.br/joelho-45-para-esgoto-100mm-tigre-24961/p'],
  ['Kit comedouro e bebedouro de PVC, lista de peças (projeto escolar, Guarulhos)', 'https://sdc.guarulhos.sp.gov.br/index.php/SDC/article/download/832/780/2416'],
  ['Altura do pote: até o início do peito do cão (Buscapé)', 'https://www.buscape.com.br/pet-shop/conteudo/melhor-bebedouro-para-cachorro'],
  ['Paletes PBR usados (MF Rural)', 'https://www.mfrural.com.br/busca/palete-madeira-pbr'],
  ['Manual de utilização do Palete PBR-1 (ABRAS): 1.200 kg com apoio nas bordas de 1,00 m', 'https://static.abras.com.br/pdf/manual-de-utilizacao-pbr-1.pdf'],
  ['Telha Brasilit ondulada 6 mm 1,53 × 1,10 m (Magazine Luiza)', 'https://www.magazineluiza.com.br/marcas/brasilit'],
  ['Instrução de montagem das telhas onduladas Brasilit: corte com disco de vídea e recobrimento lateral', 'https://www.brasilit.com.br/sites/brasilit.com.br/files/downloads/1/Instru%C3%A7%C3%A3oDeMontagem-TelhasOnduladas-Brasilit_4.pdf'],
  ['Catálogo da telha Ondulada Brasilit: inclinação mínima de 5° para 6 mm e apoio de 40 mm', 'https://www.brasilit.com.br/sites/brasilit.com.br/files/produto/arquivos/Cat%C3%A1logo%20Ondulada.pdf'],
  ['Gunn e Kinzer (1949): velocidade final de gotas de chuva', 'https://doi.org/10.1175/1520-0469(1949)006%3C0243:TTVOFF%3E2.0.CO;2'],
  ['Chuva com vento: a gota cai na vertical e é levada de lado pelo vento (Building Science Corp., BSD-148)', 'https://www.buildingscience.com/documents/digests/bsd-148-wufi-simplified-driving-rain-prediction'],
  ['Tamanho da casinha: cerca de 25% maior que o cão do focinho ao flanco (WebMD)', 'https://www.webmd.com/pets/dogs/how-to-choose-a-dog-house'],
  ['Porta da casinha com cerca de 3/4 da altura do ombro (Hepper)', 'https://www.hepper.com/dog-house-sizing-guide/'],
  ['Palha, não feno nem cobertor, em abrigo externo (Humane World for Animals)', 'https://humanepro.org/magazine/articles/fact-sheet-straw-outdoor-paws'],
];
