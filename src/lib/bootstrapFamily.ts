import { supabase } from "@/lib/supabase";

/**
 * Garante família + membership + categorias iniciais para o usuário logado.
 */
export async function ensureFamilyForUser(): Promise<string | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return null;
  }

  const { data: existing, error: selErr } = await supabase
    .from("family_members")
    .select("family_id")
    .eq("user_id", user.id)
    .limit(1);

  if (selErr) {
    throw selErr;
  }
  if (existing?.length) {
    return existing[0].family_id;
  }

  const { data: fam, error: famErr } = await supabase
    .from("families")
    .insert({ name: "Minha família" })
    .select("id")
    .single();

  if (famErr || !fam) {
    throw famErr ?? new Error("Falha ao criar família");
  }

  const { error: memErr } = await supabase.from("family_members").insert({
    family_id: fam.id,
    user_id: user.id,
    role: "owner",
  });

  if (memErr) {
    throw memErr;
  }

  const { error: catErr } = await supabase.from("categories").insert([
    { family_id: fam.id, kind: "income", name: "Salário", sort_order: 0 },
    { family_id: fam.id, kind: "income", name: "Freelancer", sort_order: 1 },
    { family_id: fam.id, kind: "income", name: "Outros", sort_order: 2 },
    { family_id: fam.id, kind: "expense", name: "Moradia", sort_order: 0 },
    { family_id: fam.id, kind: "expense", name: "Alimentação", sort_order: 1 },
    { family_id: fam.id, kind: "expense", name: "Transporte", sort_order: 2 },
  ]);

  if (catErr) {
    throw catErr;
  }

  return fam.id;
}
