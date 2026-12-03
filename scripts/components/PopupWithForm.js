import Popup from "./Popup.js";

/*
 * Herncia y Polimorfismo
 * Reutiliza todo Popup y sobrescribe setEventListeners() y close().
 * Recibe el callback de submit en el constructor
 * Sirve para el perfil, nueva card y la confirmación de borrado
 */
export default class PopupWithForm extends Popup {
  #handleSubmit;

  constructor(popupSelector, handleSubmit = async () => {}) {
    super(popupSelector);
    this.#handleSubmit = handleSubmit;
    this._form = this._popup.querySelector(".popup__form");
    this._inputs = [...this._form.querySelectorAll(".popup__input")];
    this._submitBtn = this._form.querySelector(".popup__submit-btn");
    this._error = this._form.querySelector(".popup__error");
    this._submitText = this._submitBtn.textContent;
    this._loadingText = this._submitBtn.dataset.loadingText ?? "Guardando...";
  }

  // Permite reutilizar el mismo popup con otra acción
  setSubmitAction(handleSubmit) {
    this.#handleSubmit = handleSubmit;
  }

  setInputValues(values) {
    this._inputs.forEach((input) => {
      input.value = values[input.name] ?? "";
    });
  }

  _getInputValues() {
    return Object.fromEntries(
      this._inputs.map((input) => [input.name, input.value.trim()]),
    );
  }

  _renderLoading(isLoading) {
    this._submitBtn.disabled = isLoading;
    this._submitBtn.textContent = isLoading ? this._loadingText : this._submitText;
  }

  _showError(message) {
    this._error.textContent = message;
  }

  setEventListeners() {
    super.setEventListeners();
    this._form.addEventListener("submit", async (evt) => {
      evt.preventDefault();
      this._showError("");
      this._renderLoading(true);
      try {
        await this.#handleSubmit(this._getInputValues());
        this.close();
      } catch (err) {
        console.error(err);
        this._showError("No se pudo completar la acción. Inténtalo de nuevo.");
      } finally {
        this._renderLoading(false);
      }
    });
  }

  close() {
    super.close();
    this._form.reset();
    this._showError("");
  }
}
