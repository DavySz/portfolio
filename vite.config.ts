// `vitest/config` reexporta o defineConfig do Vite já com o bloco `test`
// tipado; o do "vite" puro não conhece esse campo.
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { visualizer } from "rollup-plugin-visualizer";
import { markdownArticles } from "./plugins/markdown";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    markdownArticles(),
    visualizer({
      filename: "dist/bundle-analysis.html",
      open: false,
      gzipSize: true,
      brotliSize: true,
    }),
  ],
  /* Vitest reaproveita esta config inteira — plugins, alias e tudo. Só o
     bloco `test` é dele.

     Dois conjuntos. O padrão (`yarn test`) é o que roda antes do build e não
     pode depender de `dist/`. O `--mode dist` (`yarn test:dist`) confere a
     saída do build e só faz sentido depois dele — antes, ele se pulava em
     silêncio quando não havia `dist/` e a contagem de testes oscilava. */
  test: {
    environment: "node",
    include:
      mode === "dist"
        ? ["scripts/**/*.dist.test.ts"]
        : ["src/**/*.test.ts", "scripts/**/*.test.ts", "plugins/**/*.test.ts"],
    exclude: ["**/node_modules/**", ...(mode === "dist" ? [] : ["**/*.dist.test.ts"])],
    // Cada teste começa limpo, mesmo que esqueça o `afterEach`.
    unstubGlobals: true,
    unstubEnvs: true,
  },
  resolve: {
    alias: {
      "@": "/src",
      "@components": "/src/components",
      "@hooks": "/src/hooks",
      "@pages": "/src/pages",
      "@shared": "/src/shared",
      "@assets": "/src/assets",
    },
  },
  build: {
    // Target modern browsers
    target: "esnext",
    // Enable minification
    minify: "esbuild",
    // Source maps for production debugging (can be disabled in production)
    sourcemap: false,
    // Optimize CSS
    cssMinify: true,
    // Rollup options
    rollupOptions: {
      output: {
        // Manual chunks for better caching
        /* `clsx` vai junto do React: sozinho ele era um chunk de 0,24 kB, uma
           requisição a mais no caminho inicial por quase nada. */
        manualChunks: {
          vendor: ["react", "react-dom", "clsx"],
          i18n: ["i18next", "react-i18next"],
          icons: ["react-icons"],
        },
        // Asset file naming
        assetFileNames: "assets/[name].[hash][extname]",
        chunkFileNames: "chunks/[name].[hash].js",
        entryFileNames: "entries/[name].[hash].js",
      },
    },
    /* O `prerender.js` lê os nomes com hash da imagem do hero e dos chunks
       de tradução daqui, para os preloads. Ele apaga o arquivo no fim. */
    manifest: true,
    /* Sem `chunkSizeWarningLimit` elevado: o 1000 que havia aqui escondia o
       chunk do three.js (≈ 890 kB). Os dois avisos que sobram — three.js e
       Rapier — são de chunks lazy e conhecidos; o aviso continua valendo para
       qualquer chunk novo que passe do padrão. */
    // Report compressed size
    reportCompressedSize: true,
  },
  // Optimize dependencies
  optimizeDeps: {
    include: ["react", "react-dom", "i18next", "react-i18next", "clsx"],
  },
  // Server configuration
  server: {
    port: 3000,
    open: true,
  },
  // Preview configuration
  preview: {
    port: 3000,
  },
}));
