import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
    rules: {
      // Pre-existing patterns in legacy components: keep as non-blocking warnings until post-deploy cleanup (see ROADMAP.md)
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true },
      ],
      'react-hooks/set-state-in-effect': 'warn',
      'react-hooks/refs': 'warn',
      'react-hooks/immutability': 'warn',
      'react-hooks/purity': 'warn',
      // Deterministic security & hygiene guardrails (migrated from AGENTS.md / secure-coding)
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      'no-script-url': 'error',
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@supabase/supabase-js',
              message:
                'Upload file wajib lewat signed URL backend (@/lib/upload); jangan memakai Supabase SDK di frontend.',
            },
          ],
        },
      ],
      'no-restricted-properties': [
        'warn',
        {
          property: 'innerHTML',
          message:
            'Hindari innerHTML untuk mencegah XSS; gunakan rendering React atau DOM API (textContent) bila memungkinkan.',
        },
        {
          property: 'outerHTML',
          message:
            'Hindari outerHTML untuk mencegah XSS; gunakan rendering React atau DOM API bila memungkinkan.',
        },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: 'JSXAttribute[name.name="dangerouslySetInnerHTML"]',
          message:
            'Dilarang memakai dangerouslySetInnerHTML tanpa sanitasi dan izin eksplisit.',
        },
      ],
    },
  },
])
