/** CSS rules: one property per line, a blank line between rules, kebab/BEM class names. */
export default {
	extends: ['stylelint-config-standard', 'stylelint-config-html/astro'],
	// Files copied in as they are (the design-taste kit's moments in public/assets) keep their own style.
	ignoreFiles: ['public/**', 'dist/**'],
	rules: {
		// A blank line before every rule (scope), except the first one inside a block.
		'rule-empty-line-before': ['always', { except: ['first-nested'], ignore: ['after-comment'] }],
		'at-rule-empty-line-before': [
			'always',
			{
				except: ['first-nested', 'blockless-after-same-name-blockless'],
				ignore: ['after-comment'],
			},
		],
		'comment-empty-line-before': [
			'always',
			{ except: ['first-nested'], ignore: ['stylelint-commands'] },
		],
		// Never put several declarations on one line (Prettier then breaks them onto their own lines).
		'declaration-block-single-line-max-declarations': 0,
		// Blocks: BEM-style modifiers and elements (.button--solid, .wordmark__dot) and t- roles.
		'selector-class-pattern': [
			'^[a-z][a-z0-9]*(-[a-z0-9]+)*(__[a-z0-9]+(-[a-z0-9]+)*)?(--[a-z0-9]+(-[a-z0-9]+)*)?$',
			{ message: 'Use kebab-case, BEM elements (__) and modifiers (--)' },
		],
		// Tokens keep their grouped layout under section comments.
		'custom-property-empty-line-before': null,
		// Astro's :global() is valid.
		'selector-pseudo-class-no-unknown': [true, { ignorePseudoClasses: ['global'] }],
	},
};
