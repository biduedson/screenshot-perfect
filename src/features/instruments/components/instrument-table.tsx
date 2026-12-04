import { Link } from "@tanstack/react-router";
import {
  Gauge,
  History,
  MoreHorizontal,
  Pencil,
  Plus,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EmptyState, StatusBadge, VariableLabel } from "@/components/shared/primitives";
import { dateLabel, type Instrument } from "@/features/calibration/model";

export function InstrumentTable({
  instruments,
  visible,
  filteredCount,
  page,
  planning,
  demo,
  onPageChange,
  onDetail,
  onEdit,
  onRemove,
  onCreate,
}: {
  instruments: Instrument[];
  visible: Instrument[];
  filteredCount: number;
  page: number;
  planning: boolean;
  demo: boolean;
  onPageChange: (page: number) => void;
  onDetail: (instrument: Instrument) => void;
  onEdit: (instrument: Instrument) => void;
  onRemove: (id: string) => Promise<void>;
  onCreate: () => void;
}) {
  return (
    <>
      <div className="section-head">
        <h2>
          {planning ? "Cronograma de instrumentos" : "Inventário de instrumentos"}{" "}
          <span className="count">{filteredCount} registros</span>
        </h2>
        <SlidersHorizontal size={15} className="text-muted-foreground" />
      </div>
      <div className="table-frame">
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>TAG / Instrumento</th>
                <th>Variável</th>
                <th>Área industrial</th>
                <th>Faixa de medição</th>
                <th>Vencimento</th>
                <th>Situação</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {visible.map((instrument) => (
                <tr key={instrument.id}>
                  <td>
                    <Button
                      variant="link"
                      className="tag-name h-auto p-0"
                      onClick={() => onDetail(instrument)}
                    >
                      {instrument.tag}
                    </Button>
                    <div className="instrument-desc">{instrument.description}</div>
                  </td>
                  <td>
                    <VariableLabel variable={instrument.variable} />
                  </td>
                  <td>{instrument.area}</td>
                  <td>
                    {instrument.range_min} a {instrument.range_max} {instrument.unit}
                  </td>
                  <td>{dateLabel(instrument.next_calibration)}</td>
                  <td>
                    <StatusBadge instrument={instrument} />
                  </td>
                  <td>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" aria-label={`Opções ${instrument.tag}`}>
                          <MoreHorizontal />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem onClick={() => onDetail(instrument)}>
                          <History />
                          Detalhes e histórico
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link to="/calibracoes" search={{ tag: instrument.tag }}>
                            <Gauge />
                            Calibrar instrumento
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onEdit(instrument)}>
                          <Pencil />
                          Editar instrumento
                        </DropdownMenuItem>
                        {!demo && (
                          <DropdownMenuItem
                            onClick={() => {
                              if (
                                window.confirm(
                                  `Excluir ${instrument.tag}? Esta ação não pode ser desfeita.`,
                                )
                              )
                                void onRemove(instrument.id)
                                  .then(() => toast.success("Instrumento excluído."))
                                  .catch((error: unknown) =>
                                    toast.error(
                                      error instanceof Error
                                        ? error.message
                                        : "Não foi possível excluir.",
                                    ),
                                  );
                            }}
                          >
                            <Trash2 />
                            Excluir instrumento
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!filteredCount && (
          <EmptyState
            title={
              instruments.length ? "Nenhum instrumento encontrado" : "Seu inventário começa aqui"
            }
            description={
              instruments.length
                ? "Tente ajustar os filtros."
                : "Cadastre o primeiro instrumento para iniciar seu plano de calibração."
            }
            action={
              <Button onClick={onCreate}>
                <Plus />
                Cadastrar instrumento
              </Button>
            }
          />
        )}
        <div className="table-foot">
          <span>
            {filteredCount
              ? `${page * 8 + 1}–${Math.min((page + 1) * 8, filteredCount)} de ${filteredCount}`
              : "0 registros"}
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 0}
              onClick={() => onPageChange(page - 1)}
            >
              Anterior
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={(page + 1) * 8 >= filteredCount}
              onClick={() => onPageChange(page + 1)}
            >
              Próxima
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
