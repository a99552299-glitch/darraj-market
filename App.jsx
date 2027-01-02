
import { useMemo, useState, useEffect } from 'react';
import {
  Bike, Search, Plus, MapPin, Phone, Gauge,
  CalendarDays, X, Menu, ArrowLeft, Tag,
  User, LogOut, Trash2, Edit, ImagePlus
} from 'lucide-react';

const SUPABASE_URL = 'https://ajxiqgkzzzohgtvvataf.supabase.co';
const SUPABASE_KEY = 'sb_publishable_EgHodQf3qwDMsYLGlK1UFg_VPRefD5Q';
const API_URL = `${SUPABASE_URL}/rest/v1/listings`;
const BUCKET = 'bike-images';

const starterListings = [
  {
    id: 'DM-1001',
    title: 'هوندا CBR 250R',
    category: 'نارية',
    price: 4200000,
    city: 'بغداد',
    year: '2018',
    condition: 'ممتازة',
    bike_status: 'أوراق',
    phone: '07700000001',
    image: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=900&q=85',
    description: 'دراجة نظيفة، فحص كامل، أوراقها جاهزة.'
  },
  {
    id: 'DM-1002',
    title: 'ياماها MT-07',
    category: 'نارية',
    price: 8900000,
    city: 'أربيل',
    year: '2020',
    condition: 'جيدة جداً',
    bike_status: 'مرقمة',
    phone: '07700000002',
    image: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=900&q=85',
    description: 'استخدام شخصي وبحالة جيدة.'
  },
  {
    id: 'DM-1003',
    title: 'دراجة جبلية Trek',
    category: 'هوائية',
    price: 350000,
    city: 'النجف',
    year: '2023',
    condition: 'ممتازة',
    bike_status: 'أوراق',
    phone: '07700000003',
    image: 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=900&q=85',
    description: 'مناسبة للطرق الوعرة والرياضة.'
  },
  {
    id: 'DM-1004',
    title: 'دراجة هوائية Giant',
    category: 'هوائية',
    price: 280000,
    city: 'البصرة',
    year: '2022',
    condition: 'جيدة جداً',
    bike_status: 'أوراق',
    phone: '07700000004',
    image: 'https://images.unsplash.com/photo-1571068316344-75bc76f77890?auto=format&fit=crop&w=900&q=85',
    description: 'خفيفة وسريعة، جاهزة للاستخدام.'
  }
];

const cities = [
  'بغداد', 'بابل', 'النجف', 'كربلاء', 'البصرة',
  'أربيل', 'نينوى', 'ذي قار', 'الأنبار', 'كركوك',
  'ديالى', 'واسط', 'ميسان', 'المثنى',
  'الديوانية', 'صلاح الدين', 'دهوك', 'السليمانية'
];

const money = n =>
  new Intl.NumberFormat('en-US').format(Number(n || 0)) + ' د.ع';

const defaultImage = starterListings[0].image;

const statusColor = status => {
  if (status === 'مرقمة') return '#16a34a';
  if (status === 'غير مرقمة') return '#dc2626';
  return 'inherit';
};

const mapListing = row => ({
  dbId: row.id,
  user_id: row.user_id,
  id: row.listing_number || `DM-${row.id}`,
  title: row.title,
  category: row.category,
  price: Number(row.price),
  city: row.city,
  year: row.year || '',
  condition: row.condition || '',
  bike_status: row.bike_status || 'أوراق',
  phone: row.phone || '',
  image: row.image_url || defaultImage,
  description: row.description || '',
  decoration: row.decoration || ''
});
const fieldStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
  fontSize: '14px',
  fontWeight: 600,
  width: '100%'
};

const inputStyle = {
  width: '100%',
  minHeight: '45px',
  padding: '11px 13px',
  border: '1px solid #51452c',
  borderRadius: '9px',
  background: '#181818',
  color: '#ffffff',
  fontSize: '14px',
  outline: 'none',
  boxSizing: 'border-box'
};
function App() {
  const [listings, setListings] = useState(starterListings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('الكل');
  const [city, setCity] = useState('الكل');

  const [modal, setModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [mobileMenu, setMobileMenu] = useState(false);

  const [session, setSession] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('darraj-session')) || null;
    } catch {
      return null;
    }
  });

  const [authModal, setAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [authLoading, setAuthLoading] = useState(false);
  const [editing, setEditing] = useState(null);

  const user = session?.user || null;
  const token = session?.access_token || SUPABASE_KEY;

  const headers = {
    apikey: SUPABASE_KEY,
    Authorization: `Bearer ${token}`
  };

  useEffect(() => {
    async function loadListings() {
      try {
        const response = await fetch(
          `${API_URL}?select=*&order=created_at.desc`,
          { headers }
        );

        if (!response.ok) {
          throw new Error(await response.text());
        }

        const rows = await response.json();

        setListings(
          rows.length ? rows.map(mapListing) : starterListings
        );
      } catch (error) {
        console.error('Load error:', error);
      } finally {
        setLoading(false);
      }
    }

    loadListings();
  }, []);

  function openAddModal() {
    if (!user) {
      setAuthMode('login');
      setAuthModal(true);
      return;
    }

    setEditing(null);
    setModal(true);
  }

  async function handleAuth(e) {
    e.preventDefault();

    if (authLoading) return;

    const data = new FormData(e.currentTarget);
    const email = data.get('email');
    const password = data.get('password');

    setAuthLoading(true);

    try {
      const endpoint = authMode === 'signup'
        ? '/auth/v1/signup'
        : '/auth/v1/token?grant_type=password';

      const response = await fetch(
        `${SUPABASE_URL}${endpoint}`,
        {
          method: 'POST',
          headers: {
            apikey: SUPABASE_KEY,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ email, password })
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.msg ||
          result.message ||
          result.error_description ||
          'تعذر إكمال العملية'
        );
      }

      if (!result.access_token) {
        alert('تم إنشاء الحساب. افحص بريدك الإلكتروني إذا طُلب تأكيد الحساب.');
        setAuthMode('login');
        return;
      }

      localStorage.setItem(
        'darraj-session',
        JSON.stringify(result)
      );

      setSession(result);
      setAuthModal(false);

      alert(
        authMode === 'signup'
          ? 'تم إنشاء الحساب بنجاح'
          : 'تم تسجيل الدخول بنجاح'
      );

    } catch (error) {
      alert('خطأ: ' + error.message);
    } finally {
      setAuthLoading(false);
    }
  }

  async function logout() {
    if (session?.access_token) {
      try {
        await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
          method: 'POST',
          headers: {
            apikey: SUPABASE_KEY,
            Authorization: `Bearer ${session.access_token}`
          }
        });
      } catch (error) {
        console.error(error);
      }
    }

    localStorage.removeItem('darraj-session');
    setSession(null);
    setSelected(null);
    alert('تم تسجيل الخروج');
  }

  const filtered = useMemo(() =>
    listings.filter(item =>
      (category === 'الكل' || item.category === category) &&
      (city === 'الكل' || item.city === city) &&
      `${item.title} ${item.city} ${item.id}`
        .toLowerCase()
        .includes(query.toLowerCase())
    ),
    [listings, category, city, query]
  );

  async function uploadImage(file) {
    if (!file) return null;

    if (!file.type.startsWith('image/')) {
      throw new Error('الملف المختار ليس صورة');
    }

    if (file.size > 5 * 1024 * 1024) {
      throw new Error('حجم الصورة يجب أن يكون أقل من 5 ميغابايت');
    }

    const extension =
      file.name.split('.').pop()?.toLowerCase() || 'jpg';

    const path = `${user.id}/${crypto.randomUUID()}.${extension}`;

    const response = await fetch(
      `${SUPABASE_URL}/storage/v1/object/${BUCKET}/${path}`,
      {
        method: 'POST',
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${session.access_token}`,
          'Content-Type': file.type,
          'x-upsert': 'false'
        },
        body: file
      }
    );

    if (!response.ok) {
      throw new Error(
        'تعذر رفع الصورة: ' + await response.text()
      );
    }

    return `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${path}`;
  }

  async function addListing(e) {
    e.preventDefault();

    if (saving || !user) return;

    const form = e.currentTarget;
    const data = new FormData(form);

    setSaving(true);

    try {
      const file = data.get('image');

      let imageUrl = editing?.image || defaultImage;

      if (file && file.size > 0) {
        imageUrl = await uploadImage(file);
      }

      const payload = {
        title: data.get('title'),
        category: data.get('category'),
        price: Number(data.get('price')),
        city: data.get('city'),
        year: data.get('year'),
        condition: data.get('condition'),
        bike_status: data.get('bike_status'),
        phone: data.get('phone'),
        image_url: imageUrl,
        description: data.get('description') || '',
        decoration: data.get('decoration') || '',
        user_id: user.id
      };

      const response = await fetch(
        editing
          ? `${API_URL}?id=eq.${editing.dbId}`
          : API_URL,
        {
          method: editing ? 'PATCH' : 'POST',
          headers: {
            ...headers,
            'Content-Type': 'application/json',
            Prefer: 'return=representation'
          },
          body: JSON.stringify(payload)
        }
      );

      if (!response.ok) {
        throw new Error(await response.text());
      }

      const rows = await response.json();

      if (!rows.length) {
        throw new Error(
          'لم يتم حفظ الإعلان. تأكد من صلاحيات الحساب.'
        );
      }

      const item = mapListing(rows[0]);

      if (editing) {
        setListings(previous =>
          previous.map(old =>
            old.dbId === item.dbId ? item : old
          )
        );

        setSelected(item);
      } else {
        setListings(previous => [item, ...previous]);
      }

      setModal(false);
      setEditing(null);
      form.reset();

      alert(
        editing
          ? 'تم تعديل الإعلان بنجاح'
          : 'تم نشر الإعلان بنجاح'
      );

    } catch (error) {
      console.error(error);
      alert('تعذر حفظ الإعلان: ' + error.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteListing(item) {
    if (!user || item.user_id !== user.id) return;

    if (!window.confirm('متأكد تريد حذف هذا الإعلان؟')) {
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}?id=eq.${item.dbId}`,
        {
          method: 'DELETE',
          headers
        }
      );

      if (!response.ok) {
        throw new Error(await response.text());
      }

      setListings(previous =>
        previous.filter(old => old.dbId !== item.dbId)
      );

      setSelected(null);
      alert('تم حذف الإعلان');

    } catch (error) {
      alert('تعذر الحذف: ' + error.message);
    }
  }

  function startEditing(item) {
    setEditing(item);
    setSelected(null);
    setModal(true);
  }

  return (
    <div className="app-shell">

      <header className="topbar">
        <a className="brand" href="#">
          <span className="brand-mark">
            <Bike size={25}/>
          </span>
          <span>
            درّاج <b>ماركت</b>
            <small>سوق الدراجات العراقي</small>
          </span>
        </a>

        <nav className={mobileMenu ? 'nav open' : 'nav'}>
          <a href="#listings" onClick={() => setMobileMenu(false)}>
            تصفح الإعلانات
          </a>
          <a href="#how" onClick={() => setMobileMenu(false)}>
            شلون تبيع؟
          </a>
        </nav>

        {user ? (
          <div style={{display:'flex',gap:8,alignItems:'center'}}>
            <span style={{fontSize:12,color:'#d6b45a'}}>
              <User size={15} style={{verticalAlign:'middle'}}/>
              حسابي
            </span>

            <button className="secondary-link" onClick={logout}>
              <LogOut size={16}/> خروج
            </button>

            <button className="add-btn header-add" onClick={openAddModal}>
              <Plus size={18}/> أضف إعلانك
            </button>
          </div>
        ) : (
          <div style={{display:'flex',gap:8}}>
            <button
              className="secondary-link"
              onClick={() => {
                setAuthMode('login');
                setAuthModal(true);
              }}
            >
              دخول
            </button>

            <button className="add-btn header-add" onClick={openAddModal}>
              <Plus size={18}/> أضف إعلانك
            </button>
          </div>
        )}

        <button
          className="menu-btn"
          onClick={() => setMobileMenu(!mobileMenu)}
          aria-label="القائمة"
        >
          <Menu/>
        </button>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow">
              <span/> سوقك… ودراجتك بمكان واحد
            </div>

            <h1>
              بيع واشتري<br/>
              <em>دراجتك</em> بكل سهولة.
            </h1>

            <p>
              منصتك العراقية لبيع وشراء الدراجات النارية والهوائية.
              اكتشف العروض القريبة منك أو اعرض دراجتك للبيع.
            </p>

            <div className="hero-actions">
              <a className="primary-link" href="#listings">
                تصفح الدراجات <ArrowLeft size={18}/>
              </a>

              <button className="secondary-link" onClick={openAddModal}>
                اعرض دراجتك للبيع <Plus size={18}/>
              </button>
            </div>

            <div className="hero-stats">
              <div>
                <b>{listings.length}+</b>
                <span>إعلان متاح</span>
              </div>
              <div>
                <b>18</b>
                <span>محافظة عراقية</span>
              </div>
              <div>
                <b>24/7</b>
                <span>تصفح بأي وقت</span>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-orbit orbit-one"/>
            <div className="hero-orbit orbit-two"/>

            <img src={defaultImage} alt="دراجة نارية"/>

            <div className="hero-float">
              <span className="float-icon">
                <Tag size={18}/>
              </span>
              <span>
                <b>بيعها بسعر يناسبك</b>
                <small>وصل للمشتري المناسب</small>
              </span>
            </div>

            <span className="hero-stamp">
              RIDE<br/>YOUR<br/>WAY
            </span>
          </div>
        </section>

        <section className="search-panel" id="listings">
          <div className="search-title">
            <div>
              <span className="section-kicker">اكتشف الموجود</span>
              <h2>دراجات معروضة للبيع</h2>
            </div>

            <span className="results-count">
              {filtered.length} إعلان
            </span>
          </div>

          <div className="filters">
            <label className="search-input">
              <Search size={19}/>
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="ابحث عن دراجة أو محافظة..."
              />
            </label>

            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              aria-label="نوع الدراجة"
            >
              <option>الكل</option>
              <option>نارية</option>
              <option>هوائية</option>
            </select>

            <select
              value={city}
              onChange={e => setCity(e.target.value)}
              aria-label="المحافظة"
            >
              <option>الكل</option>
              {cities.map(c => (
                <option key={c}>{c}</option>
              ))}
            </select>

            <button
              className="filter-reset"
              onClick={() => {
                setQuery('');
                setCategory('الكل');
                setCity('الكل');
              }}
            >
              إعادة ضبط
            </button>
          </div>

          {loading && (
            <p style={{textAlign:'center'}}>
              جاري تحميل الإعلانات...
            </p>
          )}

          <div className="listing-grid">
            {filtered.map(item => (
              <article
                className="listing-card"
                key={item.dbId || item.id}
                onClick={() => setSelected(item)}
              >
                <div className="listing-image">
                  <img
                    src={item.image}
                    alt={item.title}
                    onError={e => {
                      e.currentTarget.src = defaultImage;
                    }}
                  />

                  <span className="category-chip">
                    {item.category === 'نارية'
                      ? '🏍️ نارية'
                      : '🚲 هوائية'}
                  </span>

                  <span className="listing-id">
                    {item.id}
                  </span>
                </div>

                <div className="listing-info">
                  <div className="listing-location">
                    <MapPin size={14}/>
                    {item.city}
                  </div>

                  <h3>{item.title}</h3>

                  <div className="listing-meta">
                    <span>
                      <CalendarDays size={14}/>
                      {item.year}
                    </span>

                    <span>
                      <Gauge size={14}/>
                      {item.condition}
                    </span>
                  </div>

                  <div
                    style={{
                      marginTop:'9px',
                      fontWeight:700,
                      color:statusColor(item.bike_status)
                    }}
                  >
                    {item.bike_status}
                  </div>

                  <div className="listing-bottom">
                    <b>{money(item.price)}</b>
                    <span>
                      التفاصيل <ArrowLeft size={14}/>
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {filtered.length === 0 && !loading && (
            <div className="empty">
              <Bike size={38}/>
              <b>ما لقينا إعلانات مطابقة</b>
              <span>جرّب تغيّر كلمات البحث أو الفلاتر.</span>
            </div>
          )}
        </section>

        <section className="how" id="how">
          <div>
            <span className="section-kicker">خطوات بسيطة</span>
            <h2>تريد تبيع دراجتك؟</h2>
            <p>
              اعرض دراجتك وخلي المهتمين يتواصلون وياك مباشرة.
            </p>
          </div>

          <div className="how-steps">
            <div>
              <b>01</b>
              <strong>أضف التفاصيل</strong>
              <span>اكتب النوع والسعر والمحافظة.</span>
            </div>

            <div>
              <b>02</b>
              <strong>انشر إعلانك</strong>
              <span>أضف صورة ووصف واضح للدراجة.</span>
            </div>

            <div>
              <b>03</b>
              <strong>تواصل واتفق</strong>
              <span>المشتري يتواصل وياك على الهاتف.</span>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <a className="brand footer-brand" href="#">
          <span className="brand-mark">
            <Bike size={22}/>
          </span>
          <span>
            درّاج <b>ماركت</b>
            <small>سوق الدراجات العراقي</small>
          </span>
        </a>

        <span>© 2027 درّاج ماركت — بيع وشراء بثقة.</span>
      </footer>

      {/* تسجيل الدخول وإنشاء الحساب */}
      {authModal && (
        <div
          className="modal-backdrop"
          onMouseDown={e =>
            e.target === e.currentTarget && setAuthModal(false)
          }
        >

          <form className="modal auth-modal" onSubmit={handleAuth}>
            <button
              type="button"
              className="modal-close"
              onClick={() => setAuthModal(false)}
            >
              <X />
            </button>

            <h2>{authMode === 'login' ? 'تسجيل الدخول' : 'إنشاء حساب'}</h2>
            <p>سجّل حتى تقدر تعرض دراجتك للبيع.</p>

            <label>
              البريد الإلكتروني
              <input name="email" type="email" required placeholder="example@email.com" />
            </label>

            <label>
              كلمة المرور
              <input name="password" type="password" required minLength={6} placeholder="كلمة المرور" />
            </label>

            <button className="add-btn" type="submit" disabled={authLoading}>
              {authLoading ? 'يرجى الانتظار...' : authMode === 'login' ? 'دخول' : 'إنشاء حساب'}
            </button>

            <button
              type="button"
              className="secondary-link"
              onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}
            >
              {authMode === 'login' ? 'ما عندك حساب؟ أنشئ حساب' : 'عندك حساب؟ سجل دخول'}
            </button>
          </form>
        </div>
      )}

      {selected && (
        <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && setSelected(null)}>
          <div className="modal">
            <button className="modal-close" onClick={() => setSelected(null)}>
              <X />
            </button>

            <img src={selected.image} alt={selected.title} style={{width:'100%',maxHeight:240,objectFit:'cover',borderRadius:12}} />

            <h2>{selected.title}</h2>
            <p>{selected.description}</p>
            <p>السعر: <b>{money(selected.price)}</b></p>
            <p>المحافظة: {selected.city}</p>
            <p>السنة: {selected.year}</p>
            <p>الحالة: {selected.condition}</p>
            <p>الأوراق: {selected.bike_status}</p>
            <p>رقم الإعلان: {selected.id}</p>

            <a className="add-btn" href={`tel:${selected.phone}`}>
              <Phone size={17} /> اتصل بالبائع
            </a>

            {user && selected.user_id === user.id && (
              <div style={{display:'flex',gap:10,marginTop:15}}>
                <button className="secondary-link" onClick={() => startEditing(selected)}>
                  <Edit size={16}/> تعديل
                </button>
                <button className="secondary-link" onClick={() => deleteListing(selected)}>
                  <Trash2 size={16}/> حذف
                </button>
              </div>
            )}
          </div>
        </div>      )}
{modal && (
  <div
    className="modal-backdrop"
    onMouseDown={e =>
      e.target === e.currentTarget && setModal(false)
    }
  >
    <form
      className="modal listing-form"
      onSubmit={addListing}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        width: 'min(100%, 520px)',
        maxHeight: '90vh',
        overflowY: 'auto',
        padding: '25px',
        boxSizing: 'border-box'
      }}
    >
      <button
        type="button"
        className="modal-close"
        onClick={() => setModal(false)}
      >
        <X />
      </button>

      <div style={{textAlign:'center', marginBottom:'8px'}}>
        <h2 style={{color:'#d6b45a', marginBottom:'8px'}}>
          {editing ? 'تعديل الإعلان' : 'أضف دراجتك للبيع'}
        </h2>
        <p style={{fontSize:'13px', opacity:0.7, margin:0}}>
          أدخل معلومات دراجتك بصورة واضحة
        </p>
      </div>

      <label style={fieldStyle}>
        اسم الدراجة
        <input name="title" required placeholder="مثلاً: هوندا CBR 250"
          defaultValue={editing?.title || ''} style={inputStyle} />
      </label>

      <label style={fieldStyle}>
        نوع الدراجة
        <select name="category" defaultValue={editing?.category || 'نارية'} style={inputStyle}>
          <option value="نارية">دراجة نارية</option>
          <option value="هوائية">دراجة هوائية</option>
        </select>
      </label>

      <label style={fieldStyle}>
        السعر بالدينار العراقي
        <input name="price" type="number" min="1" required
          placeholder="مثلاً: 4200000"
          defaultValue={editing?.price || ''} style={inputStyle} />
      </label>

      <label style={fieldStyle}>
        المحافظة
        <select name="city" required defaultValue={editing?.city || 'بغداد'} style={inputStyle}>
          {cities.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </label>

      <label style={fieldStyle}>
        سنة الصنع
        <input name="year" type="number" placeholder="مثلاً: 2022"
          defaultValue={editing?.year || ''} style={inputStyle} />
      </label>

      <label style={fieldStyle}>
        حالة الدراجة
        <select name="condition" defaultValue={editing?.condition || 'ممتازة'} style={inputStyle}>
          <option>ممتازة</option>
          <option>جيدة جداً</option>
          <option>جيدة</option>
          <option>تحتاج صيانة</option>
        </select>
      </label>

      <label style={fieldStyle}>
        حالة الأوراق
        <select name="bike_status" defaultValue={editing?.bike_status || 'أوراق'} style={inputStyle}>
          <option>أوراق</option>
          <option>مرقمة</option>
          <option>غير مرقمة</option>
        </select>
      </label>

      <label style={fieldStyle}>
        رقم الهاتف
        <input name="phone" type="tel" required placeholder="07xxxxxxxxx"
          defaultValue={editing?.phone || ''} style={inputStyle} />
      </label>

      <label style={fieldStyle}>
        وصف الدراجة
        <textarea name="description" rows="4"
          placeholder="اكتب تفاصيل الدراجة..."
          defaultValue={editing?.description || ''}
          style={{...inputStyle, resize:'vertical'}} />
      </label>

      <label style={fieldStyle}>
        صورة الدراجة
        <input name="image" type="file" accept="image/*" style={inputStyle} />
      </label>

      <button className="add-btn" type="submit" disabled={saving}
        style={{width:'100%', justifyContent:'center', padding:'14px'}}>
        {saving ? 'جاري الحفظ...' : editing ? 'حفظ التعديلات' : 'نشر الإعلان'}
      </button>
    </form>
  </div>
)}
        <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && setModal(false)}>
          <form className="modal listing-form" onSubmit={addListing}>
            <button type="button" className="modal-close" onClick={() => setModal(false)}>
              <X />
            </button>

            <h2>{editing ? 'تعديل الإعلان' : 'أضف دراجتك للبيع'}</h2>

            <label>
              اسم الدراجة
              <input name="title" required defaultValue={editing?.title || ''} />
            </label>

            <label>
              نوع الدراجة
              <select name="category" defaultValue={editing?.category || 'نارية'}>
                <option value="نارية">دراجة نارية</option>
                <option value="هوائية">دراجة هوائية</option>
              </select>
            </label>

            <label>
              السعر بالدينار العراقي
              <input name="price" type="number" min="1" required defaultValue={editing?.price || ''} />
            </label>

            <label>
              المحافظة
              <select name="city" required defaultValue={editing?.city || 'بغداد'}>
                {cities.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>

            <label>
              سنة الصنع
              <input name="year" type="number" defaultValue={editing?.year || ''} />
            </label>

            <label>
              حالة الدراجة
              <select name="condition" defaultValue={editing?.condition || 'ممتازة'}>
                <option>ممتازة</option>
                <option>جيدة جداً</option>
                <option>جيدة</option>
                <option>تحتاج صيانة</option>
              </select>
            </label>

            <label>
              حالة الأوراق
              <select name="bike_status" defaultValue={editing?.bike_status || 'أوراق'}>
                <option>أوراق</option>
                <option>مرقمة</option>
                <option>غير مرقمة</option>
              </select>
            </label>

            <label>
              رقم الهاتف
              <input name="phone" type="tel" required defaultValue={editing?.phone || ''} />
            </label>

            <label>
              وصف الدراجة
              <textarea name="description" rows="4" defaultValue={editing?.description || ''} />
            </label>

            <label>
              صورة الدراجة
              <input name="image" type="file" accept="image/*" />
            </label>

            <button className="add-btn" type="submit" disabled={saving}>
              {saving ? 'جاري الحفظ...' : editing ? 'حفظ التعديلات' : 'نشر الإعلان'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default App;
