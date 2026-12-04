import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CheckCheck,
  Clock3,
  TriangleAlert,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusBadge, VariableLabel } from "@/components/shared/primitives";
import { dateLabel, getStatus, type Instrument } from "@/features/calibration/model";

export function UpcomingCalibrations({ instruments }: { instruments: Instrument[] }) {
  return (
    <section className="table-section">
      <div className="section-head">
        <h2>
          Próximas calibrações <span className="count">{instruments.length} instrumentos</span>
        </h2>
        <Button variant="link" size="sm" asChild>
          <Link to="/planejamento">
            Ver todos <ArrowRight size={12} />
          </Link>
        </Button>
      </div>
      <div className="table-frame">
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Instrumento</th>
                <th>Variável</th>
                <th>Vencimento</th>
                <th>Situação</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {instruments.map((instrument) => (
                <tr key={instrument.id}>
                  <td>
                    <Link to="/instrumentos" search={{ q: instrument.tag }} className="tag-name">
                      {instrument.tag}
                    </Link>
                    <div className="instrument-desc">{instrument.description}</div>
                  </td>
                  <td>
                    <VariableLabel variable={instrument.variable} />
                  </td>
                  <td>{dateLabel(instrument.next_calibration)}</td>
                  <td>
                    <StatusBadge instrument={instrument} />
                  </td>
                  <td>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Calibrar ${instrument.tag}`}
                      asChild
                    >
                      <Link to="/calibracoes" search={{ tag: instrument.tag }}>
                        <ArrowUpRight size={14} />
                      </Link>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!instruments.length && <div className="empty-state">Nenhuma calibração programada.</div>}
        </div>
        <div className="table-foot">
          <span>Ordenado por data de vencimento</span>
          <span>Atualizado hoje</span>
        </div>
      </div>
    </section>
  );
}

export function AttentionAlerts({
  instruments,
  today,
  alertCount,
}: {
  instruments: Instrument[];
  today: string;
  alertCount: number;
}) {
  return (
    <section className="alert-section">
      <div className="section-head">
        <h2>Central de atenção</h2>
        <span className="status-badge status-danger">{alertCount} alertas</span>
      </div>
      {instruments.map((instrument) => {
        const overdue = ["Vencido", "Reprovado"].includes(getStatus(instrument, today));
        return (
          <Link
            to="/instrumentos"
            search={{ q: instrument.tag }}
            key={instrument.id}
            className="alert-row"
          >
            <span className={`alert-icon ${overdue ? "" : "warning"}`}>
              {overdue ? <TriangleAlert size={17} /> : <Clock3 size={17} />}
            </span>
            <div>
              <h3>
                {overdue ? "Calibração vencida" : "Vencimento próximo"} · {instrument.tag}
              </h3>
              <p>
                {instrument.description}
                <br />
                {instrument.area}
              </p>
              <div className="alert-date">
                <CalendarDays size={10} />
                {dateLabel(instrument.next_calibration)}
              </div>
            </div>
            <ArrowUpRight size={13} className="ml-auto shrink-0 text-muted-foreground" />
          </Link>
        );
      })}
      {!instruments.length && (
        <div className="empty-state">
          <CheckCheck size={25} />
          Nenhuma pendência no momento.
        </div>
      )}
      <Link to="/planejamento" className="alert-link">
        Acompanhar planejamento <ArrowRight size={12} />
      </Link>
    </section>
  );
}
