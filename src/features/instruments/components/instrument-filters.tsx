import { Search } from "lucide-react";
import { VARIABLES, type Instrument } from "@/features/calibration/model";

export function InstrumentFilters({
  instruments,
  query,
  variable,
  status,
  area,
  onQueryChange,
  onVariableChange,
  onStatusChange,
  onAreaChange,
}: {
  instruments: Instrument[];
  query: string;
  variable: string;
  status: string;
  area: string;
  onQueryChange: (value: string) => void;
  onVariableChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onAreaChange: (value: string) => void;
}) {
  return (
    <div className="filterbar">
      <div className="field-search">
        <Search />
        <input
          aria-label="Buscar por TAG ou descrição"
          placeholder="Buscar por TAG ou descrição..."
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
        />
      </div>
      <select
        aria-label="Filtrar variável"
        value={variable}
        onChange={(event) => onVariableChange(event.target.value)}
      >
        <option>Todas as variáveis</option>
        {VARIABLES.map((item) => (
          <option key={item}>{item}</option>
        ))}
      </select>
      <select
        aria-label="Filtrar situação"
        value={status}
        onChange={(event) => onStatusChange(event.target.value)}
      >
        <option>Todas as situações</option>
        {["Em dia", "Próximo do vencimento", "Vencido", "Sem calibração", "Reprovado"].map(
          (item) => (
            <option key={item}>{item}</option>
          ),
        )}
      </select>
      <select
        aria-label="Filtrar área"
        value={area}
        onChange={(event) => onAreaChange(event.target.value)}
      >
        <option>Todas as áreas</option>
        {[...new Set(instruments.map((instrument) => instrument.area))].map((item) => (
          <option key={item}>{item}</option>
        ))}
      </select>
    </div>
  );
}
