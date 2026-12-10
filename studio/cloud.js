(() => {
  const aside = document.querySelector("aside");
  if (!aside) return;
  const panel = document.createElement("section");
  panel.className = "section";
  panel.innerHTML = `
    <div class="eyebrow">00 / Cloud account</div>
    <h2>Sign in to Vault City</h2>
    <p class="note">Create your account, claim your store URL, and manage your store from the cloud.</p>
    <div id="vc-auth-fields">
      <label class="field"><span>Email</span><input id="vc-email" type="email" autocomplete="email" placeholder="you@example.com"></label>
      <label class="field"><span>Password</span><input id="vc-password" type="password" autocomplete="current-password" placeholder="At least 8 characters"></label>
      <div class="actions">
        <button class="btn primary" id="vc-signin" type="button">Sign in</button>
        <button class="btn" id="vc-signup" type="button">Create account</button>
      </div>
    </div>
    <div id="vc-account" hidden>
      <p class="note" id="vc-user"></p>
      <label class="field"><span>Store name</span><input id="vc-store-name" maxlength="80" placeholder="My Resale Store"></label>
      <label class="field"><span>Store URL</span><input id="vc-store-slug" maxlength="50" placeholder="my-resale-store"></label>
      <button class="btn primary full" id="vc-create-store" type="button">Create my store</button>
      <label class="field"><span>Your stores</span><select id="vc-store-select"><option value="">No stores yet</option></select></label>
      <div class="actions">
        <button class="btn" id="vc-refresh-stores" type="button">Refresh stores</button>
        <button class="btn" id="vc-signout" type="button">Sign out</button>
      </div>
      <p class="note" id="vc-store-detail"></p>
    </div>
    <div class="status" id="vc-cloud-status" role="status" aria-live="polite">Connecting to Vault City…</div>
  `;
  aside.prepend(panel);

  const $ = id => document.getElementById(id);
  const status = message => { $("vc-cloud-status").textContent = message; };
  const SESSION_KEY = "vc-cloud-session-v1";
  let apiConfig = null;
  let session = null;
  let stores = [];

  async function request(url, options = {}) {
    const response = await fetch(url, {
      ...options,
      headers: { "Content-Type": "application/json", ...(options.headers || {}) }
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || data.msg || "Request failed.");
    return data;
  }

  async function authRequest(path, body) {
    const response = await fetch(apiConfig.supabaseUrl + "/auth/v1/" + path, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: apiConfig.anonKey },
      body: JSON.stringify(body)
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.msg || data.message || data.error_description || "Authentication failed.");
    return data;
  }

  function setSession(data) {
    session = data;
    if (data) localStorage.setItem(SESSION_KEY, JSON.stringify(data));
    else localStorage.removeItem(SESSION_KEY);
    renderAuth();
  }

  function renderAuth() {
    const signedIn = !!session?.access_token;
    $("vc-auth-fields").hidden = signedIn;
    $("vc-account").hidden = !signedIn;
    if (signedIn) $("vc-user").textContent = "Signed in as " + (session.user?.email || "your account");
  }

  async function loadStores() {
    if (!session?.access_token) return;
    const data = await request("/api/stores", { headers: { Authorization: "Bearer " + session.access_token } });
    stores = data.stores || [];
    const select = $("vc-store-select");
    select.innerHTML = "";
    if (!stores.length) {
      const option = document.createElement("option");
      option.value = "";
      option.textContent = "No stores yet — create one above";
      select.append(option);
      $("vc-store-detail").textContent = "Your account is ready. Create your first store.";
      return;
    }
    stores.forEach(store => {
      const option = document.createElement("option");
      option.value = store.id;
      option.textContent = store.name + " · /" + store.slug;
      select.append(option);
    });
    showSelectedStore();
  }

  async function uploadProductImage(blob, fileName) {
    if (!session?.access_token || !session.user?.id) throw new Error("Sign in before uploading product images.");
    if (!(blob instanceof Blob) || !blob.type.startsWith("image/")) throw new Error("Choose a valid image file.");
    if (blob.size > 5 * 1024 * 1024) throw new Error("Images must be 5 MB or smaller.");
    const store = stores.find(item => item.id === $("vc-store-select").value) || stores[0];
    if (!store) throw new Error("Create or select a cloud store first.");
    const safeName = String(fileName || "product-image").replace(/[^a-zA-Z0-9._-]/g, "-").slice(0, 100);
    const path = [session.user.id, store.id, Date.now() + "-" + safeName].map(encodeURIComponent).join("/");
    const response = await fetch(apiConfig.supabaseUrl + "/storage/v1/object/vc-product-images/" + path, {
      method: "POST",
      headers: {
        apikey: apiConfig.anonKey,
        Authorization: "Bearer " + session.access_token,
        "Content-Type": blob.type,
        "x-upsert": "true"
      },
      body: blob
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || data.error || "Image upload failed.");
    return apiConfig.supabaseUrl + "/storage/v1/object/public/vc-product-images/" + path;
  }

  window.VaultCityCloud = {
    request,
    getAccessToken: () => session?.access_token || "",
    getSelectedStore: () => stores.find(item => item.id === $("vc-store-select").value) || stores[0] || null,
    uploadProductImage
  };

  function showSelectedStore() {
    const store = stores.find(item => item.id === $("vc-store-select").value) || stores[0];
    if (!store) return;
    $("vc-store-select").value = store.id;
    const state = store.published ? "Published" : "Draft";
    $("vc-store-detail").textContent = state + " · " + location.origin + "/?store=" + store.slug;
  }

  $("vc-signup").addEventListener("click", async () => {
    const email = $("vc-email").value.trim();
    const password = $("vc-password").value;
    if (!email || password.length < 8) return status("Enter a valid email and a password with at least 8 characters.");
    status("Creating your account…");
    try {
      const data = await authRequest("signup", { email, password });
      if (data.access_token) {
        setSession(data);
        await loadStores();
        status("Account created. You're signed in.");
      } else {
        status("Account created. Check your email to confirm it, then sign in here.");
      }
    } catch (error) { status(error.message); }
  });

  $("vc-signin").addEventListener("click", async () => {
    const email = $("vc-email").value.trim();
    const password = $("vc-password").value;
    if (!email || !password) return status("Enter your email and password.");
    status("Signing in…");
    try {
      const data = await authRequest("token?grant_type=password", { email, password });
      setSession(data);
      await loadStores();
      status("Signed in. Your cloud stores are ready.");
    } catch (error) { status(error.message); }
  });

  $("vc-create-store").addEventListener("click", async () => {
    const name = $("vc-store-name").value.trim();
    const slug = $("vc-store-slug").value.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
    if (!name || slug.length < 3) return status("Enter a store name and a URL slug of at least 3 characters.");
    status("Creating your store…");
    try {
      await request("/api/stores", {
        method: "POST",
        headers: { Authorization: "Bearer " + session.access_token },
        body: JSON.stringify({ name, slug })
      });
      $("vc-store-name").value = "";
      $("vc-store-slug").value = "";
      await loadStores();
      status("Your store has been created and saved to Supabase.");
    } catch (error) { status(error.message); }
  });

  $("vc-store-select").addEventListener("change", showSelectedStore);
  $("vc-refresh-stores").addEventListener("click", async () => {
    try { await loadStores(); status("Your store list is up to date."); }
    catch (error) { status(error.message); }
  });
  $("vc-signout").addEventListener("click", async () => {
    try {
      if (session?.access_token && apiConfig) {
        await fetch(apiConfig.supabaseUrl + "/auth/v1/logout", {
          method: "POST",
          headers: { apikey: apiConfig.anonKey, Authorization: "Bearer " + session.access_token }
        });
      }
    } catch {}
    setSession(null);
    stores = [];
    status("Signed out.");
  });

  (async () => {
    try {
      apiConfig = await request("/api/config");
      try { session = JSON.parse(localStorage.getItem(SESSION_KEY) || "null"); } catch { session = null; }
      if (session?.access_token) {
        const check = await fetch(apiConfig.supabaseUrl + "/auth/v1/user", {
          headers: { apikey: apiConfig.anonKey, Authorization: "Bearer " + session.access_token }
        });
        if (!check.ok) setSession(null);
        else session.user = await check.json();
      }
      renderAuth();
      if (session?.access_token) {
        await loadStores();
        status("Connected. Signed in to your Vault City account.");
      } else status("Cloud connected. Sign in or create an account to get started.");
    } catch (error) {
      status(error.message || "Could not connect to Vault City cloud.");
    }
  })();
})();
