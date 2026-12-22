import forms from '@tailwindcss/forms'
import typography from '@tailwindcss/typography'
import preset from './src/shared/ui/tailwind.preset.js'

/** @type {import('tailwindcss').Config} */
export default {
  presets: [preset],
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      keyframes: {
        "scroll-dot": { "0%": { transform: "translateY(0)", opacity: "1" }, "70%": { transform: "translateY(10px)", opacity: "0" }, "100%": { opacity: "0" } },
      },
      colors: {
        // Design tokens from the Infolks Group website design.
        fx: {
          navy: '#0D2B85',
          blue: '#0097FC',
          night: '#030A1F',
          deep: '#0A1F4D',
          sky: '#2459C9',
          light: '#7DB8FF',
          ice: '#D8F4FF',
          mist: '#F2F7FF',
          body: '#37474A',
        },
      },
      fontFamily: {
        fx: ['"Instrument Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        fxserif: ['"Instrument Serif"', 'Georgia', 'serif'],
        fxui: ['"Inter Variable"', '"Inter"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        fxdisplay: ['"Inter Variable"', '"Inter"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        fxmanrope: ['"Manrope"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        fxclash: ['"Clash Grotesk"', '"Instrument Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        fxpoppins: ['Poppins', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        fxopen: ['"Open Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        fxmona: ['"Mona Sans Variable"', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        fxbody: ['"DM Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      transitionTimingFunction: { fx: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    },
  },
  plugins: [forms, typography],
}
