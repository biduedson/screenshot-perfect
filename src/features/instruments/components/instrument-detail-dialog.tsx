import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { dateLabel, type Calibration, type Instrument } from "@/features/calibration/model";

export function InstrumentDetailDialog({
  instrument,
  calibrations,
  onClose,
}: {
  instrument: Instrument | null;
  calibrations: Calibration[];
  onClose: () => void;
}) {
  const history = calibrations.filter(
    (calibration) => calibration.instrument_id === instrument?.id,
  );

  return (
    <Dialog open={!!instrument} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {instrument?.tag} · {instrument?.description}
          </DialogTitle>
          <DialogDescription>Dados técnicos e histórico de calibração.</DialogDescription>
        </DialogHeader>
        {instrument && (
          <>
            <div className="details-grid">
              {[
                ["Fabricante / modelo", `${instrument.manufacturer} ${instrument.model}`],
                ["Número de série", instrument.serial_number],
                ["Localização", instrument.location],
                ["Área", instrument.area],
                ["Faixa", `${instrument.range_min} a ${instrument.range_max} ${instrument.unit}`],
                ["Sinal", instrument.output_signal],
                ["Tolerância", `${instrument.tolerance}% do span`],
                ["Periodicidade", `${instrument.frequency_months} meses`],
                ["Responsável", instrument.technician],
                ["Última calibração", dateLabel(instrument.last_calibration)],
                ["Próxima calibração", dateLabel(instrument.next_calibration)],
              ].map(([label, value]) => (
                <div key={label}>
                  <small>{label}</small>
                  {value || "—"}
                </div>
              ))}
            </div>
            <h3 className="form-section-title">Histórico de calibração</h3>
            {history.map((calibration) => (
              <div
                key={calibration.id}
                className="flex items-center justify-between border-b border-border py-3"
              >
                <div>
                  <strong className="text-xs">{calibration.certificate_number}</strong>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {dateLabel(calibration.execution_date)} · {calibration.result}
                  </p>
                </div>
                <Button variant="link" asChild>
                  <Link to="/certificados" search={{ id: calibration.id }} onClick={onClose}>
                    Certificado
                  </Link>
                </Button>
              </div>
            ))}
            {!history.length && (
              <p className="text-sm text-muted-foreground">Ainda não há registros.</p>
            )}
            <Button asChild className="mt-4">
              <Link to="/calibracoes" search={{ tag: instrument.tag }} onClick={onClose}>
                Iniciar calibração
              </Link>
            </Button>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
