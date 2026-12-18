(() => {
  const projectUrl = "https://uuhcnwblyebzdryyvgzc.supabase.co";
  const anonKey = "sb_publishable_AxpVfUaasuNa5cz_pBkMbg_Uqr7Oe_-";

  window.supabaseClient = null;

  if (anonKey === "ضع_المفتاح_هنا") {
    console.warn("Supabase is not configured: replace the placeholder anon key in supabase.js.");
    return;
  }

  if (!window.supabase || typeof window.supabase.createClient !== "function") {
    console.error("Supabase client library did not load. Check the CDN script and network connection.");
    return;
  }

  window.supabaseClient = window.supabase.createClient(projectUrl, anonKey);
})();
