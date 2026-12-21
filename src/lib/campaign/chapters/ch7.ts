import { CODE } from "../archive";
import type { Chapter } from "../types";

export const chapter7: Chapter = {
  number: 7,
  title: "O que falta",
  when: "Sexta-feira, 19 de novembro de 1954, nove da noite",
  teaser: "Íris tranca a porta do porão por dentro e puxa três caixas esquecidas do armário para mostrar o que sumiu do arquivo.",
  place: "porao",
  headline: {
    title: "Comissário Rangel se aposenta hoje",
    deck: "Depois de trinta anos na polícia, o comissário recebe homenagem às 20h no pátio da 4ª Delegacia.",
    briefs: ["Navio Santa Aurélia parte às 23:30", "Colegas organizam festa de despedida", "Chuva entra no décimo quarto dia"],
  },
  steps: [
    {
      kind: "scene",
      id: "7.a",
      script: `
        @porao
        narra: Íris gira a chave na porta por dentro, abaixa a luminária em cima da mesa e coloca ali três caixas antigas cheias de papel-carbono amarradas com barbante.
        iris: Até hoje você só perguntou à Matilde pelo que existe nas gavetas, mas agora eu vou te mostrar como descobrir o que alguém apagou de lá.
        * [razao] São as ocorrências que o Tomás Silva anotou no caderno que estavam faltando.
        > iris (surpreso): Então você achou aquelas anotações dele... foi nessa mesma semana que ele parou de dormir direito aqui embaixo.
        * [empatia] Íris, você está com a mão tremendo, o que aconteceu?
        > iris (triste): Não liga para isso agora, senta aqui comigo porque a gente não tem muito tempo antes de alguém descer.
        * [ironia] Se o que está faltando aqui embaixo for um café decente, eu já descobri faz tempo.
        > iris (feliz): Pois é, café bom nunca sobrou por aqui, mas hoje o assunto é bem mais sério.
        iris: Tudo o que eu datilografo há anos sai em duas vias: o original entra na Matilde e a cópia de carbono eu guardo nessas caixas, só que ninguém lá de cima nunca perguntou por elas.
        iris: O JOIN comum só traz o que tem par nos dois lados, mas com o LEFT JOIN você puxa todas as cópias e descobre exatamente onde ficou um buraco vazio na outra gaveta.
      `,
    },
    {
      kind: "mission",
      id: "7.1",
      title: "O buraco na sequência",
      from: "iris",
      teaches: "left",
      brief:
        "Compare `copias_carbono` com `ocorrencias` pelo `codigo`. Toda cópia sem original é uma ficha que alguém tirou da Matilde. Uma delas fala do Silva.",
      question: "Qual é o código da ficha apagada sobre o desaparecimento de Tomás Silva?",
      format: "Só o número, quatro algarismos",
      answer: [String(CODE.silva)],
      hints: [
        "LEFT JOIN guarda a gaveta da esquerda inteira. Quem não achou par vem com NULL do lado direito. Filtre por esse NULL e sobram só os buracos.",
        "SELECT c.codigo, c.data, c.resumo\nFROM copias_carbono AS c\nLEFT JOIN ocorrencias AS o ON o.codigo = c.___\nWHERE o.codigo IS ___;",
        "SELECT c.codigo, c.data, c.resumo\nFROM copias_carbono AS c\nLEFT JOIN ocorrencias AS o ON o.codigo = c.codigo\nWHERE o.codigo IS NULL;",
      ],
      clue: {
        title: `Ficha ${CODE.silva}`,
        text: "Desaparecimento de Tomás Silva, detetive da S.Q.L. Última anotação: Nassau. Só existe na cópia de carbono.",
      },
    },
    {
      kind: "scene",
      id: "7.b",
      script: `
        voce (desconfiado): São treze fichas apagadas no total. Seis eram só duplicatas, mas as outras sete...
        iris: Lê em voz alta para mim, porque eu já sei de cor o que está escrito aí, mas preciso ouvir de outra pessoa.
        voce: Contrabando da Nassau, denúncias sobre o Barão do Cais, o desaparecimento do Tomás Silva e a saída do carro 404 na madrugada de ontem.
        iris (triste): A Matilde nunca pula um código por conta própria, alguém apagou essas sete fichas de propósito.
        iris: Só que para apagar qualquer registro da máquina precisa usar uma chave, e a Matilde anota automaticamente de quem era a chave usada.
      `,
    },
    {
      kind: "mission",
      id: "7.2",
      title: "A chave usada",
      from: "iris",
      teaches: "subquery",
      brief:
        "A gaveta `remocoes` guarda a `chave` de cada remoção. Fique só com as fichas cuja cópia cita a `Nassau` no `resumo`. Dá para pôr uma pergunta dentro da outra.",
      question: "De quem é a chave que apagou as fichas sobre a Nassau?",
      format: "Nome e sobrenome",
      answer: ["Íris Fontoura"],
      hints: [
        "A pergunta de dentro faz a lista dos códigos que citam a Nassau. A de fora usa a lista com IN e mostra as chaves.",
        "SELECT codigo, data, hora, chave\nFROM remocoes\nWHERE codigo IN (\n  SELECT ___\n  FROM copias_carbono\n  WHERE resumo LIKE '%___%'\n);",
        "SELECT codigo, data, hora, chave\nFROM remocoes\nWHERE codigo IN (\n  SELECT codigo\n  FROM copias_carbono\n  WHERE resumo LIKE '%Nassau%'\n);",
      ],
      clue: {
        title: "A chave de Íris",
        text: "As fichas sobre a Nassau e o Barão foram apagadas com a chave de Íris Fontoura, sempre tarde da noite.",
      },
    },
    {
      kind: "scene",
      id: "7.c",
      script: `
        narra: A Matilde imprime o nome devagar na fita de papel e o silêncio pesa na sala enquanto Íris evita olhar para a impressora.
        iris (triste): Você chegou até aqui muito mais rápido do que eu imaginava. O Tomás levou dois meses para descobrir.
        * [empatia] Quem foi que te obrigou a fazer isso, Íris?
        > iris (surpreso): Obrigada por perguntar quem, em vez de me julgar antes de saber o que aconteceu.
        * [razao] Você mesma me deu as cópias e me ensinou a consulta que entrega o seu nome.
        > iris (triste): Eu não aguentava mais carregar isso sozinha, precisava que alguém tirasse essas fichas da gaveta de uma vez.
        * [ironia] E eu achando que você só tinha segredo sobre a receita daquele café.
        > iris (triste): Olha, pelo menos o café daqui sempre foi honesto, foi o que sobrou.
        iris: O meu filho, o Davi, foi preso em maio por uma briga de bar que ele nem começou. Desde então, toda vez que precisavam sumir com uma ficha, alguém descia aqui e perguntava se o meu filho estava seguro na cela.
        voce (bravo): Quem estava fazendo isso com você?
        iris (medo): Se eu falar ou escrever o nome dele, o Davi não passa desta noite. Eu simplesmente não posso dizer.
        iris: Mas eu guardei todas as cópias e te ensinei como usar a Matilde, porque ela não tem filho para proteger e pode te dar essa resposta.
      `,
    },
    {
      kind: "mission",
      id: "7.3",
      title: "Todas as noites",
      from: "iris",
      brief:
        "Quem descia a escada estava de plantão. A gaveta `plantoes` tem a escala, com `turno` `dia` ou `noite`. Minha chave foi usada em sete noites. Conte quantas delas cada agente trabalhou.",
      question: "Quem estava de plantão em todas as noites em que a chave de Íris foi usada?",
      format: "Nome e sobrenome",
      answer: ["Augusto Rangel"],
      hints: [
        "A pergunta de dentro lista as noites em que a chave foi usada. A de fora conta, agente por agente, quantas dessas noites ele trabalhou. Quem tem sete, tem todas.",
        "SELECT p.nome, COUNT(*) AS noites\nFROM plantoes AS e\nJOIN pessoas AS p ON p.id = e.agente_id\nWHERE e.turno = '___'\n  AND e.data IN (SELECT data FROM remocoes WHERE chave = '___')\nGROUP BY p.nome\nORDER BY noites ___;",
        "SELECT p.nome, COUNT(*) AS noites\nFROM plantoes AS e\nJOIN pessoas AS p ON p.id = e.agente_id\nWHERE e.turno = 'noite'\n  AND e.data IN (SELECT data FROM remocoes WHERE chave = 'Íris Fontoura')\nGROUP BY p.nome\nORDER BY noites DESC;",
      ],
      clue: {
        title: "Sete plantões em sete",
        text: "Augusto Rangel estava de plantão em todas as noites em que a chave de Íris foi usada. Mais ninguém.",
      },
    },
    {
      kind: "scene",
      id: "7.d",
      script: `
        narra: O nome de Augusto Rangel aparece no topo da fita impressa sob a luz amarela da mesa.
        narra: No mesmo instante, passos pesados descem a escada do corredor e a maçaneta gira devagar. Íris puxa a fita da impressora e esconde no bolso do avental.
        iris (medo): É ele, disfarça e guarda o caderno.
        rangel (feliz): Olha só, trabalhando até tarde numa sexta-feira à noite! Assim que eu gosto de ver esse porão funcionando.
        rangel: E aí, Íris, tudo tranquilo? Passei lá na carceragem hoje cedo, o Davi mandou lembranças para você.
        * [ironia] Só conferindo o inventário, comissário, já que não temos nada melhor para fazer numa sexta.
        > rangel (feliz): Isso aí, continua organizando papelada que é ótimo para passar o tempo, só não fica mexendo em coisa velha que já está resolvida.
        * [razao] Estou fechando os últimos detalhes do caso do Vitor Kael.
        > rangel: Isso já está fechado como latrocínio, não tem por que gastar papel à toa com o que já está resolvido para a prefeitura.
        * [empatia] A Íris está exausta, comissário, a gente já estava fechando tudo para ir embora.
        > rangel (desconfiado): Faz muito bem em cuidar dela, eu mesmo sempre fiz questão de olhar de perto pela família do pessoal daqui.
        rangel: Amanhã é o meu último dia na delegacia, sabia? Trinta anos de serviço, e à noite já tenho viagem marcada de navio para descansar um pouco.
        rangel (desconfiado): Então vê se encerra essas pendências logo, porque seria muito chato ter que passar o arquivo para outra pessoa na semana que vem.
        narra: Ele dá um tapinha no batente da porta, sobe a escada assobiando baixo e some no corredor.
        iris (medo): O navio Santa Aurélia parte amanhã às onze e meia da noite. Ele vai embora naquele navio.
        voce (bravo): Então a gente tem até as onze e meia de amanhã para impedir isso.
      `,
    },
  ],
};
