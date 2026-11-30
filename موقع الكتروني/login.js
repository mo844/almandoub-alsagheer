const businessConfig = {
  whatsappNumber: "+97431281782"
};

const contactForm = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");
const whatsappNumber = businessConfig.whatsappNumber.replace(/\D/g, "");

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!whatsappNumber) {
    formStatus.textContent = "تعذر إعداد رابط التواصل. يرجى المحاولة لاحقًا.";
    formStatus.classList.add("is-visible");
    return;
  }

  const service = new FormData(contactForm).get("service");
  const message = `استفسار عن الخدمة: ${service}`;
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

  formStatus.innerHTML = `تم تجهيز الرسالة. راجعها وأرسلها في واتساب لإتمام التواصل. <a href="${whatsappUrl}" target="_blank" rel="noopener noreferrer">فتح واتساب</a>`;
  formStatus.classList.add("is-visible");
});
