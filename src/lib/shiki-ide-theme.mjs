/**
 * 编译器/IDE 级多色语法高亮主题（参考 VS Code Dark+ / CLion TextMate 作用域划分）。
 *
 * 所有颜色均输出为 `var(--astro-code-*)` CSS 变量引用：
 * 1. 严格满足 `src/lib/markdown-content-policy.mjs` 的 `CODE_STYLE` 白名单；
 * 2. 实际色值统一由 `src/styles/tokens.css` 托管，并通过 `src/styles/prose.css` 注入 `.astro-code`；
 * 3. 构建期静态输出，不增加任何客户端 JS 体积。
 */
export const shikiIdeTheme = {
  name: 'northcedar-ide',
  type: 'dark',
  colors: {
    'editor.background': 'var(--astro-code-background)',
    'editor.foreground': 'var(--astro-code-foreground)',
  },
  tokenColors: [
    {
      name: 'Comment',
      scope: ['comment', 'punctuation.definition.comment'],
      settings: { foreground: 'var(--astro-code-token-comment)', fontStyle: 'italic' },
    },
    {
      name: 'Punctuation',
      scope: ['punctuation', 'meta.brace', 'punctuation.definition.tag'],
      settings: { foreground: 'var(--astro-code-token-punctuation)' },
    },
    {
      name: 'Operator Symbols',
      scope: [
        'keyword.operator',
        'keyword.operator.assignment',
        'keyword.operator.arithmetic',
        'keyword.operator.comparison',
        'keyword.operator.logical',
        'keyword.operator.bitwise',
        'keyword.operator.ternary',
        'keyword.operator.address',
        'keyword.operator.pointer',
        'keyword.operator.increment',
        'keyword.operator.decrement',
      ],
      settings: { foreground: 'var(--astro-code-token-operator)' },
    },
    {
      name: 'Generic Keyword Fallback',
      scope: ['keyword', 'keyword.other'],
      settings: { foreground: 'var(--astro-code-token-keyword)' },
    },
    {
      name: 'Control Flow & Preprocessor Directives',
      scope: [
        'keyword.control',
        'keyword.control.directive',
        'punctuation.definition.directive',
        'meta.preprocessor keyword',
        'meta.preprocessor.include keyword',
        'meta.preprocessor.macro keyword',
      ],
      settings: { foreground: 'var(--astro-code-token-control)' },
    },
    {
      name: 'Types, Storage Modifiers, Word Operators & Language Constants',
      scope: [
        'storage',
        'storage.type',
        'storage.modifier',
        'keyword.declaration',
        'keyword.other.typedef',
        'keyword.operator.sizeof',
        'keyword.operator.alignof',
        'keyword.operator.new',
        'keyword.operator.delete',
        'keyword.operator.typeof',
        'keyword.operator.instanceof',
        'keyword.operator.expression',
        'keyword.operator.wordlike',
        'keyword.operator.logical.python',
        'constant.language',
        'variable.language',
        'entity.name.tag',
      ],
      settings: { foreground: 'var(--astro-code-token-type)' },
    },
    {
      name: 'Custom Types, Structs & Classes',
      scope: [
        'entity.name.type',
        'entity.name.class',
        'entity.name.struct',
        'entity.name.enum',
        'entity.name.union',
        'entity.name.namespace',
        'entity.other.inherited-class',
        'support.type',
        'support.class',
        'meta.type.annotation entity.name.type',
      ],
      settings: { foreground: 'var(--astro-code-token-entity-type)' },
    },
    {
      name: 'Functions & Methods',
      scope: [
        'entity.name.function',
        'support.function',
        'meta.function-call.generic',
        'variable.function',
      ],
      settings: { foreground: 'var(--astro-code-token-function)' },
    },
    {
      name: 'Macros & Constant Identifiers',
      scope: [
        'entity.name.function.preprocessor',
        'meta.preprocessor.macro entity.name',
        'constant.other.caps',
        'variable.other.constant',
        'support.constant',
      ],
      settings: { foreground: 'var(--astro-code-token-macro)' },
    },
    {
      name: 'Numbers & Numeric Units',
      scope: [
        'constant.numeric',
        'keyword.other.unit',
      ],
      settings: { foreground: 'var(--astro-code-token-number)' },
    },
    {
      name: 'Strings & Header Includes',
      scope: [
        'string',
        'string.quoted',
        'punctuation.definition.string',
        'meta.preprocessor.include string',
      ],
      settings: { foreground: 'var(--astro-code-token-string)' },
    },
    {
      name: 'String Escapes & Regex Char Classes',
      scope: [
        'constant.character.escape',
        'constant.other.character-class.regexp',
      ],
      settings: { foreground: 'var(--astro-code-token-escape)' },
    },
    {
      name: 'Function Parameters',
      scope: ['variable.parameter'],
      settings: { foreground: 'var(--astro-code-token-parameter)', fontStyle: 'italic' },
    },
    {
      name: 'Properties, Attributes & Format Placeholders',
      scope: [
        'constant.other.placeholder',
        'variable.other.property',
        'variable.other.member',
        'variable.other.object.property',
        'meta.object-literal.key',
        'support.type.property-name',
        'entity.other.attribute-name',
      ],
      settings: { foreground: 'var(--astro-code-token-property)' },
    },
    {
      name: 'Links',
      scope: ['markup.underline.link', 'string.other.link'],
      settings: { foreground: 'var(--astro-code-token-link)' },
    },
  ],
};
