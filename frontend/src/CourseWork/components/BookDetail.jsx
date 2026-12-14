import React from "react";

export default function BookDetail({ book, sectionTitle, currentUser, onBack, onToggleStatus, onEditBook, onDeleteBook }) {
  return (
    <section className="card book-detail-page">
      <button className="btn-secondary btn-back" onClick={onBack}>
        ← Назад в каталог
      </button>

      <div className="book-detail-layout">
        <img
          src={book.image_url}
          alt={book.title}
          className="book-detail-cover"
          onError={(e) => {
            e.currentTarget.src = "/images/default.jpg";
          }}
        />

        <div className="book-detail-info">
          <span className="badge">{sectionTitle || "Общий фонд"}</span>
          <h2>{book.title}</h2>
          <p className="book-detail-author">
            <strong>Автор:</strong> {book.author}
          </p>
          <p className={Number(book.is_available) === 1 ? "status-ok" : "status-busy"}>
            Статус: {Number(book.is_available) === 1 ? "В наличии в библиотеке" : "Выдана читателю"}
          </p>

          <div className="book-detail-desc">
            <h3>Описание книги</h3>
            <p>{book.description}</p>
          </div>

          {currentUser?.role === "user" && (
            Number(book.is_available) === 1 ? (
              <button className="btn-primary" onClick={() => onToggleStatus(book.id)}>
                Забронировать книгу
              </button>
            ) : book.reserved_by === currentUser.login ? (
              <button className="btn-secondary" onClick={() => onToggleStatus(book.id)}>
                Вернуть книгу
              </button>
            ) : null
          )}

          {currentUser?.role === "admin" && (
            <div className="admin-actions">
              <button className="btn-secondary" onClick={() => onEditBook(book)}>
                Редактировать
              </button>
              <button className="btn-danger" onClick={() => onDeleteBook(book.id)}>
                Удалить книгу
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}