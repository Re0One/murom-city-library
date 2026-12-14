import React from "react";

export default function BookCard({ book, currentUser, onSelectBook, onToggleStatus, onEditBook, onDeleteBook }) {
  return (
    <div className="book-card">
      <img
        src={book.image_url}
        alt={book.title}
        className="book-cover clickable"
        onClick={() => onSelectBook(book.id)}
        onError={(e) => {
          e.currentTarget.src = "/images/default.jpg";
        }}
      />
      <div className="book-details">
        <h3 className="clickable" onClick={() => onSelectBook(book.id)}>
          {book.title}
        </h3>
        <p className="book-author">{book.author}</p>
        <p className="book-desc">{book.description}</p>
        <p className={Number(book.is_available) === 1 ? "status-ok" : "status-busy"}>
          {Number(book.is_available) === 1 ? "В наличии" : "Нет в наличии"}
        </p>

        <button className="btn-outline" onClick={() => onSelectBook(book.id)}>
          Подробнее
        </button>

        {currentUser?.role === "user" && (
          Number(book.is_available) === 1 ? (
            <button className="btn-primary" onClick={() => onToggleStatus(book.id)}>
              Забронировать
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
              Удалить
            </button>
          </div>
        )}
      </div>
    </div>
  );
}