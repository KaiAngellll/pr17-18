const SUBJECTS = [
    "fiction",
    "science",
    "history",
    "fantasy",
    "biography",
    "technology",
    "art",
    "philosophy"
];

export function randomItem(arr) {
    const index = Math.floor(Math.random() * arr.length);
    return arr[index];
}

export async function generateBooks(count = 10) {
    for (let attempt = 0; attempt < 5; attempt++) {
        try {
            const subject = randomItem(SUBJECTS);
            const url = `https://openlibrary.org/subjects/${subject}.json?limit=50`;
            const response = await fetch(url);
            
            if (!response.ok) continue;
            
            const data = await response.json();
            if (!Array.isArray(data.works)) continue;
            
            const filtered = data.works
                .filter(book => book.title && book.authors && book.authors.length > 0)
                .slice(0, count);
            
            if (filtered.length === 0) continue;
            
            return filtered.map(book => ({
                id: crypto.randomUUID(),
                title: book.title,
                author: book.authors.map(a => a.name).join(", "),
                genre: subject,
                year: book.first_publish_year || null,
                rating: (Math.random() * 2 + 3).toFixed(1)
            }));
        } catch (error) {
            console.warn("Ошибка при генерации книг:", error);
        }
    }
    throw new Error("Не удалось сгенерировать книги");
}