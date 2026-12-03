/**
 * Única responsabilidad: leer y escribir la información del perfil en el DOM.
 * Los elementos quedan encapsulados; fuera solo se usan sus métodos públicos.
 */
export default class UserInfo {
  #nameEl;
  #usernameEl;
  #aboutEl;
  #postCountEl;

  constructor({ nameSelector, usernameSelector, aboutSelector, postCountSelector }) {
    this.#nameEl = document.querySelector(nameSelector);
    this.#usernameEl = document.querySelector(usernameSelector);
    this.#aboutEl = document.querySelector(aboutSelector);
    this.#postCountEl = document.querySelector(postCountSelector);
  }

  getUserInfo() {
    return {
      name: this.#nameEl.textContent,
      username: this.#usernameEl.textContent,
      about: this.#aboutEl.textContent,
    };
  }

  setUserInfo({ name, username, about }) {
    this.#nameEl.textContent = name;
    this.#usernameEl.textContent = username;
    this.#aboutEl.textContent = about;
  }

  setPostCount(count) {
    this.#postCountEl.textContent = count;
  }
}
