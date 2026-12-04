import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeading } from "@/components/shared/primitives";
export function Manual() {
  return (
    <>
      <PageHeading
        title="Manual técnico"
        subtitle="INSTRUMETRIA PRO 4.0 · orientações de operação e critérios de avaliação."
      >
        <Button variant="outline" onClick={() => window.print()}>
          <Printer />
          Salvar PDF
        </Button>
      </PageHeading>
      <article className="manual-section">
        <h2>1. Acesso e requisitos</h2>
        <p>
          Utilize uma versão atual do Chrome, Edge, Firefox ou Safari e mantenha conexão com a
          internet. A aplicação guarda os registros no Lovable Cloud, vinculados à sua conta. O
          ambiente de demonstração utiliza dados fictícios e não permite salvar registros reais.
          Esta versão é uma aplicação web, não uma planilha Excel offline.
        </p>
        <h2>2. Cadastro de instrumentos</h2>
        <ol>
          <li>Acesse Instrumentos e selecione Novo instrumento.</li>
          <li>
            Preencha TAG ou KKS, descrição, área industrial, fabricante, modelo, série e
            localização.
          </li>
          <li>
            Selecione Pressão, Temperatura, Vazão ou Nível. Defina a faixa inicial e final, unidade
            e sinal de saída.
          </li>
          <li>
            Informe a tolerância em percentual da amplitude da faixa e a periodicidade em meses.
          </li>
          <li>
            Salve. A TAG é exclusiva dentro da sua conta. Instrumentos sem calibração validada ficam
            com sinalização cinza.
          </li>
        </ol>
        <h2>3. Registro de calibração</h2>
        <p>
          Selecione a TAG e preencha data de execução, empresa, cliente, executante, padrão,
          certificado do padrão, rastreabilidade e procedimento. Registre temperatura e umidade
          quando aplicáveis.
        </p>
        <p>
          A etapa As Found documenta os resultados antes do ajuste. Preencha os cinco pontos de 0%,
          25%, 50%, 75% e 100% nos ciclos Ascendente e Descendente. Pontos adicionais podem ser
          incluídos em percentual da faixa. Após um ajuste, acrescente a etapa As Left e registre
          novamente ambos os ciclos. Todas as medições exigem indicação e incerteza expandida. O
          sinal encontrado em mA é um registro auxiliar; a decisão utiliza as medições na unidade de
          engenharia.
        </p>
        <h2>4. Cálculos e regra de decisão</h2>
        <p>
          Span = faixa final − faixa inicial. Erro absoluto (com sinal) = indicação − referência.
          Erro percentual = erro / span × 100. Para transmissores de 4–20 mA, sinal esperado = 4 +
          16 × (referência − faixa inicial) / span.
        </p>
        <p>
          A regra conservadora desta versão aprova um ponto quando |erro| + U ≤ tolerância, com U e
          tolerância convertidos para a mesma base. Todos os pontos da etapa final devem ser
          aprovados. Se houver As Left, ela determina a decisão final sem excluir os resultados As
          Found. A histerese corresponde à maior diferença de erro entre subida e descida no mesmo
          ponto.
        </p>
        <p>
          A incerteza expandida deve ser determinada e informada por profissional qualificado; o
          sistema não calcula orçamento de incerteza, fator de abrangência ou nível de confiança. A
          regra não é adequada automaticamente a toda aplicação e deve ser validada pelo responsável
          técnico.
        </p>
        <h2>5. Exemplo prático</h2>
        <p>
          Transmissor de pressão com faixa de 0 a 10 bar e tolerância de 0,5% do span: limite de
          0,05 bar. Em referência de 5 bar, indicação de 5,02 bar e U = 0,01 bar, o erro é +0,02
          bar, o erro percentual é +0,2% e |erro| + U = 0,03 bar. O ponto é aprovado. O sinal
          esperado é 12 mA. A aprovação do instrumento exige os demais pontos completos e dentro do
          critério.
        </p>
        <h2>6. Vencimentos e monitoramento</h2>
        <p>
          Verde: mais de 30 dias até o vencimento. Amarelo: vencimento entre hoje e os próximos 30
          dias. Vermelho: vencido ou reprovado. Cinza: sem registro de calibração. Uma calibração
          aprovada atualiza a última execução e calcula a próxima data por meses de calendário.
          Registros anteriores à última aprovação não substituem a data vigente. Uma reprovação não
          renova a validade.
        </p>
        <h2>7. Certificados e relatórios</h2>
        <p>
          Os certificados preservam uma cópia dos dados técnicos usados na execução. Abra o
          certificado e selecione Exportar PDF; na janela de impressão, escolha Salvar como PDF.
          Revise os dados, rastreabilidade, incerteza e observações e providencie as assinaturas
          antes de emitir o documento ao cliente. Não há assinatura digital nem declaração de
          acreditação automática.
        </p>
        <p>
          Relatórios podem ser exportados em Excel (.xlsx) ou PDF (.pdf), com identificação,
          indicadores e tabelas detalhadas. A exportação do inventário e do planejamento respeita os
          filtros selecionados. Nos certificados, Exportar dados oferece os dois formatos e Exportar
          PDF preserva o layout de impressão. Os registros permanecem no histórico individual por
          TAG. O manual pode ser salvo em PDF usando o botão desta página.
        </p>
        <h2>8. Segurança e limitações</h2>
        <p>
          Utilize senha exclusiva e confirme seu e-mail quando solicitado. Cada conta acessa apenas
          seus próprios registros. Exporte cópias dos relatórios periodicamente. Os registros de
          calibração são imutáveis na aplicação; uma correção deve ser documentada como nova
          execução com observação explicativa. Não exclua instrumentos que possuam histórico.
        </p>
        <p>
          Esta versão não é um sistema acreditado, não substitui revisão metrológica, não tem
          operação offline nem controle de permissões por equipe. Sua utilização comercial exige
          validação técnica, revisão dos procedimentos e verificação da adequação das regras à
          aplicação industrial. Os alertas são visuais, sem envio automático de e-mails.
        </p>
        <h2>9. Solução de problemas</h2>
        <p>
          Cadastro duplicado: revise a TAG. Registro pendente: confira os dois ciclos, todos os
          pontos e a incerteza. Acesso não confirmado: abra o e-mail de confirmação. Falha de
          carregamento: confira a conexão e use Tentar novamente. Esqueceu a senha: selecione
          Esqueci minha senha na página de acesso e siga o e-mail recebido.
        </p>
      </article>
    </>
  );
}
