import { createFileRoute } from "@tanstack/react-router";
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
    title: "Não existe cadastro",
    body: <p>O site não pede nome, e-mail nem senha. Não criamos uma conta para você.</p>,
  },
  {
    title: "Suas conversas ficam no seu aparelho",
    body: (
      <p>
        As conversas são guardadas só no navegador do aparelho em que foram feitas. Elas não aparecem em outro aparelho
        e somem se você apagar a conversa ou limpar os dados do navegador.
      </p>
    ),
  },
  {
    title: "O que é enviado para gerar a resposta",
    body: (
      <>
        <p>
          Para responder, o texto e as fotos da conversa são enviados a um serviço de inteligência artificial de
          terceiros, que processa o conteúdo e devolve a resposta.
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
        funcionar: a identificação do PC, a autorização dada e os comandos enviados do celular para ele. Não há nome
        nem contato ligado a esses dados.
      </p>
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
        exclusão deles.
      </p>
    ),
  },
  {
    title: "Mudanças",
    body: <p>Esta página pode mudar. A versão em vigor é sempre a que está aqui.</p>,
  },
];

function PrivacyPage() {
  return (
    <LegalPage
      title="Privacidade"
      updated="11 de dezembro de 2026"
      intro="Aqui explicamos, em palavras simples, o que acontece com o que você escreve, fotografa e grava no GCI Inteligência."
      sections={SECTIONS}
    />
  );
}
