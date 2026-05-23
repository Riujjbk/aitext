/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // 文渊阁配色 - 古典中式风格
        cinnabar: '#C9A7A7',      // 浅朱砂
        bamboo: '#8FA58F',          // 竹青
        ink: '#4A4A4A',             // 黛墨灰
        mist: '#B8C4C4',           // 烟雨青
        tea: '#B8A99A',            // 浅茶褐
        cloud: '#F5F2ED',          // 云霜白
        almond: '#F0EBE3',         // 杏米白
        tanmu: '#A68B6A',          // 檀木浅棕
        vermilion: '#C9A7A7',      // 朱砂浅红
        // 兼容旧版
        'deep-space': {
          void: '#050508',
          primary: '#0a0a0f',
          secondary: '#111118',
          elevated: '#1a1a24',
          hover: '#22222e',
        },
        accent: {
          primary: '#C9A7A7',
          secondary: '#8FA58F',
        },
        status: {
          running: '#3b82f6',
          success: '#8FA58F',
          waiting: '#B8A99A',
          error: '#ef4444',
        }
      },
      fontFamily: {
        serif: ['Noto Serif SC', 'SimSun', 'serif'],
        display: ['ZCOOL XiaoWei', 'Noto Serif SC', 'serif'],
        body: ['LXGW WenKai', 'Noto Sans SC', 'sans-serif'],
        // 兼容旧版
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        'ink': '0 2px 8px rgba(74, 74, 74, 0.06)',
        'ink-hover': '0 4px 16px rgba(74, 74, 74, 0.08)',
      },
      animation: {
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'breathe': 'breathe 2s ease-in-out infinite',
        'fade-in-up': 'fade-in-up 0.4s ease-out forwards',
        'ink-fade': 'inkFade 0.8s ease-out',
        'ink-write': 'inkWrite 2s ease-in-out infinite',
      },
      keyframes: {
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 10px rgba(0, 212, 170, 0.3)' },
          '50%': { boxShadow: '0 0 25px rgba(0, 212, 170, 0.6)' },
        },
        'breathe': {
          '0%, 100%': { opacity: '0.6' },
          '50%': { opacity: '1' },
        },
        'fade-in-up': {
          from: { opacity: '0', transform: 'translateY(10px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'inkFade': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'inkWrite': {
          '0%, 100%': { opacity: '0.6' },
          '50%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
