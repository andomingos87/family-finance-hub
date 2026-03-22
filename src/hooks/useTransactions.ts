import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { TransactionRow } from "@/types/database";

export function useTransactions(familyId: string | null) {
  return useQuery({
    queryKey: ["transactions", familyId],
    enabled: Boolean(familyId),
    queryFn: async (): Promise<TransactionRow[]> => {
      if (!familyId) {
        return [];
      }
      const { data, error } = await supabase
        .from("transactions")
        .select("*")
        .eq("family_id", familyId)
        .order("competence_date", { ascending: false })
        .order("created_at", { ascending: false });

      if (error) {
        throw error;
      }
      return (data ?? []) as TransactionRow[];
    },
  });
}

export function useDeleteTransaction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("transactions").delete().eq("id", id);
      if (error) {
        throw error;
      }
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["transactions"] });
    },
  });
}

export function useUpdateTransactionStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (args: { id: string; status: TransactionRow["status"] }) => {
      const { error } = await supabase
        .from("transactions")
        .update({ status: args.status })
        .eq("id", args.id);
      if (error) {
        throw error;
      }
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["transactions"] });
    },
  });
}
