const date = new Date();
const day = date.getDate();
const month = date.getMonth() + 1;
const year = date.getFullYear();

const ornamentImg = [
  "1st.jpg", "2nd.jpg", "3rd.jpg", "4th.jpg", "5th.jpg", "6th.jpg",
  "7th.jpg", "8th.jpg", "9th.jpg", "10th.jpg", "11th.jpg", "12th.jpg",
  "13th.jpg", "14th.jpg", "15th.jpg", "16th.jpg", "17th.jpg", "18th.jpg",
  "19th.jpg", "20th.jpg", "21st.jpg", "22nd.jpg", "23rd.jpg", "24th.jpg",
];

const stars = ["⭐", "💫", "💖", "🎄", "👾"];

function changeStar() {
  const star = document.getElementById("star");
  const randomIndex = Math.floor(Math.random() * stars.length);
  star.innerText = stars[randomIndex];
}

function saveOrnaments() {
  const ornaments = [...document.querySelectorAll(".ornament")].map((orn) => ({
    src: orn.src,
    left: orn.style.left,
    top: orn.style.top,
  }));
  localStorage.setItem("haxmasOrnaments", JSON.stringify(ornaments));
}

function loadOrnaments(decorations) {
  const saved = JSON.parse(localStorage.getItem("haxmasOrnaments") || "[]");
  saved.forEach((orn) => {
    const img = document.createElement("img");
    img.src = orn.src;
    img.classList.add("ornament");
    img.style.left = orn.left;
    img.style.top = orn.top;
    img.draggable = true;

    img.addEventListener("dragstart", (ev) => {
      draggedOrnament = ev.target;
      ev.dataTransfer.setData("type", "move");
    });

    decorations.appendChild(img);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const decorations = document.getElementById("decorations");
  const dateText = document.getElementById("date");
  const star = document.getElementById("star");
  const tray = document.getElementById("ornament-selection");

  const trash = document.createElement("div");
  trash.id = "trash-can";
  trash.innerText = "🗑️";
  document.body.appendChild(trash);

  dateText.innerText = `${day}/${month}/${year}`;

  ornamentImg.forEach((filename) => {
    const base = filename.split(".")[0];
    const img = document.createElement("img");
    img.classList.add("tray-ornament");
    img.draggable = true;
    img.dataset.filename = filename;

    const paths = [
      `img/ornaments/${base}.jpg`,
      `img/ornaments/${base}.png`,
      `img/ornaments/${base}.JPG`,
      `img/ornaments/${base}.PNG`,
    ];

    let index = 0;
    img.src = paths[index];
    img.onerror = () => {
      index++;
      if (index < paths.length) img.src = paths[index];
    };

    tray.appendChild(img);
  });

  let draggedOrnament = null;

  tray.addEventListener("dragstart", (e) => {
    if (e.target.classList.contains("tray-ornament")) {
      e.dataTransfer.setData("type", "new");
      e.dataTransfer.setData("filename", e.target.dataset.filename);
    }
  });

  decorations.addEventListener("dragover", (e) => {
    e.preventDefault();
    decorations.classList.add("dragover");
  });

  decorations.addEventListener("dragleave", () => {
    decorations.classList.remove("dragover");
  });

  decorations.addEventListener("drop", (e) => {
    e.preventDefault();
    decorations.classList.remove("dragover");

    const rect = decorations.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    const type = e.dataTransfer.getData("type");

    if (type === "new") {
      const filename = e.dataTransfer.getData("filename");
      const newOrnament = document.createElement("img");
      newOrnament.src = `img/ornaments/${filename}`;
      newOrnament.classList.add("ornament");
      newOrnament.style.left = `${x}%`;
      newOrnament.style.top = `${y}%`;
      newOrnament.draggable = true;

      newOrnament.addEventListener("dragstart", (ev) => {
        draggedOrnament = ev.target;
        ev.dataTransfer.setData("type", "move");
      });

      decorations.appendChild(newOrnament);
      saveOrnaments();
    } else if (type === "move" && draggedOrnament) {
      draggedOrnament.style.left = `${x}%`;
      draggedOrnament.style.top = `${y}%`;
      draggedOrnament = null;
      saveOrnaments();
    }
  });

  decorations.addEventListener("dragstart", (e) => {
    if (e.target.classList.contains("ornament")) {
      draggedOrnament = e.target;
      e.dataTransfer.setData("type", "move");
    }
  });

  trash.addEventListener("dragover", (e) => {
    e.preventDefault();
    trash.classList.add("dragover");
  });

  trash.addEventListener("dragleave", () => {
    trash.classList.remove("dragover");
  });

  trash.addEventListener("drop", (e) => {
    e.preventDefault();
    trash.classList.remove("dragover");
    const type = e.dataTransfer.getData("type");

    if (type === "move" && draggedOrnament) {
      draggedOrnament.remove();
      draggedOrnament = null;
      saveOrnaments();
    }
  });

  const resetButton = document.getElementById("reset-tree");
  if (resetButton) {
    resetButton.addEventListener("click", () => {
      localStorage.removeItem("haxmasOrnaments");
      window.location.reload();
    });
  }

  star.addEventListener("click", changeStar);

  loadOrnaments(decorations);
});