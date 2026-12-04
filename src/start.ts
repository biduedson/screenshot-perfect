import { createStart, createCsrfMiddleware, createMiddleware } from "@tanstack/react-start";

import { renderErrorPage } from "./lib/error-page";
import { attachSupabaseAuth } from "@/integrations/supabase/auth-attacher";

const errorMiddleware = createMiddleware().server(async ({ next }) => {
  try {
    return await next();
  } catch (error) {
    if (error != null && typeof error === "object" && "statusCode" in error) {
      throw error;
    }
    console.error(error);
    return new Response(renderErrorPage(), {
      status: 500,
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  }
});

// O TanStack Start instala esse middleware automaticamente quando src/start.ts não existe.
// Ao criar este arquivo, a instalação automática deixa de ocorrer; por isso, registramos o
// middleware explicitamente para proteger as funções do servidor contra requisições externas.
const csrfMiddleware = createCsrfMiddleware({
  filter: (ctx) => ctx.handlerType === "serverFn",
});

// requestMiddleware executa em todas as requisições; functionMiddleware executa apenas nas
// funções do servidor, nas quais sendContext recebido do cliente não deve ser considerado confiável.
// Acrescente middlewares a estas listas; não as substitua.
// A conexão com o Lovable Cloud adiciona attachSupabaseAuth a functionMiddleware. Esse middleware
// encaminha o token Bearer necessário às funções protegidas por requireSupabaseAuth. Adicione-o
// manualmente somente se houver uma conexão com o Lovable Cloud ou com um projeto Supabase próprio,
// nenhum outro middleware definir Authorization e o projeto não tiver removido essa configuração de propósito.
export const startInstance = createStart(() => ({
  functionMiddleware: [attachSupabaseAuth],
  requestMiddleware: [errorMiddleware, csrfMiddleware],
}));
