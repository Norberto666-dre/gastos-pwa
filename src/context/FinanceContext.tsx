"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";

import { useToast } from "@/context/ToastContext";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import {
  ALERT_THRESHOLD,
  INITIAL_FINANCE_STATE,
  STORAGE_KEY,
} from "@/lib/constants";
import {
  calculateSummary,
  sanitizeFinanceState,
  shouldTriggerAlert,
  validateTransactionInput,
} from "@/lib/finance";
import { formatMoney } from "@/lib/format";
import { createId } from "@/lib/id";
import { sendBudgetAlert } from "@/lib/notifications";
import type {
  AddTransactionResult,
  FinanceState,
  FinanceSummary,
  NewTransactionInput,
  UpdateBudgetResult,
} from "@/lib/types";

interface FinanceContextValue {
  state: FinanceState;
  summary: FinanceSummary;
  isHydrated: boolean;
  addTransaction: (input: NewTransactionInput) => AddTransactionResult;
  deleteTransaction: (id: string) => void;
  clearTransactions: () => void;
  updateBudget: (newBudget: number) => UpdateBudgetResult;
  resetAlert: () => void;
}

const FinanceContext = createContext<FinanceContextValue | null>(null);

function parseStoredState(raw: string): FinanceState {
  return sanitizeFinanceState(JSON.parse(raw));
}

export function FinanceProvider({ children }: { children: ReactNode }) {
  const { showToast } = useToast();
  const stateRef = useRef<FinanceState>(INITIAL_FINANCE_STATE);

  const handleStorageError = useCallback(
    (error: unknown, operation: "read" | "write") => {
      console.warn(`Error de localStorage (${operation})`, error);

      showToast(
        operation === "read"
          ? "No se pudieron cargar los datos guardados. Se inició una cartera nueva."
          : "No se pudo guardar en el dispositivo. Tus cambios siguen en esta sesión.",
        "danger",
      );
    },
    [showToast],
  );

  const { value: state, setValue, isHydrated } = useLocalStorage<FinanceState>(
    STORAGE_KEY,
    INITIAL_FINANCE_STATE,
    {
      parse: parseStoredState,
      onError: handleStorageError,
    },
  );

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const summary = useMemo(
    () => calculateSummary(state.transactions, state.budget),
    [state.transactions, state.budget],
  );

  const commit = useCallback(
    (nextState: FinanceState) => {
      stateRef.current = nextState;
      setValue(nextState);
    },
    [setValue],
  );

  const addTransaction = useCallback(
    (input: NewTransactionInput): AddTransactionResult => {
      const validation = validateTransactionInput(input);

      if (!validation.valid) {
        return { ok: false, errors: validation.errors };
      }

      const previousState = stateRef.current;
      const previousSummary = calculateSummary(
        previousState.transactions,
        previousState.budget,
      );
      const nextTransactions = [
        {
          ...validation.value,
          id: createId(),
          createdAt: new Date().toISOString(),
        },
        ...previousState.transactions,
      ];
      const nextSummary = calculateSummary(
        nextTransactions,
        previousState.budget,
      );
      const alertNeeded = shouldTriggerAlert(
        previousSummary.budgetUsedPercent,
        nextSummary.budgetUsedPercent,
        previousState.alertedThreshold,
      );
      const alertedThreshold = alertNeeded
        ? true
        : previousState.alertedThreshold;

      commit({
        ...previousState,
        transactions: nextTransactions,
        alertedThreshold,
      });

      showToast(
        validation.value.type === "ingreso"
          ? `Ingreso registrado: +${formatMoney(validation.value.amount)}`
          : `Gasto registrado: -${formatMoney(validation.value.amount)}`,
        validation.value.type === "ingreso" ? "success" : "warning",
      );

      if (alertNeeded) {
        void sendBudgetAlert(
          nextSummary.budgetUsedPercent,
          nextSummary.totalExpenses,
          previousState.budget,
        );
        showToast(
          `Has consumido el ${Math.round(nextSummary.budgetUsedPercent)}% de tu presupuesto`,
          "danger",
        );
      }

      return { ok: true };
    },
    [commit, showToast],
  );

  const deleteTransaction = useCallback(
    (id: string) => {
      const previousState = stateRef.current;

      if (!previousState.transactions.some((transaction) => transaction.id === id)) {
        return;
      }

      const nextTransactions = previousState.transactions.filter(
        (transaction) => transaction.id !== id,
      );
      const nextSummary = calculateSummary(
        nextTransactions,
        previousState.budget,
      );

      commit({
        ...previousState,
        transactions: nextTransactions,
        alertedThreshold:
          nextSummary.budgetUsedPercent < ALERT_THRESHOLD
            ? false
            : previousState.alertedThreshold,
      });
      showToast("Movimiento eliminado", "danger");
    },
    [commit, showToast],
  );

  const clearTransactions = useCallback(() => {
    const previousState = stateRef.current;

    if (previousState.transactions.length === 0) {
      showToast("Todavía no hay movimientos que borrar", "info");

      return;
    }

    commit({
      ...previousState,
      transactions: [],
      alertedThreshold: false,
    });
    showToast("Historial borrado de este dispositivo", "danger");
  }, [commit, showToast]);

  const updateBudget = useCallback(
    (newBudget: number): UpdateBudgetResult => {
      if (!Number.isFinite(newBudget) || newBudget < 0) {
        return { ok: false, error: "Ingresa un presupuesto válido" };
      }

      const previousState = stateRef.current;
      const roundedBudget = Math.round(newBudget * 100) / 100;
      const nextSummary = calculateSummary(
        previousState.transactions,
        roundedBudget,
      );
      let alertedThreshold = previousState.alertedThreshold;
      let alertNeeded = false;

      if (nextSummary.budgetUsedPercent < ALERT_THRESHOLD) {
        alertedThreshold = false;
      } else if (!previousState.alertedThreshold) {
        alertNeeded = true;
        alertedThreshold = true;
      }

      commit({
        ...previousState,
        budget: roundedBudget,
        alertedThreshold,
      });
      showToast(
        `Presupuesto actualizado a ${formatMoney(roundedBudget)}`,
        "success",
      );

      if (alertNeeded) {
        void sendBudgetAlert(
          nextSummary.budgetUsedPercent,
          nextSummary.totalExpenses,
          roundedBudget,
        );
        showToast(
          `Has consumido el ${Math.round(nextSummary.budgetUsedPercent)}% de tu presupuesto`,
          "danger",
        );
      }

      return { ok: true };
    },
    [commit, showToast],
  );

  const resetAlert = useCallback(() => {
    commit({
      ...stateRef.current,
      alertedThreshold: false,
    });
  }, [commit]);

  const value = useMemo<FinanceContextValue>(
    () => ({
      state,
      summary,
      isHydrated,
      addTransaction,
      deleteTransaction,
      clearTransactions,
      updateBudget,
      resetAlert,
    }),
    [
      state,
      summary,
      isHydrated,
      addTransaction,
      deleteTransaction,
      clearTransactions,
      updateBudget,
      resetAlert,
    ],
  );

  return (
    <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>
  );
}

export function useFinance(): FinanceContextValue {
  const context = useContext(FinanceContext);

  if (!context) {
    throw new Error("useFinance debe usarse dentro de FinanceProvider");
  }

  return context;
}
