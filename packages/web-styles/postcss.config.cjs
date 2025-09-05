module.exports = {
    plugins: [
        // allows @import '...' including bare module specifiers
        require('postcss-import')(),
        // Tailwind (no purge here; consumers can tree-shake if desired)
        require('tailwindcss')({
            presets: [require('./tailwind-preset.cjs')]
        }),
        require('postcss-nesting')(),
        require('autoprefixer')()
    ]
};