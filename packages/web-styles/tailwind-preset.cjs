module.exports = {
    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', 'system-ui', 'Segoe UI', 'Helvetica', 'Arial', 'sans-serif']
            }
        }
    },
    plugins: [],
    content: [
        "./index.html",
        "./src/**/*.{vue,ts}",
        "../../packages/web-styles/src/**/*.css"
    ]
};