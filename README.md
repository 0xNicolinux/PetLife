# PetLife

Projeto aberto de um ponto de cuidado para cães e gatos comunitários: abrigo elevado, comedouro e bebedouro de PVC por gravidade e placa com o contato do cuidador. A página mostra o ponto em 3D, as medidas, as contas, a lista de materiais e a montagem.

> **Estado:** projeto digital. Nenhum ponto foi montado ainda. Os valores marcados como estimativa precisam ser medidos no primeiro protótipo, e a instalação precisa de um cuidador responsável e de avaliação veterinária.

## Como rodar

Requer Node.js 20 ou superior.

```bash
npm install
npm run dev      # servidor local
npm test         # testes de geometria e das contas
npm run build    # gera dist/, que pode ser publicado em qualquer pasta
```

## Estrutura

```
index.html              página
src/main.js             ponto de entrada
src/data/engineering.js medidas, contas e lista de materiais (fonte única)
src/data/content.js     textos, passos de montagem, rotina e fontes
src/three/model.js      modelo 3D gerado a partir das medidas
src/three/viewer.js     cena, rótulos, vista explodida e seleção de peças
src/page/               preenchimento da página e diagrama do bebedouro
src/styles/main.css     estilos
test/                   testes: nenhuma peça flutua ou atravessa outra
```

Para mudar uma medida, altere `src/data/engineering.js` e rode `npm test`.

## Licenças

- Código: MIT ([LICENSE](LICENSE)).
- Textos e desenhos: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.pt-br).

O projeto não substitui orientação veterinária nem avaliação estrutural.
