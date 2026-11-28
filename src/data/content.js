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
  { n: 'Abrigo', spec: 'Casinha de 85 × 68 cm sobre uma base de 1,50 × 1,00 m (palete PBR + extensão lateral) apoiada em 6 blocos. Piso a 28 cm do chão, porta de 30 × 40 cm num canto, telhado duplo com vão de 10 cm.', why: 'Fica fora da enxurrada e da umidade do chão. O vão entre o forro e a telha deixa o vento levar o calor antes de ele chegar ao animal.' },
  { n: 'Comedouro', spec: 'Tubo de PVC de 100 mm com 80 cm de altura, joelho de 90°, joelho de 45° e uma boca inclinada coberta por meio tubo.', why: 'A ração desce sozinha conforme o animal come e para quando os grãos formam um monte na boca. A capa segura a chuva.' },
  { n: 'Bebedouro', spec: 'O mesmo conjunto de PVC, com o tampão de cima vedado por anel de borracha.', why: 'O vácuo no alto do tubo segura a água: ela desce só quando o nível na boca baixa. Água opaca e fechada cria menos limo e menos larva de mosquito do que um pote aberto.' },
  { n: 'Placa', spec: 'Placa amarela “Pet comunitário” com nome e contato do cuidador.', why: 'Mostra que o ponto tem responsável. Várias leis municipais sobre animais comunitários pedem essa identificação.' },
];

export const STEPS = [
  ['Escolha o lugar e o cuidador', 'Um ponto com sombra, fora da enxurrada, sem atrapalhar a calçada. Combine antes com os vizinhos e confirme quem vai cuidar todo dia.'],
  ['Monte a base', 'Nivele 6 blocos de concreto deitados e apoie o palete PBR com uma extensão lateral de 30 cm. A base fica com 1,50 × 1,00 m e o piso a 28 cm do chão.'],
  ['Levante a casinha', 'Cantos de caibro com 80 cm na frente e 60 cm no fundo. Feche com tábuas de palete sobrepostas como escamas e deixe a porta de 30 × 40 cm num canto, 8 cm acima do piso.'],
  ['Isole e feche o forro', 'Isopor por dentro, coberto por tábuas para o animal não morder. No forro, caixas de leite abertas com a face prateada para cima.'],
  ['Monte o telhado duplo', 'Cinco calços de 10 cm sobre o forro. Apoie a telha e fixe com 4 parafusos na crista da onda, nunca no vale. Confira 25 cm de beiral na frente.'],
  ['Corte e monte os tubos', 'Do tubo de 3 m saem 2 pedaços de 80 cm, 2 de 6 cm e 2 de 12 cm. Cada conjunto: joelho de 90°, pedaço de 6 cm, joelho de 45° e boca de 12 cm. Não cole o tampão de cima.'],
  ['Monte o suporte dos tubos', 'Parafuse duas tábuas verticais na extensão do palete, una-as com travessas superior e inferior e ancore o conjunto à lateral da casinha. Deixe água e ração lado a lado, com as bocas voltadas para a frente; prenda cada tubo com duas fitas perfuradas e coloque a capa sobre a ração.'],
  ['Abasteça e identifique', 'Água: tampe a boca, encha o tubo, feche o tampão com anel e destampe a boca. Ração: pelo tampão de cima. Por fim, a placa com nome e contato do cuidador.'],
];

export const ROUTINE = [
  ['Todo dia', 'Complete a água com água de torneira, passe a escova na boca do bebedouro e confira a ração. Recolha a ração molhada ou espalhada.'],
  ['Toda semana', 'Esvazie e lave o tubo de água com escova de cabo longo. Confira se a capa e as fitas estão firmes.'],
  ['Todo mês', 'Lave o tapete do abrigo, procure pregos soltos, farpas e tábuas podres, e confira os parafusos da telha.'],
  ['Sempre', 'Calçada livre para pedestres, nada de comida dentro do abrigo e o contato da placa atualizado.'],
];

export const STATUS = [
  { k: 'pronto', t: 'Projeto do ponto v1', d: 'Medidas, lista de materiais, montagem e contas desta página. Modelo 3D conferido por testes automáticos: nenhuma peça flutua ou atravessa outra.' },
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
  ['Brasil tem recorde de denúncias de violência contra animais (Band, dados do IPB sobre ONGs)', 'https://www.band.com.br/pets/brasil-tem-recorde-de-denuncias-de-violencia-contra-animais'],
  ['Catálogo geral Brasilit: peso da telha, balanço e inclinação', 'https://www.brasilit.com.br/sites/brasilit.com.br/files/downloads/1/Catalogo_Geral.pdf'],
  ['Filipeta da telha Ondulada Brasilit: beiral sem calha de 25 a 40 cm', 'https://www.brasilit.com.br/sites/brasilit.com.br/files/produto/arquivos/Filipeta_Ondulada.pdf'],
  ['Telha ondulada 1,22 × 1,10 m 6 mm (Telhanorte)', 'https://www.telhanorte.com.br/telha-ondulada-1-22x1-1m-6mm-brasilit-48348/p'],
  ['Tubo de esgoto 100 mm × 3 m Tigre (Telhanorte)', 'https://www.telhanorte.com.br/tubo-de-esgoto-primario-3m-100mm-tigre-170275/p'],
  ['Joelho 90° de esgoto 100 mm Tigre (Telhanorte)', 'https://www.telhanorte.com.br/joelho-90-de-esgoto-100mm-tigre-22594/p'],
  ['Joelho 45° de esgoto 100 mm Tigre (Telhanorte)', 'https://www.telhanorte.com.br/joelho-45-para-esgoto-100mm-tigre-24961/p'],
  ['Kit comedouro e bebedouro de PVC, lista de peças (projeto escolar, Guarulhos)', 'https://sdc.guarulhos.sp.gov.br/index.php/SDC/article/download/832/780/2416'],
  ['Altura do pote: até o início do peito do cão (Buscapé)', 'https://www.buscape.com.br/pet-shop/conteudo/melhor-bebedouro-para-cachorro'],
  ['Paletes PBR usados (MF Rural)', 'https://www.mfrural.com.br/busca/palete-madeira-pbr'],
];
