import { CODE, PERSON } from "../archive";
import type { Chapter } from "../types";

export const chapter1: Chapter = {
  number: 1,
  title: "O porão",
  when: "Domingo, 14 de novembro de 1954, onze da noite",
  teaser: "Uma transferência, uma goteira e um telefone que nunca toca. Até esta noite.",
  place: "porao",
  headline: {
    title: "Diamante some no escuro",
    deck: "Doze minutos sem luz na Galeria Lumière. Cem convidados e nenhuma testemunha sóbria.",
    briefs: ["Chuva completa nove dias", "Prefeito promete gerador novo", "Cine Eldorado segue sem projetor"],
  },
  steps: [
    {
      kind: "scene",
      id: "1.a",
      script: `
        @gabinete
        narra: Domingo, 14 de novembro de 1954. Chove há nove dias em Cidade Cinzenta. Você chega à 4ª Delegacia com uma mala, uma carta de transferência e os sapatos encharcados.
        rangel (feliz): Onze da noite e já quer trabalhar? Gostei. Augusto Rangel, comissário. Senta. Nessa não, essa quebra.
        rangel: A capital pediu uma vaga na Homicídios para {nome}. Eu tenho uma vaga no porão.
        * [ironia] O porão tem janela?
        > rangel (feliz): Tem goteira. Fica bem ao lado da lâmpada.
        * [razao] O que o porão faz?
        > rangel: Guarda papel. Quando alguém aqui em cima precisa de um, o porão acha. Às vezes.
        * [empatia] Quem trabalha lá embaixo?
        > rangel (triste): Uma arquivista. Até agosto eram duas pessoas. O Silva saiu para comprar cigarro e não voltou. A gente não comenta.
        rangel: Seção de Queixas e Laudos. Na plaquinha está S.Q.L. Segunda porta, descendo. Cuidado com o terceiro degrau, sangue novo.
        voce (desconfiado): O que tem o terceiro degrau?
        rangel (feliz): Nada. Não tem nada lá. Esse é o problema.
        @porao
        narra: Um estrondo, uma mala aberta, um par de meias na escada.
        iris: Você pisou no terceiro degrau.
        iris (feliz): Íris Fontoura, arquivo. Trinta e quatro anos neste porão. O café está na garrafa, a toalha está no gancho e ninguém molha as minhas fichas.
        iris: A senhora barulhenta na parede é a Matilde. Mil e oitocentas válvulas e memória melhor que a de qualquer delegado.
        * [razao] Como eu falo com ela?
        > iris: Na língua dela, que é curta. Primeiro o que você quer ver, depois em que gaveta está.
        * [empatia] Ela faz companhia?
        > iris (feliz): Faz calor. No inverno dá no mesmo.
        * [ironia] Ela morde?
        > iris: Engasga. Leia o que ela reclama. Quase sempre é uma vírgula.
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
        iris: Repare nos códigos. Mil e um, mil e dois, mil e três. A Matilde numera tudo em sequência. Ela nunca pula.
        narra: O telefone preto da parede toca. Íris olha para ele como quem ouve um gato falar.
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
        voce: A ficha fala em apagão. Doze minutos.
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
        narra: Passos na escada. Um tropeço no terceiro degrau. Um palavrão que a Gazeta não publicaria.
        clara (bravo): Quem fez essa escada devia estar na gaveta de homicídios.
        clara (feliz): Clara Salles, Gazeta Cinzenta. Soube que o porão estava me procurando. É a primeira vez que a polícia me acha antes de a edição fechar.
        * [razao] O que você viu na escada de serviço?
        > clara (desconfiado): Direto ao ponto. Gostei.
        * [empatia] Você se machucou?
        > clara: Só o orgulho. E o salto esquerdo.
        * [ironia] E a foto do vulto, saiu?
        > clara (triste): Saiu. Um belo retrato da escuridão.
        clara: Eu subia atrás de um bom ângulo e a luz caiu. Alguém de vermelho passou por mim sem fazer barulho. Cheirava a terebintina.
        iris (desconfiado): Solvente de pintor.
        clara: Ou de quem conserta pintura. Se o porão achar alguma coisa, a Gazeta paga o café.
        tel rangel (feliz): Boa notícia, sangue novo. A porta do cofre grava quem entra, e o crachá é do Sombra, o chefe da segurança. Já cumpriu pena. Amanhã você passa na galeria, confirma e a gente almoça.
        narra: Íris apaga a lâmpada grande e vai embora. Você fica com a pequena e com o caderno do Silva. Na última página escrita, há uma frase só.
        nota silva: A Matilde nunca pula. Então por que ela pulou?
      `,
    },
  ],
};
