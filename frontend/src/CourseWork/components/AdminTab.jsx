import React, { useState } from "react";

export default function AdminTab({
  currentUser,
  users,
  handleDeleteUser,
  books,
  handleToggleBookStatus,
  onOpenBook,
  loginInput,
  setLoginInput,
  passwordInput,
  setPasswordInput,
  authError,
  setAuthError,
  handleLogin,
  handleRegister,
  handleLogout,
  sections,
  editingBookId,
  bookTitle,
  setBookTitle,
  bookAuthor,
  setBookAuthor,
  bookDesc,
  setBookDesc,
  bookImage,
  setBookImage,
  bookSectionId,
  setBookSectionId,
  bookAvailable,
  setBookAvailable,
  handleSaveBook,
  cancelEditBook,
  newsTitle,
  setNewsTitle,
  newsContent,
  setNewsContent,
  handleAddNews,
}) {
  const [isRegisterMode, setIsRegisterMode] = useState(false);

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function () {
      if (typeof reader.result === "string") {
        setBookImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  if (!currentUser) {
    return (
      <section className="card auth-page">
        <h2>{isRegisterMode ? "Регистрация читателя" : "Вход в систему"}</h2>
        {!isRegisterMode && (
          <p className="hint">
            Тестовые данные: admin / 1234 (администратор) или reader / 1234 (читатель)
          </p>
        )}
        <form onSubmit={isRegisterMode ? handleRegister : handleLogin} className="auth-form">
          <input
            type="text"
            placeholder="Логин"
            value={loginInput}
            onChange={(e) => setLoginInput(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Пароль"
            value={passwordInput}
            onChange={(e) => setPasswordInput(e.target.value)}
            required
          />
          {authError && <p className="error-text">{authError}</p>}
          <button type="submit" className="btn-primary" style={{ width: "100%" }}>
            {isRegisterMode ? "Зарегистрироваться" : "Войти в личный кабинет"}
          </button>
        </form>

        <button
          type="button"
          className="btn-secondary"
          style={{ marginTop: "12px", width: "100%" }}
          onClick={() => {
            setIsRegisterMode(!isRegisterMode);
            if (setAuthError) setAuthError("");
          }}
        >
          {isRegisterMode ? "Уже есть аккаунт? Войти" : "Нет аккаунта? Зарегистрироваться"}
        </button>
      </section>
    );
  }

  const myBooks = books.filter(
    (b) => Number(b.is_available) === 0 && b.reserved_by === currentUser.login
  );

  return (
    <div className="cabinet-wrapper">
      <section className="card">
        <h2>Профиль пользователя</h2>
        <div className="user-info">
          <p>Вы вошли как: <strong>{currentUser.login}</strong></p>
          <p>Роль: <span className="badge">{currentUser.role === "admin" ? "Администратор" : "Читатель"}</span></p>
          <button onClick={handleLogout} className="btn-secondary">Выйти из аккаунта</button>
        </div>
      </section>

      {currentUser.role === "user" && (
        <section className="card">
          <h2>Мои забронированные книги ({myBooks.length})</h2>
          {myBooks.length === 0 ? (
            <p className="hint">У вас пока нет забронированных книг. Вы можете выбрать их в каталоге.</p>
          ) : (
            <div className="reserved-list">
              {myBooks.map((book) => (
                <div key={book.id} className="reserved-item">
                  <img
                    src={book.image_url}
                    alt={book.title}
                    className="reserved-cover clickable"
                    onClick={() => onOpenBook(book.id)}
                    onError={(e) => {
                      e.currentTarget.src = "/images/default.jpg";
                    }}
                  />
                  <div className="reserved-info">
                    <h3 className="clickable" onClick={() => onOpenBook(book.id)}>
                      {book.title}
                    </h3>
                    <p className="book-author">{book.author}</p>
                    <p className="status-busy">На руках (забронировано вами)</p>
                  </div>
                  <div className="reserved-actions">
                    <button className="btn-outline" onClick={() => onOpenBook(book.id)}>
                      Открыть
                    </button>
                    <button className="btn-primary" onClick={() => handleToggleBookStatus(book.id)}>
                      Вернуть книгу
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {currentUser.role === "admin" && (
        <>
          <section className="card">
            <h2>{editingBookId ? "Редактировать книгу" : "Добавить новую книгу в фонд"}</h2>
            <form onSubmit={handleSaveBook} className="admin-form">
              <div className="form-row">
                <input
                  type="text"
                  placeholder="Название книги"
                  value={bookTitle}
                  onChange={(e) => setBookTitle(e.target.value)}
                  required
                />
                <input
                  type="text"
                  placeholder="Автор"
                  value={bookAuthor}
                  onChange={(e) => setBookAuthor(e.target.value)}
                  required
                />
              </div>

              <div className="form-row">
                <select value={bookSectionId} onChange={(e) => setBookSectionId(e.target.value)}>
                  {sections.map((s) => (
                    <option key={s.id} value={s.id}>{s.title}</option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="Путь к картинке (например: /images/book.jpg)"
                  value={bookImage}
                  onChange={(e) => setBookImage(e.target.value)}
                />
              </div>

              <div className="file-upload-box">
                <label className="file-label">
                  Или загрузите файл обложки с компьютера:
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                  />
                </label>
                {bookImage && (
                  <img
                    src={bookImage}
                    alt="Предпросмотр обложки"
                    className="upload-preview"
                    onError={(e) => {
                      e.currentTarget.src = "/images/default.jpg";
                    }}
                  />
                )}
              </div>

              <textarea
                placeholder="Краткое описание книги"
                value={bookDesc}
                onChange={(e) => setBookDesc(e.target.value)}
                required
              />
              {editingBookId && (
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={Number(bookAvailable) === 1}
                    onChange={(e) => setBookAvailable(e.target.checked ? 1 : 0)}
                  />
                  Книга в наличии
                </label>
              )}
              <div className="form-actions">
                <button type="submit" className="btn-primary">
                  {editingBookId ? "Сохранить изменения" : "Добавить книгу"}
                </button>
                {editingBookId && (
                  <button type="button" onClick={cancelEditBook} className="btn-secondary">
                    Отмена
                  </button>
                )}
              </div>
            </form>
          </section>

          <section className="card">
            <h2>Опубликовать новость библиотеки</h2>
            <form onSubmit={handleAddNews} className="news-form">
              <input
                type="text"
                placeholder="Заголовок новости"
                value={newsTitle}
                onChange={(e) => setNewsTitle(e.target.value)}
                required
              />
              <textarea
                placeholder="Текст объявления..."
                value={newsContent}
                onChange={(e) => setNewsContent(e.target.value)}
                required
              />
              <button type="submit" className="btn-primary">Опубликовать новость</button>
            </form>
          </section>

          <section className="card">
            <h2>Пользователи системы ({users.length})</h2>
            <div className="users-list">
              {users.map((u) => (
                <div key={u.id} className="user-row">
                  <div className="user-row-info">
                    <strong>{u.login}</strong>
                    <span className="badge">
                      {u.role === "admin" ? "Администратор" : "Читатель"}
                    </span>
                  </div>
                  {u.role !== "admin" && (
                    <button
                      type="button"
                      className="btn-danger btn-small"
                      onClick={() => handleDeleteUser(u.id, u.login)}
                    >
                      Удалить
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}