/**
 * The fixed set of ready-made solutions. Plain data, client-safe.
 * `video` is set only once a real video exists for that solution.
 */

import naoLigaVideo from "@/assets/videos/nao-liga-voz.mp4.asset.json";
import telaAzulVideo from "@/assets/videos/tela-azul-voz.mp4.asset.json";

export type SolutionStep = { text: string; command?: string };

export type Solution = {
  slug: string;
  title: string;
  summary: string;
  /** How long the steps usually take. */
  time: string;
  signs: string[];
  steps: SolutionStep[];
  warning?: string;
  technician: string;
  /** First message sent to the assistant from this page. */
  question: string;
  video?: string;
};

export const SOLUTIONS: Solution[] = [
  {
    slug: "nao-liga",
    title: "O computador não liga",
    summary: "Nenhuma luz, nenhum barulho, ou liga e não mostra nada na tela.",
    time: "5 a 10 minutos",
    signs: ["Aperta o botão e nada acontece", "As luzes acendem, mas a tela fica preta", "Liga e desliga sozinho em seguida"],
    steps: [
      { text: "Confira se o cabo de força está bem encaixado no computador e na tomada. Teste a tomada com outro aparelho, como um carregador de celular." },
      { text: "Se usa filtro de linha ou estabilizador, veja se ele está ligado e tente ligar o computador direto na tomada." },
      { text: "Em computador de mesa, olhe atrás do gabinete: a fonte costuma ter uma chave liga/desliga. Ela precisa estar na posição “I”." },
      { text: "Em notebook, tire o carregador, segure o botão de ligar por 30 segundos, conecte o carregador de novo e tente ligar." },
      { text: "Se as luzes acendem mas a tela fica preta, confira o cabo do monitor nas duas pontas e se o monitor está ligado e na entrada certa." },
      { text: "Desconecte pendrives, HDs externos e impressoras e tente ligar outra vez." },
    ],
    warning: "Nunca abra a fonte de alimentação. Ela guarda energia mesmo fora da tomada.",
    technician: "Se nada acender mesmo com tomada e cabo funcionando, o defeito costuma ser na fonte, no carregador ou na placa-mãe.",
    question: "Meu computador não liga. Já conferi o cabo e a tomada.",
    video: naoLigaVideo.url,
  },
  {
    slug: "tela-azul",
    title: "Apareceu a tela azul",
    summary: "O Windows mostra uma tela azul e reinicia. Veja o que conferir nas peças, sem mexer no Windows.",
    time: "20 a 40 minutos",
    signs: ["Tela azul com “Seu computador teve um problema”", "O computador reinicia sozinho", "Aparece um “código de parada” em letras maiúsculas"],
    steps: [
      { text: "Tire uma foto da tela azul com o celular. O “código de parada” (por exemplo MEMORY_MANAGEMENT) ajuda a saber qual peça olhar. Você pode mandar a foto para o assistente." },
      { text: "Desligue o computador e tire o cabo da tomada. Em notebook, tire também o carregador. Segure o botão de ligar por 15 segundos para gastar a energia que sobrou." },
      { text: "Desconecte pendrives, HD externo, impressora e outros acessórios. Deixe só teclado, mouse e monitor." },
      { text: "Abra a tampa lateral do gabinete (em geral são dois parafusos atrás). Antes de tocar em qualquer peça, encoste a mão numa parte de metal sem pintura do gabinete para descarregar a estática do corpo." },
      { text: "Ache os pentes de memória: plaquinhas compridas, em pé, perto do processador. Abra as travinhas das pontas e puxe o pente para cima, segurando pelas bordas." },
      { text: "Limpe os contatos dourados do pente com uma borracha escolar branca, passando de leve nos dois lados. Tire os farelos com um pincel seco e macio. Passe o pincel também no encaixe da placa." },
      { text: "Encaixe o pente de volta, na posição certa (o corte do pente casa com o do encaixe), apertando até as travinhas fecharem com um clique. Se há dois pentes, vale testar com um de cada vez." },
      { text: "Confira com a mão se os cabos do HD ou SSD e a placa de vídeo estão firmes, sem folga." },
      { text: "Feche a tampa, ligue na tomada e, ao ligar, aperte Delete ou F2 várias vezes para entrar na BIOS (a tela de configuração da placa). Se a memória e o disco aparecem ali com o tamanho certo, as peças estão respondendo. Saia sem alterar nada." },
    ],
    warning: "Só abra o computador desligado e fora da tomada, e nunca abra a fonte. Em notebook, ou se o aparelho está na garantia, não abra: leve a um técnico.",
    technician: "Se a tela azul volta mesmo com a memória limpa e bem encaixada, ou se o computador trava até dentro da BIOS, a memória ou o HD/SSD pode estar com defeito.",
    question: "Apareceu uma tela azul no meu computador e ele reiniciou sozinho.",
    video: telaAzulVideo.url,
  },
  {
    slug: "limpar-memoria",
    title: "Limpar a memória e liberar espaço",
    summary: "Fechar o que está pesando e apagar arquivos que só ocupam lugar.",
    time: "10 minutos",
    signs: ["Aviso de pouco espaço em disco", "Tudo demora para abrir", "O computador engasga com poucos programas abertos"],
    steps: [
      { text: "Reinicie o computador (Iniciar > Ligar/Desligar > Reiniciar). Isso esvazia a memória de uma vez; só “Desligar” nem sempre faz isso." },
      { text: "Aperte Ctrl + Shift + Esc para abrir o Gerenciador de Tarefas. Clique na coluna “Memória” para ver o que mais pesa e feche os programas que você não está usando." },
      { text: "No navegador, feche as abas que não precisa. Cada aba aberta gasta memória." },
      { text: "Abra a Limpeza de Disco, escolha o disco C:, marque “Arquivos temporários” e “Lixeira” e confirme:", command: "cleanmgr" },
      { text: "Vá em Iniciar > Configurações > Sistema > Armazenamento e ligue o “Sensor de Armazenamento”, que limpa os temporários sozinho." },
      { text: "Desinstale programas que você não usa em Iniciar > Configurações > Aplicativos > Aplicativos instalados." },
    ],
    warning: "Antes de esvaziar a Lixeira ou a pasta Downloads, confira se não há nada ali que você ainda quer.",
    technician: "Se a memória fica cheia mesmo com tudo fechado, o computador pode precisar de mais memória RAM.",
    question: "Quero limpar a memória e liberar espaço no meu computador.",
  },
  {
    slug: "lento",
    title: "O computador está lento",
    summary: "Demora para ligar, abrir programas ou responder aos cliques.",
    time: "15 minutos",
    signs: ["Leva minutos para ligar", "Programas demoram a abrir", "O mouse e as janelas travam por alguns segundos"],
    steps: [
      { text: "Reinicie o computador. Parece simples, mas resolve boa parte dos casos." },
      { text: "Aperte Ctrl + Shift + Esc, abra a aba “Aplicativos de inicialização” e desabilite o que não precisa abrir junto com o Windows." },
      { text: "Confira o espaço livre: abra o Explorador de Arquivos > Este Computador. Se o disco C: estiver quase cheio (barra vermelha), siga a solução “Limpar a memória e liberar espaço”." },
      { text: "Faça uma verificação de vírus: Iniciar > digite “Segurança do Windows” > Proteção contra vírus e ameaças > Verificação rápida." },
      { text: "Instale as atualizações pendentes em Iniciar > Configurações > Windows Update e reinicie quando pedir." },
      { text: "Em notebook, ligue o carregador e toque no ícone da bateria para escolher o modo “Melhor desempenho”." },
    ],
    technician: "Se o computador usa HD comum e ficou lento com o tempo, trocar por um SSD costuma ser o que mais resolve.",
    question: "Meu computador está muito lento para tudo.",
  },
  {
    slug: "bips",
    title: "Faz bips ao ligar",
    summary: "O computador apita e não mostra nada na tela.",
    time: "5 a 15 minutos",
    signs: ["Bips curtos ou longos ao ligar", "A tela fica preta", "O padrão de bips se repete"],
    steps: [
      { text: "Conte os bips: quantos são, se são curtos ou longos, e se o padrão se repete. No assistente, toque em “Gravar bips” e o app conta para você." },
      { text: "Um bip curto só, com o computador ligando normalmente, é sinal de que está tudo certo." },
      { text: "Desligue e tire da tomada. Desconecte tudo o que não é essencial (pendrives, impressora, HD externo) e ligue de novo." },
      { text: "Anote a marca e o modelo do computador ou da placa-mãe. O significado dos bips muda de um fabricante para outro." },
      { text: "Conte o padrão e a marca para o assistente. Ele diz o que esse aviso costuma significar." },
    ],
    warning: "Antes de abrir o gabinete, desligue e tire da tomada. Se não tem prática, pare aqui e procure um técnico.",
    technician: "Bips repetidos quase sempre apontam para memória, placa de vídeo ou placa-mãe mal encaixada ou com defeito.",
    question: "Meu computador faz bips ao ligar e não mostra nada na tela.",
  },
  {
    slug: "travando",
    title: "Fica travando ou congela",
    summary: "A tela para de responder ou um programa fica “Não respondendo”.",
    time: "10 a 20 minutos",
    signs: ["Programa com “(Não respondendo)”", "O mouse mexe, mas nada abre", "Trava sempre na mesma tarefa"],
    steps: [
      { text: "Espere um minuto. Às vezes o computador só está ocupado." },
      { text: "Aperte Ctrl + Shift + Esc, clique no programa travado e em “Finalizar tarefa”." },
      { text: "Se nem isso abrir, segure o botão de ligar por 10 segundos para desligar. O que não foi salvo se perde." },
      { text: "Depois de ligar de novo, abra o Prompt de Comando como administrador e verifique o disco:", command: "chkdsk C: /scan" },
      { text: "Verifique também os arquivos do Windows:", command: "sfc /scannow" },
      { text: "Se trava sempre no mesmo programa, atualize ou reinstale esse programa." },
    ],
    technician: "Travamentos com barulho de cliques vindo do computador indicam HD falhando: guarde seus arquivos e leve a um técnico.",
    question: "Meu computador fica travando do nada.",
  },
  {
    slug: "sem-internet",
    title: "Está sem internet",
    summary: "O Wi-Fi conecta mas nada abre, ou a rede nem aparece.",
    time: "5 a 10 minutos",
    signs: ["Ícone de rede com um globo ou um aviso", "“Sem internet, protegido”", "Só este computador não navega"],
    steps: [
      { text: "Veja se outro aparelho (o celular no mesmo Wi-Fi) tem internet. Se nenhum tiver, o problema é no modem ou na operadora." },
      { text: "Tire o modem/roteador da tomada, espere 30 segundos e ligue de novo. Aguarde uns 2 minutos até as luzes estabilizarem." },
      { text: "No computador, clique no ícone de rede perto do relógio e confira se o Wi-Fi está ligado e se o “Modo avião” está desligado." },
      { text: "Desconecte da rede Wi-Fi e conecte de novo, digitando a senha." },
      { text: "Abra o Prompt de Comando como administrador e limpe a memória de endereços:", command: "ipconfig /flushdns" },
      { text: "Se continuar, restaure a parte de rede do Windows e reinicie o computador em seguida:", command: "netsh winsock reset" },
    ],
    technician: "Se só este computador não conecta em nenhuma rede, a placa de rede ou o driver pode estar com defeito.",
    question: "Meu computador está sem internet.",
  },
  {
    slug: "esquentando",
    title: "Esquenta demais ou desliga sozinho",
    summary: "Fica muito quente, o ventilador faz barulho alto ou desliga no meio do uso.",
    time: "10 minutos",
    signs: ["Ventilador sempre no máximo", "Parte de baixo do notebook muito quente", "Desliga ao abrir jogos ou vídeos"],
    steps: [
      { text: "Use o notebook em mesa firme. Cama, sofá e colo tampam as entradas de ar." },
      { text: "Veja se as saídas de ar estão livres de poeira e não estão encostadas na parede." },
      { text: "Aperte Ctrl + Shift + Esc e feche os programas que estão usando muita CPU sem você precisar deles." },
      { text: "Com o computador desligado e fora da tomada, passe um pincel seco e macio nas grades de ventilação para tirar a poeira de fora." },
      { text: "Em notebook, uma base com ventoinhas ou só levantar a parte de trás já ajuda a esfriar." },
    ],
    warning: "Não use aspirador nem sopre com a boca dentro do computador: a umidade e a estática podem danificar as peças.",
    technician: "Se continuar desligando sozinho, precisa de limpeza interna e troca da pasta térmica, serviço para um técnico.",
    question: "Meu computador esquenta demais e desliga sozinho.",
  },
];

export function findSolution(slug: string): Solution | undefined {
  return SOLUTIONS.find((solution) => solution.slug === slug);
}
