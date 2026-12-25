import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'

const TOOL_DIRECTIVE = /^\/\*\s*eslint|^\/\/\s*eslint-|^\/\/\/\s*<reference/

const noComments = {
  meta: {
    type: 'suggestion',
    schema: [],
    messages: {
      comment:
        'Comments are not allowed. Let names and types explain the code, record a non-obvious reason in docs/adr, and file an issue for a shortcut.',
    },
  },
  create(context) {
    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          if (!TOOL_DIRECTIVE.test(context.sourceCode.getText(comment))) {
            context.report({ loc: comment.loc, messageId: 'comment' })
          }
        }
      },
    }
  },
}

export default tseslint.config(
  { ignores: ['dist', '.amp'] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true },
      ],
    },
  },
  ...[
    { files: ['src/shared/**'], forbidden: ['features', 'pages', 'app'] },
    { files: ['src/features/**'], forbidden: ['pages', 'app'] },
    { files: ['src/pages/**'], forbidden: ['app'] },
  ].map(({ files, forbidden }) => ({
    files,
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: forbidden.map((dir) => `**/${dir}/**`),
              message: 'Imports must point one way: app → pages → features → shared.',
            },
          ],
        },
      ],
    },
  })),
  {
    files: ['**/*.{ts,tsx,js,cjs,mjs}'],
    plugins: { local: { rules: { 'no-comments': noComments } } },
    rules: {
      'local/no-comments': 'error',
      'no-empty': ['error', { allowEmptyCatch: true }],
    },
  },
)
