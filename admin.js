const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const serviceSeed = [
  { id: "service-1", name: "تجهيز المعاملات", price: 300, description: "مراجعة المعلومات والمستندات المطلوبة وترتيبها.", active: true },
  { id: "service-2", name: "متابعة الإجراءات", price: 200, description: "متابعة حالة الطلب والتعرّف على الخطوة التالية.", active: true },
  { id: "service-3", name: "تعبئة النماذج", price: 100, description: "مساعدة في تعبئة النماذج وفق المعلومات المتاحة.", active: true },
  { id: "service-4", name: "تأسيس شركة", price: 1700, description: "المساندة في إجراءات تأسيس الشركات.", active: true }
];

let requests = [];
let services = structuredClone(serviceSeed);

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[char]);
}

function statusClass(status) {
  return {
    "جديد": "status-new",
    "قيد المتابعة": "status-progress",
    "بانتظار الدفع": "status-payment",
    "مكتمل": "status-complete",
    "ملغي": "status-cancel"
  }[status] || "status-new";
}

function formatDate(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("ar", { year: "numeric", month: "short", day: "numeric" }).format(date);
}

function requestId(request) {
  return request.id ? String(request.id) : "-";
}

function openPage(page) {
  $$(".nav-item").forEach((item) => item.classList.toggle("active", item.dataset.page === page));
  $$(".page").forEach((section) => section.classList.toggle("active", section.id === `page-${page}`));
  const titles = { overview: "نظرة عامة", requests: "الطلبات", services: "الخدمات والعروض", customers: "العملاء", settings: "الإعدادات" };
  $("#page-title").textContent = titles[page];
  $("#sidebar").classList.remove("open");
}

function mapRequest(request) {
  return {
    id: request.id,
    customer: request.customer_name || "",
    phone: request.phone || "",
    service: request.service || "",
    details: request.details || "",
    status: request.status || "جديد",
    date: request.created_at || "",
    value: 0
  };
}

async function loadRequests() {
  if (!window.supabaseClient) {
    $("#login-status").textContent = "خدمة قاعدة البيانات غير متاحة.";
    return;
  }

  const { data, error } = await window.supabaseClient
    .from("service_requests")
    .select("id,customer_name,phone,service,details,status,created_at")
    .order("created_at", { ascending: false });

  if (error) {
    $("#login-status").textContent = `تعذر تحميل الطلبات: ${error.message}`;
    return;
  }

  requests = (data || []).map(mapRequest);
  $("#login-status").textContent = "";
  renderAll();
}

function renderAll() {
  renderOverview();
  renderRequests();
  renderServices();
  renderCustomers();
}

function renderOverview() {
  const completed = requests.filter((request) => request.status === "مكتمل").length;
  const pending = requests.filter((request) => ["جديد", "قيد المتابعة", "بانتظار الدفع"].includes(request.status)).length;
  $("#total-requests").textContent = requests.length;
  $("#pending-requests").textContent = pending;
  $("#completed-requests").textContent = completed;
  $("#open-value").textContent = "0";
  $("#nav-request-count").textContent = pending;

  $("#recent-table").innerHTML = requests.slice(0, 5).map((request) => `
    <tr>
      <td><strong>${escapeHtml(requestId(request))}</strong></td>
      <td>${escapeHtml(request.customer)}</td>
      <td>${escapeHtml(request.service)}</td>
      <td><span class="status-badge ${statusClass(request.status)}">${escapeHtml(request.status)}</span></td>
      <td>${formatDate(request.date)}</td>
    </tr>`).join("") || `<tr><td colspan="5" style="text-align:center;padding:30px">لا توجد طلبات مسجلة</td></tr>`;

  const statuses = ["جديد", "قيد المتابعة", "بانتظار الدفع", "مكتمل", "ملغي"];
  const colors = ["#2869b4", "#d99a17", "#8a5aa6", "#22916f", "#d57262"];
  let start = 0;
  const gradient = [];
  statuses.forEach((status, index) => {
    const count = requests.filter((request) => request.status === status).length;
    const percentage = requests.length ? count / requests.length * 100 : 0;
    const end = start + percentage;
    gradient.push(`${colors[index]} ${start}% ${end}%`);
    start = end;
  });
  const completedPercent = requests.length ? Math.round(completed / requests.length * 100) : 0;
  $("#status-ring").style.background = `conic-gradient(${gradient.join(", ") || "#dfe7f1 0 100%"})`;
  $("#status-percent").textContent = `${completedPercent}%`;
  $("#status-legend").innerHTML = statuses.map((status, index) => {
    const count = requests.filter((request) => request.status === status).length;
    return `<div class="legend-row"><span><i class="legend-dot" style="background:${colors[index]}"></i>${status}</span><strong>${count}</strong></div>`;
  }).join("");
}

function renderRequests() {
  const search = ($("#request-search").value || "").trim().toLowerCase();
  const filter = $("#status-filter").value;
  const filtered = requests.filter((request) => {
    const matchesSearch = !search || [requestId(request), request.customer, request.phone, request.service].join(" ").toLowerCase().includes(search);
    return matchesSearch && (!filter || request.status === filter);
  });
  $("#requests-table").innerHTML = filtered.map((request) => `
    <tr>
      <td><strong>${escapeHtml(requestId(request))}</strong></td>
      <td>${escapeHtml(request.customer)}</td>
      <td dir="ltr">${escapeHtml(request.phone)}</td>
      <td>${escapeHtml(request.service)}</td>
      <td><span class="status-badge ${statusClass(request.status)}">${escapeHtml(request.status)}</span></td>
      <td>—</td>
      <td>${formatDate(request.date)}</td>
      <td><button class="table-action" type="button" data-edit-request="${escapeHtml(request.id)}" title="تعديل الحالة">✎</button></td>
    </tr>`).join("") || `<tr><td colspan="8" style="text-align:center;padding:30px">لا توجد طلبات مطابقة</td></tr>`;
}

function renderServices() {
  $("#service-admin-grid").innerHTML = services.map((service) => `
    <article class="service-admin-card">
      <div class="service-admin-card-head"><h3>${escapeHtml(service.name)}</h3><span class="service-status ${service.active ? "active" : "hidden"}">${service.active ? "ظاهر" : "مخفي"}</span></div>
      <p>${escapeHtml(service.description)}</p>
      <div style="display:flex;justify-content:space-between;align-items:center">
        <strong>${service.price ? `${Number(service.price).toLocaleString("ar-QA")} ر.ق` : "حسب العرض"}</strong>
      </div>
    </article>`).join("");
}

function renderCustomers() {
  const customers = new Map();
  requests.forEach((request) => {
    const key = request.phone || request.customer;
    const existing = customers.get(key);
    if (!existing) customers.set(key, { customer: request.customer, phone: request.phone, count: 1, date: request.date });
    else {
      existing.count += 1;
      if (request.date > existing.date) existing.date = request.date;
    }
  });
  $("#customers-table").innerHTML = [...customers.values()].map((customer) => `
    <tr><td><strong>${escapeHtml(customer.customer)}</strong></td><td dir="ltr">${escapeHtml(customer.phone)}</td><td>${customer.count}</td><td>${formatDate(customer.date)}</td></tr>`
  ).join("") || `<tr><td colspan="4" style="text-align:center;padding:30px">لا يوجد عملاء</td></tr>`;
}

function openRequestModal(request) {
  const form = $("#request-form");
  form.reset();
  $("#request-modal-title").textContent = "تعديل الطلب";
  form.elements.id.value = request.id;
  form.elements.customer.value = request.customer;
  form.elements.phone.value = request.phone;
  form.elements.service.value = request.service || "تجهيز معاملة أو مستندات";
  form.elements.status.value = request.status;
  form.elements.details.value = request.details;
  $("#request-modal").hidden = false;
  form.elements.status.focus();
}

function closeRequestModal() {
  $("#request-modal").hidden = true;
}

$$(".nav-item").forEach((item) => item.addEventListener("click", () => openPage(item.dataset.page)));
$$("[data-go]").forEach((button) => button.addEventListener("click", () => openPage(button.dataset.go)));
$("#menu-button").addEventListener("click", () => $("#sidebar").classList.toggle("open"));
$("#request-search").addEventListener("input", renderRequests);
$("#status-filter").addEventListener("change", renderRequests);
$$("[data-close-request]").forEach((element) => element.addEventListener("click", closeRequestModal));

document.addEventListener("click", (event) => {
  const editRequest = event.target.closest("[data-edit-request]");
  if (editRequest) {
    const request = requests.find((item) => String(item.id) === editRequest.dataset.editRequest);
    if (request) openRequestModal(request);
  }
});

$("#request-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = new FormData(form);
  const id = String(data.get("id"));
  const payload = {
    customer_name: String(data.get("customer")).trim(),
    phone: String(data.get("phone")).trim(),
    service: String(data.get("service")).trim(),
    status: String(data.get("status")).trim(),
    details: String(data.get("details")).trim()
  };
  const { error } = await window.supabaseClient.from("service_requests").update(payload).eq("id", id);
  if (error) {
    alert(`تعذر حفظ التعديل: ${error.message}`);
    return;
  }
  closeRequestModal();
  await loadRequests();
});

$("#login-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = new FormData(form);
  const email = String(data.get("email") || "").trim().toLowerCase();
  const password = String(data.get("password") || "").trim().replace(/^\\/, "");

  if (!window.supabaseClient) {
    $("#login-status").textContent = "تعذر الاتصال بخدمة قاعدة البيانات.";
    return;
  }

  $("#login-status").textContent = "جارٍ التحقق...";
  const { data: authData, error } = await window.supabaseClient.auth.signInWithPassword({ email, password });
  if (error) {
    const code = String(error.code || "").toLowerCase();
    if (code.includes("email_not_confirmed")) {
      $("#login-status").textContent = "البريد الإلكتروني غير مؤكد. افتح رابط التأكيد الذي أرسلته Supabase.";
    } else if (code.includes("invalid_credentials") || error.status === 400) {
      $("#login-status").textContent = "البريد أو كلمة المرور غير مطابقة للحساب في Supabase.";
    } else {
      $("#login-status").textContent = `تعذر تسجيل الدخول: ${error.message}`;
    }
    return;
  }

  const { error: accessError } = await window.supabaseClient
    .from("service_requests")
    .select("id")
    .limit(1);

  if (accessError) {
    await window.supabaseClient.auth.signOut();
    $("#login-status").textContent = "هذا الحساب ليس لديه صلاحية عرض الطلبات.";
    return;
  }

  $(".profile strong").textContent = authData.user.email || "مدير الموقع";
  $("#admin-login").classList.add("hidden");
  await loadRequests();
});

$("#toggle-password").addEventListener("click", () => {
  const passwordInput = $("#login-form input[name=password]");
  const isVisible = passwordInput.type === "text";
  passwordInput.type = isVisible ? "password" : "text";
  $("#toggle-password").textContent = isVisible ? "إظهار" : "إخفاء";
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeRequestModal();
});

async function restoreSession() {
  if (!window.supabaseClient) return;
  const { data } = await window.supabaseClient.auth.getSession();
  if (!data.session) return;
  const { error } = await window.supabaseClient.from("service_requests").select("id").limit(1);
  if (error) {
    await window.supabaseClient.auth.signOut();
    return;
  }
  $(".profile strong").textContent = data.session.user.email || "مدير الموقع";
  $("#admin-login").classList.add("hidden");
  await loadRequests();
}

restoreSession();
