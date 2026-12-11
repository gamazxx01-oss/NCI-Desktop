/**
 * Tries each answer source in order and returns the first one that actually
 * starts answering. A source "starts" once it yields its first piece of text,
 * so a provider that accepts the request and then fails with a limit error
 * still hands over to the next one. Pure and client-safe; see src/test/fallback.test.ts.
 */
export type AnswerSource = { name: string; open: () => AsyncIterable<string> };

export type OpenedAnswer = { name: string; text: AsyncIterable<string> };

export async function firstWorking(
  sources: AnswerSource[],
  onFailure: (name: string, error: unknown) => void = () => {},
): Promise<OpenedAnswer> {
  let lastError: unknown = new Error("no answer source configured");
  for (const source of sources) {
    try {
      const iterator = source.open()[Symbol.asyncIterator]();
      let first = await iterator.next();
      // Skip empty pieces so "started" means real text arrived.
      while (!first.done && first.value === "") first = await iterator.next();
      if (first.done) throw new Error("empty answer");
      const head = first.value;
      const text: AsyncIterable<string> = {
        async *[Symbol.asyncIterator]() {
          yield head;
          for (;;) {
            const next = await iterator.next();
            if (next.done) return;
            yield next.value;
          }
        },
      };
      return { name: source.name, text };
    } catch (error) {
      lastError = error;
      onFailure(source.name, error);
    }
  }
  throw lastError;
}
