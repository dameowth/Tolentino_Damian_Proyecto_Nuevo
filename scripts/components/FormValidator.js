/**
 * Valida los campos de UN formulario y refleja el resultado en la interfaz
 * (mensajes en español + botón de envío activado/desactivado).
 * Responsabilidad única: no envía datos ni conoce la API ni los popups.
 * Los límites (required, minlength, maxlength, type) se leen de los atributos HTML.
 */
export default class FormValidator {
  #config;
  #form;
  #inputs;
  #submitBtn;

  constructor(config, formElement) {
    this.#config = config;
    this.#form = formElement;
    this.#inputs = [...formElement.querySelectorAll(config.inputSelector)];
    this.#submitBtn = formElement.querySelector(config.submitButtonSelector);
  }

  enableValidation() {
    this.#inputs.forEach((input) => {
      input.addEventListener("input", () => {
        this.#checkInput(input);
        this.#toggleSubmitButton();
      });
    });
    this.#toggleSubmitButton();
  }

  // Se llama al abrir el popup: limpia errores y recalcula el botón.
  resetValidation() {
    this.#inputs.forEach((input) => this.#hideError(input));
    this.#toggleSubmitButton();
  }

  // Devuelve el mensaje de error del campo o "" si es válido.
  #getErrorMessage(input) {
    const value = input.value;
    const trimmed = value.trim();

    if (input.validity.valueMissing) return "Este campo es obligatorio.";
    if (value && !trimmed) return "No puede contener solo espacios.";

    if (input.minLength > 0 && trimmed.length < input.minLength) {
      return `Escribe al menos ${input.minLength} caracteres.`;
    }
    if (input.maxLength > 0 && trimmed.length > input.maxLength) {
      return `Máximo ${input.maxLength} caracteres.`;
    }

    if (input.type === "url" && trimmed) {
      if (input.validity.typeMismatch) return "Ingresa un enlace válido.";
      if (!/^https?:\/\//i.test(trimmed)) {
        return "El enlace debe empezar con http:// o https://";
      }
    }
    return "";
  }

  // Aplica las reglas y las registra en el navegador (para que form.checkValidity() coincida).
  #validate(input) {
    const message = this.#getErrorMessage(input);
    input.setCustomValidity(message);
    return message;
  }

  #checkInput(input) {
    const message = this.#validate(input);
    if (message) this.#showError(input, message);
    else this.#hideError(input);
  }

  #toggleSubmitButton() {
    const results = this.#inputs.map((input) => this.#validate(input) === "");
    this.#submitBtn.disabled = results.includes(false);
  }

  #getErrorElement(input) {
    return input
      .closest(this.#config.fieldSelector)
      .querySelector(this.#config.errorSelector);
  }

  #showError(input, message) {
    input.classList.add(this.#config.inputInvalidClass);
    input.setAttribute("aria-invalid", "true");
    this.#getErrorElement(input).textContent = message;
  }

  #hideError(input) {
    input.classList.remove(this.#config.inputInvalidClass);
    input.removeAttribute("aria-invalid");
    this.#getErrorElement(input).textContent = "";
  }
}
