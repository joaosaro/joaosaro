/**
 * Code rules for .astro, .ts and .mjs files. Prettier formats, Stylelint checks CSS, this file catches
 * bugs, type mistakes and accessibility problems, and adds the blank lines Prettier never adds.
 */
import js from '@eslint/js';
import stylistic from '@stylistic/eslint-plugin';
import astro from 'eslint-plugin-astro';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

/** Statements that always stand apart: a blank line before and after them. */
const blocks = [
	'block-like',
	'multiline-const',
	'multiline-let',
	'multiline-expression',
	'interface',
	'type',
	'function',
	'class',
	'export',
];

export default defineConfig(
	globalIgnores([
		'dist/',
		'.astro/',
		'.wrangler/',
		'node_modules/',
		'public/',
		'design/',
		'.taste-skill/',
	]),
	js.configs.recommended,
	tseslint.configs.strictTypeChecked,
	tseslint.configs.stylisticTypeChecked,
	astro.configs.recommended,
	astro.configs['jsx-a11y-strict'],
	{
		languageOptions: {
			globals: { ...globals.browser, ...globals.node },
			parserOptions: {
				projectService: true,
				tsconfigRootDir: import.meta.dirname,
				extraFileExtensions: ['.astro'],
			},
		},
		plugins: { '@stylistic': stylistic },
		rules: {
			'@stylistic/padding-line-between-statements': [
				'error',
				// After the imports, and around every block, type, function and multi-line statement.
				{ blankLine: 'always', prev: 'import', next: '*' },
				{ blankLine: 'any', prev: 'import', next: 'import' },
				{ blankLine: 'always', prev: '*', next: blocks },
				{ blankLine: 'always', prev: blocks, next: '*' },
				// After a group of one-line consts and lets; inside the group a blank line is optional.
				{ blankLine: 'always', prev: ['singleline-const', 'singleline-let'], next: '*' },
				{
					blankLine: 'any',
					prev: ['singleline-const', 'singleline-let'],
					next: ['singleline-const', 'singleline-let'],
				},
				{ blankLine: 'always', prev: '*', next: 'return' },
			],
			'@stylistic/lines-between-class-members': [
				'error',
				'always',
				{ exceptAfterSingleLine: true },
			],
			// Type imports stay type-only, so the build drops them.
			'@typescript-eslint/consistent-type-imports': 'error',
			// Numbers in template strings (inline styles, viewBoxes) are fine.
			'@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
			// role="list" on a styled <ul> is deliberate: Safari drops list semantics under list-style: none.
			'astro/jsx-a11y/no-redundant-roles': ['error', { ul: ['list'] }],
		},
	},
	{
		files: ['**/*.astro'],
		languageOptions: {
			// The Astro parser takes `project`, not `projectService`.
			parserOptions: { projectService: false, project: true },
		},
		rules: {
			// The Astro parser types template markup as `error`, so every .map() in a template would fail.
			'@typescript-eslint/no-unsafe-return': 'off',
		},
	},
	{
		// Plain JavaScript config files have no types to check.
		files: ['**/*.{js,mjs,cjs}'],
		extends: [tseslint.configs.disableTypeChecked],
	},
);
