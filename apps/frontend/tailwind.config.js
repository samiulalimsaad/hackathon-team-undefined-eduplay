/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: 'rgb(var(--background) / <alpha-value>)',
        surface: 'rgb(var(--surface) / <alpha-value>)',
        'surface-2': 'rgb(var(--surface-2) / <alpha-value>)',
        foreground: 'rgb(var(--foreground) / <alpha-value>)',
        muted: 'rgb(var(--muted) / <alpha-value>)',
        border: 'rgb(var(--border) / <alpha-value>)',
        primary: 'rgb(var(--primary) / <alpha-value>)',
        'primary-foreground': 'rgb(var(--primary-foreground) / <alpha-value>)',
        accent: 'rgb(var(--accent) / <alpha-value>)',
        success: 'rgb(var(--success) / <alpha-value>)',
        'neon-violet': 'rgb(var(--neon-violet) / <alpha-value>)',
        'neon-cyan': 'rgb(var(--neon-cyan) / <alpha-value>)',
        'neon-magenta': 'rgb(var(--neon-magenta) / <alpha-value>)',
        gold: 'rgb(var(--gold) / <alpha-value>)',
        'glow-primary': 'rgb(var(--glow-primary) / <alpha-value>)',
        'glow-accent': 'rgb(var(--glow-accent) / <alpha-value>)',
        'glow-gold': 'rgb(var(--glow-gold) / <alpha-value>)',
        'bg-grad-start': 'rgb(var(--bg-grad-start) / <alpha-value>)',
        'bg-grad-mid': 'rgb(var(--bg-grad-mid) / <alpha-value>)',
        'bg-grad-end': 'rgb(var(--bg-grad-end) / <alpha-value>)',
      },
      fontFamily: {
        display: ['"Baloo 2"', 'ui-rounded', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 24px 0 rgb(var(--glow-primary) / 0.45)',
        'glow-accent': '0 0 24px 0 rgb(var(--glow-accent) / 0.45)',
        'glow-gold': '0 0 24px 0 rgb(var(--glow-gold) / 0.45)',
        'glow-sm': '0 0 12px 0 rgb(var(--glow-primary) / 0.35)',
      },
    },
  },
  plugins: [],
}
