/** A small agent loop: the model reads the chat, uses tools if it needs them, then replies.
    It knows nothing about the shop or about any one AI company, so either can change without touching this file. */
export type ToolCall = { id: string; name: string; input: Record<string, unknown> };
export type Message =
  | { role: "system" | "user"; text: string }
  | { role: "assistant"; text: string; calls?: ToolCall[] }
  | { role: "tool"; callId: string; text: string };

export type Tool = {
  name: string;
  description: string;
  /** JSON Schema for the input. */
  input: Record<string, unknown>;
  run: (input: Record<string, unknown>) => string | Promise<string>;
};

/** Anything that can answer a chat. See model.ts for the one in use. */
export type Model = (messages: Message[], tools: Tool[]) => Promise<{ text: string; calls: ToolCall[] }>;

/** Returns the final reply, or "" if the model never gave one. */
export async function runAgent({ model, tools, messages, maxSteps = 3 }: { model: Model; tools: Tool[]; messages: Message[]; maxSteps?: number }) {
  const chat = [...messages];
  for (let step = 1; step <= maxSteps; step++) {
    // No tools on the last step, so that it has to answer.
    const { text, calls } = await model(chat, step < maxSteps ? tools : []);
    if (!calls.length || step === maxSteps) return text;
    chat.push({ role: "assistant", text, calls });
    for (const call of calls) {
      const tool = tools.find((t) => t.name === call.name);
      let result: string;
      try {
        result = tool ? await tool.run(call.input) : `There is no tool called ${call.name}.`;
      } catch {
        result = "That did not work. Try different input.";
      }
      chat.push({ role: "tool", callId: call.id, text: result });
    }
  }
  return "";
}
