/**
 * Attempt to repair common JSON issues from AI model output:
 * - Trailing commas before } or ]
 * - Incomplete/truncated JSON (try to close open braces)
 * - Control characters
 * - Markdown code fences
 */
export function repairJson(raw: string): unknown {
  // Strip markdown code fences if present
  let s = raw.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "").trim();

  // Remove control characters except normal whitespace
  // eslint-disable-next-line no-control-regex
  s = s.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, "");

  // Remove trailing commas before } or ]
  s = s.replace(/,\s*([}\]])/g, "$1");

  // Try parsing as-is first
  try {
    return JSON.parse(s);
  } catch {
    // Continue with more aggressive repairs
  }

  // Attempt to fix trailing commas with multiline regex
  s = s.replace(/,\s*\n\s*([}\]])/g, "\n$1");
  try {
    return JSON.parse(s);
  } catch {
    // Continue
  }

  // Try to fix incomplete JSON by counting open braces/brackets and closing them
  const repaired = closeUnclosed(s);
  try {
    return JSON.parse(repaired);
  } catch {
    // Fall through to final error
  }

  throw new Error(`Could not repair JSON: ${s.slice(0, 200)}`);
}

/**
 * Close unclosed { and [ by counting nesting and appending closing chars.
 */
function closeUnclosed(s: string): string {
  const stack: string[] = [];
  let inString = false;
  let escape = false;

  for (const ch of s) {
    if (escape) {
      escape = false;
      continue;
    }
    if (ch === "\\" && inString) {
      escape = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (inString) continue;

    if (ch === "{" || ch === "[") stack.push(ch);
    else if (ch === "}") {
      if (stack[stack.length - 1] === "{") stack.pop();
    } else if (ch === "]") {
      if (stack[stack.length - 1] === "[") stack.pop();
    }
  }

  // Close any remaining unclosed brackets/braces
  let closing = "";
  for (let i = stack.length - 1; i >= 0; i--) {
    closing += stack[i] === "{" ? "}" : "]";
  }

  return s + closing;
}
