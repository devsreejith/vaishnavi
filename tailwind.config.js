/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#050505',
        abyss: '#0B0D10',
        navy: '#12161B',
        electric: '#9CE02E',
        cyan: '#C6FF3D',
        violet: '#C9CDD2',
        gold: '#C6FF3D',
        ivory: '#EDEFF2',
        slate: '#949BA4',
        chrome: '#C9CDD2',
        lime: '#C6FF3D'
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', '"Playfair Display"', '"DM Serif Display"', 'Georgia', 'serif'],
        sans: ['"Manrope"', '"Inter"', '"DM Sans"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace']
      }
    }
  },
  plugins: []
};
