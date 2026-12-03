"use client";

import { useState, type ReactNode } from "react";
import {
  Bell,
  Database,
  Download,
  ShieldCheck,
  Smartphone,
  SunMoon,
  Target,
  Trash2,
} from "lucide-react";

import { BudgetCard } from "@/components/BudgetCard";
import { InstallPrompt } from "@/components/InstallPrompt";
import { Logo } from "@/components/Logo";
import { NotificationButton } from "@/components/NotificationButton";
import { useFinance } from "@/context/FinanceContext";
import { useToast } from "@/context/ToastContext";
import { transactionsToCsv } from "@/lib/csv";
import { formatMoney } from "@/lib/format";

export function SettingsView() {
  const { state, clearTransactions } = useFinance();
  const { showToast } = useToast();
  const [confirmingClear, setConfirmingClear] = useState(false);

  const handleExport = () => {
    if (state.transactions.length === 0) {
      showToast("Aún no hay movimientos para exportar", "warning");

      return;
    }

    const csv = transactionsToCsv(state.transactions);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const today = new Date().toISOString().slice(0, 10);

    link.href = url;
    link.download = `mis-gastos-${today}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast("Historial exportado en CSV", "success");
  };

  const handleClear = () => {
    clearTransactions();
    setConfirmingClear(false);
  };

  return (
    <div className="space-y-5">
      <div>
        <p className="eyebrow">Configuración</p>
        <h1 className="mt-1 font-display text-[1.85rem] leading-tight tracking-tight text-ink sm:text-[2.35rem]">
          Ajustes
        </h1>
        <p className="mt-1 text-xs text-muted">
          Todo lo que controla tu experiencia vive en este dispositivo.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-12 lg:gap-5">
        <section className="card p-5 lg:col-span-7">
          <SectionHeader
            icon={Target}
            title="Presupuesto"
            description="Define tu tope de gasto y ajusta el ritmo."
            tone="brand"
          />
          <div className="mt-4">
            <BudgetCard />
          </div>
        </section>

        <section className="card p-5 lg:col-span-5">
          <SectionHeader
            icon={Bell}
            title="Alertas"
            description="Aviso nativo al llegar al 80 % del límite."
            tone="amber"
          />
          <div className="mt-4">
            <NotificationButton />
          </div>
          <ul className="mt-4 space-y-2.5 border-t border-line pt-4 text-xs leading-5 text-muted">
            <li className="flex gap-2.5">
              <span
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber"
                aria-hidden="true"
              />
              <span>
                <strong className="font-semibold text-ink">Al 80 %:</strong> te
                avisamos para ajustar el ritmo antes de llegar al límite.
              </span>
            </li>
            <li className="flex gap-2.5">
              <span
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-clay"
                aria-hidden="true"
              />
              <span>
                <strong className="font-semibold text-ink">Al 100 %:</strong> se
                envía una alerta distinta cuando el presupuesto se supera.
              </span>
            </li>
            <li className="flex gap-2.5">
              <span
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand"
                aria-hidden="true"
              />
              <span>
                <strong className="font-semibold text-ink">Sin servidores:</strong>{" "}
                el aviso lo muestra el service worker de este dispositivo.
              </span>
            </li>
          </ul>
        </section>

        <section className="card p-5 lg:col-span-5">
          <SectionHeader
            icon={Smartphone}
            title="Instalación"
            description="Úsala como app, también sin señal."
            tone="brand"
          />
          <div className="mt-4">
            <InstallPrompt showInstalledState />
          </div>
        </section>

        <section className="card p-5 lg:col-span-7">
          <SectionHeader
            icon={Database}
            title="Tus datos"
            description={`${state.transactions.length} ${
              state.transactions.length === 1 ? "movimiento" : "movimientos"
            } · presupuesto de ${formatMoney(state.budget)}`}
            tone="amber"
          />

          <div className="mt-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface-2/45 p-3.5">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-ink">
                  Exportar historial
                </p>
                <p className="mt-0.5 text-xs leading-5 text-muted">
                  Descarga un CSV compatible con Excel o Google Sheets.
                </p>
              </div>
              <button
                type="button"
                onClick={handleExport}
                disabled={state.transactions.length === 0}
                className="btn-ghost shrink-0 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Descargar CSV
              </button>
            </div>

            {confirmingClear ? (
              <div className="rounded-2xl border border-clay/30 bg-clay-soft p-3.5">
                <p className="text-sm font-semibold text-ink">
                  ¿Borrar los {state.transactions.length} movimientos?
                </p>
                <p className="mt-1 text-xs leading-5 text-muted">
                  Esta acción no se puede deshacer y no hay copia en la nube.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleClear}
                    className="inline-flex h-10 items-center gap-2 rounded-xl bg-clay px-3.5 text-xs font-bold text-white transition hover:brightness-110"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    Sí, borrar historial
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingClear(false)}
                    className="btn-ghost h-10"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingClear(true)}
                disabled={state.transactions.length === 0}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-clay/30 px-3.5 text-xs font-bold text-clay transition hover:bg-clay-soft disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Borrar historial
              </button>
            )}
          </div>
        </section>

        <section className="card p-5 lg:col-span-12">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <Logo size={64} />
            <div className="min-w-0 flex-1">
              <p className="font-display text-xl font-semibold text-ink">
                Mi Cartera
              </p>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">
                Ábaco financiero
              </p>
              <p className="mt-2 max-w-xl text-xs leading-5 text-muted">
                Una libreta financiera que vive solo en tu navegador. Sin cuentas,
                sin servidores y sin enviar tus datos a ningún lado.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <Badge icon={ShieldCheck}>100 % local</Badge>
              <Badge icon={Smartphone}>Instalable</Badge>
              <Badge icon={SunMoon}>Tema automático</Badge>
            </div>
          </div>
        </section>
      </div>

      <p className="flex items-start justify-center gap-2 pb-2 text-center text-[11px] leading-5 text-muted">
        <ShieldCheck
          className="mt-0.5 h-4 w-4 shrink-0 text-brand"
          aria-hidden="true"
        />
        Tus datos viven en el almacenamiento de este dispositivo. Si borras los
        datos del sitio, la cartera se reinicia.
      </p>
    </div>
  );
}

interface SectionHeaderProps {
  icon: typeof Target;
  title: string;
  description: string;
  tone: "brand" | "amber";
}

const TONE_STYLES = {
  brand: "bg-brand-soft text-brand",
  amber: "bg-amber-soft text-amber",
} as const;

function SectionHeader({
  icon: Icon,
  title,
  description,
  tone,
}: SectionHeaderProps) {
  return (
    <div className="flex items-start gap-3">
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${TONE_STYLES[tone]}`}
      >
        <Icon className="h-4.5 w-4.5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <h2 className="font-display text-lg font-semibold leading-tight text-ink">
          {title}
        </h2>
        <p className="mt-0.5 text-xs leading-5 text-muted">{description}</p>
      </div>
    </div>
  );
}

function Badge({
  icon: Icon,
  children,
}: {
  icon: typeof ShieldCheck;
  children: ReactNode;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-2/60 px-2.5 py-1 text-[10px] font-bold text-muted">
      <Icon className="h-3 w-3" aria-hidden="true" />
      {children}
    </span>
  );
}
