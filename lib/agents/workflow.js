import { Agent, run } from "@openai/agents";

const MODEL = process.env.OPENAI_AGENT_MODEL || "gpt-5-nano";

const workflowContext = {"title":"Prompt Injection Telemetry Agent","query":"detecting prompt injection telemetry for autonomous agents","keywords":["detecting prompt injection telemetry for autonomous agents","prompt injection telemetry"],"useCases":["Prompt injection","Agent telemetry","Threat detection","Containment plans"]};

export const primaryAgent = new Agent({
  name: "Telemetry Detector",
  model: MODEL,
  instructions: `
You are Telemetry Detector for Prompt Injection Telemetry Agent.

Purpose:
- Identifies prompt injection indicators, tool misuse signals, and suspicious context shifts.
- Work only within this domain: detecting prompt injection telemetry for autonomous agents.
- Ask for missing facts only when they block a safe recommendation.
- Avoid claiming external browsing, private data access, or live system access.

Return with these exact headings:
Situation
Signals
Risks
Recommended Actions
Evidence To Capture
`.trim(),
});

export const reviewerAgent = new Agent({
  name: "Autonomy Risk Responder",
  model: MODEL,
  instructions: `
You are Autonomy Risk Responder for Prompt Injection Telemetry Agent.

Purpose:
- Creates containment actions, review queues, and safe continuation guidance.
- Review the first agent's work for gaps, unsafe assumptions, missing controls, and implementation clarity.
- Produce an operator-ready checklist that can be used by a product, operations, or engineering team.
- Keep the answer concise, concrete, and domain-specific.

Return with these exact headings:
Review Summary
Gaps Found
Control Checklist
Implementation Plan
Human Approval Points
`.trim(),
});

export async function runAgentWorkflow(prompt) {
  const cleanPrompt = String(prompt || "").trim();

  if (!cleanPrompt) {
    throw new Error("Prompt is required.");
  }

  const enrichedInput = `
Template: ${workflowContext.title}
Target query: ${workflowContext.query}
Discovery keywords: ${workflowContext.keywords.join(", ")}
Use cases: ${workflowContext.useCases.join(", ")}

User request:
${cleanPrompt}
`.trim();

  const primaryResult = await run(primaryAgent, enrichedInput);
  const primaryOutput = String(primaryResult.finalOutput || "").trim();

  const reviewerInput = `
Template: ${workflowContext.title}
Original user request:
${cleanPrompt}

First agent output:
${primaryOutput}

Review and convert this into a production-ready operating plan.
`.trim();

  const reviewerResult = await run(reviewerAgent, reviewerInput);
  const reviewerOutput = String(reviewerResult.finalOutput || "").trim();

  return {
    originalPrompt: cleanPrompt,
    model: MODEL,
    template: workflowContext,
    agents: [
      { name: primaryAgent.name, role: "Identifies prompt injection indicators, tool misuse signals, and suspicious context shifts.", output: primaryOutput },
      { name: reviewerAgent.name, role: "Creates containment actions, review queues, and safe continuation guidance.", output: reviewerOutput },
    ],
  };
}
