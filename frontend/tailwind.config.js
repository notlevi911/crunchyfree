/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        './app/**/*.{js,jsx}',
        './components/**/*.{js,jsx}',
    ],
    theme: {
        extend: {
            colors: {
                brand: {
                    50: '#fff4ed',
                    100: '#ffe4d2',
                    200: '#ffc6a3',
                    300: '#ff9f63',
                    400: '#ff7a33',
                    500: '#fa5d0f',
                    600: '#e8460a',
                    700: '#bf330b',
                    800: '#982a10',
                    900: '#7c2710',
                },
            },
            fontFamily: {
                sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
            },
            keyframes: {
                'fade-in': {
                    '0%': { opacity: '0', transform: 'translateY(4px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
                shimmer: {
                    '0%': { backgroundPosition: '-468px 0' },
                    '100%': { backgroundPosition: '468px 0' },
                },
            },
            animation: {
                'fade-in': 'fade-in 0.25s ease-out',
                shimmer: 'shimmer 1.6s linear infinite',
            },
        },
    },
    plugins: [],
};
