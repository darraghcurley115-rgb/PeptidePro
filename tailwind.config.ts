import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        bg:   '#080B10',
        s1:   '#0E1219',
        s2:   '#141B26',
        acc:  '#4F9CF9',
        acc2: '#0EC4A4',
        g:    '#25C26E',
        a:    '#F5A524',
        t1:   '#F0F4FF',
        t3:   '#4A5A72',
      },
      maxWidth: { app: '480px' },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
}

export default config
