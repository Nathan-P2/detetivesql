import { BASEMENT, MURDER_DAY, SECRET_ACCOUNT, WORKSHOP } from "../archive";
import type { Chapter } from "../types";

export const chapter8: Chapter = {
  number: 8,
  title: "O Barão do Cais",
  when: "Sábado, 20 de novembro de 1954, seis da tarde",
  teaser: "O navio Santa Aurélia parte às onze e meia da noite, e ainda falta entender o horário que o relojoeiro deixou antes de morrer.",
  place: "doca",
  headline: {
    title: "O relógio estava certo",
    deck: "Uma carga sem navio, uma conta sem titular e gastos de luxo que salário nenhum de comissário consegue explicar.",
    briefs: ["Santa Aurélia zarpa com cabine vazia", "Homenagem no pátio da 4ª é cancelada", "Chuva finalmente dá trégua na cidade"],
  },
  steps: [
    {
      kind: "scene",
      id: "8.a",
      script: `
        @porao
        narra: Faltam pouco mais de cinco horas para o navio partir. Clara desce a escada correndo com uma pasta grossa debaixo do braço e joga os papéis em cima da mesa.
        clara (feliz): Consegui os extratos bancários de todos os funcionários da prefeitura com ordem assinada por juiz! Ele estava me devendo um favor antigo do jornal.
        iris: Saber que é o Rangel já não basta, a gente precisa de prova no papel que nenhum promotor nem advogado consiga derrubar.
        clara (desconfiado): E ainda falta decifrar o que o Vitor quis dizer no telefone com "confia no horário que eu deixar", porque o relógio dele estava parado às 02:17.
        * [razao] O laudo oficial diz que o relógio quebrou na hora da queda.
        > clara (bravo): O laudo que o próprio Rangel mandou assinar, né? Eu não acredito numa linha daquilo.
        * [empatia] Ele estava tentando deixar uma pista para a gente antes de morrer.
        > iris (triste): Estava mesmo, e a gente só vai sossegar quando entender exatamente o que ele queria avisar.
        * [ironia] Uma oficina inteira cheia de relógios funcionando e justo o que parou é o que interessa.
        > clara (feliz): Pois é, pena que eu ainda não posso botar isso na primeira página.
        iris: Vamos montar a madrugada do dia dezoito em ordem cronológica, juntando as ligações telefônicas e as passagens da ponte numa lista só.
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
        voce (triste): Às 02:22 o telefone daqui do porão tocou e ninguém atendeu.
        iris (triste): O Rangel tinha mandado todo mundo ir para casa mais cedo naquela madrugada, então eu tranquei a sala e fui embora.
        clara (surpreso): Espera um segundo! Se o Vitor ligou da oficina às 02:22, então ele ainda estava vivo às 02:17!
        narra: Os três se inclinam sobre o relógio de pulso guardado no saquinho de provas em cima da mesa.
        voce: O relógio não quebrou na queda. O próprio Vitor travou os ponteiros em 02:17 de propósito antes de alguém chegar.
        iris (surpreso): Claro! Dois, um, sete... olha o pedaço da etiqueta rasgada na mão dele.
        clara (surpreso): "Doca 3, vol. 21" e mais o sete do relógio... Volume 217!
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
        narra: Doca 3, oito da noite. Bruno Marchetti já está esperando debaixo da chuva fina com um pé de cabra na mão.
        bruno: Eu falei que pagava o favor quando vocês precisassem.
        narra: A tampa da caixa de madeira range e se solta. Lá dentro há um relógio de pêndulo antigo e, no lugar do peso de metal, um pacote de flanela guardando o Diamante Escarlate.
        clara (surpreso): Olha a base da pedra, não tem nenhuma inicial riscada. Esse é o diamante verdadeiro!
        bruno: Espera, tem um bilhete dobrado preso atrás do mostrador.
        nota vitor: Para o pessoal do porão: eu fiz a fechadura do estojo deles e troquei a pedra antes do embarque, então o violoncelo vai viajar só com vidro. Desculpem o atraso, V.K.
        * [empatia] Ele não se atrasou nada, a gente é que chegou cinco minutos tarde demais.
        > bruno (triste): Pelo menos vocês chegaram e acharam o que ele deixou, já é muito mais do que a maioria consegue por aqui.
        * [razao] Isso quer dizer que o Barão ainda acha que está levando o diamante verdadeiro no estojo.
        > bruno (feliz): E vai aparecer aqui na doca achando que deu o golpe perfeito.
        * [ironia] O sujeito trocou a pedra debaixo do nariz deles e ainda deixou recado.
        > clara (triste): Pena que ele pagou com a própria vida por cinco minutos de diferença.
        tel iris: Olha, o diamante ajuda muito, mas nenhum juiz vai mandar prender o comissário só por causa de uma caixa na doca. Volta logo para cá e soma os extratos dele.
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
        iris (surpreso): Cento e oitenta e sete mil e quatrocentos cruzeiros, exatamente o mesmo valor que a Nassau depositou na Conta 1138, até o último centavo.
        tel clara: Estou com o promotor na linha agora! Ele pediu o nome do acusado e três provas sólidas que fechem a conta de ponta a ponta.
      `,
      suspects: ["rangel", "iris", "vance", "otavio", "bruno", "helena"],
      culprit: "rangel",
      slots: [
        { label: "O dinheiro", question: "O que liga essa pessoa à Conta 1138?", proofs: ["8.3"] },
        { label: "A noite do dia 18", question: "O que mostra que alguém da casa esteve no Cais?", proofs: ["6.1", "8.1"] },
        { label: "As fichas apagadas", question: "O que liga essa pessoa às sete noites?", proofs: ["7.3"] },
      ],
      outro: `
        tel clara (feliz): Ele assinou o mandado na hora! As viaturas já saíram para o cais e chegam às onze e vinte se não tiver trânsito na ponte.
        iris (bravo): O Santa Aurélia zarpa às onze e meia, alguém precisa ir até a doca e segurar o Augusto lá por uns dez minutos.
        voce: Pode deixar que eu vou lá conversar com ele.
      `,
    },
    {
      kind: "confront",
      id: "8.x",
      who: "rangel",
      place: "doca",
      intro: `
        @doca
        narra: Onze e dez da noite. O navio Santa Aurélia solta vapor alto no cais escuro enquanto Augusto Rangel caminha pela doca carregando um estojo de violoncelo.
        rangel (feliz): Veio se despedir de mim debaixo dessa chuva toda? Não sabia que o pessoal do arquivo se dava tanto trabalho assim.
        voce: Eu vim só encerrar uma última ficha antes do seu embarque, comissário.
      `,
      lies: [
        {
          mood: "neutro",
          text: "Na madrugada do dia dezoito eu não saí da minha sala na delegacia nem por cinco minutos, pode perguntar para qualquer um do plantão.",
          proofs: ["8.1", "6.1"],
          deflect: "Esse papel aí não prova onde eu estava, só mostra que você anda trabalhando demais e dormindo pouco.",
          broken: `
            rangel (surpreso): Isso é só o registro de um carro da frota, qualquer policial da delegacia pode pegar aquela chave no quadro.
            voce: O 404 voltou do Cais às 02:31 e treze minutos depois ligaram da Rua do Farol, 40, para o plantão. Você ligou para conferir se estava tudo tranquilo.
          `,
        },
        {
          mood: "bravo",
          text: "Foram trinta anos vivendo honestamente de salário de policial, eu não devo um centavo para ninguém nessa cidade!",
          proofs: ["8.3"],
          deflect: "Você não cansa de trazer papelada solta, né? Isso aí não tem nada a ver com a minha conta.",
          broken: `
            rangel (bravo): Onde foi que você arranjou essa porcaria de extrato?!
            voce: Com ordem de um juiz, incluindo o aluguel da Rua do Farol e as nove parcelas da sua lancha nova.
          `,
        },
        {
          mood: "desconfiado",
          text: "Se sumiram fichas daquele arquivo, a culpa é da Íris, porque a chave usada nas remoções era a dela e isso está gravado na máquina!",
          proofs: ["7.3"],
          deflect: "Você está querendo acobertar uma funcionária que adulterou o arquivo da polícia? Isso pega muito mal.",
          broken: `
            rangel (medo): Você foi cruzar a escala de plantão noturno...
            narra: Uma mulher de guarda-chuva sai de trás dos caixotes empilhados na doca.
            iris (bravo): Eu apaguei aquelas fichas porque você ameaçou o meu filho, Augusto, mas eu guardei a cópia de carbono de todas elas.
          `,
        },
      ],
      outro: `
        narra: O estojo de violoncelo escorrega da mão de Rangel e bate no concreto. A trava feita por Vitor Kael se abre com o impacto e um pedaço de vidro comum rola até cair na água.
        rangel (surpreso): Espera... cadê o diamante?!
        voce: Está seguro onde o Vitor mandou entregar antes de morrer.
        bruno (feliz): Acho que você perdeu o barco, comissário.
        narra: Os faróis das viaturas iluminam a ponte e se aproximam rápido da doca. Quando o apito do Santa Aurélia toca às onze e meia, o navio parte sem o seu passageiro.
      `,
    },
    {
      kind: "ending",
      id: "8.z",
      intro: `
        @porao
        narra: Três da manhã no porão da delegacia. Em cima da mesa estão as cópias de carbono, os extratos bancários e o diamante verdadeiro, só esperando você decidir para quem entregar.
        clara: Me passa essa história completa com nomes, contas e fichas apagadas, que amanhã cedo a cidade inteira acorda sabendo de tudo.
        iris (triste): Só lembra que publicar tudo também significa colocar o meu nome no meio do escândalo.
        bruno: Ou você entrega direto para a Corregedoria. Vai demorar mais e algum peixe pequeno pode escapar, mas pelo menos a Íris não vai parar na capa do jornal.
      `,
      endings: [
        {
          id: "gazeta",
          label: "Entregar à Gazeta",
          text: "Tudo na primeira página. Ninguém escapa, nem Íris.",
          headline: {
            title: "O Barão do Cais era o comissário",
            deck: "Augusto Rangel comandava a 4ª Delegacia e o contrabando do porto ao mesmo tempo, enquanto a Gazeta publica todas as fichas apagadas.",
            briefs: ["Otávio Mendes é preso em casa ainda de pijama", "Arquivista presta depoimento por seis horas", "Chuva finalmente para em Cidade Cinzenta"],
          },
          script: `
            @porao
            clara (feliz): Já rodamos três edições extras no mesmo dia! O Arthur Vance abriu a boca na delegacia e está entregando todo mundo.
            iris: Eu acabei perdendo o cargo no arquivo, mas o juiz entendeu que eu fui coagida e me deixou responder em liberdade.
            iris (feliz): E o mais importante é que o Davi já está em casa dormindo no quarto dele, nunca senti um alívio tão grande na minha vida.
          `,
        },
        {
          id: "corregedoria",
          label: "Levar à Corregedoria",
          text: "Devagar e em sigilo. Íris fica protegida, e alguém vai escapar.",
          headline: {
            title: "Comissário preso no dia da aposentadoria",
            deck: "A Corregedoria mantém o inquérito em sigilo enquanto a 4ª Delegacia passa a semana inteira de portas fechadas.",
            briefs: ["Otávio Mendes embarca às pressas para Lisboa", "Galeria Lumière vai a leilão", "Chuva finalmente para em Cidade Cinzenta"],
          },
          script: `
            @porao
            bruno: Levou onze dias de papelada na Corregedoria e o Otávio conseguiu fugir com parte da coleção, mas pelo menos o Rangel não escapou.
            clara (triste): Eu estava com a maior matéria da minha carreira na mão e acabei tendo que escrever notinha sobre a chuva.
            iris (feliz): O Davi saiu na terça-feira e eu continuei no meu cargo aqui embaixo, então hoje o café é por minha conta.
          `,
        },
      ],
      epilogue: `
        @hotel
        narra: Algumas semanas depois, com o céu finalmente limpo, um homem de sobretudo espera debaixo do letreiro do Hotel Meridiano segurando duas malas.
        silva (feliz): Olha só, a Íris me contou que você assumiu a minha mesa lá embaixo e resolveu o que eu não consegui fechar.
        voce (surpreso): Tomás Silva? Você esteve escondido aqui esse tempo todo?
        clara (feliz): Primeiro ficou escondido no quarto 302 do Meridiano, depois levei ele para a casa da minha tia. Repórter também sabe guardar segredo quando precisa.
        silva: Tive que descer pela escada de serviço com as malas na pressa quando percebi que estavam atrás de mim, e até hoje devo onze diárias para o hotel.
        * [razao] Você já tinha percebido que estavam apagando fichas na Matilde.
        > silva: Eu sabia que tinham fichas sumindo, mas não tinha como provar quem estava por trás sem acabar morto, então precisei sumir até alguém conseguir puxar o fio certo.
        * [empatia] A Íris passou meses preocupada achando que tinham feito alguma coisa com você.
        > silva (triste): Foi a parte mais difícil de ficar sumido, não poder avisar nem ela para não colocar a vida dela em risco.
        * [ironia] Só achei exagero deixar o seu caderno todo manchado de café na gaveta.
        > silva (feliz): Aquelas manchas fazem parte do meu método, quanto mais café derramado na página, mais importante era a anotação.
        silva: Eu só vim mesmo buscar o meu caderno de volta, porque aquela cadeira no porão já é sua.
        @porao
        iris (feliz): Chefe {nome}... até que ficou bonito ver o seu nome pintado na plaquinha da porta da S.Q.L.
        narra: De repente, o telefone preto preso na parede começa a tocar de novo. Íris serve duas xícaras de café quente e empurra uma na sua direção.
        iris: Pelo visto acabou o sossego aqui embaixo, pode atender que o próximo caso já chegou.
      `,
    },
  ],
};
