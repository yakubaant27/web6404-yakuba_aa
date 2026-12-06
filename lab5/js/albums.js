const ALBUMS_URL = "http://localhost:8000/albums";
const REFRESH_INTERVAL_MS = 5 * 60 * 1000;

const tableBody = document.querySelector(".table tbody");
const statusElement = document.querySelector(".table-status");

function setTableStatus(message, type) {
  statusElement.textContent = message;
  statusElement.classList.remove("table-status_success", "table-status_error");
  if (type) {
    statusElement.classList.add(`table-status_${type}`);
  }
}

function renderAlbums(albums) {
  const fragment = document.createDocumentFragment();

  for (const album of albums) {
    const row = document.createElement("tr");

    const titleCell = document.createElement("td");
    titleCell.className = "table__cell";
    titleCell.textContent = album.title;

    const artistCell = document.createElement("td");
    artistCell.className = "table__cell";
    artistCell.textContent = album.artist;

    const yearCell = document.createElement("td");
    yearCell.className = "table__cell";
    yearCell.textContent = album.year;

    row.append(titleCell, artistCell, yearCell);
    fragment.append(row);
  }

  tableBody.innerHTML = "";
  tableBody.append(fragment);
}

async function loadAlbums() {
  setTableStatus("Загрузка данных...", "");

  try {
    const response = await fetch(ALBUMS_URL);

    if (!response.ok) {
      throw new Error(`Ошибка HTTP: ${response.status}`);
    }

    const result = await response.json();

    if (!Array.isArray(result.data)) {
      throw new Error("Сервер вернул некорректный формат данных");
    }

    renderAlbums(result.data);

    const updatedAt = new Date().toLocaleTimeString("ru-RU");
    setTableStatus(`Данные обновлены в ${updatedAt}.`, "success");
  } catch (error) {
    console.error("Ошибка при загрузке альбомов:", error);
    setTableStatus(
      "Не удалось загрузить список альбомов. Проверьте, запущен ли mock-json-server.",
      "error"
    );
  }
}

loadAlbums();

setInterval(loadAlbums, REFRESH_INTERVAL_MS)