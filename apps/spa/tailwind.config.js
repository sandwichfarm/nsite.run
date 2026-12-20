/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './src/**/*.{html,js,svelte,ts}',
    // The deployer UI lives in the @nsite/deployer workspace package and is
    // compiled into the SPA from source, so Tailwind must scan it too or every
    // utility class it uses gets purged.
    '../../packages/deployer/src/**/*.{html,js,svelte,ts}',
  ],
  theme: {
    extend: {
      colors: {
        background: '#0f172a',
      },
    },
  },
  plugins: [],
};
