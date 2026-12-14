import React from "react";

export default function NewsDetail({ newsItem, currentUser, onBack, onDeleteNews }) {
  return (
    <section className="card news-detail-page">
      <button className="btn-secondary btn-back" onClick={onBack}>
        ← Назад в каталог
      </button>

      <div className="news-detail-body">
        <small className="news-date">Дата публикации: {newsItem.created_at}</small>
        <h2>{newsItem.title}</h2>
        <p className="news-detail-text">{newsItem.content}</p>

        {currentUser?.role === "admin" && (
          <div className="admin-actions">
            <button
              className="btn-danger"
              onClick={() => onDeleteNews(newsItem.id)}
            >
              Удалить новость
            </button>
          </div>
        )}
      </div>
    </section>
  );
}