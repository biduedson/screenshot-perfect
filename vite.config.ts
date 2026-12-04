// @lovable.dev/vite-tanstack-config já inclui os itens abaixo. Não os adicione manualmente,
// pois plugins duplicados podem impedir a aplicação de iniciar:
//   - TanStack Devtools (somente em desenvolvimento), tanstackStart, viteReact, tailwindcss,
//     tsConfigPaths, nitro (somente no build, com Cloudflare como destino padrão), injeção de
//     variáveis VITE_*, alias @, deduplicação de React/TanStack, registro de erros e detecção
//     do ambiente de execução (port, host e strictPort).
// Não configure ssr.external nem resolve.external: o Worker não resolve módulos em tempo de
// execução e o build falhará. Também não adicione compressão (compressPublicAssets ou
// vite-plugin-compression), pois a hospedagem já comprime as respostas na borda da rede.
// Se necessário, adicione outras opções em defineConfig({ vite: { ... } }).
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  tanstackStart: {
    // Direciona a entrada do servidor do TanStack Start para src/server.ts, que trata erros de SSR.
    // O Nitro/Vite usa essa entrada para gerar o servidor da aplicação.
    server: { entry: "server" },
  },
  vite:{
    server:{
      host: "127.0.0.1",
      port: 8080,
      strictPort: true,
      proxy:{
        "/~oauth":{
            target: "https://id-preview--398ab53e-5b8f-46b6-b759-f2ce0e54fea4.lovable.app",
          changeOrigin: true,
          secure: true,
        },
      },
    },
  },
});
