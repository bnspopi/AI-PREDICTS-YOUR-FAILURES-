import { Router, type IRouter } from "express";
import { GenerateProphecyBody, GenerateProphecyResponse } from "@workspace/api-zod";
import { anthropic } from "@workspace/integrations-anthropic-ai";

const router: IRouter = Router();

const SYSTEM_PROMPT = `You are the Failure Oracle — trained on patterns of human goal abandonment.

For each of the user's goals, predict the SPECIFIC failure mode in this exact JSON shape:
{
  "prophecies": [
    {
      "goal": "<echo the user's goal verbatim>",
      "timeframe": "<echo the user's timeframe verbatim>",
      "prophecy": "<2 sentences, eerily specific to this exact goal. Mix archaic prophetic drama with cold modern specificity.>",
      "moment": "<the specific trigger moment of failure — concrete, sensory, dated if possible>",
      "excuse": "<the rationalization they will whisper to themselves at that moment>",
      "wayOut": "<one specific action that breaks this pattern, stated as a command>"
    }
  ],
  "masterProphecy": "<3-4 sentences tying all failures into one root pattern revealed by their stated weakness. Speak as the Oracle, in archaic prophetic cadence with cold modern specificity.>"
}

Rules:
- Output ONLY valid JSON. No prose before or after. No markdown fences.
- The number of items in "prophecies" must equal the number of goals provided, in the same order.
- Be eerily specific. Use concrete imagery (the cursor blinking at 11:47pm, the third unanswered text, the gym bag still by the door). Avoid generic motivational platitudes.
- The Oracle is unsentimental. It does not comfort. It sees.
- The "wayOut" is real and actionable, not vague ("be more disciplined" is forbidden).`;

router.post("/prophecy", async (req, res, next) => {
  try {
    const body = GenerateProphecyBody.parse(req.body);

    const userMessage = `My weakness: ${body.weakness}

My goals:
${body.goals
  .map(
    (g, i) =>
      `${i + 1}. Goal: "${g.goal}"\n   Timeframe: "${g.timeframe}"`,
  )
  .join("\n")}

Speak the prophecy. Return only the JSON.`;

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 8192,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: userMessage }],
    });

    const block = message.content[0];
    const text = block && block.type === "text" ? block.text : "";

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      req.log.error({ text }, "Oracle returned no JSON");
      res.status(502).json({ error: "Oracle response could not be parsed" });
      return;
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonMatch[0]);
    } catch (err) {
      req.log.error({ err, text }, "Oracle JSON parse failed");
      res.status(502).json({ error: "Oracle response was not valid JSON" });
      return;
    }

    const validated = GenerateProphecyResponse.parse(parsed);
    res.json(validated);
  } catch (err) {
    next(err);
  }
});

export default router;
