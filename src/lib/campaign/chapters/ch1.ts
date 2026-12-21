import { CODE, PERSON } from "../archive";
import type { Chapter } from "../types";

export const chapter1: Chapter = {
  number: 1,
  title: "O porão",
  when: "Domingo, 14 de novembro de 1954, onze da noite",
  teaser: "Uma transferência que ninguém queria, uma goteira bem perto da mesa e um telefone que quase nunca toca, até esta noite.",
  place: "porao",
  headline: {
    title: "Diamante some no escuro",
    deck: "Doze minutos sem luz na Galeria Lumière foram suficientes para o Diamante Escarlate sumir na frente de cem convidados.",
    briefs: ["Chuva chega ao nono dia seguido", "Prefeito promete gerador novo até o verão", "Cine Eldorado segue sem projetor"],
  },
  steps: [
    {
      kind: "scene",
      id: "1.a",
      script: `
        @gabinete
        narra: Domingo, 14 de novembro de 1954, depois de nove dias seguidos de chuva em Cidade Cinzenta. Você chega à 4ª Delegacia com a mala encharcada e a carta de transferência no bolso.
        rangel (feliz): Onze da noite e já aparecendo para trabalhar? Sou Augusto Rangel, o comissário daqui, pode sentar nessa aí porque a outra do canto está com o pé solto.
        rangel: O pessoal da capital pediu vaga na Homicídios para {nome}, mas lá em cima já está cheio, então o que eu tenho para você hoje é o arquivo no porão.
        * [ironia] Pelo menos tem janela lá embaixo?
        > rangel (feliz): Janela não tem, mas tem uma goteira bem perto da lâmpada que já avisa quando a chuva engrossa lá fora.
        * [razao] E qual é exatamente o serviço do porão?
        > rangel: Organizar as ocorrências e puxar qualquer dado que o pessoal daqui de cima precisar, porque a prefeitura vive cobrando relatório e ninguém aqui tem paciência para revirar papel.
        * [empatia] Quem trabalha lá embaixo comigo?
        > rangel (triste): Só a arquivista, a Íris. Até agosto tinha o Tomás Silva também, mas ele sumiu sem dar explicação e o pessoal aqui prefere nem ficar comentando.
        rangel: O setor se chama Seção de Queixas e Laudos, mas na plaquinha da porta está só S.Q.L. É só descer a escada no fim do corredor, segunda porta à esquerda.
        @porao
        narra: A escada de madeira range até o porão, onde o ar tem cheiro forte de papel velho e café requentado. Uma máquina enorme cheia de válvulas zumbe encostada na parede.
        iris: Você deve ser quem mandaram da capital, né? Sou Íris Fontoura, cuido desse arquivo faz trinta e quatro anos, então fica à vontade com o café e só não deixa copo em cima das fichas.
        iris: E aquela máquina barulhenta na parede é a Matilde, que guarda tudo o que entra na delegacia e tem memória bem melhor que a de qualquer delegado lá de cima.
        * [razao] E como é que eu faço para consultar alguma coisa nela?
        > iris: É bem direto, basta dizer primeiro quais colunas você quer ver e depois de qual gaveta ela deve puxar, sem rodeio porque a máquina só entende comando certinho.
        * [empatia] Deve ser pesado passar a madrugada inteira aqui embaixo com esse barulho.
        > iris (feliz): No inverno até ajuda, porque essas válvulas esquentam a sala inteira, e pelo menos a Matilde responde quando eu chamo.
        * [ironia] Ela costuma travar muito ou eu posso confiar?
        > iris: Travar não trava, mas reclama na hora se faltar uma vírgula ou se o nome da gaveta estiver errado, então vale ler o aviso antes de tentar de novo.
        iris (triste): Essa mesa aí era do Tomás Silva, e o caderno dele continuou na gaveta. Se você empacar em alguma consulta, pode abrir sem cerimônia porque ele costumava anotar tudo.
        iris: Mas antes de qualquer coisa, vamos testar para ver se você pega o jeito com uma pergunta simples que não tem erro.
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
        iris (feliz): Cine Eldorado, primeiro de março, quando levaram o projetor bem na véspera da estreia de um filme policial.
        iris: E repara bem na numeração dos códigos, mil e um, mil e dois, mil e três, porque a Matilde registra tudo em sequência e nunca pula um número.
        narra: De repente, o telefone preto preso na parede começa a tocar. Íris olha para o aparelho surpresa antes de apontar para você atender.
        iris (surpreso): Caramba, faz meses que ninguém liga nesse ramal.
        tel rangel (bravo): Escuta aqui, acabou de sumir o Diamante Escarlate da Galeria Lumière! Deu um apagão no meio da festa, abriram o cofre com cem convidados na sala e ninguém viu nada!
        tel rangel: A viatura da ronda já registrou a ocorrência, então acha o número dessa ficha para mim logo porque o prefeito já está me ligando para cobrar resposta.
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
        iris: Olha só, três ocorrências na mesma galeria em seis meses. Primeiro quebraram uma vidraça, depois um alarme disparou no meio da madrugada, e agora somem com o diamante.
        iris (desconfiado): Alarme de cofre não dispara à toa desse jeito, alguém estava testando essa porta faz tempo.
        voce: Pelo resumo da ficha, o apagão durou doze minutos inteiros.
        iris: No escuro mesmo ninguém ia enxergar muita coisa, mas esse pessoal da festa costuma reclamar de tudo para a ronda, então vale dar uma olhada nos depoimentos.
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
        narra: Alguém desce a escada correndo e bate de leve na porta aberta antes de entrar com uma câmera pendurada no pescoço e o cabelo molhado de chuva.
        clara (feliz): Oi, sou Clara Salles, da Gazeta Cinzenta. Confesso que estranhei, porque é a primeira vez que a polícia me chama antes de o jornal fechar às quatro da manhã.
        * [razao] O que exatamente você viu na escada de serviço da galeria?
        > clara (desconfiado): Assim que é bom, sem enrolação, porque lá em cima eles me fizeram repetir a mesma coisa três vezes.
        * [empatia] Você veio andando nesse temporal todo? Toma um café antes.
        > clara (feliz): Pior que eu aceito mesmo, passei a última hora correndo debaixo de chuva para não perder o fechamento da edição.
        * [ironia] E você conseguiu fotografar quem passou na escada?
        > clara (triste): Até tentei, mas com tudo apagado só saiu um borrão escuro que quase fez meu editor arrancar os cabelos.
        clara: Eu estava subindo para pegar um ângulo melhor do salão quando a luz caiu, e aí passou alguém de vestido vermelho correndo por mim na escada, com um cheiro muito forte de terebintina.
        iris (desconfiado): Terebintina é solvente de pintor.
        clara: Pois é, ou de quem trabalha restaurando quadro. Se vocês descobrirem alguma coisa aqui embaixo, me avisam que eu pago o café da semana inteira.
        tel rangel (feliz): Ei, ótima notícia! A fita da porta do cofre pegou o crachá do Bruno Marchetti, o chefe de segurança que já tem passagem pela polícia, então amanhã cedo você passa lá só para confirmar.
        narra: Íris apaga a luz principal, pega o guarda-chuva e vai embora. Você fica mais um pouco na mesa, abre o caderno que Tomás Silva deixou na gaveta e encontra uma única anotação na última página.
        nota silva: A Matilde nunca pula um código. Então por que tem número faltando no arquivo?
      `,
    },
  ],
};
