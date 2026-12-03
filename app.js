// learning-log 앱 로직
const addRecordForm = document.querySelector(".add-record form");
let records = JSON.parse(localStorage.getItem("records")) ?? [];

const listItems = document.querySelector(".list-items");
const dateInput = document.querySelector("#date");

render();
setDefaultDate();

addRecordForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const formData = new FormData(addRecordForm);
  const record = Object.fromEntries(formData);
  const updatedRecord = {
    id: Date.now(),
    ...record,
    duration: Number(record.duration),
  };
  records.push(updatedRecord);
  saveRecords();
  addRecordForm.reset();
  render();
  setDefaultDate();
});

listItems.addEventListener("click", (e) => {
  const action = e.target.dataset.action;
  const id = Number(e.target.dataset.id);
  if (action === "delete") {
    records = records.filter((record) => record.id !== id);
    saveRecords();
    render();
  }
});

function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}

function setDefaultDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const date = String(today.getDate()).padStart(2, "0");
  const formattedToday = `${year}-${month}-${date}`;
  dateInput.value = formattedToday;
}

function render() {
  listItems.replaceChildren(); // 자식요소 한꺼번에 지우기

  if (!records.length) {
    listItems.append(createEl("li", "", "기록이 존재하지 않습니다."));
  } else {
    const copied = [...records];
    copied.sort((a, b) => b.date.localeCompare(a.date));
    copied.forEach((record) => {
      const date = createEl("span", "", record.date);
      const category = createEl("span", "", record.category);

      const itemDateCategory = createEl("p", "item-date-category");
      itemDateCategory.append(date, category);

      const itemContent = createEl("div", "item-content");
      const itemTitle = createEl("p", "item-title", record.title);
      itemContent.append(itemDateCategory, itemTitle);

      const itemDuration = createEl(
        "div",
        "item-duration",
        record.duration + "분",
      );

      const itemMain = createEl("div", "item-main");
      itemMain.append(itemContent, itemDuration);

      const updateButton = createEl("button", "update", "수정");
      updateButton.dataset.action = "update";
      updateButton.dataset.id = record.id;
      const deleteButton = createEl("button", "delete", "삭제");
      deleteButton.dataset.action = "delete";
      deleteButton.dataset.id = record.id;

      const itemButtons = createEl("div", "item-buttons");
      itemButtons.append(updateButton, deleteButton);

      const item = createEl("li", "item");
      item.append(itemMain, itemButtons);

      listItems.append(item);
    });
  }
}

function saveRecords() {
  localStorage.setItem("records", JSON.stringify(records));
}
