import { BASEMENT, MURDER_DAY, SECRET_ACCOUNT, WORKSHOP } from "../archive";
import type { Chapter } from "../types";

export const chapter8: Chapter = {
  number: 8,
  title: "O Barão do Cais",
  when: "Sábado, 20 de novembro de 1954, seis da tarde",
  teaser: "O navio zarpa às onze e meia. Falta entender a hora que um relojoeiro deixou.",
  place: "doca",
  headline: {
    title: "O relógio estava certo",
    deck: "Um volume sem navio, uma conta sem nome e uma lancha que salário de polícia não paga.",
    briefs: ["Santa Aurélia zarpa sem passageiro", "Homenagem no pátio é cancelada", "Chuva dá trégua de onze minutos"],
  },
  steps: [
    {
      kind: "scene",
      id: "8.a",
      script: `
        @porao
        narra: Faltam cinco horas e meia para o apito do navio. Clara desce correndo e pula o terceiro degrau sem nem olhar. Já é da casa.
        clara (feliz): Extratos de todos os funcionários da Prefeitura, com assinatura de juiz! Ele me devia uma manchete que eu engavetei.
        iris: Já sabemos quem, meu bem. Falta o papel que nenhum promotor consiga amassar.
        clara (desconfiado): E falta entender o Vitor. "Confie na hora que eu deixar." Ele deixou 02:17.
        * [razao] O laudo diz que o relógio quebrou na queda.
        > clara (bravo): O laudo assinado pelo Rangel. Papel dele não marca hora certa.
        * [empatia] Ele estava tentando avisar a gente antes do fim.
        > iris (triste): Estava. E nós vamos ouvir o que ele deixou, nem que seja a última coisa.
        * [ironia] Quarenta relógios na oficina, e o único que fala é o parado.
        > clara (feliz): Essa eu guardo para o rodapé da primeira página.
        iris: Ponha a madrugada dele em ordem. Telefone e ponte, tudo numa fita só.
      `,
    },
    {
      kind: "mission",
      id: "8.1",
      title: "A última hora de Vitor",
      from: "iris",
      teaches: "union",
      brief: `Monte uma linha do tempo do dia \`${MURDER_DAY}\`, entre \`01:30\` e \`03:00\`: as ligações de \`telefonemas\` e as passagens de \`pedagio\`, uma lista embaixo da outra, em ordem de \`hora\`. A oficina é a linha \`${WORKSHOP}\`. O porão é a \`${BASEMENT}\`.`,
      question: "A que horas Vitor tentou ligar para o porão?",
      format: "Hora e minuto, assim: 00:00",
      answer: ["02:22", "2:22", "2h22", "02h22"],
      hints: [
        "UNION ALL empilha duas listas, mas as duas precisam ter o mesmo número de colunas. Quatro de um lado, quatro do outro. O ORDER BY vai só no fim.",
        "SELECT hora, 'telefone' AS registro, de_numero AS origem, para_numero AS destino\nFROM telefonemas\nWHERE data = '___' AND hora BETWEEN '___' AND '___'\nUNION ALL\nSELECT hora, 'ponte', placa, sentido\nFROM pedagio\nWHERE data = '___' AND hora BETWEEN '___' AND '___'\nORDER BY hora;",
        `SELECT hora, 'telefone' AS registro, de_numero AS origem, para_numero AS destino\nFROM telefonemas\nWHERE data = '${MURDER_DAY}' AND hora BETWEEN '01:30' AND '03:00'\nUNION ALL\nSELECT hora, 'ponte', placa, sentido\nFROM pedagio\nWHERE data = '${MURDER_DAY}' AND hora BETWEEN '01:30' AND '03:00'\nORDER BY hora;`,
      ],
      clue: {
        title: "A madrugada do dia 18",
        text: "02:22, Vitor liga para o porão. 02:31, o carro 404 volta do Cais. 02:44, alguém na Rua do Farol, 40, liga para a delegacia.",
      },
    },
    {
      kind: "scene",
      id: "8.b",
      script: `
        voce (triste): 02:22. O telefone tocou aqui no porão. Ninguém atendeu.
        iris (triste): O comissário tinha mandado todo mundo para casa mais cedo. Eu passei a chave e fui embora.
        clara (surpreso): Espera. Se ele ligou às 02:22, então estava vivo às 02:17!
        narra: Os três param em volta do relógio de pulso, dentro do saquinho de provas.
        voce: Não quebrou na queda. O Vitor parou os ponteiros com a própria mão antes de perder a corda.
        iris (surpreso): Um relojoeiro não erra o minuto. Dois, um, sete.
        clara (surpreso): "Doca 3, vol. 21"... Sete. Volume 217!
      `,
    },
    {
      kind: "mission",
      id: "8.2",
      title: "Volume 217",
      from: "clara",
      brief:
        "Na quinta-feira esse volume não apareceu: o conferente só lançou ontem. E ele não tem navio, então o JOIN comum esconde. Procure na `Doca 3` o volume de `cargas` que não embarca em navio nenhum.",
      question: "O que há no volume da Doca 3 que não tem navio?",
      format: "O conteúdo, como está declarado",
      answer: ["Relógio de pêndulo"],
      hints: [
        "É a lição da Íris. LEFT JOIN de cargas com navios mostra todos os volumes. O que não tem par vem com NULL no lugar do navio.",
        "SELECT c.volume, c.conteudo, c.remetente, c.destinatario\nFROM cargas AS c\nLEFT JOIN navios AS n ON n.id = c.navio_id\nWHERE c.doca = ___\n  AND n.id IS ___;",
        "SELECT c.volume, c.conteudo, c.remetente, c.destinatario, n.nome AS navio\nFROM cargas AS c\nLEFT JOIN navios AS n ON n.id = c.navio_id\nWHERE c.doca = 3\n  AND n.id IS NULL;",
      ],
      clue: {
        title: "Relógio de pêndulo",
        text: "Volume 217, de Vitor Kael para a S.Q.L. No lugar do pêndulo, embrulhado em flanela, o Diamante Escarlate verdadeiro.",
      },
    },
    {
      kind: "scene",
      id: "8.c",
      script: `
        @doca
        narra: Doca 3, oito da noite. Bruno Marchetti espera sob a chuva fina, pé de cabra encostado na perna.
        bruno: Eu disse que pagava.
        narra: A tampa de madeira range e cede. Dentro, um relógio de pêndulo da altura de uma criança, em silêncio. No lugar do peso, embrulhada em flanela, uma pedra vermelha.
        clara (surpreso): Esta não tem H.V. na base. É a de verdade.
        bruno: Tem um bilhete dobrado atrás do mostrador.
        nota vitor: Para o porão. Eu fiz a fechadura do estojo deles e troquei o recheio. O violoncelo vai viajar com um pedaço de vidro. Desculpem o atraso. V.K.
        * [empatia] Ele não se atrasou. Nós é que chegamos cinco minutos tarde.
        > bruno (triste): Chegou alguém. Já é mais do que a maioria consegue nesta cidade.
        * [razao] Então o Barão ainda acha que está levando a pedra.
        > bruno (feliz): E vem buscar na doca, achando que ganhou o jogo.
        * [ironia] O melhor relojoeiro da cidade.
        > clara (triste): E a vida dele acabou por cinco minutos de diferença.
        tel iris: Falta o dinheiro, meu bem. Nenhum juiz prende um comissário por causa de um relógio. Volte e some a vida dele.
        @porao
      `,
    },
    {
      kind: "mission",
      id: "8.3",
      title: "O que o salário não paga",
      from: "iris",
      teaches: "cte",
      brief:
        "A gaveta `extratos` tem o que cada funcionário ganhou e gastou de março até aqui. A coluna `tipo` é `entrada` ou `saida`. Some os dois lados de cada `titular` e procure quem gastou mais do que recebeu.",
      question: "Quanto Augusto Rangel gastou além do que ganhou?",
      format: "Só o número, em cruzeiros",
      answer: [String(SECRET_ACCOUNT)],
      hints: [
        "Faça por partes. WITH monta uma tabela com o que entrou e o que saiu de cada um. Depois é só subtrair e ver quem ficou no vermelho.",
        "WITH saldo AS (\n  SELECT titular,\n         SUM(CASE WHEN tipo = 'entrada' THEN valor ELSE 0 END) AS entrou,\n         SUM(CASE WHEN tipo = '___' THEN valor ELSE 0 END) AS saiu\n  FROM extratos\n  GROUP BY ___\n)\nSELECT titular, saiu - entrou AS diferenca\nFROM saldo\nWHERE saiu > ___;",
        "WITH saldo AS (\n  SELECT titular,\n         SUM(CASE WHEN tipo = 'entrada' THEN valor ELSE 0 END) AS entrou,\n         SUM(CASE WHEN tipo = 'saida' THEN valor ELSE 0 END) AS saiu\n  FROM extratos\n  GROUP BY titular\n)\nSELECT titular, entrou, saiu, saiu - entrou AS diferenca\nFROM saldo\nWHERE saiu > entrou;",
      ],
      clue: {
        title: "187.400 de diferença",
        text: "Rangel gastou 187.400 além do que ganhou. É o total exato da Conta 1138. Entre os gastos, o aluguel da Rua do Farol, 40.",
      },
    },
    {
      kind: "accuse",
      id: "8.y",
      intro: `
        iris (surpreso): Cento e oitenta e sete mil e quatrocentos. É o total da Conta 1138, até o último centavo.
        tel clara: O promotor está na linha comigo. Ele quer um nome e três provas que fiquem de pé sozinhas.
      `,
      suspects: ["rangel", "iris", "vance", "otavio", "bruno", "helena"],
      culprit: "rangel",
      slots: [
        { label: "O dinheiro", question: "O que liga essa pessoa à Conta 1138?", proofs: ["8.3"] },
        { label: "A noite do dia 18", question: "O que mostra que alguém da casa esteve no Cais?", proofs: ["6.1", "8.1"] },
        { label: "As fichas apagadas", question: "O que liga essa pessoa às sete noites?", proofs: ["7.3"] },
      ],
      outro: `
        tel clara (feliz): Ele assinou! Os carros já saíram para o cais. Chegam às onze e vinte, se a ponte não travar.
        iris (bravo): O navio sai às onze e meia. Alguém precisa segurar o Augusto dez minutos lá na doca.
        voce: Eu converso com ele.
      `,
    },
    {
      kind: "confront",
      id: "8.x",
      who: "rangel",
      place: "doca",
      intro: `
        @doca
        narra: Onze e dez da noite. O Santa Aurélia solta vapor grosso no cais escuro. Rangel atravessa a doca com um estojo de violoncelo e o passo de quem já foi embora.
        rangel (feliz): Veio se despedir, sangue novo? Que gentileza. Não sabia que o porão saía na chuva.
        voce: Vim fechar a ficha.
      `,
      lies: [
        {
          mood: "neutro",
          text: "Na madrugada do dia 18 eu não saí da minha sala. Pergunta para quem quiser.",
          proofs: ["8.1", "6.1"],
          deflect: "Isso aí não diz onde eu estava. Só diz que você anda dormindo pouco.",
          broken: `
            rangel (surpreso): Um carro da frota. Qualquer um pega aquela chave no quadro.
            voce: O 404 voltou às 02:31. Treze minutos depois, ligaram da Rua do Farol para o plantão. O senhor queria saber se a noite estava calma.
          `,
        },
        {
          mood: "bravo",
          text: "Trinta anos de salário de polícia. Não devo um centavo a ninguém!",
          proofs: ["8.3"],
          deflect: "Papel. Sempre você e os seus papéis. Isso aí não é dinheiro meu.",
          broken: `
            rangel (bravo): Quem te deu essa porcaria?
            voce: Um juiz. E a sua lancha nova, em nove parcelas.
          `,
        },
        {
          mood: "desconfiado",
          text: "Quem apagou aquelas fichas foi a Íris. A chave é dela. Está escrito na fita.",
          proofs: ["7.3"],
          deflect: "Você está protegendo uma criminosa, sangue novo. Que coisa feia.",
          broken: `
            rangel (medo): Escala de plantão. Você foi ler escala de plantão.
            narra: Uma figura de guarda-chuva sai de trás dos caixotes.
            iris (bravo): Eu apaguei, Augusto. E guardei cópia de tudo.
          `,
        },
      ],
      outro: `
        narra: O estojo escorrega e bate no concreto. O fecho, obra de um relojoeiro, abre sozinho. Um pedaço de vidro comum rola até a água escura.
        rangel (surpreso): Cadê?
        voce: Está com quem o Vitor mandou entregar.
        bruno (feliz): Boa viagem, comissário.
        narra: Faróis cortam a ponte. Em algum lugar da doca, um relógio de pêndulo bate onze e meia. O Santa Aurélia zarpa sem passageiro.
      `,
    },
    {
      kind: "ending",
      id: "8.z",
      intro: `
        @porao
        narra: Três da manhã. Em cima da mesa do porão, as cópias de carbono, os extratos e a pedra. Falta decidir a quem entregar.
        clara: Me dá a história inteira. Nomes, contas, fichas. Amanhã a cidade acorda sabendo.
        iris (triste): Inteira quer dizer comigo dentro.
        bruno: Ou a Corregedoria. Devagar, com carimbo. Peixe pequeno foge, mas a Íris fica fora do jornal.
      `,
      endings: [
        {
          id: "gazeta",
          label: "Entregar à Gazeta",
          text: "Tudo na primeira página. Ninguém escapa, nem Íris.",
          headline: {
            title: "O Barão do Cais era o comissário",
            deck: "Augusto Rangel chefiou a 4ª Delegacia e o contrabando ao mesmo tempo. A Gazeta publica as fichas apagadas, uma por uma.",
            briefs: ["Otávio Mendes é preso de pijama", "Arquivista depõe por seis horas", "Parou de chover"],
          },
          script: `
            @porao
            clara (feliz): Três edições no mesmo dia! O Vance está contando tudo, até o que ninguém perguntou.
            iris: Perdi o cargo. O juiz ouviu a história inteira e me mandou para casa.
            iris (feliz): O Davi dorme no quarto dele. Ronca igual ao pai. Nunca achei tão bonito.
          `,
        },
        {
          id: "corregedoria",
          label: "Levar à Corregedoria",
          text: "Devagar e em sigilo. Íris fica protegida, e alguém vai escapar.",
          headline: {
            title: "Comissário preso no próprio dia de festa",
            deck: "Corregedoria não explica o motivo. A 4ª Delegacia passa a semana de portas fechadas.",
            briefs: ["Otávio Mendes embarca para Lisboa", "Galeria Lumière vai a leilão", "Parou de chover"],
          },
          script: `
            @porao
            bruno: Onze dias, quatro carimbos. O Otávio fugiu com metade da coleção. O Barão, não.
            clara (triste): Eu tinha a manchete do século e escrevi sobre a chuva.
            iris (feliz): O Davi saiu na terça. Continuo no cargo. E alguém me deve um café, para variar.
          `,
        },
      ],
      epilogue: `
        @hotel
        narra: Semanas depois. Debaixo do letreiro gasto do hotel, alguém de sobretudo espera com uma mala em cada mão.
        silva (feliz): Você senta torto na minha cadeira. A Íris me contou.
        voce (surpreso): Tomás Silva.
        clara (feliz): Primeiro o quarto 302 do Meridiano, depois a casa da minha tia. Repórter também sabe guardar arquivo.
        silva: Desci pela escada de serviço com as malas na mão. Devo onze diárias até hoje.
        * [razao] Você já sabia que a Matilde tinha pulado.
        > silva: Sabia o que faltava. Não sabia quem. Faltou alguém que perguntasse do jeito certo.
        * [empatia] Você fez falta lá embaixo.
        > silva (triste): E o porão me fez falta. Nunca pensei que fosse dizer isso de uma goteira.
        * [ironia] O seu caderno tem mancha de café em todas as páginas.
        > silva (feliz): É o método. Quanto mais mancha, mais importante a nota.
        silva: Vim buscar o meu caderno. A cadeira é sua.
        @porao
        iris (feliz): Chefe {nome}. Fica bonito na porta, meu bem. Mandei consertar o terceiro degrau, aliás.
        narra: Um estrondo na escada. Um palavrão que a Gazeta jamais publicaria.
        iris: Agora todo mundo tropeça nele.
      `,
    },
  ],
};
