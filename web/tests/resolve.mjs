// Lets Node run the app's TypeScript files directly in the tests: the app imports "./dates" and "@/lib/dates" without the
// file ending, which Next.js understands but Node doesn't (Architecture decision 60). Used only by `npm test`
import { registerHooks } from "node:module";

const root = new URL("../", import.meta.url);

registerHooks({
  resolve(specifier, context, next) {
    const local = specifier.startsWith("@/") ? new URL(specifier.slice(2), root).href : specifier;
    try {
      return next(local, context);
    } catch (e) {
      if (!/^(\.|file:)/.test(local)) throw e;
      return next(`${local}.ts`, context);
    }
  },
});
