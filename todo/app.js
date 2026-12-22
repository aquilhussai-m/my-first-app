// पेज की चीज़ों को पकड़ना
const form = document.getElementById('form');
const input = document.getElementById('input');
const list = document.getElementById('list');
const count = document.getElementById('count');

// पहले से सेव किए काम फ़ोन/ब्राउज़र से निकालना
let tasks = JSON.parse(localStorage.getItem('tasks') || '[]');

// कामों को सेव करना, ताकि पेज बंद होने पर भी रहें
function save() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

// सूची को स्क्रीन पर दिखाना
function show() {
  list.innerHTML = '';

  tasks.forEach((task, index) => {
    const li = document.createElement('li');
    if (task.done) li.className = 'done';

    // टिक लगाने वाला बॉक्स
    const check = document.createElement('input');
    check.type = 'checkbox';
    check.checked = task.done;
    check.onchange = () => {
      task.done = check.checked;
      save();
      show();
    };

    const text = document.createElement('span');
    text.textContent = task.text;

    // काम हटाने वाला बटन
    const remove = document.createElement('button');
    remove.textContent = 'हटाएँ';
    remove.onclick = () => {
      tasks.splice(index, 1);
      save();
      show();
    };

    li.append(check, text, remove);
    list.append(li);
  });

  const left = tasks.filter((task) => !task.done).length;
  count.textContent = tasks.length ? `बाकी काम: ${left}` : 'अभी कोई काम नहीं है।';
}

// "जोड़ें" दबाने पर
form.onsubmit = (event) => {
  event.preventDefault(); // पेज को रीलोड होने से रोकना
  const value = input.value.trim();
  if (!value) return;
  tasks.push({ text: value, done: false });
  input.value = '';
  save();
  show();
};

show();
