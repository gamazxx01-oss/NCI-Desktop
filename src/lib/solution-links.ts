import { SOLUTIONS, type Solution } from "@/lib/solutions";

/**
 * How an assistant answer points at a ready-made solution: the marker
 * `[[solucao:<slug>]]` anywhere in the text. The conversation screen hides the
 * marker and shows that solution's card (video when it has one). Pure.
 */
const MARKER = /\[\[\s*solu[cç][aã]o\s*:\s*([a-z0-9-]+)\s*\]\]/gi;
/** A marker still being typed at the end of a streaming answer. */
const UNFINISHED_MARKER = /(\[\[[^\]\n]*|\[)$/;

/** The solutions an answer points at, in order, each once; unknown names are ignored. */
export function solutionsInAnswer(answer: string): Solution[] {
  const found: Solution[] = [];
  for (const match of answer.matchAll(MARKER)) {
    const slug = (match[1] ?? "").toLowerCase();
    const solution = SOLUTIONS.find((s) => s.slug === slug);
    if (solution && !found.includes(solution)) found.push(solution);
  }
  return found;
}

/** The answer as the person should read it, without the markers. */
export function withoutSolutionMarkers(answer: string): string {
  return answer.replace(MARKER, "").replace(UNFINISHED_MARKER, "").replace(/\n{3,}/g, "\n\n").trimEnd();
}

export function solutionsWithVideo(): Solution[] {
  return SOLUTIONS.filter((solution) => solution.video);
}

function joinTitles(titles: string[]): string {
  if (titles.length <= 1) return titles.join("");
  return `${titles.slice(0, -1).join(", ")} e ${titles[titles.length - 1] ?? ""}`;
}

/** The standing sentence about how many videos exist, always in step with the data. */
export function videosNoticeText(): string {
  const titles = solutionsWithVideo().map((solution) => `“${solution.title}”`);
  if (titles.length === SOLUTIONS.length) return "Todas as soluções já têm vídeo.";
  if (titles.length === 0) return "Ainda não temos vídeos. Estamos trabalhando bastante para criar os primeiros.";
  const count = titles.length === 1 ? "só 1 vídeo" : `só ${titles.length} vídeos`;
  return `Por enquanto temos ${count}: ${joinTitles(titles)}. Estamos trabalhando bastante para criar os próximos.`;
}

/** The part of the assistant's instructions that lists the solutions it can send. */
export function solutionsCatalogue(): string {
  const lines = SOLUTIONS.map(
    (s) => `- ${s.slug} — ${s.title}: ${s.summary} (${s.video ? "TEM vídeo" : "ainda SEM vídeo"})`,
  );
  return `Soluções prontas do app (página Soluções):
${lines.join("\n")}

Como mandar uma solução ou um vídeo:
- Para mostrar uma solução, escreva sozinho em uma linha, no fim da resposta, o marcador [[solucao:NOME]], trocando NOME pelo nome da lista acima (por exemplo [[solucao:tela-azul]]). O app troca o marcador por um cartão com o vídeo (quando existe) e o botão para abrir o passo a passo. A pessoa não vê o marcador.
- Mande o marcador sempre que a pessoa pedir um vídeo, uma solução ou um passo a passo de um problema da lista, e também quando o problema que ela descreve for claramente um da lista. Diga em uma frase que o vídeo ou o passo a passo está logo abaixo. Use no máximo dois marcadores por resposta.
- Se a solução tem vídeo, não descreva o vídeo inteiro: apresente em poucas palavras e mande o marcador.
- Se a pessoa pedir o vídeo de um problema que ainda está SEM vídeo, diga com simpatia exatamente isto, com suas palavras: ${videosNoticeText()} Mesmo assim mande o marcador, porque o passo a passo escrito já existe.
- Se pedirem vídeo de um problema que não está na lista, diga a mesma coisa sobre os vídeos e ajude por escrito.
- Nunca invente outro nome de solução, endereço de vídeo ou link.`;
}
