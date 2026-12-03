import Popup from "./Popup.js";

/**
 * Popup de solo lectura para ver una foto en grande.
 * open() se hereda tal cual, así cualquier Popup puede sustituir a otro (Liskov).
 */
export default class PopupWithImage extends Popup {
  constructor(popupSelector) {
    super(popupSelector);
    this._image = this._popup.querySelector(".popup__image");
    this._caption = this._popup.querySelector(".popup__caption");
  }

  setImage({ name, link }) {
    this._image.src = link;
    this._image.alt = name;
    this._caption.textContent = name;
  }
}
