// OnlineBankingAktivieren.jsx
import React from 'react';
import './OnlineBankingAktivieren.css'; // предполагается, что у тебя уже есть стили

export default function OnlineBankingAktivieren() {
  return (
    <div className="if6_main">
      {/* Пропуск навигации для accessibility */}
      <div className="if6_outer if6_skipnav" aria-hidden="false">
        <div className="if6_inner">
          <nav>
            <button className="skipto-content">Zum Hauptinhalt</button>
            <button className="skipto-search">Zur Suche</button>
          </nav>
        </div>
      </div>

      {/* Переключатель Privatkunden / Firmenkunden */}
      <div className="if6_outer if6_siteselect" aria-hidden="false">
        <div className="if6_inner">
          <ul className="siteselect">
            <li className="active">
              <a href="#" title="Startseite für Privatkunden">
                Privatkunden
              </a>
            </li>
            <li>
              <a href="#" title="Startseite für Firmenkunden">
                Firmenkunden
              </a>
            </li>
          </ul>

          <ul className="nav-metanav">
            <li>
              <a className="icon icon-easy-language" href="#">
                Leichte Sprache
              </a>
            </li>
            <li>
              <a className="icon icon-sign-language" href="#">
                Gebärdensprache
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* Шапка с логотипом и основным меню */}
      <header className="if6_outer if6_header" aria-hidden="false">
        <div className="if6_inner">
          {/* Логотип */}
          <div className="logo">
            <a href="/" title="Müritz-Sparkasse">
              <img src="/public/logo_weiss.svg" alt="Startseite der Müritz-Sparkasse" />
              {/* Для печати */}
              <img
                src="/public/spk-logo-druck.png"
                alt="Müritz-Sparkasse"
                className="only-print"
              />
            </a>
          </div>

          {/* Основная навигация */}
          <nav className="if6_nav">
            <div className="nav-top">
              <ul>
                <li>
                  <a href="#" aria-controls="mainnav-products" aria-expanded="false">
                    <span>Produkte</span>
                  </a>
                </li>
                <li>
                  <a href="/immobilien" aria-controls="mainnav-immobilien" aria-expanded="false">
                    <span>Immobilien</span>
                  </a>
                </li>
                <li>
                  <a href="#" aria-controls="mainnav-ihre-sparkasse" aria-expanded="false">
                    <span>Ihre Sparkasse</span>
                  </a>
                </li>
                <li>
                  <a href="/karriere">
                    <span>Karriere</span>
                  </a>
                </li>
                <li className="active">
                  <a href="/service">
                    <span>Service-Center</span>
                  </a>
                </li>
              </ul>
            </div>

            {/* Здесь может быть выпадающее меню, пока оставляем placeholder */}
            <div className="nav-full-container" id="mainnav-products" hidden>
              {/* Можно потом сделать компонент DropdownMenu */}
              <p>Alle Themen...</p>
              {/* ... содержимое подменю ... */}
            </div>
          </nav>
        </div>
      </header>

      {/* Основной контент страницы */}
      <main className="if6_content">
        <div className="if6_inner">
          <h1>Online-Banking Zugang aktivieren</h1>

          <p>
            Aktivierung des Online-Banking-Zugangs: sicheren Zugang einrichten, Konto online
            verwalten und digitale Services nutzen.
          </p>

          {/* Здесь должен быть основной контент страницы — формы, инструкции, шаги и т.д. */}
          {/* Пока оставляю заглушку — вставь нужный тебе блок */}
          <section>
            <h2>So aktivieren Sie Ihren Zugang</h2>
            <ol>
              <li>Persönliche Zugangsdaten erhalten</li>
              <li>Freischaltungscode eingeben</li>
              <li>Neues Passwort vergeben</li>
              <li>pushTAN / chipTAN einrichten</li>
            </ol>

            {/* Пример кнопки */}
            <button type="button" className="btn-primary">
              Jetzt Online-Banking aktivieren
            </button>
          </section>
        </div>
      </main>

      {/* Можно добавить футер, если нужен */}
      <footer>{/* ... */}</footer>
    </div>
  );
}