import { useCallback, useEffect, useState } from "react";
import axios from "axios";

export default function App() {
  const [status, setStatus] = useState({ state: "loading" });
  const [notes, setNotes] = useState([]);
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);

  const loadStatus = useCallback(async () => {
    try {
      const { data } = await axios.get("/api/ping.php");
      setStatus({ state: "ok", data });
    } catch (error) {
      setStatus({
        state: "error",
        message: error.message || "Не удалось связаться с PHP API",
      });
    }
  }, []);

  const loadNotes = useCallback(async () => {
    const { data } = await axios.get("/api/notes.php");
    setNotes(data.notes || []);
  }, []);

  useEffect(() => {
    loadStatus();
    loadNotes().catch(() => setNotes([]));
  }, [loadStatus, loadNotes]);

  async function addNote(event) {
    event.preventDefault();
    const value = text.trim();
    if (!value) return;
    setSaving(true);
    try {
      await axios.post("/api/notes.php", { text: value });
      setText("");
      await loadNotes();
    } finally {
      setSaving(false);
    }
  }

  async function removeNote(id) {
    await axios.delete("/api/notes.php", { params: { id } });
    await loadNotes();
  }

  return (
    <main className="page">
      <header className="hero">
        <p className="eyebrow">МИВлГУ · веб-разработка</p>
        <h1>PHP + React</h1>
        <p className="lead">
          React работает на порту 5173, PHP API — на порту 8080. Vite проксирует{" "}
          <code>/api</code> внутрь контейнера.
        </p>
      </header>

      <section className="card">
        <h2>Связь с PHP</h2>
        {status.state === "loading" && <p>Проверяю API…</p>}
        {status.state === "error" && (
          <p className="error">Ошибка: {status.message}</p>
        )}
        {status.state === "ok" && (
          <dl className="meta">
            <div>
              <dt>Сообщение</dt>
              <dd>{status.data.message}</dd>
            </div>
            <div>
              <dt>PHP</dt>
              <dd>{status.data.php}</dd>
            </div>
            <div>
              <dt>Время сервера</dt>
              <dd>{status.data.time}</dd>
            </div>
          </dl>
        )}
      </section>

      <section className="card">
        <h2>Заметки (SQLite)</h2>
        <form className="row" onSubmit={addNote}>
          <input
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Текст заметки"
            maxLength={500}
          />
          <button type="submit" disabled={saving}>
            {saving ? "Сохраняю…" : "Добавить"}
          </button>
        </form>
        <p className="muted">
          Таблицы и SQL:{" "}
          <a href="http://localhost:8080/db.php">клиент базы</a> (как phpMyAdmin).
          Доступы в <code>backend/config.php</code>.
        </p>
        {notes.length === 0 ? (
          <p className="muted">Пока нет заметок — это нормально для первого запуска.</p>
        ) : (
          <ul className="notes">
            {notes.map((note) => (
              <li key={note.id}>
                <span>{note.text}</span>
                <button type="button" className="ghost" onClick={() => removeNote(note.id)}>
                  Удалить
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
