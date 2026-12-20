import { CODE, PERSON } from "../archive";
import type { Chapter } from "../types";

export const chapter1: Chapter = {
  number: 1,
  title: "O porão",
  when: "Domingo, 14 de novembro de 1954, onze da noite",
  teaser: "Uma transferência de castigo, uma goteira antiga e um telefone que não toca há meses. Até esta noite.",
  place: "porao",
  headline: {
    title: "Diamante some no escuro",
    deck: "Doze minutos sem luz na Galeria Lumière. Cem convidados de fraque e nenhuma testemunha sóbria.",
    briefs: ["Chuva completa nove dias seguidos", "Prefeito promete gerador novo até o verão", "Cine Eldorado segue sem projetor"],
  },
  steps: [
    {
      kind: "scene",
      id: "1.a",
      script: `
        @gabinete
        narra: Domingo, 14 de novembro de 1954. Nove dias de chuva em Cidade Cinzenta. Você entra na 4ª Delegacia com uma mala, uma transferência e água nos sapatos.
        rangel (feliz): Onze da noite e já quer serviço? Gostei. Augusto Rangel, comissário. Senta. Nessa não, essa quebra.
        rangel: A capital pediu uma vaga na Homicídios para {nome}. Eu tenho uma vaga no porão. E um sorriso largo para quem aceita sem reclamar.
        * [ironia] O porão tem janela?
        > rangel (feliz): Tem goteira, sangue novo. Fica bem ao lado da lâmpada.
        > rangel: Serve para lembrar que lá fora ainda chove.
        * [razao] O que exatamente o porão faz?
        > rangel: Guarda papel. Quando alguém aqui em cima precisa de um número, o porão acha.
        > rangel (desconfiado): O prefeito adora um número. E eu adoro dormir tranquilo.
        * [empatia] Quem divide a sala lá embaixo?
        > rangel (triste): Uma arquivista. Até agosto eram duas pessoas.
        > rangel: O Silva saiu para comprar cigarro e não voltou. A gente não comenta.
        rangel: Seção de Queixas e Laudos. Na plaquinha está S.Q.L. Segunda porta, descendo. Cuidado com o terceiro degrau, sangue novo.
        voce (desconfiado): O que tem o terceiro degrau?
        rangel (feliz): Nada. Não tem nada lá. Esse é o problema.
        @porao
        narra: Um estrondo seco, uma mala aberta no cimento, um par de meias na escada. Cheiro de papel úmido e válvula quente.
        iris: Você pisou no terceiro degrau.
        iris (feliz): Íris Fontoura, arquivo. Trinta e quatro anos neste porão. O café está na garrafa, a toalha no gancho e ninguém molha as minhas fichas.
        iris: A senhora barulhenta na parede é a Matilde. Mil e oitocentas válvulas e memória melhor que a de qualquer delegado.
        * [razao] Como eu converso com ela?
        > iris: Na língua dela, que é curta. Primeiro o que você quer ver, depois em que gaveta está.
        > iris: Sem floreio, meu bem. Ela detesta quem fala demais.
        * [empatia] Ela faz companhia de madrugada?
        > iris (feliz): Faz calor. No inverno dá no mesmo.
        > iris (triste): Pelo menos a Matilde responde quando a gente chama.
        * [ironia] Ela morde?
        > iris: Engasga. Leia o que ela reclama antes de apertar de novo.
        > iris: Quase sempre falta uma vírgula. Ou paciência.
        iris (triste): Esta cadeira era do Tomás Silva. O caderno dele ficou na gaveta. Se empacar, abra. Ele anotava tudo, até o que não devia.
        iris: Vamos ver essa letra. Comece por uma pergunta que não tem como dar errado.
      `,
    },
    {
      kind: "mission",
      id: "1.1",
      title: "A primeira ficha",
      from: "iris",
      teaches: "select",
      brief:
        "Peça à Matilde o `codigo`, a `data` e o `local` de todas as fichas da gaveta `ocorrencias`. Depois me diga o que está na primeira linha.",
      question: "Em que local aconteceu a ocorrência mais antiga do arquivo?",
      format: "O nome do lugar, como está na ficha",
      pieces: ["SELECT", "codigo, data, local", "FROM", "ocorrencias"],
      answer: ["Cine Eldorado"],
      hints: [
        "Primeiro o que eu quero, depois de onde vem: SELECT colunas FROM gaveta. A Matilde entrega na ordem em que guardou.",
        "SELECT ___, ___, ___\nFROM ocorrencias;",
        "SELECT codigo, data, local\nFROM ocorrencias;",
      ],
      clue: {
        title: "A primeira ficha",
        text: "Código 1001, Cine Eldorado. A Matilde numera tudo em sequência. Ela nunca pula.",
      },
    },
    {
      kind: "scene",
      id: "1.b",
      script: `
        iris (feliz): Cine Eldorado, primeiro de março. Levaram o projetor na véspera da estreia. O filme era sobre um roubo.
        iris: Repare nos códigos, meu bem. Mil e um, mil e dois, mil e três. A Matilde numera tudo em sequência. Ela nunca pula.
        narra: O telefone preto da parede toca. Íris olha para ele como quem ouve uma gaveta bater sozinha.
        iris (surpreso): Ninguém liga para cá.
        tel rangel (bravo): Sangue novo! Roubaram o Diamante Escarlate da Galeria Lumière. Apagão, cofre aberto, cem pessoas de fraque e ninguém viu nada!
        tel rangel: A ronda já bateu a ficha. Ache o número dela para mim. O prefeito adora um número.
      `,
    },
    {
      kind: "mission",
      id: "1.2",
      title: "A ficha da noite",
      from: "rangel",
      teaches: "where",
      brief:
        "A ronda bateu a ficha às pressas e largou na gaveta `ocorrencias`, junto com todas as outras. O `local` é `Galeria Lumière` e a `data` é a de hoje, `1954-11-14`.",
      question: "Qual é o código da ficha do roubo do diamante?",
      format: "Só o número, quatro algarismos",
      answer: [String(CODE.theft)],
      hints: [
        "São quase trezentas fichas. WHERE deixa passar só a linha que obedece. Texto vai entre aspas simples, com acento e tudo.",
        "SELECT *\nFROM ocorrencias\nWHERE local = '___';",
        "SELECT codigo, data, tipo, resumo\nFROM ocorrencias\nWHERE local = 'Galeria Lumière';",
      ],
      clue: {
        title: "Três fichas, um endereço",
        text: "Em maio, uma vidraça. Em setembro, um alarme que disparou sozinho. Agora, o diamante. O técnico do alarme assina V. Kael.",
      },
    },
    {
      kind: "scene",
      id: "1.c",
      script: `
        iris: Três fichas na mesma galeria em seis meses. Uma pedra na vidraça, um alarme que disparou sozinho e agora isto.
        iris (desconfiado): Cofre não leva susto. Alguém assustou o cofre.
        voce: A ficha fala em apagão. Doze minutos inteiros.
        iris: No escuro ninguém vê. Mas gente elegante reclama de tudo, e a ronda anota. Procure nos depoimentos.
      `,
    },
    {
      kind: "mission",
      id: "1.3",
      title: "Quem estava na escada",
      from: "iris",
      teaches: "like",
      brief:
        "A gaveta `depoimentos` guarda a fala inteira na coluna `texto`. Dizem que alguém viu um vulto na `escada de serviço`. O depoimento só traz o número de quem falou, em `pessoa_id`. O nome mora na gaveta `pessoas`.",
      question: "Quem viu alguém na escada de serviço da galeria?",
      format: "Nome e sobrenome",
      answer: ["Clara Salles"],
      hints: [
        "LIKE acha pedaço de texto. O % vale por qualquer coisa. E cuidado: esta cidade tem mais de uma escada de serviço. Confira de que ocorrência é a fala.",
        "SELECT *\nFROM depoimentos\nWHERE texto LIKE '%___%';",
        `SELECT ocorrencia, pessoa_id, texto\nFROM depoimentos\nWHERE texto LIKE '%escada de serviço%';\n\nSELECT nome\nFROM pessoas\nWHERE id = ${PERSON.clara};`,
      ],
      clue: {
        title: "O vulto de vermelho",
        text: "Clara Salles, repórter, viu alguém de vermelho na escada de serviço pouco antes de a luz voltar. Cheirava a terebintina.",
      },
    },
    {
      kind: "scene",
      id: "1.d",
      script: `
        narra: Passos apressados na escada. Um tropeço no terceiro degrau. Um palavrão que a Gazeta não publicaria.
        clara (bravo): Quem fez essa escada devia estar na gaveta de homicídios.
        clara (feliz): Clara Salles, Gazeta Cinzenta. É a primeira vez que a polícia me acha antes de a edição fechar às quatro.
        * [razao] O que você viu na escada de serviço?
        > clara (desconfiado): Direto ao ponto. Gostei.
        > clara: Nada de rodeio de delegacia.
        * [empatia] Você se machucou na queda?
        > clara: Só o orgulho. E o salto esquerdo.
        > clara (feliz): Se eu cobrir o resto do caso manca, a culpa é desse degrau.
        * [ironia] E a foto do vulto, saiu nítida?
        > clara (triste): Saiu. Um belo retrato da escuridão.
        > clara (desconfiado): Meu editor quase chorou em cima do negativo.
        clara: Eu subia atrás de um bom ângulo e a luz caiu. Alguém de vermelho passou por mim sem fazer barulho. Cheirava a terebintina.
        iris (desconfiado): Solvente de pintor.
        clara: Ou de quem conserta pintura. Se o porão achar alguma coisa, a Gazeta paga o café.
        tel rangel (feliz): Boa notícia, sangue novo. A porta do cofre grava quem entra, e o crachá é do Sombra, o chefe da segurança. Já cumpriu pena. Amanhã você confirma e a gente almoça.
        narra: Íris apaga a lâmpada grande e vai embora. Você fica com a pequena e com o caderno do Silva. Na última página escrita, há uma frase só.
        nota silva: A Matilde nunca pula. Então por que ela pulou?
      `,
    },
  ],
};
