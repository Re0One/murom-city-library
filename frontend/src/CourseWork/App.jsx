import React, { useState, useEffect } from "react";
import "./styles.css";
import Header from "./components/Header.jsx";
import BookCard from "./components/BookCard.jsx";
import BookDetail from "./components/BookDetail.jsx";
import NewsDetail from "./components/NewsDetail.jsx";
import AboutTab from "./components/AboutTab.jsx";
import AdminTab from "./components/AdminTab.jsx";

const API_URL = "http://localhost:8080/api/library.php";

export default function App() {
  const [sections, setSections] = useState([]);
  const [books, setBooks] = useState([]);
  const [news, setNews] = useState([]);
  const [users, setUsers] = useState([]);

  const [activeTab, setActiveTab] = useState("catalog");
  const [selectedSection, setSelectedSection] = useState(0);
  const [selectedBookId, setSelectedBookId] = useState(null);
  const [selectedNewsId, setSelectedNewsId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [darkTheme, setDarkTheme] = useState(false);

  const [currentUser, setCurrentUser] = useState(null);
  const [loginInput, setLoginInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [authError, setAuthError] = useState("");

  const [editingBookId, setEditingBookId] = useState(null);
  const [bookTitle, setBookTitle] = useState("");
  const [bookAuthor, setBookAuthor] = useState("");
  const [bookDesc, setBookDesc] = useState("");
  const [bookImage, setBookImage] = useState("");
  const [bookSectionId, setBookSectionId] = useState(1);
  const [bookAvailable, setBookAvailable] = useState(1);

  const [newsTitle, setNewsTitle] = useState("");
  const [newsContent, setNewsContent] = useState("");

  async function loadLibraryData() {
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      if (data.ok) {
        setSections(data.sections);
        setBooks(data.books);
        setNews(data.news);
        setUsers(data.users || []);
      }
    } catch (error) {
      console.error("Ошибка при загрузке данных из БД:", error);
    }
  }

  useEffect(() => {
    loadLibraryData();
  }, []);

  async function handleLogin(e) {
    e.preventDefault();
    setAuthError("");

    try {
      const response = await fetch(`${API_URL}?action=login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ login: loginInput, password: passwordInput }),
      });
      const data = await response.json();

      if (data.ok) {
        setCurrentUser(data.user);
        setLoginInput("");
        setPasswordInput("");
        loadLibraryData();
      } else {
        setAuthError(data.error || "Ошибка входа");
      }
    } catch (error) {
      setAuthError("Нет связи с сервером");
    }
  }

  async function handleRegister(e) {
    e.preventDefault();
    setAuthError("");

    try {
      const response = await fetch(`${API_URL}?action=register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ login: loginInput, password: passwordInput }),
      });
      const data = await response.json();

      if (data.ok) {
        setCurrentUser(data.user);
        setLoginInput("");
        setPasswordInput("");
        loadLibraryData();
      } else {
        setAuthError(data.error || "Ошибка регистрации");
      }
    } catch (error) {
      setAuthError("Нет связи с сервером");
    }
  }

  function handleLogout() {
    setCurrentUser(null);
    cancelEditBook();
  }

  async function handleDeleteUser(id, login) {
    if (!window.confirm(`Удалить читателя "${login}"? Его забронированные книги вернутся в каталог.`)) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}?action=delete_user&id=${id}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (data.ok) {
        loadLibraryData();
      } else {
        alert(data.error || "Ошибка при удалении пользователя");
      }
    } catch (error) {
      alert("Ошибка подключения к серверу");
    }
  }

  async function handleSaveBook(e) {
    e.preventDefault();

    const isEdit = editingBookId !== null;
    const url = isEdit ? `${API_URL}?action=edit_book` : `${API_URL}?action=add_book`;
    const method = isEdit ? "PUT" : "POST";

    const payload = {
      id: editingBookId,
      title: bookTitle,
      author: bookAuthor,
      description: bookDesc,
      image_url: bookImage,
      section_id: Number(bookSectionId),
      is_available: Number(bookAvailable),
    };

    try {
      const response = await fetch(url, {
        method: method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();

      if (data.ok) {
        cancelEditBook();
        loadLibraryData();
        setActiveTab("catalog");
      } else {
        alert(data.error || "Ошибка сохранения");
      }
    } catch (error) {
      alert("Ошибка подключения к серверу");
    }
  }

  function startEditBook(book) {
    setEditingBookId(book.id);
    setBookTitle(book.title);
    setBookAuthor(book.author);
    setBookDesc(book.description);
    setBookImage(book.image_url);
    setBookSectionId(book.section_id);
    setBookAvailable(book.is_available);
    setSelectedBookId(null);
    setSelectedNewsId(null);
    setActiveTab("cabinet");
  }

  function cancelEditBook() {
    setEditingBookId(null);
    setBookTitle("");
    setBookAuthor("");
    setBookDesc("");
    setBookImage("");
    setBookSectionId(sections[0]?.id || 1);
    setBookAvailable(1);
  }

  async function handleDeleteBook(id) {
    if (!window.confirm("Удалить эту книгу из каталога?")) return;

    try {
      const response = await fetch(`${API_URL}?action=delete_book&id=${id}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (data.ok) {
        if (Number(selectedBookId) === Number(id)) {
          setSelectedBookId(null);
        }
        loadLibraryData();
      }
    } catch (error) {
      alert("Ошибка при удалении книги");
    }
  }

  async function handleToggleBookStatus(id) {
    if (!currentUser) return;
    try {
      const response = await fetch(`${API_URL}?action=toggle_book`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, user_login: currentUser.login }),
      });
      const data = await response.json();
      if (data.ok) {
        loadLibraryData();
      } else {
        alert(data.error || "Ошибка");
      }
    } catch (error) {
      alert("Ошибка при изменении статуса книги");
    }
  }

  function handleOpenBookFromCabinet(bookId) {
    setSelectedBookId(bookId);
    setSelectedNewsId(null);
    setActiveTab("catalog");
  }

  function handleOpenNews(newsId) {
    setSelectedNewsId(newsId);
    setSelectedBookId(null);
    setActiveTab("catalog");
  }

  async function handleAddNews(e) {
    e.preventDefault();
    try {
      const response = await fetch(`${API_URL}?action=add_news`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newsTitle, content: newsContent }),
      });
      const data = await response.json();
      if (data.ok) {
        setNewsTitle("");
        setNewsContent("");
        loadLibraryData();
        setActiveTab("catalog");
      }
    } catch (error) {
      alert("Ошибка при добавлении новости");
    }
  }

  async function handleDeleteNews(id) {
    if (!window.confirm("Удалить эту новость?")) return;
    try {
      const response = await fetch(`${API_URL}?action=delete_news&id=${id}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (data.ok) {
        if (Number(selectedNewsId) === Number(id)) {
          setSelectedNewsId(null);
        }
        loadLibraryData();
      }
    } catch (error) {
      alert("Ошибка при удалении новости");
    }
  }

  const filteredBooks = books.filter((book) => {
    const matchesSection = selectedSection === 0 || Number(book.section_id) === Number(selectedSection);
    const matchesSearch =
      book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.author.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSection && matchesSearch;
  });

  const selectedBook = books.find((b) => Number(b.id) === Number(selectedBookId));
  const selectedBookSection = selectedBook
    ? sections.find((s) => Number(s.id) === Number(selectedBook.section_id))
    : null;
  const selectedNewsItem = news.find((n) => Number(n.id) === Number(selectedNewsId));

  return (
    <div className={darkTheme ? "app-container dark-theme" : "app-container"}>
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        setSelectedBookId={setSelectedBookId}
        setSelectedNewsId={setSelectedNewsId}
        darkTheme={darkTheme}
        setDarkTheme={setDarkTheme}
        currentUser={currentUser}
      />

      <div className="main-layout">
        <aside className="sidebar-left">
          <div className="card">
            <h2>Разделы фонда</h2>
            <ul className="section-list">
              <li
                className={selectedSection === 0 && !selectedNewsItem && !selectedBook ? "active" : ""}
                onClick={() => {
                  setSelectedSection(0);
                  setSelectedBookId(null);
                  setSelectedNewsId(null);
                  setActiveTab("catalog");
                }}
              >
                Все книги ({books.length})
              </li>
              {sections.map((sec) => (
                <li
                  key={sec.id}
                  className={selectedSection === sec.id && !selectedNewsItem && !selectedBook ? "active" : ""}
                  onClick={() => {
                    setSelectedSection(sec.id);
                    setSelectedBookId(null);
                    setSelectedNewsId(null);
                    setActiveTab("catalog");
                  }}
                >
                  <strong>{sec.title}</strong>
                  <small>{sec.description}</small>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <main className="content-center">
          {activeTab === "about" && (
            <AboutTab booksCount={books.length} sectionsCount={sections.length} />
          )}

          {activeTab === "cabinet" && (
            <AdminTab
              currentUser={currentUser}
              users={users}
              handleDeleteUser={handleDeleteUser}
              books={books}
              handleToggleBookStatus={handleToggleBookStatus}
              onOpenBook={handleOpenBookFromCabinet}
              loginInput={loginInput}
              setLoginInput={setLoginInput}
              passwordInput={passwordInput}
              setPasswordInput={setPasswordInput}
              authError={authError}
              setAuthError={setAuthError}
              handleLogin={handleLogin}
              handleRegister={handleRegister}
              handleLogout={handleLogout}
              sections={sections}
              editingBookId={editingBookId}
              bookTitle={bookTitle}
              setBookTitle={setBookTitle}
              bookAuthor={bookAuthor}
              setBookAuthor={setBookAuthor}
              bookDesc={bookDesc}
              setBookDesc={setBookDesc}
              bookImage={bookImage}
              setBookImage={setBookImage}
              bookSectionId={bookSectionId}
              setBookSectionId={setBookSectionId}
              bookAvailable={bookAvailable}
              setBookAvailable={setBookAvailable}
              handleSaveBook={handleSaveBook}
              cancelEditBook={cancelEditBook}
              newsTitle={newsTitle}
              setNewsTitle={setNewsTitle}
              newsContent={newsContent}
              setNewsContent={setNewsContent}
              handleAddNews={handleAddNews}
            />
          )}

          {activeTab === "catalog" && (
            selectedNewsItem ? (
              <NewsDetail
                newsItem={selectedNewsItem}
                currentUser={currentUser}
                onBack={() => setSelectedNewsId(null)}
                onDeleteNews={handleDeleteNews}
              />
            ) : selectedBook ? (
              <BookDetail
                book={selectedBook}
                sectionTitle={selectedBookSection?.title}
                currentUser={currentUser}
                onBack={() => setSelectedBookId(null)}
                onToggleStatus={handleToggleBookStatus}
                onEditBook={startEditBook}
                onDeleteBook={handleDeleteBook}
              />
            ) : (
              <section className="card">
                <div className="catalog-header">
                  <h2>Каталог книг</h2>
                  <input
                    type="text"
                    className="search-input"
                    placeholder="Поиск по названию или автору..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                {filteredBooks.length === 0 ? (
                  <p className="empty-text">Книги не найдены.</p>
                ) : (
                  <div className="books-grid">
                    {filteredBooks.map((book) => (
                      <BookCard
                        key={book.id}
                        book={book}
                        currentUser={currentUser}
                        onSelectBook={setSelectedBookId}
                        onToggleStatus={handleToggleBookStatus}
                        onEditBook={startEditBook}
                        onDeleteBook={handleDeleteBook}
                      />
                    ))}
                  </div>
                )}
              </section>
            )
          )}
        </main>

        <aside className="sidebar-right">
          <div className="card">
            <h2>Новости библиотеки</h2>
            <div className="news-list">
              {news.map((item) => (
                <article
                  key={item.id}
                  className={Number(selectedNewsId) === Number(item.id) ? "news-item clickable active-news" : "news-item clickable"}
                  onClick={() => handleOpenNews(item.id)}
                >
                  <small className="news-date">{item.created_at}</small>
                  <h3>{item.title}</h3>
                  <p>{item.content}</p>
                  {currentUser?.role === "admin" && (
                    <button
                      className="btn-danger btn-small"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteNews(item.id);
                      }}
                    >
                      Удалить новость
                    </button>
                  )}
                </article>
              ))}
            </div>
          </div>
        </aside>
      </div>

      <footer className="site-footer">
        <p>© 2026 Курсовой проект «Сайт городской библиотеки». Выполнил: Евсеев Н.В., гр. ПИн-124</p>
      </footer>
    </div>
  );
}