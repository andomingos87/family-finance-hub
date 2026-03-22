import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { Category } from "@/types/database";

export function useCategories(familyId: string | null) {
  return useQuery({
    queryKey: ["categories", familyId],
    enabled: Boolean(familyId),
    queryFn: async (): Promise<Category[]> => {
      if (!familyId) {
        return [];
      }
      const { data, error } = await supabase
        .from("categories")
        .select("*")
        .eq("family_id", familyId)
        .eq("is_active", true)
        .order("sort_order", { ascending: true })
        .order("name", { ascending: true });

      if (error) {
        throw error;
      }
      return (data ?? []) as Category[];
    },
  });
}
