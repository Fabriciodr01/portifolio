import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt({
  rules: {
    '@typescript-eslint/no-explicit-any': 'error',
    'vue/multi-word-component-names': 'off',
    // Prettier owns void-element formatting (<input />); don't fight it.
    'vue/html-self-closing': ['warn', { html: { void: 'any', normal: 'always', component: 'always' } }],
  },
})
