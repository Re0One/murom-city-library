import React from "react";

export default function Header({
  activeTab,
  setActiveTab,
  setSelectedBookId,
  setSelectedNewsId,
  darkTheme,
  setDarkTheme,
  currentUser,
}) {
  function handleTabClick(tabName) {
    setActiveTab(tabName);
    setSelectedBookId(null);
    setSelectedNewsId(null);
  }

  return (
    <header className="site-header">
      <div className="header-top">
        <div>
          <h1>Городская библиотека г. Мурома</h1>
          <p className="subtitle">Электронный каталог и информационный портал</p>
        </div>
        <button className="btn-theme" onClick={() => setDarkTheme(!darkTheme)}>
          {darkTheme ? "Светлая тема" : "Тёмная тема"}
        </button>
      </div>

      <nav className="main-nav">
        <button
          className={activeTab === "catalog" ? "nav-btn active" : "nav-btn"}
          onClick={() => handleTabClick("catalog")}
        >
          Каталог книг
        </button>
        <button
          className={activeTab === "about" ? "nav-btn active" : "nav-btn"}
          onClick={() => handleTabClick("about")}
        >
          О библиотеке и контакты
        </button>
        <button
          className={activeTab === "cabinet" ? "nav-btn active" : "nav-btn"}
          onClick={() => handleTabClick("cabinet")}
        >
          {currentUser
            ? `Кабинет (${currentUser.login})`
            : "Вход / Управление"}
        </button>
      </nav>
    </header>
  );
}