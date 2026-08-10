const BOOKS_API = window.APP_CONFIG?.API_BASE_URL || "http://127.0.0.1:8000";

async function loadBooks() {
    const list = document.getElementById("books-list");

    if (!list) {
        return;
    }

    try {
        const response = await fetch(`${BOOKS_API}/books/`);

        if (!response.ok) {
            throw new Error("Unable to load books.");
        }

        const books = await response.json();

        list.innerHTML = "";

        if (!Array.isArray(books) || books.length === 0) {
            list.innerHTML = `
                <p>No books available yet.</p>
            `;
            return;
        }

        books.forEach(book => {
            const cover = book.cover
                ? `${BOOKS_API}${book.cover.startsWith("/") ? book.cover : `/uploads/books/covers/${book.cover}`}`
                : "";

            const pdf = book.pdf
                ? `${BOOKS_API}${book.pdf.startsWith("/") ? book.pdf : `/uploads/books/files/${book.pdf}`}`
                : "";

            const card = document.createElement("article");
            card.className = "book-card";

            card.innerHTML = `
                ${
                    cover
                    ? `
                        <figure class="book-cover">
                            <img
                                src="${cover}"
                                alt="${book.title || "Book cover"}"
                                loading="lazy"
                            >
                        </figure>
                    `
                    : ""
                }

                <div class="book-content">

                    <h3 class="book-title">
                        ${book.title || "Untitled Book"}
                    </h3>

                    <p class="book-author">
                        ${book.author || "Unknown Author"}
                    </p>

                    <p class="book-category">
                        ${book.category || ""}
                    </p>

                    <p class="book-description">
                        ${book.description || ""}
                    </p>

                    <p class="book-status">
                        ${book.reading_status || "Wishlist"}
                    </p>

                    <div class="book-actions">

                        ${
                            pdf
                            ? `
                                <a
                                    href="${pdf}"
                                    target="_blank"
                                    rel="noopener"
                                    class="book-btn"
                                >
                                    Read / Download
                                </a>
                            `
                            : ""
                        }

                        ${
                            book.purchase_url
                            ? `
                                <a
                                    href="${book.purchase_url}"
                                    target="_blank"
                                    rel="noopener"
                                    class="book-btn"
                                >
                                    Purchase
                                </a>
                            `
                            : ""
                        }

                    </div>

                </div>
            `;

            list.appendChild(card);
        });

        console.log("Books loaded successfully:", books);

    } catch (error) {
        console.error("Books loading error:", error);

        list.innerHTML = `
            <p>
                Unable to load books.
            </p>
        `;
    }
}

document.addEventListener("DOMContentLoaded", loadBooks);
