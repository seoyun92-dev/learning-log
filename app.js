// learning-log 앱 로직
const addRecordForm = document.querySelector(".add-record form");
let records = JSON.parse(localStorage.getItem("records")) ?? [];
let editingId = null;
let selectedCategory = "전체";

const listItems = document.querySelector(".list-items");
const dateInput = document.querySelector("#date");
const addRecordButton = document.querySelector(".add-record-button");
const categoryList = document.querySelector(".categories");
const todayTotal = document.querySelector("#today-total");
const weekTotal = document.querySelector("#week-total");
const todayRange = document.querySelector("#today-range");
const weekRange = document.querySelector("#week-range");
const categoryBars = document.querySelector(".category-bars");
const validationNote = document.querySelector(".validation-note");

render();
setDefaultDate();

addRecordForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const formData = new FormData(addRecordForm);
  const formRecord = Object.fromEntries(formData);
  formRecord.duration = Number(formRecord.duration);

  const error = inputValidation(formRecord);
  validationNote.textContent = error;

  if (error) return;

  if (!editingId) {
    records.push({ id: Date.now(), ...formRecord });
  } else {
    records = records.map((record) => {
      if (record.id === editingId) {
        return { ...record, ...formRecord };
      }
      return record;
    });
    editingId = null;
    addRecordButton.textContent = "기록 추가";
  }
  saveRecords();
  addRecordForm.reset();
  render();
  setDefaultDate();
});

listItems.addEventListener("click", (e) => {
  const action = e.target.dataset.action;
  const id = Number(e.target.dataset.id);
  if (action === "delete") {
    if (id === editingId) {
      editingId = null;
      addRecordButton.textContent = "기록 추가";
      validationNote.textContent = "";
      addRecordForm.reset();
      setDefaultDate();
    }
    records = records.filter((record) => record.id !== id);
    saveRecords();
    render();
  } else if (action === "update") {
    const findRecord = records.find((record) => record.id === id);
    addRecordForm.elements.date.value = findRecord.date;
    addRecordForm.elements.title.value = findRecord.title;
    addRecordForm.elements.category.value = findRecord.category;
    addRecordForm.elements.duration.value = findRecord.duration;
    editingId = id;
    addRecordButton.textContent = "수정 완료";
    validationNote.textContent = "";
  }
});

categoryList.addEventListener("click", (e) => {
  const category = e.target.dataset.category;
  if (!category) return;
  selectedCategory = category;
  render();
});

function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}

function setDefaultDate() {
  dateInput.value = formatDate(new Date());
}

function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function render() {
  if (
    selectedCategory !== "전체" &&
    !getCategories(records).includes(selectedCategory)
  ) {
    selectedCategory = "전체";
  }

  const visibleRecords = getVisibleRecords();
  renderTotals(visibleRecords);
  renderList(visibleRecords);
  renderCategories();
  renderCategoryBars(visibleRecords);
}

function saveRecords() {
  localStorage.setItem("records", JSON.stringify(records));
}

function getCategories(list) {
  const categories = new Set(list.map((record) => record.category));
  return [...categories];
}

function renderCategories() {
  categoryList.replaceChildren(); // 자식요소 한꺼번에 지우기

  const categories = getCategories(records);
  addCategoryChip("전체");
  categories.forEach((category) => {
    addCategoryChip(category);
  });
}

function addCategoryChip(name) {
  const chip = createEl("button", "category-chip", name);
  chip.ariaPressed = selectedCategory === name;
  chip.dataset.category = name;
  categoryList.append(chip);
}

function getVisibleRecords() {
  return selectedCategory === "전체"
    ? records
    : records.filter((record) => record.category === selectedCategory);
}

function getTotalDuration(list) {
  return list.reduce((sum, record) => sum + record.duration, 0);
}

function renderList(list) {
  listItems.replaceChildren(); // 자식요소 한꺼번에 지우기

  if (!list.length) {
    listItems.append(createEl("li", "", "기록이 존재하지 않습니다."));
  } else {
    const copied = [...list];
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

function renderTotals(list) {
  const today = formatDate(new Date());
  const todayRecords = list.filter((record) => record.date === today);
  todayTotal.textContent = getTotalDuration(todayRecords);

  const monday = formatDate(getMonday(new Date()));
  const weekRecords = list.filter(
    (record) => record.date >= monday && record.date <= today,
  );
  weekTotal.textContent = getTotalDuration(weekRecords);
  todayRange.textContent = today;
  weekRange.textContent = `${monday} ~ ${today}`;
}

function getMonday(date) {
  const daysAgo = date.getDay() === 0 ? 6 : date.getDay() - 1;
  const monday = new Date(date); // 원본을 안 건드리게 복사
  monday.setDate(monday.getDate() - daysAgo);
  return monday;
}

function getCategoryTotals(list) {
  return getCategories(list).map((category) => {
    const categoryRecords = list.filter(
      (record) => record.category === category,
    );
    const categoryTotal = getTotalDuration(categoryRecords);
    return { category, total: categoryTotal };
  });
}

function renderCategoryBars(list) {
  categoryBars.replaceChildren(); // 자식요소 한꺼번에 지우기
  const categoryTotals = getCategoryTotals(list);
  const maxTotal = Math.max(
    ...categoryTotals.map((categoryTotal) => categoryTotal.total),
  );

  categoryTotals.forEach((categoryTotal) => {
    const categoryBar = createEl("li", "category-bar");
    const categoryTitle = createEl("span", "", categoryTotal.category);
    const track = createEl("span", "track");
    const fill = createEl("span", "fill");
    fill.style.width = (categoryTotal.total / maxTotal) * 100 + "%";
    track.append(fill);
    const value = createEl("span", "value", categoryTotal.total + "분");
    categoryBar.append(categoryTitle, track, value);
    categoryBars.append(categoryBar);
  });
}

function inputValidation(record) {
  if (!record.date) return "날짜를 선택해 주세요.";
  if (record.date > formatDate(new Date()))
    return "오늘까지의 날짜만 선택할 수 있어요.";
  if (record.title.trim() === "") return "공부한 내용을 입력해 주세요.";
  if (record.duration < 1 || !Number.isInteger(record.duration))
    return "공부 시간은 1분 이상의 정수로 입력해 주세요.";
  return "";
}
