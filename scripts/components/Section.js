// Patron renderer: sabe cómo renderizar cada item y el contenedor. El resto de la lógica es genérica.
export default class Section {
  #items;
  #renderer;
  #container;

  constructor({ items = [], renderer }, containerSelector) {
    this.#items = items;
    this.#renderer = renderer;
    this.#container = document.querySelector(containerSelector);
  }

  get count() {
    return this.#container.children.length;
  }

  // Los items suelen llegar después (desde la API), por eso se pueden pasar aquí.
  renderItems(items = this.#items) {
    items.forEach((item) => this.#renderer(item));
  }

  // prepend: lo más nuevo queda arriba
  addItem(element) {
    this.#container.prepend(element);
  }
}
