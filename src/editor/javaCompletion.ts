import { autocompletion, type CompletionContext, type CompletionResult } from '@codemirror/autocomplete';
import { suggest } from './completion';

/** CodeMirror-Erweiterung: schlägt Variablen, Methoden, Klassen, Schlüsselwörter und Snippets vor. */
export function javaCompletions() {
  return autocompletion({
    override: [
      (ctx: CompletionContext): CompletionResult | null => {
        const result = suggest(ctx.state.doc.toString(), ctx.pos, ctx.explicit);
        if (!result) return null;
        return {
          from: result.from,
          to: result.to,
          options: result.options.map((o) => ({
            label: o.label,
            type: o.kind === 'snippet' ? 'text' : o.kind,
            detail: o.detail,
            apply: o.apply,
          })),
          validFor: /^\w*$/,
        };
      },
    ],
  });
}
