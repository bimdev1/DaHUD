/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                background: "hsl(var(--background))",
                foreground: "hsl(var(--foreground))",

                // 5-State System
                state: {
                    green: {
                        bg: "var(--state-green-bg)",
                        border: "var(--state-green-border)",
                        text: "var(--state-green-text)",
                        accent: "var(--state-green-accent)",
                    },
                    yellow: {
                        bg: "var(--state-yellow-bg)",
                        border: "var(--state-yellow-border)",
                        text: "var(--state-yellow-text)",
                        accent: "var(--state-yellow-accent)",
                    },
                    orange: {
                        bg: "var(--state-orange-bg)",
                        border: "var(--state-orange-border)",
                        text: "var(--state-orange-text)",
                        accent: "var(--state-orange-accent)",
                    },
                    red: {
                        bg: "var(--state-red-bg)",
                        border: "var(--state-red-border)",
                        text: "var(--state-red-text)",
                        accent: "var(--state-red-accent)",
                    },
                    black: {
                        bg: "var(--state-black-bg)",
                        border: "var(--state-black-border)",
                        text: "var(--state-black-text)",
                        accent: "var(--state-black-accent)",
                    }
                }
            },
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
                mono: ['JetBrains Mono', 'monospace'],
            },
            animation: {
                "accordion-down": "accordion-down 0.2s ease-out",
                "accordion-up": "accordion-up 0.2s ease-out",
                "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
            },
            keyframes: {
                "accordion-down": {
                    from: { height: "0" },
                    to: { height: "var(--radix-accordion-content-height)" },
                },
                "accordion-up": {
                    from: { height: "var(--radix-accordion-content-height)" },
                    to: { height: "0" },
                },
            },
        },
    },
    plugins: [],
}
