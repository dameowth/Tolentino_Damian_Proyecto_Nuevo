/**
 * Una card = su dato + su elemento DOM.
 * El DOM se pinta siempre a partir de #data (única fuente de verdad).
 * No conoce la API ni los popups: avisa por callbacks que le inyectan (DIP + ISP).
 */
export default class Card {
  #data;
  #templateSelector;
  #handlers;
  #element;
  #imageEl;
  #titleEl;
  #likeBtn;
  #likeCount;
  #dislikeBtn;

  constructor(data, templateSelector, handlers) {
    this.#data = { likes: 0, liked: false, disliked: false, ...data };
    this.#templateSelector = templateSelector;
    this.#handlers = handlers;
  }

  get id() {
    return this.#data.id;
  }

  get data() {
    return { ...this.#data }; // copia: nadie modifica el estado interno desde fuera
  }

  #getTemplate() {
    return document
      .querySelector(this.#templateSelector)
      .content.querySelector(".card")
      .cloneNode(true);
  }

  generate() {
    this.#element = this.#getTemplate();

    this.#imageEl = this.#element.querySelector(".card__image");
    this.#titleEl = this.#element.querySelector(".card__title");
    this.#likeBtn = this.#element.querySelector(".card__btn--like");
    this.#likeCount = this.#element.querySelector(".card__likes");
    this.#dislikeBtn = this.#element.querySelector(".card__btn--dislike");

    this.#imageEl.src = this.#data.link;
    this.#render();
    this.#setEventListeners();
    return this.#element;
  }

  update(changes) {
    Object.assign(this.#data, changes);
    this.#render();
  }

  remove() {
    this.#element.remove();
    this.#element = null;
  }

  #render() {
    const { name, likes, liked, disliked } = this.#data;

    this.#titleEl.textContent = name;
    this.#titleEl.title = name; // tooltip con el texto completo si se corta con "…"
    this.#imageEl.alt = name;

    this.#likeCount.textContent = likes;
    this.#likeBtn.classList.toggle("neu-btn--active", liked);
    this.#likeBtn.setAttribute("aria-pressed", liked);
    this.#dislikeBtn.classList.toggle("neu-btn--active", disliked);
    this.#dislikeBtn.setAttribute("aria-pressed", disliked);
  }

  #setEventListeners() {
    const {
      handleCardClick,
      handleLikeClick,
      handleDislikeClick,
      handleEditClick,
      handleDeleteClick,
    } = this.#handlers;

    this.#imageEl.addEventListener("click", () => handleCardClick(this));
    this.#likeBtn.addEventListener("click", () => handleLikeClick(this));
    this.#dislikeBtn.addEventListener("click", () => handleDislikeClick(this));
    this.#element
      .querySelector(".card__btn--edit")
      .addEventListener("click", () => handleEditClick(this));
    this.#element
      .querySelector(".card__btn--delete")
      .addEventListener("click", () => handleDeleteClick(this));
  }
}
