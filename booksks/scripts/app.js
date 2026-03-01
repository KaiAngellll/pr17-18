import { generateBooks } from './bookGenerator.js';

let books = [];

const tableBody = document.getElementById('table-body');
const countEl = document.getElementById('count');
const searchInput = document.getElementById('search');
const form = document.getElementById('book-form');

// Загрузка книг
async function loadBooks() {
    try {
        books = await generateBooks();
        render();
    } catch (error) {
        console.error("Ошибка загрузки книг:", error);
        alert("Не удалось загрузить книги. Попробуйте снова.");
    }
}

// Отрисовка таблицы
function render() {
    const searchTerm = searchInput.value.trim().toLowerCase();
    const filtered = books.filter(book =>
        book.title.toLowerCase().includes(searchTerm) ||
        book.author.toLowerCase().includes(searchTerm)
    );

    tableBody.innerHTML = '';
    filtered.forEach(book => {
        const tr = document.createElement('tr');
        tr.dataset.id = book.id;
        tr.innerHTML = `
            <td>${book.title}</td>
            <td>${book.author}</td>
            <td>${book.genre || ''}</td>
            <td>${book.year || ''}</td>
            <td>${book.rating || ''}</td>
            <td>
                <button class="edit">Редактировать</button>
                <button class="delete">Удалить</button>
            </td>
        `;
        tableBody.appendChild(tr);
    });
    countEl.textContent = filtered.length;
}

// Делегирование событий на кнопки удаления/редактирования
tableBody.addEventListener('click', (e) => {
    const tr = e.target.closest('tr');
    if (!tr) return;
    const id = tr.dataset.id;
    
    if (e.target.classList.contains('delete')) {
        if (confirm("Удалить книгу?")) {
            books = books.filter(book => book.id !== id);
            render();
        }
    } else if (e.target.classList.contains('edit')) {
        const book = books.find(b => b.id === id);
        if (book) fillForm(book);
    }
});

// Заполнение формы
function fillForm(book) {
    form.querySelector('[name="id"]').value = book.id;
    form.querySelector('[name="title"]').value = book.title || '';
    form.querySelector('[name="author"]').value = book.author || '';
    form.querySelector('[name="genre"]').value = book.genre || '';
    form.querySelector('[name="year"]').value = book.year || '';
    form.querySelector('[name="rating"]').value = book.rating || '';
}

// Обработка отправки формы
form.addEventListener('submit', (e) => {
    e.preventDefault();
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);
    
    const bookData = {
        id: data.id,
        title: data.title.trim(),
        author: data.author.trim(),
        genre: data.genre.trim() || null,
        year: data.year ? Number(data.year) : null,
        rating: data.rating ? Number(data.rating) : null
    };
    
    if (bookData.id) {
        const index = books.findIndex(b => b.id === bookData.id);
        if (index !== -1) Object.assign(books[index], bookData);
    } else {
        bookData.id = crypto.randomUUID();
        books.push(bookData);
    }
    
    form.reset();
    form.querySelector('[name="id"]').value = '';
    render();
});

// Поиск в реальном времени
searchInput.addEventListener('input', render);

// Экспорт в JSON
document.getElementById('export').addEventListener('click', () => {
    const json = JSON.stringify(books, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'books.json';
    a.click();
    URL.revokeObjectURL(url);
});

// Кнопка перезагрузки
document.getElementById('reload').addEventListener('click', loadBooks);

// Загрузка при старте
loadBooks();