// Set the business WhatsApp number before publishing.
const businessConfig = {
  whatsappNumber: "+97431281782"
};

const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector("#main-nav");
const requestForm = document.querySelector("#request-form");
const formStatus = document.querySelector("#form-status");

document.querySelector("#current-year").textContent = new Date().getFullYear();

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "فتح القائمة" : "إغلاق القائمة");
  mainNav.classList.toggle("is-open", !isOpen);
});

mainNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "فتح القائمة");
    mainNav.classList.remove("is-open");
  });
});

const cleanWhatsAppNumber = businessConfig.whatsappNumber.replace(/\D/g, "");
requestForm.addEventListener("submit", (event) => {
  event.preventDefault();
  formStatus.classList.remove("success");

  if (!cleanWhatsAppNumber) {
    formStatus.textContent = "لم يتم إعداد رقم واتساب للنشاط بعد. أضف الرقم الدولي في إعدادات الموقع ثم أعد المحاولة.";
    return;
  }

  const formData = new FormData(requestForm);
  const name = formData.get("name").trim();
  const phone = formData.get("phone").trim();
  const service = formData.get("service");
  const details = formData.get("details").trim();
  const message = [
    "طلب خدمة جديد - المندوب الصغير لتخليص المعاملات",
    `الاسم: ${name}`,
    `رقم التواصل: ${phone}`,
    `نوع الخدمة: ${service}`,
    details ? `تفاصيل الطلب: ${details}` : ""
  ].filter(Boolean).join("\n");

  formStatus.textContent = "راجع الرسالة التي ستفتح في واتساب ثم أرسلها لتأكيد طلبك.";
  formStatus.classList.add("success");
  window.location.assign(`https://wa.me/${cleanWhatsAppNumber}?text=${encodeURIComponent(message)}`);
});
