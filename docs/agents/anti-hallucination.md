# Verifying facts

Follow [AGENTS.md](../../AGENTS.md) for approval and scope. Distinguish intent from shipped behavior.

1. **Explicit owner request, approved task spec and supplied references** (highest priority for product intent).
2. **Local codebase & installed `node_modules` declarations (`*.d.ts`, `package.json`)** (highest priority for exact APIs and types).
3. **Official documentation, machine-readable `llms.txt`, and live `npm view` metadata:**
   - Tailwind Variants docs for agents: `https://www.tailwind-variants.org/llms.txt` and `/docs/{slug}.md`
   - `shadcn-ui/cn`: `https://github.com/shadcn-ui/cn`
   - Tailwind CSS v4: `https://tailwindcss.com/docs`
   - Floating UI React: `https://floating-ui.com/docs/react`
   - `@unibridge/react` & `@unibridge/core`: `https://github.com/macrox-pro/unibridge`
   - Telegram WebApps `ThemeParams`: `https://core.telegram.org/bots/webapps#themeparams`
4. **Never guess.** If a detail cannot be verified with available tools, mark it `UNVERIFIED` and ask or verify before writing dependent code.

Treat `docs/llms.txt` as an index. For public changes, check names, props, defaults, slot precedence and token mappings against source, tests and examples. Update the index in the same change. The export-name test cannot validate behavioral descriptions. If approved intent differs from shipped behavior, flag the discrepancy before changing the contract.

For platform interactions, compare the same action with and without the component in the target environment. Record the observed difference and unverified environments. A simulator cannot establish native behavior.
