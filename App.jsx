import { useMemo, useState } from 'react';
import { Bike, Search, Plus, MapPin, Phone, Gauge, CalendarDays, X, Menu, ArrowLeft, ShieldCheck, Tag } from 'lucide-react';

const starterListings = [
  { id: 'DM-1001', title: 'هوندا CBR 250R', category: 'نارية', price: 4200000, city: 'بغداد', year: '2018', condition: 'ممتازة', phone: '07700000001', image: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=900&q=85', description: 'دراجة نظيفة، فحص كامل، أوراقها جاهزة.' },
  { id: 'DM-1002', title: 'ياماها MT-07', category: 'نارية', price: 8900000, city: 'أربيل', year: '2020', condition: 'جيدة جداً', phone: '07700000002', image: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=900&q=85', description: 'استخدام شخصي وبحالة جيدة.' },
  { id: 'DM-1003', title: 'دراجة جبلية Trek', category: 'هوائية', price: 350000, city: 'النجف', year: '2023', condition: 'ممتازة', phone: '07700000003', image: 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=900&q=85', description: 'مناسبة للطرق الوعرة والرياضة.' },
  { id: 'DM-1004', title: 'دراجة هوائية Giant', category: 'هوائية', price: 280000, city: 'البصرة', year: '2022', condition: 'جيدة جداً', phone: '07700000004', image: 'https://images.unsplash.com/photo-1571068316344-75bc76f77890?auto=format&fit=crop&w=900&q=85', description: 'خفيفة وسريعة، جاهزة للاستخدام.' }
];

const money = n => new Intl.NumberFormat('en-US').format(Number(n || 0)) + ' د.ع';

function App() {
  const [listings, setListings] = useState(() => {
    try { return JSON.parse(localStorage.getItem('darraj-listings')) || starterListings; }
    catch { return starterListings; }
  });
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('الكل');
  const [city, setCity] = useState('الكل');
  const [modal, setModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [mobileMenu, setMobileMenu] = useState(false);

  const filtered = useMemo(() => listings.filter(item =>
    (category === 'الكل' || item.category === category) &&
    (city === 'الكل' || item.city === city) &&
    `${item.title} ${item.city} ${item.id}`.toLowerCase().includes(query.toLowerCase())
  ), [listings, category, city, query]);

  function addListing(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const item = {
      id: 'DM-' + Math.floor(1000 + Math.random() * 9000),
      title: data.get('title'), category: data.get('category'),
      price: Number(data.get('price')), city: data.get('city'),
      year: data.get('year'), condition: data.get('condition'),
      phone: data.get('phone'), image: data.get('image') || 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=900&q=85',
      description: data.get('description')
    };
    const next = [item, ...listings];
    setListings(next);
    localStorage.setItem('darraj-listings', JSON.stringify(next));
    setModal(false);
    e.currentTarget.reset();
  }

  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-mark"><Bike size={25}/></span><span>درّاج <b>ماركت</b><small>سوق الدراجات العراقي</small></span></a>
      <nav className={mobileMenu ? 'nav open' : 'nav'}>
        <a href="#listings" onClick={() => setMobileMenu(false)}>تصفح الإعلانات</a>
        <a href="#how" onClick={() => setMobileMenu(false)}>شلون تبيع؟</a>
      </nav>
      <button className="add-btn header-add" onClick={() => setModal(true)}><Plus size={18}/> أضف إعلانك</button>
      <button className="menu-btn" onClick={() => setMobileMenu(!mobileMenu)} aria-label="القائمة"><Menu/></button>
    </header>

    <main>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span/> سوقك… ودراجتك بمكان واحد</div>
          <h1>بيع واشتري<br/><em>دراجتك</em> بكل سهولة.</h1>
          <p>منصتك العراقية لبيع وشراء الدراجات النارية والهوائية. اكتشف العروض القريبة منك أو اعرض دراجتك للبيع.</p>
          <div className="hero-actions"><a className="primary-link" href="#listings">تصفح الدراجات <ArrowLeft size={18}/></a><button className="secondary-link" onClick={() => setModal(true)}>اعرض دراجتك للبيع <Plus size={18}/></button></div>
          <div className="hero-stats"><div><b>{listings.length}+</b><span>إعلان متاح</span></div><div><b>18</b><span>محافظة عراقية</span></div><div><b>24/7</b><span>تصفح بأي وقت</span></div></div>
        </div>
        <div className="hero-visual">
          <div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/>
          <img src="https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1200&q=90" alt="دراجة نارية" />
          <div className="hero-float"><span className="float-icon"><Tag size={18}/></span><span><b>بيعها بسعر يناسبك</b><small>وصل للمشتري المناسب</small></span></div>
          <span className="hero-stamp">RIDE<br/>YOUR<br/>WAY</span>
        </div>
      </section>

      <section className="search-panel" id="listings">
        <div className="search-title"><div><span className="section-kicker">اكتشف الموجود</span><h2>دراجات معروضة للبيع</h2></div><span className="results-count">{filtered.length} إعلان</span></div>
        <div className="filters">
          <label className="search-input"><Search size={19}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="ابحث عن دراجة أو محافظة..."/></label>
          <select value={category} onChange={e => setCategory(e.target.value)} aria-label="نوع الدراجة"><option>الكل</option><option>نارية</option><option>هوائية</option></select>
          <select value={city} onChange={e => setCity(e.target.value)} aria-label="المحافظة"><option>الكل</option>{['بغداد','بابل','النجف','كربلاء','البصرة','أربيل','نينوى','ذي قار','الأنبار','كركوك','ديالى','واسط','ميسان','المثنى','الديوانية','صلاح الدين','دهوك','السليمانية'].map(c => <option key={c}>{c}</option>)}</select>
          <button className="filter-reset" onClick={() => {setQuery('');setCategory('الكل');setCity('الكل')}}>إعادة ضبط</button>
        </div>
        <div className="listing-grid">
          {filtered.map(item => <article className="listing-card" key={item.id} onClick={() => setSelected(item)}>
            <div className="listing-image"><img src={item.image} alt={item.title} onError={e => e.currentTarget.src = starterListings[0].image}/><span className="category-chip">{item.category === 'نارية' ? '🏍️ نارية' : '🚲 هوائية'}</span><span className="listing-id">{item.id}</span></div>
            <div className="listing-info"><div className="listing-location"><MapPin size={14}/>{item.city}</div><h3>{item.title}</h3><div className="listing-meta"><span><CalendarDays size={14}/>{item.year}</span><span><Gauge size={14}/>{item.condition}</span></div><div className="listing-bottom"><b>{money(item.price)}</b><span>التفاصيل <ArrowLeft size={14}/></span></div></div>
          </article>)}
        </div>
        {filtered.length === 0 && <div className="empty"><Bike size={38}/><b>ما لقينا إعلانات مطابقة</b><span>جرّب تغيّر كلمات البحث أو الفلاتر.</span></div>}
      </section>

      <section className="how" id="how"><div><span className="section-kicker">خطوات بسيطة</span><h2>تريد تبيع دراجتك؟</h2><p>اعرض دراجتك وخلي المهتمين يتواصلون وياك مباشرة.</p></div><div className="how-steps"><div><b>01</b><strong>أضف التفاصيل</strong><span>اكتب النوع والسعر والمحافظة.</span></div><div><b>02</b><strong>انشر إعلانك</strong><span>أضف صورة ووصف واضح للدراجة.</span></div><div><b>03</b><strong>تواصل واتفق</strong><span>المشتري يتواصل وياك على الهاتف.</span></div></div></section>
    </main>

    <footer><a className="brand footer-brand" href="#"><span className="brand-mark"><Bike size={22}/></span><span>درّاج <b>ماركت</b><small>سوق الدراجات العراقي</small></span></a><span>© 2027 درّاج ماركت — بيع وشراء بثقة.</span></footer>

    {modal && <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && setModal(false)}><form className="modal" onSubmit={addListing}>
      <div className="modal-head"><div><span className="section-kicker">إعلان جديد</span><h2>اعرض دراجتك للبيع</h2></div><button type="button" className="close-btn" onClick={() => setModal(false)}><X/></button></div>
      <div className="form-grid">
        <label>اسم الدراجة<input name="title" required placeholder="مثلاً: Honda CBR 250"/></label>
        <label>نوع الدراجة<select name="category"><option>نارية</option><option>هوائية</option></select></label>
        <label>السعر بالدينار<input name="price" type="number" min="1" required placeholder="مثلاً: 2500000"/></label>
        <label>المحافظة<select name="city">{['بغداد','بابل','النجف','كربلاء','البصرة','أربيل','نينوى','ذي قار','الأنبار','كركوك','ديالى','واسط','ميسان','المثنى','الديوانية','صلاح الدين','دهوك','السليمانية'].map(c=><option key={c}>{c}</option>)}</select></label>
        <label>سنة الصنع<input name="year" required placeholder="2022"/></label>
        <label>الحالة<select name="condition"><option>ممتازة</option><option>جيدة جداً</option><option>جيدة</option><option>تحتاج صيانة</option></select></label>
        <label>رقم الهاتف<input name="phone" required inputMode="tel" placeholder="07xxxxxxxxx"/></label>
        <label>رابط صورة (اختياري)<input name="image" type="url" placeholder="https://..."/></label>
        <label className="full">وصف الإعلان<textarea name="description" rows="3" placeholder="اكتب تفاصيل الدراجة..."/></label>
      </div>
      <p className="form-note"><ShieldCheck size={16}/> تأكد من صحة معلومات الإعلان قبل النشر.</p>
      <button className="add-btn submit-btn" type="submit"><Plus size={18}/> نشر الإعلان</button>
    </form></div>}

    {selected && <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && setSelected(null)}><div className="modal detail-modal">
      <button className="close-btn detail-close" onClick={() => setSelected(null)}><X/></button><img className="detail-image" src={selected.image} alt={selected.title}/><span className="section-kicker">{selected.id} · {selected.category}</span><h2>{selected.title}</h2><h3 className="detail-price">{money(selected.price)}</h3><p className="detail-description">{selected.description}</p><div className="detail-facts"><span><MapPin size={16}/>{selected.city}</span><span><CalendarDays size={16}/>{selected.year}</span><span><Gauge size={16}/>{selected.condition}</span></div><a className="add-btn call-btn" href={`tel:${selected.phone}`}><Phone size={18}/> اتصل بالبائع</a><p className="demo-warning">ملاحظة: هذه نسخة تجريبية؛ الإعلانات تُحفظ على هذا الجهاز فقط حالياً.</p>
    </div></div>}
  </div>;
}

export default App;