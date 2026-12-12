import { createFileRoute } from "@tanstack/react-router";
import { LegalContact } from "@/components/legal-contact";
import { LegalPage, type LegalSection } from "@/components/legal-page";

export const Route = createFileRoute("/termos")({
  head: () => ({
    meta: [
      { title: "Termos de uso — GCI Inteligência" },
      {
        name: "description",
        content: "Regras de uso do GCI Inteligência: o que o site faz, o que ele não garante e os cuidados ao seguir as orientações.",
      },
      { property: "og:title", content: "Termos de uso — GCI Inteligência" },
      { property: "og:description", content: "O que o GCI Inteligência faz, o que não garante e os cuidados ao usar." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TermsPage,
});

const SECTIONS: LegalSection[] = [
  {
    title: "O que é o GCI Inteligência",
    body: (
      <p>
        É um site de autoajuda para problemas do dia a dia no computador. Você descreve o problema, manda fotos ou
        grava os bips, e um assistente de inteligência artificial sugere o que pode ser e o que tentar. O site também
        traz soluções prontas, com passo a passo e vídeos.
      </p>
    ),
  },
  {
    title: "O site não resolve 100% dos problemas",
    body: (
      <>
        <p>
          As respostas são geradas por inteligência artificial e podem estar incompletas ou erradas. O assistente não
          vê o seu computador de verdade: ele trabalha só com o que você conta e mostra.
        </p>
        <p>
          Não garantimos que o problema será identificado nem resolvido. Alguns defeitos só um técnico consegue
          consertar, com a máquina em mãos.
        </p>
      </>
    ),
  },
  {
    title: "Você decide o que fazer",
    body: (
      <>
        <p>As orientações são gerais e servem de apoio. Seguir ou não cada passo é uma decisão sua. Antes de mexer:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>guarde uma cópia dos seus arquivos importantes;</li>
          <li>desligue o computador e tire da tomada antes de abrir o gabinete;</li>
          <li>nunca abra a fonte de energia nem a bateria;</li>
          <li>confira se o aparelho está na garantia: abrir pode fazer você perder a garantia;</li>
          <li>se não se sentir seguro, pare e procure um técnico.</li>
        </ul>
      </>
    ),
  },
  {
    title: "Comandos e conexão com o PC",
    body: (
      <p>
        O site pode sugerir comandos e enviá-los do celular para a tela do PC conectado. O site apenas mostra os
        comandos: quem decide copiar e rodar é você. Leia o que o comando faz antes de usar. Não informe o código de
        conexão do seu PC a pessoas que você não conhece.
      </p>
    ),
  },
  {
    title: "Limite de responsabilidade",
    body: (
      <p>
        O serviço é oferecido como está, sem garantia de resultado. Na medida permitida pela lei, o GCI Inteligência
        não se responsabiliza por perda de arquivos, danos ao equipamento, perda de garantia ou outros prejuízos
        causados por seguir as orientações do site. Os direitos que a lei garante a você como consumidor continuam
        valendo.
      </p>
    ),
  },
  {
    title: "Uso correto",
    body: (
      <p>
        Use o site só em computadores seus ou com autorização do dono. Não use para invadir aparelhos, quebrar senhas
        de outras pessoas, enviar conteúdo ilegal ou atrapalhar o funcionamento do serviço.
      </p>
    ),
  },
  {
    title: "Funcionamento e mudanças",
    body: (
      <p>
        O site pode ficar fora do ar, mudar ou ser encerrado sem aviso. Estes termos também podem mudar; a versão em
        vigor é sempre a que está nesta página. Continuar usando o site significa concordar com ela.
      </p>
    ),
  },
  {
    title: "Responsável e contato",
    body: <LegalContact purpose="Para dúvidas, reclamações ou avisos sobre estes termos, fale com a gente:" />,
  },
];

function TermsPage() {
  return (
    <LegalPage
      title="Termos de uso"
      updated="11 de dezembro de 2026"
      intro="Ao usar o GCI Inteligência, você concorda com as regras abaixo. Elas estão escritas de forma simples para que qualquer pessoa entenda."
      sections={SECTIONS}
    />
  );
}
