import { useState } from "react";
import { ChevronDown, Download, FileSpreadsheet, FileText, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useWorkspace } from "@/features/calibration/context";
import type { ExportReport } from "@/features/exports/model";
import { deliverFile } from "@/features/exports/download";

export function ExportButton({
  report,
  label = "Exportar",
  compact = false,
}: {
  report: ExportReport;
  label?: string;
  compact?: boolean;
}) {
  const { profile, demo, today, loading } = useWorkspace();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState<{ blob: Blob; filename: string } | null>(null);
  const [error, setError] = useState("");
  async function prepare(format: "xlsx" | "pdf") {
    setReady(null);
    setError("");
    setOpen(true);
    setBusy(true);
    try {
      const { generateExcel, generatePDF, readExportPalette } =
        await import("@/features/exports/generate");
      const context = {
        company: profile?.company ?? "",
        author: profile?.display_name ?? "",
        demo,
        referenceDate: today,
        generatedAt: new Date(),
      };
      const blob = await (format === "xlsx" ? generateExcel : generatePDF)(
        report,
        context,
        readExportPalette(),
      );
      setReady({ blob, filename: `${report.filename}.${format}` });
    } catch (cause) {
      console.error("Falha na exportação", cause);
      setError("Não foi possível gerar o arquivo. Feche esta janela e tente novamente.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            size={compact ? "icon" : "default"}
            title={label}
            aria-label={label}
            disabled={loading || busy}
          >
            <Download />
            {!compact && (
              <>
                {label}
                <ChevronDown className="size-3" />
              </>
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => void prepare("xlsx")}>
            <FileSpreadsheet />
            Excel (.xlsx)
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => void prepare("pdf")}>
            <FileText />
            PDF (.pdf)
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {busy ? "Gerando arquivo" : error ? "Falha na exportação" : "Arquivo pronto"}
            </DialogTitle>
            <DialogDescription>{report.title}</DialogDescription>
          </DialogHeader>
          {busy && (
            <div role="status" className="flex items-center gap-3 py-5 text-muted-foreground">
              <LoaderCircle className="size-5 motion-safe:animate-spin" />
              Preparando documento…
            </div>
          )}
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          {ready && (
            <div className="space-y-5">
              <div className="flex items-center gap-3 border-y py-4">
                {ready.filename.endsWith(".xlsx") ? (
                  <FileSpreadsheet className="size-8 text-success" />
                ) : (
                  <FileText className="size-8 text-primary" />
                )}
                <div className="min-w-0">
                  <p className="break-words text-sm font-semibold">{ready.filename}</p>
                  <p className="text-xs text-muted-foreground">
                    {Math.ceil(ready.blob.size / 1024)} KB{demo ? " · Dados de demonstração" : ""}
                  </p>
                </div>
              </div>
              <Button
                className="w-full"
                onClick={() =>
                  void deliverFile(ready.blob, ready.filename).catch(() =>
                    setError("Não foi possível baixar o arquivo. Tente novamente."),
                  )
                }
              >
                <Download />
                Baixar arquivo
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
