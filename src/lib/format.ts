import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

export function formatMoneyBRL(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export function formatDateShort(isoDate: string): string {
  return format(parseISO(isoDate), "dd MMM yyyy", { locale: ptBR });
}
