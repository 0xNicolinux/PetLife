# PetLife

**[🐾 Ver a estação em 3D](https://petlife-sand.vercel.app)**

Projeto aberto de uma estação com abrigo, comida e água para animais de rua, feita com palete PBR, telha e cano de PVC. Os dois tubos, de água e de ração, ficam presos na tampa de trás: tirar a tampa leva os dois, e dá para trocar só um. A página mostra a estação em 3D, ensina a montagem passo a passo em 3D, traz as contas e a lista de peças (sem preços) e busca o clima da sua cidade (NASA POWER) para conferir a estação.

> **Estado:** projeto digital. Nenhuma estação foi montada ainda. Os valores marcados como estimativa precisam ser medidos na primeira estação montada, e a instalação precisa de um cuidador responsável e de avaliação veterinária.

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
src/data/climate.js     cidade para coordenadas e dez anos de clima diário (NASA POWER)
src/data/content.js     textos, passos de montagem, rotina e fontes
src/three/model.js      modelo 3D gerado a partir das medidas
src/three/viewer.js     cena, rótulos, vista explodida, tampa saindo e seleção de peças
src/three/assembly.js   montagem passo a passo em 3D
src/three/ideas.js      modelos 3D das outras ideias
src/three/lights.js     luz e chão dos visualizadores secundários
src/page/               preenchimento da página e diagrama do bebedouro
src/styles/main.css     estilos
test/                   testes: palete conforme a ABRAS, nenhuma tábua passa de 1,20 m,
                        nada flutua, a tampa sai sem bater, a ração para na colher
```

Para mudar uma medida, altere `src/data/engineering.js` e rode `npm test`.

## Licenças

- Código: MIT ([LICENSE](LICENSE)).
- Textos e desenhos: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.pt-br).

O projeto não substitui orientação veterinária nem avaliação estrutural.
