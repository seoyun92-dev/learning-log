// learning-log 앱 로직
const addRecordForm = document.querySelector(".add-record form");
const records = JSON.parse(localStorage.getItem("records")) ?? [];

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
  localStorage.setItem("records", JSON.stringify(records));
});
