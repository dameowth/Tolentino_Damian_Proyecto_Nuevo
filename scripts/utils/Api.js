/**
 * CAPA DE DATOS
 * Única clase que conoce fetch, la URL base y los endpoints de MockAPI.
 * El resto de la app solo ve métodos con nombre de negocio (getCards, addCard…).
 */
export default class Api {
  // Encapsulamiento real: los campos # no son accesibles desde fuera de la clase.
  #baseUrl;
  #headers;

  constructor({ baseUrl, headers = { "Content-Type": "application/json" } }) {
    this.#baseUrl = baseUrl.replace(/\/+$/, ""); // quita "/" finales: evita "v1//users/1"
    this.#headers = headers;
  }

  async #request(endpoint, options = {}) {
    const res = await fetch(`${this.#baseUrl}${endpoint}`, {
      headers: this.#headers,
      ...options,
    });
    if (!res.ok) throw new Error(`Error ${res.status}: ${res.statusText}`);
    return res.json();
  }

  // ---------- Usuario (recurso "users", registro con id 1) ----------
  getUserInfo() {
    return this.#request("/users/1");
  }

  updateUserInfo({ name, username, about }) {
    return this.#request("/users/1", {
      method: "PUT",
      body: JSON.stringify({ name, username, about }),
    });
  }

  // ---------- Cards (recurso "cards"): CRUD completo ----------

  // R — leer todas
  getCards() {
    return this.#request("/cards");
  }

  // R — leer una
  getCardById(id) {
    return this.#request(`/cards/${id}`);
  }

  // C — crear
  addCard({ name, link }) {
    return this.#request("/cards", {
      method: "POST",
      body: JSON.stringify({ name, link, likes: 0, liked: false, disliked: false }),
    });
  }

  // U — actualizar campos sueltos (likes, liked, disliked…)
  updateCard(id, changes) {
    return this.#request(`/cards/${id}`, {
      method: "PUT",
      body: JSON.stringify(changes),
    });
  }

  // U — editar el texto / descripción de la foto
  updateCardName(id, name) {
    return this.updateCard(id, { name });
  }

  // D — eliminar
  deleteCard(id) {
    return this.#request(`/cards/${id}`, { method: "DELETE" });
  }
}
