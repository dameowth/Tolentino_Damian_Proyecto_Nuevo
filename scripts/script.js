/**
 * CAPA DE APLICACIÓN (composition root)
 * Aquí —y solo aquí— se crean las instancias y se conectan entre sí:
 *   Api (datos)  <->  script.js  <->  Card / Section / Popups / Validators (interfaz)
 * Los componentes nunca se hablan directamente con la API.
 */
import Api from "./utils/Api.js";
import Card from "./components/Card.js";
import Section from "./components/Section.js";
import FormValidator from "./components/FormValidator.js";
import UserInfo from "./components/UserInfo.js";
import Popup from "./components/Popup.js";
import PopupWithForm from "./components/PopupWithForm.js";
import PopupWithImage from "./components/PopupWithImage.js";

const API_URL = "https://6af5cc51f6270fa08d68a32b.mockapi.io/api/v1";

const api = new Api({ baseUrl: API_URL });

const userInfo = new UserInfo({
  nameSelector: ".profile__full-name",
  usernameSelector: ".profile__username",
  aboutSelector: ".profile__description",
  postCountSelector: "#post-counter",
});

const logError = (err) => console.error(err);

/* ---------- Section: dónde se pintan las cards ---------- */
// El renderer es quien sabe CÓMO crear una card; Section solo sabe DÓNDE ponerla.
const cardsSection = new Section(
  { renderer: (data) => cardsSection.addItem(createCard(data)) },
  "#cards-container",
);
const refreshPostCount = () => userInfo.setPostCount(cardsSection.count);

/* ---------- Validación de formularios ---------- */
const validationConfig = {
  inputSelector: ".popup__input",
  submitButtonSelector: ".popup__submit-btn",
  fieldSelector: ".popup__field",
  errorSelector: ".popup__input-error",
  inputInvalidClass: "popup__input--invalid",
};

function createValidator(formSelector) {
  const validator = new FormValidator(
    validationConfig,
    document.querySelector(formSelector),
  );
  validator.enableValidation();
  return validator;
}

const profileValidator = createValidator("#form-profile");
const cardValidator = createValidator("#form-card");
const editCardValidator = createValidator("#form-edit-card");

/* ---------- Popups ---------- */
const imagePopup = new PopupWithImage("#popup-image");
const optionsPopup = new Popup("#popup-options");
const confirmPopup = new PopupWithForm("#popup-delete"); // la acción se asigna al abrir
const editCardPopup = new PopupWithForm("#popup-edit-card"); // idem

const profilePopup = new PopupWithForm("#popup-profile", async (values) => {
  userInfo.setUserInfo(await api.updateUserInfo(values));
});

const cardPopup = new PopupWithForm("#popup-card", async (values) => {
  const newCard = await api.addCard(values);
  cardsSection.addItem(createCard(newCard));
  refreshPostCount();
});

// Polimorfismo: se tratan igual aunque cada tipo de popup se comporte distinto.
[imagePopup, optionsPopup, confirmPopup, editCardPopup, profilePopup, cardPopup].forEach(
  (popup) => popup.setEventListeners(),
);

/* ---------- Cards ---------- */
function createCard(data) {
  const card = new Card(data, "#card-template", {
    handleCardClick: ({ data: { name, link } }) => {
      imagePopup.setImage({ name, link });
      imagePopup.open();
    },
    handleLikeClick: (card) => {
      const { liked, likes } = card.data;
      api
        .updateCard(card.id, { liked: !liked, likes: likes + (liked ? -1 : 1) })
        .then((updated) => card.update(updated))
        .catch(logError);
    },
    handleDislikeClick: (card) => {
      api
        .updateCard(card.id, { disliked: !card.data.disliked })
        .then((updated) => card.update(updated))
        .catch(logError);
    },
    handleEditClick: (card) => {
      // Leemos el dato fresco del servidor; si la lectura falla, usamos el que ya tiene la card.
      api
        .getCardById(card.id)
        .catch(() => card.data)
        .then(({ name }) => {
          editCardPopup.setInputValues({ name });
          editCardValidator.resetValidation();
          editCardPopup.setSubmitAction(async (values) => {
            card.update(await api.updateCardName(card.id, values.name));
          });
          editCardPopup.open();
        });
    },
    handleDeleteClick: (card) => {
      confirmPopup.setSubmitAction(async () => {
        await api.deleteCard(card.id);
        card.remove();
        refreshPostCount();
      });
      confirmPopup.open();
    },
  });
  return card.generate();
}

/* ---------- Eventos de la página ---------- */
document
  .querySelector("#btn-open-options")
  .addEventListener("click", () => optionsPopup.open());

document.querySelector("#btn-edit-profile").addEventListener("click", () => {
  profilePopup.setInputValues(userInfo.getUserInfo());
  profileValidator.resetValidation();
  profilePopup.open();
});

document.querySelector("#btn-add-card").addEventListener("click", () => {
  cardValidator.resetValidation();
  cardPopup.open();
});

/* ---------- Tema claro / oscuro ---------- */
const themeBtn = document.querySelector("#btn-theme-toggle");

function applyTheme(isDark) {
  document.body.classList.toggle("dark-theme", isDark);
  themeBtn.textContent = isDark ? "☀️" : "🌙";
  localStorage.setItem("theme", isDark ? "dark" : "light");
}

applyTheme(localStorage.getItem("theme") === "dark");
themeBtn.addEventListener("click", () =>
  applyTheme(!document.body.classList.contains("dark-theme")),
);

/* ---------- Carga inicial (independiente: si una falla, la otra sigue) ---------- */
api
  .getUserInfo()
  .then((user) => userInfo.setUserInfo(user))
  .catch(logError);

api
  .getCards()
  .then((cards) => {
    // MockAPI las devuelve de la más antigua a la más nueva; addItem usa prepend,
    // así que la más reciente queda arriba sin invertir el arreglo.
    cardsSection.renderItems(cards);
    refreshPostCount();
  })
  .catch(logError);
