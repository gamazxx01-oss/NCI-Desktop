import { createFileRoute } from "@tanstack/react-router";
import { LegalContact } from "@/components/legal-contact";
import { LegalPage, type LegalSection } from "@/components/legal-page";

export const Route = createFileRoute("/privacidade")({
  head: () => ({
    meta: [
      { title: "Privacidade — GCI Inteligência" },
      {
        name: "description",
        content: "Como o GCI Inteligência trata as suas conversas, fotos, gravações de bips e a conexão entre celular e PC.",
      },
      { property: "og:title", content: "Privacidade — GCI Inteligência" },
      { property: "og:description", content: "O que fica no seu aparelho e o que é enviado para gerar as respostas." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PrivacyPage,
});

const SECTIONS: LegalSection[] = [
  {
    title: "Sua conta",
    body: (
      <>
        <p>
          Para conversar com o assistente é preciso criar uma conta, só com e-mail e senha. Não pedimos nome, foto nem
          outro dado. O e-mail fica guardado em nossos servidores para você entrar, confirmar a conta e recuperar a
          senha.
        </p>
        <p>
          A senha é guardada de forma protegida: ninguém da equipe consegue ver a sua senha. Ao criar ou trocar a
          senha, conferimos se ela já apareceu em vazamentos conhecidos, sem enviar a senha para ninguém. Enquanto
          você estiver na conta, o navegador guarda os dados que mantêm você conectado.
        </p>
      </>
    ),
  },
  {
    title: "Suas conversas ficam no seu aparelho",
    body: (
      <p>
        As conversas são guardadas só no navegador do aparelho em que foram feitas. Elas não aparecem em outro aparelho
        e somem se você apagar a conversa ou limpar os dados do navegador. Elas não ficam ligadas à conta: quem usar
        o mesmo navegador vê as conversas feitas nele. A cor do site que você escolhe também fica só no aparelho.
      </p>
    ),
  },
  {
    title: "O que é enviado para gerar a resposta",
    body: (
      <>
        <p>
          Para responder, o texto e as fotos da conversa são enviados a um serviço de inteligência artificial de
          terceiros, que processa o conteúdo e devolve a resposta. O serviço principal é o da Lovable; quando ele
          não responde, a conversa inteira vai para um serviço reserva: Google (Gemini), Groq ou OpenRouter.
        </p>
        <p>
          Por isso, não envie senhas, documentos, dados de banco nem fotos em que apareçam informações pessoais. Antes
          de fotografar a tela, confira o que está aparecendo nela.
        </p>
      </>
    ),
  },
  {
    title: "Microfone e bips",
    body: (
      <p>
        O microfone só é usado quando você toca para gravar os bips. O som é analisado no próprio aparelho e não é
        enviado: só a descrição dos bips (quantos foram e se eram curtos ou longos) entra na conversa.
      </p>
    ),
  },
  {
    title: "Conexão entre celular e PC",
    body: (
      <p>
        Quando você conecta o celular a um PC, guardamos em nossos servidores os dados necessários para a conexão
        funcionar: a identificação do PC, a autorização dada e os comandos enviados do celular para ele. Esses dados
        não ficam ligados à sua conta.
      </p>
    ),
  },
  {
    title: "Estatísticas de visita e cookies",
    body: (
      <>
        <p>
          Usamos as estatísticas de visita da Lovable, a plataforma em que o site está hospedado. Elas não usam
          cookies, não guardam nada no seu aparelho, não guardam o seu endereço IP e não identificam você. A Lovable
          coleta esses dados para nós.{" "}
          <a
            href="https://lovable.dev/privacy"
            target="_blank"
            rel="noreferrer"
            className="font-medium text-primary underline underline-offset-2"
          >
            A política de privacidade da Lovable
          </a>{" "}
          explica como ela trata esses dados.
        </p>
        <p>
          O que é registrado: as páginas visitadas, de onde você veio, o país, o navegador, o sistema e o tipo de
          aparelho, quanto tempo você fica, a velocidade das páginas, erros e os botões e links em que você toca. Os
          dados detalhados ficam guardados por 90 dias e os resumos diários por um ano.
        </p>
        <p>
          Registramos os toques em botões e links de todos os visitantes, a não ser que o seu navegador envie o sinal
          Global Privacy Control. As estatísticas básicas são contadas para todos os visitantes: páginas visitadas,
          tempo na página, velocidade e erros. Isso não usa cookies e não identifica você.
        </p>
        <p>
          O serviço de hospedagem grava um cookie estritamente necessário. Ele garante que todas as páginas que você
          abre venham da mesma versão do site. Não guarda nenhuma informação sobre você e expira em até 7 dias.
          Enquanto o site exigir entrada para ser visto, entrar também grava os cookies que mantêm você conectado.
        </p>
        <p>
          As letras do site são carregadas do Google Fonts. Para isso, o seu navegador faz um pedido ao Google, que
          recebe o seu endereço IP e os dados do navegador.
        </p>
      </>
    ),
  },
  {
    title: "O que não fazemos",
    body: <p>Não vendemos dados e não mostramos anúncios com base no que você escreve.</p>,
  },
  {
    title: "Seus direitos",
    body: (
      <p>
        Você pode apagar qualquer conversa a qualquer momento pelo botão da lixeira, na lista de conversas. A Lei Geral
        de Proteção de Dados (LGPD) garante a você o direito de saber como seus dados são tratados e de pedir a
        exclusão deles. Para isso, use o contato no fim desta página.
      </p>
    ),
  },
  {
    title: "Mudanças",
    body: <p>Esta página pode mudar. A versão em vigor é sempre a que está aqui.</p>,
  },
  {
    title: "Responsável e contato",
    body: <LegalContact purpose="Para perguntar sobre os seus dados ou pedir a exclusão deles, fale com a gente:" />,
  },
];

function PrivacyPage() {
  return (
    <LegalPage
      title="Privacidade"
      updated="13 de dezembro de 2026"
      intro="Aqui explicamos, em palavras simples, o que acontece com o que você escreve, fotografa e grava no GCI Inteligência."
      sections={SECTIONS}
    />
  );
}
