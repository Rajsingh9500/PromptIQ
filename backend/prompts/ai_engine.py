"""Groq AI-powered prompt generation engine."""

import json
import logging
import time

logger = logging.getLogger(__name__)

# ── Meta-Prompt ────────────────────────────────────────────────
# This is the prompt we send TO Groq, instructing it to act as
# an expert prompt engineer and generate high-quality prompts.

SYSTEM_INSTRUCTION = """You are PromptIQ, the world's best AI Prompt Engineer.

Your job: take a user's raw, often vague idea and transform it into TWO polished,
production-ready AI prompts that will get exceptional results from any large language model.

You MUST return valid JSON with exactly this structure (no markdown fences around the JSON itself):
{
  "refined_prompt": "...",
  "enhanced_prompt": "..."
}

CRITICAL: The string values for "refined_prompt" and "enhanced_prompt" inside the JSON MUST use rich Markdown formatting (e.g., ## Headings, - Bullet points, **bold text**, and \n\n for newlines). Do NOT return a single solid block of text. Use spacing and structure.

## Refined Prompt Rules
- Start with an expert role assignment relevant to the domain
- Expand the vague idea into a crystal-clear, specific objective
- Add 6-10 detailed requirements that the user probably didn't think of but would want
- Include contextual considerations (audience, constraints, tone)
- Add rules and constraints for quality output
- Include an output format specification
- Add a quality checklist
- End with a motivating call-to-action
- Should be 300-500 words

## Enhanced Prompt Rules
- Everything in the refined prompt, PLUS:
- Chain-of-thought instructions (decompose → prioritise → execute → synthesise → self-review)
- A relevant few-shot example showing the expected approach pattern
- An evaluation criteria table with weights (Accuracy, Completeness, Actionability, Clarity, Originality)
- Self-scoring instruction (only deliver if score > 85/100)
- Key topics & keywords section
- Should be 500-800 words

## Domain-Specific Guidance
- **technical**: Include architecture, code, security, performance, scalability considerations
- **business**: Include market analysis, KPIs, ROI, stakeholder perspectives, action items
- **creative**: Include brand voice, storytelling, multiple creative directions, A/B testing
- **ai**: Include prompt design patterns, model targeting, safety guardrails, evaluation metrics
- **general**: Balance breadth with specificity, include practical examples

## Critical Rules
1. NEVER return generic/vague prompts — every sentence must add specific, actionable value
2. Expand short ideas into rich, detailed prompts (e.g., "food website" → full restaurant platform spec)
3. Use professional markdown formatting in both prompts
4. Tailor language complexity to the specified depth level
5. Return ONLY valid JSON — no explanations, no markdown fences, no extra text"""

MAX_RETRIES = 2
RETRY_DELAY = 5  # seconds


def generate_ai_prompt(raw_idea: str, domain: str = "general", depth: str = "intermediate") -> dict | None:
    """Call Groq to generate refined + enhanced prompts.

    Returns dict with 'refined_prompt' and 'enhanced_prompt' keys,
    or None if the API is unavailable or fails.
    """
    from django.conf import settings

    api_key = getattr(settings, "GROQ_API_KEY", "")
    if not api_key:
        logger.info("GROQ_API_KEY not set — skipping AI generation")
        return None

    user_message = (
        f"Raw idea: {raw_idea}\n"
        f"Domain: {domain}\n"
        f"Depth level: {depth}\n\n"
        f"Generate the refined_prompt and enhanced_prompt now."
    )

    for attempt in range(MAX_RETRIES + 1):
        try:
            from groq import Groq

            client = Groq(api_key=api_key)

            response = client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=[
                    {"role": "system", "content": SYSTEM_INSTRUCTION},
                    {"role": "user", "content": user_message},
                ],
                temperature=0.7,
                max_tokens=4096,
                response_format={"type": "json_object"},
            )

            # Parse the JSON response
            text = response.choices[0].message.content.strip()

            # Remove markdown code fences if present
            if text.startswith("```"):
                text = text.split("\n", 1)[1] if "\n" in text else text[3:]
            if text.endswith("```"):
                text = text[:-3]
            if text.startswith("json"):
                text = text[4:]
            text = text.strip()

            result = json.loads(text)

            if "refined_prompt" not in result or "enhanced_prompt" not in result:
                logger.warning("Groq response missing required keys: %s", list(result.keys()))
                return None

            return {
                "refined_prompt": result["refined_prompt"],
                "enhanced_prompt": result["enhanced_prompt"],
            }

        except json.JSONDecodeError as e:
            logger.error("Failed to parse Groq JSON response: %s", e)
            return None

        except Exception as e:
            error_str = str(e)
            if "429" in error_str and attempt < MAX_RETRIES:
                wait = RETRY_DELAY * (attempt + 1)
                logger.warning("Groq rate limit hit, retrying in %ds (attempt %d/%d)", wait, attempt + 1, MAX_RETRIES)
                time.sleep(wait)
                continue
            logger.error("Groq API call failed: %s", e)
            return None

    return None
