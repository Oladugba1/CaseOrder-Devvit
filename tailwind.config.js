import tailwindAnimate from 'tailwindcss-animate';

export default {
    content: [
        './index.html',
        './pages/**/*.{ts,tsx}',
        './components/**/*.{ts,tsx}',
        './app/**/*.{ts,tsx}',
        './src/**/*.{ts,tsx}',
        './node_modules/streamdown/dist/**/*.js'
    ],
    prefix: '',
    theme: {
        extend: {
            colors: {
                border: 'hsl(var(--border))',
                background: 'hsl(var(--background))',
                foreground: 'hsl(var(--foreground))',
                card: {
                    DEFAULT: 'hsl(var(--card))',
                    foreground: 'hsl(var(--card-foreground))'
                },
                muted: {
                    DEFAULT: 'hsl(var(--muted))',
                    foreground: 'hsl(var(--muted-foreground))'
                },
                accent: {
                    DEFAULT: 'hsl(var(--accent))',
                    foreground: 'hsl(var(--accent-foreground))',
                    soft: 'hsl(var(--accent-soft))'
                },
                success: {
                    DEFAULT: 'hsl(var(--success))',
                    soft: 'hsl(var(--success-soft))'
                },
                danger: {
                    DEFAULT: 'hsl(var(--danger))',
                    soft: 'hsl(var(--danger-soft))'
                },
                ring: 'hsl(var(--ring))'
            },
            fontFamily: {
                display: ['Iowan Old Style', 'Palatino Linotype', 'Palatino', 'Georgia', 'ui-serif', 'serif'],
                sans: ['ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif']
            },
            borderRadius: {
                card: '1.125rem'
            },
            keyframes: {
                'rise-in': {
                    from: { opacity: '0', transform: 'translateY(10px)' },
                    to: { opacity: '1', transform: 'translateY(0)' }
                },
                'pop-in': {
                    '0%': { opacity: '0', transform: 'scale(0.94)' },
                    '60%': { opacity: '1', transform: 'scale(1.02)' },
                    '100%': { opacity: '1', transform: 'scale(1)' }
                },
                'nudge': {
                    '0%, 100%': { transform: 'translateX(0)' },
                    '20%': { transform: 'translateX(-5px)' },
                    '40%': { transform: 'translateX(5px)' },
                    '60%': { transform: 'translateX(-3px)' },
                    '80%': { transform: 'translateX(3px)' }
                },
                'settle': {
                    '0%': { boxShadow: '0 0 0 0 hsl(var(--success) / 0.45)' },
                    '100%': { boxShadow: '0 0 0 14px hsl(var(--success) / 0)' }
                },
                'fade-in': {
                    from: { opacity: '0' },
                    to: { opacity: '1' }
                }
            },
            animation: {
                'rise-in': 'rise-in 0.42s cubic-bezier(0.22, 1, 0.36, 1) both',
                'pop-in': 'pop-in 0.34s cubic-bezier(0.22, 1, 0.36, 1) both',
                nudge: 'nudge 0.36s ease-in-out both',
                settle: 'settle 0.7s ease-out both',
                'fade-in': 'fade-in 0.3s ease-out both'
            }
        }
    },
    plugins: [tailwindAnimate]
};
