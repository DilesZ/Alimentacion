// Copia de seguridad [0026-C-e] (nivel C, pieza C-e de la propuesta [0026]).
//
// Sección del pie de página: exportar e importar una copia de seguridad
// de los datos del usuario. Sin cuentas ni sincronización (eso queda
// fuera a propósito: exige backend y rompe la regla de cero costes).
//
// Flujo:
// - Exportar: la copia se construye con el estado actual (el plan y las
//   fechas del proveedor; el carrito y las semanas, del almacenamiento)
//   y se descarga como JSON o se copia al portapapeles.
// - Importar: se elige un archivo, se valida ENTERO antes de tocar nada
//   y se muestra un resumen de lo que trae; solo al pulsar «Restaurar
//   esta copia» se sobrescribe el estado actual. La restauración escribe
//   las claves en localStorage y recarga la página, para que todas las
//   vistas re-lean el estado restaurado por el camino normal (ver
//   writeBackupToStorage en src/lib/backup.ts). Tras la recarga se muestra
//   un aviso de confirmación (una sola vez, vía sessionStorage).
import { useEffect, useRef, useState } from "react";
import { usePlanner } from "../app/PlannerProvider";
import {
  backupFileName,
  buildBackup,
  copyBackupText,
  defaultBackupStorage,
  downloadBackupText,
  parseBackup,
  readRestoredNotice,
  readStoredExtras,
  serializeBackup,
  summarizeBackup,
  writeBackupToStorage,
  writeRestoredNotice,
  type AppBackup,
  type DroppedCounts
} from "../lib/backup";

export function BackupSection() {
  const { plan, startDate, eatOuts, overrides } = usePlanner();
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<{ backup: AppBackup; dropped: DroppedCounts } | null>(null);
  const [restored, setRestored] = useState<string[] | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Aviso de «copia restaurada» tras la recarga (una sola vez).
  useEffect(() => {
    setRestored(readRestoredNotice());
  }, []);

  const buildCurrentBackup = (): AppBackup => {
    const extras = readStoredExtras(defaultBackupStorage());
    return buildBackup({
      input: plan.input,
      startDate,
      eatOuts,
      overrides,
      cart: extras.cart,
      calendarWeek: extras.calendarWeek,
      shoppingWeek: extras.shoppingWeek
    });
  };

  const handleExportDownload = () => {
    try {
      const backup = buildCurrentBackup();
      const fileName = backupFileName();
      downloadBackupText(serializeBackup(backup), fileName);
      setStatus(
        `Copia descargada: ${fileName} (${backup.data.eatOuts.length} ${backup.data.eatOuts.length === 1 ? "día libre" : "días libres"}, ` +
          `${Object.keys(backup.data.overrides).length} ${Object.keys(backup.data.overrides).length === 1 ? "receta cambiada" : "recetas cambiadas"}). ` +
          "Guárdala donde no se pierda: es la única copia de tus datos."
      );
      setError(null);
      setPending(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo descargar la copia.");
      setStatus(null);
    }
  };

  const handleExportCopy = async () => {
    try {
      const backup = buildCurrentBackup();
      const ok = await copyBackupText(serializeBackup(backup));
      if (ok) {
        setStatus("Copia copiada al portapapeles. Pégala en un archivo de texto y guárdala con el nombre que quieras (mejor con extensión .json).");
        setError(null);
        setPending(null);
      } else {
        setError("No se pudo copiar al portapapeles en este navegador. Prueba con «Descargar copia».");
        setStatus(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo copiar la copia.");
      setStatus(null);
    }
  };

  const handleFileChosen = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === "string" ? reader.result : "";
      const parsed = parseBackup(text);
      if (!parsed.ok) {
        setError(parsed.error);
        setPending(null);
        setStatus(null);
        return;
      }
      setPending({ backup: parsed.backup, dropped: parsed.dropped });
      setError(null);
      setStatus(null);
    };
    reader.onerror = () => {
      setError("No se pudo leer el archivo. Prueba con otra copia.");
      setPending(null);
      setStatus(null);
    };
    reader.readAsText(file);
  };

  const handleRestore = () => {
    if (!pending) return;
    try {
      writeBackupToStorage(pending.backup);
      writeRestoredNotice([
        "Copia restaurada correctamente.",
        ...summarizeBackup(pending.backup, pending.dropped)
      ]);
      window.location.reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo restaurar la copia.");
      setStatus(null);
    }
  };

  return (
    <section className="section-card backup-section" aria-labelledby="backup-title">
      <h2 id="backup-title">Copia de seguridad</h2>
      <p>
        Tu plan, tus días de comer fuera, tus recetas cambiadas a mano y tu carrito viven solo en este navegador. Si borras los
        datos del navegador o cambias de dispositivo, se pierden: no hay cuentas ni sincronización. Guarda una copia de vez en
        cuando y guárdala fuera del navegador.
      </p>

      {restored && restored.length > 0 && (
        <div className="notice" role="status">
          <p>{restored[0]}</p>
          <ul className="backup-section__summary">
            {restored.slice(1).map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <button type="button" className="btn btn--ghost" onClick={() => setRestored(null)}>
            Entendido
          </button>
        </div>
      )}

      <div className="backup-section__actions">
        <button type="button" className="btn btn--primary" onClick={handleExportDownload}>
          Descargar copia (.json)
        </button>
        <button type="button" className="btn" onClick={handleExportCopy}>
          Copiar copia
        </button>
        <button type="button" className="btn" onClick={() => fileInputRef.current?.click()}>
          Importar copia…
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          aria-label="Elegir un archivo de copia de seguridad (.json)"
          className="backup-section__file-input"
          onChange={(event) => {
            handleFileChosen(event.target.files?.[0]);
            // Permite elegir el mismo archivo otra vez.
            event.target.value = "";
          }}
        />
      </div>

      {status && (
        <p className="notice" role="status">
          {status}
        </p>
      )}
      {error && (
        <p className="notice notice--bad" role="alert">
          {error}
        </p>
      )}

      {pending && (
        <div className="notice notice--warn" role="status">
          <p>
            <strong>Esta copia contiene:</strong>
          </p>
          <ul className="backup-section__summary">
            {summarizeBackup(pending.backup, pending.dropped).map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <p>
            Restaurar sobrescribe lo que tienes ahora en este navegador (tu plan, tus días libres, tus recetas cambiadas y tu
            carrito). Si no estás seguro, descarga primero una copia de lo actual.
          </p>
          <div className="backup-section__actions">
            <button type="button" className="btn btn--primary" onClick={handleRestore}>
              Restaurar esta copia
            </button>
            <button type="button" className="btn btn--ghost" onClick={() => setPending(null)}>
              Cancelar
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
