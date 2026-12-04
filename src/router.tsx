import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  // Cria um cliente por requisição: um QueryClient no escopo do módulo poderia compartilhar
  // dados em cache entre requisições de renderização no servidor (SSR).
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    // O Query gerencia a validade dos dados; configure o cache no QueryClient, não no roteador.
    defaultPreloadStaleTime: 0,
  });

  return router;
};
