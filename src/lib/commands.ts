/** Pulls the commands out of an assistant answer: each fenced code block is one command. Pure. */
export function extractCommands(markdown: string): string[] {
  const commands: string[] = [];
  const fence = /```[^\n`]*\n([\s\S]*?)```/g;
  for (const match of markdown.matchAll(fence)) {
    const command = (match[1] ?? "").trim();
    if (command && !commands.includes(command)) commands.push(command);
  }
  return commands;
}
