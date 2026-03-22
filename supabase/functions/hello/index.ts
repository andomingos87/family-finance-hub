import "jsr:@supabase/functions-js/edge-runtime.d.ts";

/**
 * Função de verificação (protegida — JWT obrigatório).
 * Não use --no-verify-jwt no deploy.
 */
Deno.serve(() => {
  return new Response(JSON.stringify({ ok: true, name: "hello" }), {
    headers: { "Content-Type": "application/json" },
  });
});
