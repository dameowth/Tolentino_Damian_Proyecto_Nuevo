/* Esconde el como se abre o cierra un popup */
export default class Popup {
  #handleEscClose = (evt) => {
    if (evt.key === "Escape") this.close(); // Polimorfismo en la subclase: cada popup sabe cómo cerrarse
  };

  constructor(popupSelector) {
    this._popup = document.querySelector(popupSelector); // Convención en la superclase: las subclases acceden a this._popup, no a this.#popup
  }

  open() {
    this._popup.classList.add("popup--opened");
    document.addEventListener("keydown", this.#handleEscClose);
  }

  close() {
    this._popup.classList.remove("popup--opened");
    document.removeEventListener("keydown", this.#handleEscClose);
  }

  setEventListeners() {
    this._popup.addEventListener("mousedown", (evt) => {
      if (evt.target === this._popup) this.close();
    });
    this._popup.addEventListener("click", (evt) => {
      if (evt.target.closest("[data-close]")) this.close();
    });
  }
}
