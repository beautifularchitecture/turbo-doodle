import type { Message, Model, ToolCall } from "./agent.ts";

export type WorkersAi = { run: (model: string, input: Record<string, unknown>) => Promise<unknown> };

type RawCall = { id?: string; name?: string; arguments?: unknown; function?: { name?: string; arguments?: unknown } };
type RawReply = {
  /** The newer format, shared with OpenAI. */
  choices?: { message?: { content?: string | null; tool_calls?: RawCall[] | null } }[];
  /** The older Workers AI format. */
  response?: string | null;
  tool_calls?: RawCall[] | null;
};

function readInput(value: unknown): Record<string, unknown> {
  try {
    const input: unknown = typeof value === "string" ? JSON.parse(value) : value;
    return input && typeof input === "object" && !Array.isArray(input) ? (input as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

const toWire = (m: Message) => {
  if (m.role === "tool") return { role: "tool", tool_call_id: m.callId, content: m.text };
  if (m.role === "assistant" && m.calls?.length) {
    return {
      role: "assistant", content: m.text,
      tool_calls: m.calls.map((c) => ({ id: c.id, type: "function", function: { name: c.name, arguments: JSON.stringify(c.input) } })),
    };
  }
  return { role: m.role, content: m.text };
};

/** Connects the agent to a model on Cloudflare Workers AI. To use another company's model, write another function like this one. */
export const workersAi = (ai: WorkersAi, name: string): Model => async (messages, tools) => {
  const raw = (await ai.run(name, {
    messages: messages.map(toWire),
    ...(tools.length && {
      tools: tools.map((t) => ({ type: "function", function: { name: t.name, description: t.description, parameters: t.input } })),
      tool_choice: "auto",
    }),
    max_completion_tokens: 500,
    temperature: 0.4,
    // Thinking first gives slower replies and uses more of the free allowance.
    chat_template_kwargs: { enable_thinking: false },
  })) as RawReply;
  const message = raw.choices?.[0]?.message;
  const calls = (message?.tool_calls ?? raw.tool_calls ?? []).flatMap((c, i): ToolCall[] => {
    const called = c.function?.name ?? c.name;
    return called ? [{ id: c.id ?? `call-${i}`, name: called, input: readInput(c.function?.arguments ?? c.arguments) }] : [];
  });
  const text = (message?.content ?? raw.response ?? "").replace(/[\s\S]*<\/think>/, "").trim();
  return { text, calls };
};
