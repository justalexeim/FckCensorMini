import { useEffect, useMemo, useState } from "react";
import { Search, Music2, Heart, RefreshCw, CircleHelp, ExternalLink, Disc3, Check, AlertCircle, Plus, X, Send } from "lucide-react";
import { parseFckCensorList } from "./catalog";

type Track = { id: string; artist: string; title: string; cleanTitle: string; originalUrl?: string; cleanUrl?: string; source?: string };
const DEMO: Track[] = [
  { id:"demo-1", artist:"Пример артиста", title:"Трек (цензурированная версия)", cleanTitle:"Трек (оригинальная версия)", source:"Демонстрационная запись" },
  { id:"demo-2", artist:"Другой исполнитель", title:"Название с запиканным фрагментом", cleanTitle:"Название оригинала", source:"Демонстрационная запись" }
];
const STORE = "fckcensor-mini-favorites-v1";
declare global { interface Window { Telegram?: { WebApp?: any } } }
export default function App() {
  const [tab,setTab] = useState<"catalog"|"favorites"|"about">("catalog");
  const [query,setQuery] = useState("");
  const [tracks,setTracks] = useState<Track[]>([]);
  const [favorites,setFavorites] = useState<string[]>([]);
  const [loading,setLoading] = useState(false);
  const [error,setError] = useState("");
  const [sourceUrl,setSourceUrl] = useState("");
  const [showSource,setShowSource] = useState(false);

  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    tg?.ready?.(); tg?.expand?.();
    try { setFavorites(JSON.parse(localStorage.getItem(STORE) || "[]")); } catch {}
    const configured = (import.meta as any).env.VITE_CATALOG_URL as string | undefined;
    if (configured) { setSourceUrl(configured); void loadCatalog(configured); }
    else setTracks(DEMO);
  }, []);
  useEffect(() => { localStorage.setItem(STORE, JSON.stringify(favorites)); }, [favorites]);

  async function loadCatalog(url = sourceUrl) {
    if (!url.trim()) { setError("Сначала укажи URL JSON-каталога в настройках проекта."); return; }
    setLoading(true); setError("");
    try {
      const res = await fetch(url, { cache:"no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const list = Array.isArray(data) ? data : (data.tracks || data.replacements || data.items || []);
      const normalized: Track[] = list.map((x:any,i:number)=>({
        id:String(x.id ?? x.trackId ?? i),
        artist:String(x.artist ?? x.artistName ?? x.performer ?? "Неизвестный исполнитель"),
        title:String(x.title ?? x.clean ?? x.censoredTitle ?? x.name ?? "Без названия"),
        cleanTitle:String(x.cleanTitle ?? x.originalTitle ?? x.uncensoredTitle ?? x.original ?? x.title ?? x.name ?? "Оригинал"),
        originalUrl:x.originalUrl ?? x.url ?? x.link,
        cleanUrl:x.cleanUrl ?? x.uncensoredUrl,
        source:x.source ?? "Внешний каталог"
      }));
      setTracks(normalized); setSourceUrl(url);
      if (!normalized.length) setError("Каталог загрузился, но список треков пуст. Проверь формат JSON.");
    } catch(e:any) { setError(`Не удалось загрузить каталог: ${e.message}. Проверь URL, CORS и формат JSON.`); }
    finally { setLoading(false); }
  }
  const visible = useMemo(() => {
    const base = tab === "favorites" ? tracks.filter(t=>favorites.includes(t.id)) : tracks;
    const q=query.trim().toLocaleLowerCase("ru");
    return base.filter(t=>!q || `${t.artist} ${t.title} ${t.cleanTitle}`.toLocaleLowerCase("ru").includes(q));
  },[tracks,query,tab,favorites]);
  function toggle(id:string) { setFavorites(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]); }
  const tg = window.Telegram?.WebApp;
  return <div className="app">
    <header className="top"><div className="brand"><div className="logo"><Disc3 size={23}/></div><div><b>FckCensor</b><span>MINI APP</span></div></div><div className="live"><i/> каталог</div></header>
    <main>
      <section className="hero"><div className="eyebrow">МУЗЫКА БЕЗ КУПЮР</div><h1>Верни трекам<br/><em>оригинальное звучание.</em></h1><p>Каталог замен и быстрый доступ к оригинальным версиям.</p><div className="stats"><div><strong>{tracks.length.toLocaleString("ru")}</strong><small>записей в каталоге</small></div><div><strong>{favorites.length}</strong><small>в избранном</small></div></div></section>
      <nav className="tabs">
        <button className={tab==="catalog"?"active":""} onClick={()=>setTab("catalog")}><Music2 size={17}/> Каталог</button>
        <button className={tab==="favorites"?"active":""} onClick={()=>setTab("favorites")}><Heart size={17}/> Избранное</button>
        <button className={tab==="about"?"active":""} onClick={()=>setTab("about")}><CircleHelp size={17}/> О проекте</button>
      </nav>
      {tab!=="about" ? <section className="catalog">
        <div className="section-head"><div><h2>{tab==="favorites"?"Избранное":"Все замены"}</h2><p>{tab==="favorites"?"Сохранённые тобой композиции":"Ищи исполнителя или название трека"}</p></div><button className="icon-btn" onClick={()=>loadCatalog()} disabled={loading} aria-label="Обновить"><RefreshCw size={18} className={loading?"spin":""}/></button></div>
        <label className="search"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Трек или исполнитель"/>{query&&<button onClick={()=>setQuery("")}><X size={16}/></button>}</label>
        {error&&<div className="notice"><AlertCircle size={17}/><span>{error}</span></div>}
        <div className="list">
          {visible.map((t,i)=><article className="track" key={t.id}><div className="cover"><Music2 size={21}/></div><div className="track-info"><b>{t.artist}</b><span>{t.title}</span><small><Check size={12}/> Оригинал: {t.cleanTitle}</small></div><button className={`fav ${favorites.includes(t.id)?"selected":""}`} onClick={()=>toggle(t.id)} aria-label="В избранное"><Heart size={19} fill={favorites.includes(t.id)?"currentColor":"none"}/></button>{(t.originalUrl||t.cleanUrl)&&<a className="open-link" href={t.originalUrl||t.cleanUrl} target="_blank" rel="noreferrer" aria-label="Открыть"><ExternalLink size={16}/></a>}</article>)}
          {!visible.length&&<div className="empty"><Music2 size={28}/><b>{tab==="favorites"?"Пока ничего не сохранено":"Ничего не найдено"}</b><span>{tab==="favorites"?"Нажимай на сердечко у нужных треков.":"Попробуй изменить поисковый запрос."}</span></div>}
        </div>
        <button className="source-toggle" onClick={()=>setShowSource(!showSource)}><Plus size={16}/> Источник каталога</button>
        {showSource&&<div className="source-panel"><p>Подключи публичный JSON-каталог. Пока адрес не задан, отображаются демонстрационные записи.</p><input value={sourceUrl} onChange={e=>setSourceUrl(e.target.value)} placeholder="https://example.com/tracks.json"/><button className="primary" onClick={()=>loadCatalog()} disabled={loading}>Загрузить каталог</button><small>Поддерживаются массивы JSON или объекты с полями tracks, replacements или items.</small></div>}
      </section> : <section className="about">
        <h2>Как это работает</h2><p>FckCensor Mini — интерфейс для просмотра каталога соответствий между цензурированными и оригинальными версиями треков.</p>
        <div className="about-card"><Check/><div><b>Каталог замен</b><span>Загружается из внешнего JSON-источника, когда он настроен.</span></div></div>
        <div className="about-card"><Heart/><div><b>Избранное</b><span>Сохраняется локально на устройстве.</span></div></div>
        <div className="about-card"><AlertCircle/><div><b>Ограничение iOS</b><span>Mini App не может менять аудио внутри официального приложения Яндекс Музыки. Ссылки на треки открываются отдельно, если они есть в каталоге.</span></div></div>
        <div className="about-card"><Send/><div><b>Telegram</b><span>Для запуска внутри Telegram укажи URL развёрнутого сайта в настройках бота через BotFather.</span></div></div>
      </section>}
    </main>
    <footer>FckCensor Mini <span>•</span> ранняя сборка 0.1.0</footer>
  </div>;
}
