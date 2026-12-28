import { z } from "zod";
import { currentUser, unauthorized } from "@/lib/session";
import { claimParse, getCategories, monthMerchants, realDate, savedMerchants, DAILY_PARSE_LIMIT } from "@/lib/expenses";
import { parseExpense, ParseError } from "@/lib/parser";
import { parseByRules } from "@/lib/rule-parser"; // Experiment: parse-without-ai
import { stopwatch } from "@/lib/timing";

const body = z.object({
  text: z.string().trim().min(1).max(500),
  today: realDate,
  // Experiment: known-merchants. Sent by the device when Intelligent Merchant Selection is switched on there (Architecture decision 40)
  knownMerchants: z.boolean().optional(),
  // Experiment: steadier-parsing. Sent by the device when Steadier Parsing is switched on there (Architecture decision 70)
  steadier: z.boolean().optional(),
  // Experiment: parse-without-ai. Sent by the device when Parse Without AI is switched on there (Architecture decision 74)
  withoutAi: z.boolean().optional(),
});

export async function POST(req: Request) {
  const timer = stopwatch();
  const user = await currentUser();
  timer.lap("auth");
  if (!user) return unauthorized();

  const input = body.safeParse(await req.json().catch(() => null));
  if (!input.success) return Response.json({ error: "Please enter an expense." }, { status: 400 });

  // Experiment: parse-without-ai. The app's own rules read the note: nothing goes to a language model, and the limit on
  // parses, which is there for the model's cost, isn't counted
  if (input.data.withoutAi) {
    const [categories, saved] = await Promise.all([getCategories(user.id), savedMerchants(user.id)]);
    timer.lap("merchants");
    const parsed = parseByRules(input.data.text, categories.map((c) => c.name), input.data.today, user.default_currency, saved);
    const category = categories.find((c) => c.name === parsed.category) ?? categories.find((c) => c.name === "Other");
    timer.lap("rules");
    return Response.json({ ...parsed, category_id: category?.id ?? null }, { headers: { "Server-Timing": timer.header() } });
  }

  const allowed = await claimParse(user.id);
  timer.lap("limit");
  if (!allowed) {
    return Response.json(
      { error: `You've reached the limit of ${DAILY_PARSE_LIMIT} parses in 24 hours. Please try again later.` },
      { status: 429 },
    );
  }

  const categories = await getCategories(user.id);
  timer.lap("categories");
  // Experiment: known-merchants
  let knownMerchants: string[] | undefined;
  if (input.data.knownMerchants) {
    knownMerchants = await monthMerchants(user.id, input.data.today.slice(0, 7));
    timer.lap("merchants");
  }
  try {
    const result = await parseExpense(input.data.text, categories.map((c) => c.name), input.data.today, user.default_currency, knownMerchants, input.data.steadier);
    timer.lap("model");
    timer.log("ok", result, knownMerchants?.length, input.data.steadier);
    const parsed = result.expense;
    const category = categories.find((c) => c.name === parsed.category) ?? categories.find((c) => c.name === "Other");
    return Response.json({ ...parsed, category_id: category?.id ?? null }, { headers: { "Server-Timing": timer.header() } });
  } catch (e) {
    timer.lap("model");
    timer.log("failed", undefined, knownMerchants?.length, input.data.steadier);
    console.error("parse failed", e);
    const message = e instanceof ParseError ? e.message : "Parsing failed. Please try rephrasing.";
    return Response.json({ error: message }, { status: 502, headers: { "Server-Timing": timer.header() } });
  }
}
