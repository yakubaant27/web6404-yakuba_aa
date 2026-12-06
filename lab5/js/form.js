class Feedback {
  constructor(name, email, artist, source, news) {
    this.name = name;
    this.email = email;
    this.artist = artist;
    this.source = source;
    this.news = news;
  }

  display() {
    const sources = {
      friend: "От друга",
      vk: "Рекомендация в ВК",
      telegram: "Реклама в Telegram",
      tiktok: "TikTok-рекомендация",
      soundcloud: "SoundCloud-аккаунт нашего портала",
      browser: "Выдача браузера",
      other: "Другое"
    };

    console.log(
      `Обратная связь\n` +
      `Имя: ${this.name}\n` +
      `Почта: ${this.email}\n` +
      `Исполнитель: ${this.artist}\n` +
      `Источник: ${sources[this.source]}\n` +
      `Согласие на рассылку: ${this.news ? "да" : "нет"}`
    );
  }
}

const form = document.querySelector(".form");
const submitButton = form.querySelector(".form__button");
const statusElement = form.querySelector(".form__status");

const validators = {
  name(value) {
    const trimmed = value.trim();
    if (!trimmed) {
      return "Введите ваше имя.";
    }
    if (trimmed.length < 2) {
      return "Имя должно содержать не менее 2 символов.";
    }
    return "";
  },

  email(value) {
    const trimmed = value.trim();
    if (!trimmed) {
      return "Введите электронную почту.";
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(trimmed)) {
      return "Укажите корректный email (например, name@example.com).";
    }
    return "";
  },

  artist(value) {
    const trimmed = value.trim();
    if (!trimmed) {
      return "Укажите любимого исполнителя.";
    }
    if (trimmed.length < 2) {
      return "Название должно содержать не менее 2 символов.";
    }
    return "";
  },

  source(value) {
    if (!value) {
      return "Выберите, как вы узнали о сайте.";
    }
    return "";
  }
};

function validateField(field) {
  const validate = validators[field.name];
  if (!validate) {
    return true;
  }

  const errorMessage = validate(field.value);
  const hint = form.querySelector(`[data-hint="${field.name}"]`);

  if (errorMessage) {
    field.classList.add("form__input_invalid");
    field.classList.remove("form__input_valid");
    hint.textContent = errorMessage;
    hint.classList.add("form__hint_error");
    hint.classList.remove("form__hint_success");
    return false;
  }

  field.classList.remove("form__input_invalid");
  field.classList.add("form__input_valid");
  hint.textContent = "Поле заполнено корректно.";
  hint.classList.remove("form__hint_error");
  hint.classList.add("form__hint_success");
  return true;
}

function setStatus(message, type) {
  statusElement.textContent = message;
  statusElement.classList.remove("form__status_success", "form__status_error");
  if (type) {
    statusElement.classList.add(`form__status_${type}`);
  }
}

function resetValidationState() {
  for (const fieldName of Object.keys(validators)) {
    const field = form.elements[fieldName];
    const hint = form.querySelector(`[data-hint="${fieldName}"]`);
    field.classList.remove("form__input_invalid", "form__input_valid");
    hint.textContent = "";
    hint.classList.remove("form__hint_error", "form__hint_success");
  }
}

for (const fieldName of ["name", "email", "artist"]) {
  const field = form.elements[fieldName];
  field.addEventListener("input", () => validateField(field));
  field.addEventListener("blur", () => validateField(field));
}

form.elements.source.addEventListener("change", (event) => {
  validateField(event.target);
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  setStatus("", "");

  let isFormValid = true;
  for (const fieldName of Object.keys(validators)) {
    const fieldValid = validateField(form.elements[fieldName]);
    if (!fieldValid) {
      isFormValid = false;
    }
  }

  if (!isFormValid) {
    setStatus("Исправьте ошибки в форме перед отправкой.", "error");
    return;
  }

  const feedback = new Feedback(
    form.elements.name.value.trim(),
    form.elements.email.value.trim(),
    form.elements.artist.value.trim(),
    form.elements.source.value,
    form.elements.news.checked
  );

  feedback.display();
  submitButton.disabled = true;
  setStatus("Отправка данных...", "");

  try {
    const response = await fetch("http://localhost:8000/feedback", {
      method: "POST",
      headers: {
        "Content-Type": "application/json;charset=utf-8"
      },
      body: JSON.stringify(feedback)
    });

    if (!response.ok) {
      throw new Error(`Ошибка HTTP: ${response.status}`);
    }

    const result = await response.json();
    setStatus(result.message || "Форма успешно отправлена!", "success");
    form.reset();
    resetValidationState();
  } catch (error) {
    console.error("Ошибка при отправке формы:", error);
    setStatus("Не удалось отправить данные. Проверьте, запущен ли сервер.", "error");
  } finally {
    submitButton.disabled = false;
  }
})