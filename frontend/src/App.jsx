import React,{useEffect,useMemo,useState} from 'react';
import {Routes,Route,Link,useNavigate,Navigate,useParams} from 'react-router-dom';
import {Activity,ArrowRight,Search,ShoppingCart,User,Package,ShieldCheck,Truck,Heart,UploadCloud,LayoutDashboard,ClipboardList,Boxes,Users,LogOut,Plus,Menu,X,Phone,MapPin,CheckCircle2,MessageCircle,Star,Trash2,CreditCard,RotateCcw} from 'lucide-react';
import api from './api';

const money=n=>'₹'+Number(n||0).toLocaleString('en-IN',{maximumFractionDigits:2});
const demo=[{id:1,name:'Vitamin C 500mg',category:'Vitamins',description:'Daily wellness supplement. Demo catalogue item.',price:180,stock:40,image_url:'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=500',prescription_required:false},{id:2,name:'Digital Thermometer',category:'Health Devices',description:'Easy-to-read digital thermometer.',price:249,stock:25,image_url:'https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=500',prescription_required:false},{id:3,name:'Gentle Skin Care Lotion',category:'Personal Care',description:'Gentle daily skin care.',price:320,stock:18,image_url:'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=500',prescription_required:false},{id:4,name:'Prescription Medicine',category:'Medicines',description:'Prescription-only category example. Valid prescription and pharmacist review required.',price:150,stock:12,image_url:'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500',prescription_required:true}];

function App(){
 const [user,setUser]=useState(()=>{try{return JSON.parse(localStorage.getItem('vaidhya_user'))}catch{return null}});
 const [cart,setCart]=useState([]);
 const [wishlist,setWishlist]=useState([]);
 const [products,setProducts]=useState(demo);
 const [query,setQuery]=useState('');
 const [notice,setNotice]=useState('');
 const [mobile,setMobile]=useState(false);
 const [offer,setOffer]=useState({text:'🎉 Special Offer: Use code VAIDHYA10 for 10% OFF or HEALTH50 for ₹50 OFF (orders ₹200+) • Delivery across Indore & India',active:true});
 const [categories,setCategories]=useState([{name:'Medicines',icon:'💊'},{name:'Vitamins',icon:'✨'},{name:'Personal Care',icon:'🧴'},{name:'Health Devices',icon:'🩺'},{name:'Baby Care',icon:'👶'},{name:'Wellness',icon:'🌿'}]);
 const nav=useNavigate();
 const refresh=()=>{api.get('/products').then(r=>{if(r.data.length)setProducts(r.data)}).catch(()=>{});api.get('/offer').then(r=>setOffer(r.data)).catch(()=>{});api.get('/categories').then(r=>{if(Array.isArray(r.data)&&r.data.length)setCategories(r.data)}).catch(()=>{});};
 useEffect(()=>{
   refresh();
   if(localStorage.getItem('vaidhya_token')){
     api.get('/auth/me').then(r=>{
       setUser(r.data);
       localStorage.setItem('vaidhya_user',JSON.stringify(r.data));
     }).catch(err=>{
       if(err.response?.status===401){
         localStorage.removeItem('vaidhya_token');
         localStorage.removeItem('vaidhya_user');
         setUser(null);
       }
     });
   }
 },[]);
 const logout=()=>{localStorage.removeItem('vaidhya_token');localStorage.removeItem('vaidhya_user');setUser(null);setWishlist([]);nav('/')};
 const toggleWishlist=async(p)=>{
  if(!user){setNotice('Please login to save items to wishlist');setTimeout(()=>setNotice(''),2500);nav('/login');return;}
  const exists=wishlist.some(w=>w.id===p.id);
  try{
   const r=exists?await api.delete(`/wishlist/${p.id}`):await api.post(`/wishlist/${p.id}`);
   setWishlist(r.data||[]);
   setNotice(exists?`Removed ${p.name} from wishlist`:`Saved ${p.name} to wishlist`);
   setTimeout(()=>setNotice(''),2200);
  }catch{}
 };
 const login=async(email,password)=>{const {data}=await api.post('/auth/login',{email,password});localStorage.setItem('vaidhya_token',data.access_token);localStorage.setItem('vaidhya_user',JSON.stringify(data.user));setUser(data.user);return data.user};
 const register=async(form)=>{const {data}=await api.post('/auth/register',form);localStorage.setItem('vaidhya_token',data.access_token);localStorage.setItem('vaidhya_user',JSON.stringify(data.user));setUser(data.user);return data.user};
 const googleLogin=async(payload)=>{const {data}=await api.post('/auth/google',payload);localStorage.setItem('vaidhya_token',data.access_token);localStorage.setItem('vaidhya_user',JSON.stringify(data.user));setUser(data.user);return data.user};
 const add=(p)=>{setCart(old=>{const found=old.find(x=>x.id===p.id);return found?old.map(x=>x.id===p.id?{...x,qty:x.qty+1}:x):[...old,{...p,qty:1}]});setNotice('Added to your cart');setTimeout(()=>setNotice(''),2200)};
 const filtered=useMemo(()=>products.filter(p=>p.name.toLowerCase().includes(query.toLowerCase())),[products,query]);
 return <div className="app">{offer.active&&<div className="promobar">{offer.text}</div>}<header className="top"><div className="wrap topinner"><Link to="/" className="brand"><span className="brandmark"><Activity size={27}/></span><span>Vaidhya <b>Pharmacy</b><small>Your Trusted Healthcare Partner</small></span></Link><div className="search"><Search size={18}/><input placeholder="Search medicines, healthcare & more" value={query} onChange={e=>{setQuery(e.target.value);nav('/')}}/></div><div className="toplinks"><Link to="/orders">Track Order</Link>{user?<button className="linkbtn" onClick={logout}><LogOut size={16}/> Logout</button>:<Link to="/login"><User size={16}/> Login</Link>}<Link to="/cart" className="cartlink"><ShoppingCart size={19}/> Cart <b>{cart.reduce((s,p)=>s+p.qty,0)}</b></Link></div><button className="hamb" onClick={()=>setMobile(!mobile)}>{mobile?<X/>:<Menu/>}</button></div></header>
 <nav className={'nav '+(mobile?'show':'')}><div className="wrap navinner"><Link to="/" onClick={()=>setMobile(false)}>Home</Link><a href="#categories" onClick={()=>setMobile(false)}>Categories</a><a href="#products" onClick={()=>setMobile(false)}>Shop</a><Link to="/prescription" onClick={()=>setMobile(false)}>Upload Prescription</Link><a href="#contact" onClick={()=>setMobile(false)}>Contact</a></div></nav>
 {notice&&<div className="toast">{notice}</div>}
 <Routes>
 <Route path="/" element={<><main><section className="hero wrap"><div className="herotext"><span className="eyebrow">CARE THAT COMES CLOSER</span><h1>Better health.<br/><em>A healthier you.</em></h1><p>Quality medicines, everyday wellness and trusted care — delivered with convenience.</p><div className="heroactions"><a className="btn" href="#products">Shop now <ArrowRight size={17}/></a><Link className="btn ghost" to="/prescription">Upload prescription</Link></div><div className="trust"><span><ShieldCheck/> Genuine care</span><span><Truck/> Reliable delivery</span><span><Heart/> Here for you</span></div></div><div className="heroimage"><img src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1100"/><div className="floatcard"><b>Healthcare made simple</b><span>Shop essentials with confidence.</span></div></div></section>
 <section className="wrap categories" id="categories"><div className="sectionhead"><div><span className="eyebrow">EXPLORE OUR RANGE</span><h2>Shop by category</h2></div><span className="muted">Thoughtful care for every day</span></div><div className="catgrid">{['Medicines','Vitamins','Personal Care','Health Devices','Baby Care','Wellness'].map((c,i)=><button key={c} onClick={()=>setQuery(c==='Medicines'?'':c)} className="cat"><span>{['✚','◉','✿','⌁','♡','❋'][i]}</span><b>{c}</b><small>Explore range</small></button>)}</div></section>
 <section className="wrap products" id="products"><div className="sectionhead"><div><span className="eyebrow">CURATED FOR YOUR WELLNESS</span><h2>{query?`Search: ${query}`:'Popular essentials'}</h2></div><span className="muted">{filtered.length} products</span></div><div className="productgrid">{filtered.map(p=><article className="product" key={p.id}><div className="productimg"><img src={p.image_url||'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500'}/>{p.prescription_required&&<span className="rx">Prescription required</span>}</div><div className="productbody"><small>{p.category}</small><h3>{p.name}</h3><p>{p.description}</p><div className="productfoot"><b>{money(p.price)}</b><button className="add" onClick={()=>add(p)} disabled={p.stock<1}>Add <Plus size={15}/></button></div></div></article>)}</div>{!filtered.length&&<p className="empty">No matching products found. Try another search.</p>}</section>
 <section className="wrap banner"><div><span className="eyebrow">EASY PRESCRIPTION ORDERS</span><h2>Your prescription, our care.</h2><p>Upload a clear prescription for pharmacist review before eligible medicines are dispensed.</p><Link to="/prescription" className="btn light">Upload prescription <ArrowRight size={17}/></Link></div><UploadCloud size={86}/></section></main><Footer/></>}/>
 <Route path="/login" element={<Auth onLogin={login} onRegister={register} onGoogleLogin={googleLogin} user={user}/>}/>
 <Route path="/cart" element={<Cart cart={cart} setCart={setCart} user={user} refresh={refresh} offer={offer}/>}/>
 <Route path="/prescription" element={<Prescription user={user}/>}/>
 <Route path="/orders" element={<Orders user={user}/>}/>
 <Route path="/product/:id" element={<ProductDetails products={products} add={add} wishlist={wishlist} toggleWishlist={toggleWishlist} user={user}/>}/>
 <Route path="/wishlist" element={<WishlistPage wishlist={wishlist} add={add} toggleWishlist={toggleWishlist} user={user}/>}/>
 <Route path="/profile" element={<ProfilePage user={user} setUser={setUser}/>}/>
 <Route path="/admin" element={user?.role==='admin'?<Admin products={products} refresh={refresh} logout={logout} offer={offer} setOffer={setOffer} categories={categories} setCategories={setCategories}/>:<AdminLogin onLogin={login} user={user} logout={logout}/>}/>
 <Route path="*" element={<Navigate to="/"/>}/>
 </Routes>
 <ChatbotAndWhatsApp />
 </div>
}

function ChatbotAndWhatsApp(){
  const [open,setOpen]=useState(false);
  const [input,setInput]=useState('');
  const [msgs,setMsgs]=useState([{from:'bot',text:'Hello! Welcome to Vaidhya Pharmacy. Ask me about store timings, delivery, coupons, or order tracking. For medical advice, please consult our pharmacist.'}]);
  const reply=(q)=>{
    const s=q.toLowerCase();
    if(s.includes('dose')||s.includes('dosage')||s.includes('medicine for')||s.includes('symptom')||s.includes('fever')||s.includes('pain')||s.includes('diagnos'))
      return 'I cannot diagnose medical conditions or recommend medicines/dosages. Please consult our qualified pharmacist at 99819 22469 or via WhatsApp.';
    if(s.includes('time')||s.includes('timing')||s.includes('open')||s.includes('hour')||s.includes('address')||s.includes('location'))
      return 'We are open Monday–Sunday at 3662-E, Sector Sudama Nagar, Indore. Call us at 99819 22469.';
    if(s.includes('offer')||s.includes('coupon')||s.includes('discount'))
      return 'Use code VAIDHYA10 for 10% OFF or HEALTH50 for ₹50 OFF on orders above ₹200!';
    if(s.includes('deliver')||s.includes('shipping'))
      return 'We deliver across Indore and locations outside Indore. Cash on Delivery (COD), UPI, and Online Payment are supported.';
    if(s.includes('order')||s.includes('track'))
      return 'You can track your orders anytime on the Track Order page (/orders) after signing in.';
    return 'Thank you for reaching out! You can browse medicines, upload prescriptions, or chat with us on WhatsApp at +91 99819 22469.';
  };
  const send=(e)=>{
    e.preventDefault();
    if(!input.trim())return;
    const q=input.trim();
    setMsgs(m=>[...m,{from:'user',text:q},{from:'bot',text:reply(q)}]);
    setInput('');
  };
  return <div className="floating-actions">
    {open&&<div className="chat-box">
      <div className="chat-head"><span>Vaidhya Assistant</span><button onClick={()=>setOpen(false)}>×</button></div>
      <div className="chat-body">{msgs.map((m,i)=><div key={i} className={'chat-msg '+m.from}>{m.text}</div>)}</div>
      <form className="chat-foot" onSubmit={send}><input value={input} onChange={e=>setInput(e.target.value)} placeholder="Ask a question..."/><button type="submit">Send</button></form>
    </div>}
    <a className="wa-fab" href="https://wa.me/919981922469" target="_blank" rel="noreferrer" title="Chat on WhatsApp"><svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.531.078-1.203.109-1.938-.125-.453-.141-1.031-.328-1.766-.656-3.094-1.344-5.109-4.469-5.266-4.672-.156-.203-1.266-1.688-1.266-3.219s.797-2.281 1.078-2.594c.281-.313.625-.391.828-.391.203 0 .406.016.594.016.188 0 .438-.078.688.516.25.609.859 2.094.938 2.25.078.156.125.344.031.547-.094.203-.141.328-.297.5-.156.172-.313.391-.453.516-.156.141-.313.297-.141.594.172.297.766 1.266 1.656 2.063 1.141 1.016 2.094 1.328 2.391 1.484.297.156.469.125.641-.078.172-.203.734-.859.938-1.156.203-.297.391-.25.656-.156.266.094 1.688.797 1.984.938.297.141.484.219.563.344.078.125.078.734-.172 1.438z"/></svg></a>
    <button className="chat-fab" onClick={()=>setOpen(!open)}><MessageCircle size={18}/> {open?'Close Chat':'Help Chat'}</button>
  </div>;
}

function Footer(){return <footer id="contact"><div className="wrap footgrid"><div><div className="brand inverse"><span className="brandmark"><Activity/></span><span>Vaidhya <b>Pharmacy</b><small>Your Trusted Healthcare Partner</small></span></div><p>Everyday healthcare, made more accessible.</p></div><div><b>Contact</b><p><Phone size={15}/> 99819 22469</p><p><MapPin size={15}/> 3662-E, Sector Sudama Nagar</p><small>Store timings and delivery coverage to be confirmed.</small></div><div><b>Customer care</b><p>Orders & delivery</p><p>Prescription assistance</p><p>Returns & refunds policy</p></div></div><div className="copyright">© {new Date().getFullYear()} Vaidhya Pharmacy. All rights reserved.</div></footer>}
function Auth({onLogin,onRegister,onGoogleLogin}){const [mode,setMode]=useState('login'),[form,setForm]=useState({name:'',email:'',phone:'',password:''}),[err,setErr]=useState(''),[busy,setBusy]=useState(false);const nav=useNavigate();const change=e=>setForm({...form,[e.target.name]:e.target.value});const submit=async e=>{e.preventDefault();setErr('');setBusy(true);try{if(mode==='login'){const u=await onLogin(form.email,form.password);nav(u?.role==='admin'?'/admin':'/')}else{await onRegister(form);nav('/')}}catch(e){setErr(e.response?.data?.detail||'Could not sign in. Please try again.')}finally{setBusy(false)}};const handleGoogle=async()=>{setErr('');const clientId=import.meta.env.VITE_GOOGLE_CLIENT_ID;if(clientId&&window.google?.accounts?.id){window.google.accounts.id.initialize({client_id:clientId,callback:async(resp)=>{try{setBusy(true);await onGoogleLogin({credential:resp.credential});nav('/')}catch(e){setErr(e.response?.data?.detail||'Google sign-in failed.')}finally{setBusy(false)}}});window.google.accounts.id.prompt();return;}const gEmail=window.prompt('Enter your Google email to continue with Google (set VITE_GOOGLE_CLIENT_ID for one-tap OAuth):','user@gmail.com');if(!gEmail)return;try{setBusy(true);await onGoogleLogin({email:gEmail,name:gEmail.split('@')[0]});nav('/')}catch(e){setErr(e.response?.data?.detail||'Google sign-in failed.')}finally{setBusy(false)}};return <div className="authpage"><form className="authcard" onSubmit={submit}><span className="eyebrow">WELCOME TO VAIDHYA</span><h2>{mode==='login'?'Welcome back':'Create your account'}</h2><p>Sign in to manage your orders and healthcare essentials.</p>{mode==='register'&&<><label>Full name<input name="name" required value={form.name} onChange={change}/></label><label>Phone number<input name="phone" value={form.phone} onChange={change}/></label></>}<label>Email address<input name="email" type="email" required value={form.email} onChange={change}/></label><label>Password<input name="password" type="password" minLength="8" required value={form.password} onChange={change}/></label>{err&&<div className="error">{err}</div>}<button className="btn full" disabled={busy}>{busy?'Please wait…':mode==='login'?'Sign in':'Create account'}</button><div style={{display:'flex',alignItems:'center',gap:'10px',margin:'14px 0',color:'#94a3b8',fontSize:'12px'}}><hr style={{flex:1,border:0,borderTop:'1px solid #e2e8f0'}}/>OR<hr style={{flex:1,border:0,borderTop:'1px solid #e2e8f0'}}/></div><button type="button" className="btn ghost full" disabled={busy} onClick={handleGoogle}><svg width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"/><path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"/></svg> Continue with Google</button><button type="button" className="switch" onClick={()=>setMode(mode==='login'?'register':'login')}>{mode==='login'?'New here? Create an account':'Already registered? Sign in'}</button><small className="muted">Customer accounts cannot access the admin dashboard.</small></form></div>}
function Cart({cart,setCart,user,refresh,offer}){
  const [address,setAddress]=useState('');
  const [msg,setMsg]=useState('');
  const [busy,setBusy]=useState(false);
  const [rx,setRx]=useState(null);
  const [coupon,setCoupon]=useState('');
  const [appliedCoupon,setAppliedCoupon]=useState('');
  const [couponMsg,setCouponMsg]=useState('');
  const nav=useNavigate();
  const total=cart.reduce((s,p)=>s+p.price*p.qty,0);
  const matchedCoupon=appliedCoupon&&offer?.coupons?.find(c=>c.code===appliedCoupon);
  const isCustomOffer=appliedCoupon&&offer?.active&&offer?.code&&appliedCoupon===offer.code.toUpperCase();
  const discount=matchedCoupon?total*((Number(matchedCoupon.discountPercent)||0)/100):(isCustomOffer?total*((Number(offer.discountPercent)||0)/100):(appliedCoupon==='VAIDHYA10'?total*0.1:(appliedCoupon==='HEALTH50'&&total>=200?50:0)));
  const finalTotal=Math.max(0,Math.round((total-discount)*100)/100);
  const needsRx=cart.some(p=>p.prescription_required);

  const applyCoupon=()=>{
    const code=coupon.trim().toUpperCase();
    const found=offer?.coupons?.find(c=>c.code===code);
    if(found){
      const min=Number(found.minOrder)||0;
      if(total<min){
        setAppliedCoupon('');
        setCouponMsg(`❌ ${code} is valid on orders above ₹${min}.`);
        return;
      }
      setAppliedCoupon(code);
      setCouponMsg(`✅ ${code} applied (${found.discountPercent}% OFF)`);
    }else if(code&&offer?.active&&offer?.code&&code===offer.code.toUpperCase()){
      setAppliedCoupon(code);
      setCouponMsg(`✅ ${code} applied (${offer.discountPercent}% OFF)`);
    }else if(code==='VAIDHYA10'){
      setAppliedCoupon('VAIDHYA10');
      setCouponMsg('✅ VAIDHYA10 applied (10% OFF)');
    }else if(code==='HEALTH50'){
      if(total<200){
        setCouponMsg('HEALTH50 requires a minimum order of ₹200.');
        return;
      }
      setAppliedCoupon('HEALTH50');
      setCouponMsg('✅ HEALTH50 applied (₹50 OFF)');
    }else{
      setAppliedCoupon('');
      setCouponMsg(`❌ Invalid coupon code. Try ${offer?.code||'VAIDHYA10'}.`);
    }
  };

  const place=async()=>{
    if(!user){
      setMsg('Please sign in or create an account to place your order.');
      setTimeout(()=>nav('/login'), 1200);
      return;
    }
    if(!address || address.trim().length < 5){
      setMsg('Please enter a delivery address (at least 5 characters).');
      return;
    }
    if(needsRx && !rx){
      setMsg('Please upload your doctor prescription on the Prescription page and enter the Reference ID below.');
      return;
    }
    setBusy(true);
    setMsg('');
    try{
      const r=await api.post('/orders',{
        items:cart.map(p=>({product_id:p.id,quantity:p.qty})),
        address:address.trim(),
        payment_method:'COD',
        prescription_id:rx,
        coupon_code:appliedCoupon||undefined
      });
      setMsg(`✅ Order #${r.data.id} placed successfully! Status: ${r.data.status}`);
      setCart([]);
      refresh();
    }catch(e){
      setMsg(e.response?.data?.detail||'Could not place order. Please try again.');
    }finally{
      setBusy(false);
    }
  };

  const fillSampleAddress = () => {
    setAddress('3662-E, Sector Sudama Nagar, Indore, MP - 452009');
  };

  return (
    <main className="wrap page">
      <span className="eyebrow">YOUR SELECTION</span>
      <h1>Shopping cart</h1>
      {!cart.length ? (
        <div className="emptybox">
          Your cart is empty. <Link to="/">Continue shopping</Link>
        </div>
      ) : (
        <div className="cartlayout">
          <div className="panel">
            {cart.map(p => (
              <div className="cartrow" key={p.id}>
                <img src={p.image_url} alt={p.name} />
                <div className="grow">
                  <b>{p.name}</b>
                  {p.prescription_required && (
                    <span style={{display:'inline-block',background:'#fee2e2',color:'#b91c1c',fontSize:'11px',fontWeight:600,padding:'2px 6px',borderRadius:'4px',marginLeft:'8px'}}>
                      Rx Required
                    </span>
                  )}
                  <small>{money(p.price)} each</small>
                  <button className="textbtn" onClick={()=>setCart(cart.filter(x=>x.id!==p.id))}>Remove</button>
                </div>
                <div className="qty">
                  <button onClick={()=>setCart(cart.map(x=>x.id===p.id?{...x,qty:Math.max(1,x.qty-1)}:x))}>−</button>
                  {p.qty}
                  <button onClick={()=>setCart(cart.map(x=>x.id===p.id?{...x,qty:Math.min(50,x.qty+1)}:x))}>+</button>
                </div>
              </div>
            ))}
          </div>

          <div className="panel summary">
            <h3>Order summary</h3>
            <div className="sumline"><span>Subtotal</span><b>{money(total)}</b></div>
            <div className="sumline"><span>Delivery</span><span>Free (Cash on Delivery)</span></div>

            {!user && (
              <div style={{background:'#fef3c7',border:'1px solid #fde68a',padding:'10px',borderRadius:'6px',fontSize:'13px',marginBottom:'12px',color:'#92400e'}}>
                ℹ️ You are not signed in. <Link to="/login" style={{textDecoration:'underline',fontWeight:600}}>Sign in or create account</Link> to complete checkout.
              </div>
            )}

            <label>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'4px'}}>
                <span>Delivery address</span>
                <button type="button" onClick={fillSampleAddress} style={{background:'none',border:'none',color:'#0284c7',fontSize:'12px',cursor:'pointer',textDecoration:'underline'}}>
                  Fill sample address
                </button>
              </div>
              <textarea 
                value={address} 
                onChange={e=>setAddress(e.target.value)} 
                placeholder="Enter complete delivery address (street, house no., city)"
                rows={3}
              />
            </label>

            {needsRx && (
              <div style={{background:'#eff6ff',border:'1px solid #bfdbfe',padding:'10px',borderRadius:'6px',fontSize:'13px',margin:'10px 0'}}>
                <b style={{color:'#1e40af'}}>📋 Prescription Required</b>
                <p style={{margin:'4px 0',color:'#1e3a8a'}}>One or more items in your cart require a valid prescription.</p>
                <Link to="/prescription" style={{color:'#2563eb',fontWeight:600,textDecoration:'underline'}}>
                  Upload prescription first →
                </Link>
                <label style={{marginTop:'8px',display:'block'}}>
                  Prescription Reference ID:
                  <input 
                    type="number" 
                    value={rx||''} 
                    onChange={e=>setRx(Number(e.target.value)||null)}
                    placeholder="e.g. 1"
                    style={{marginTop:'4px'}}
                  />
                </label>
              </div>
            )}

            <label style={{marginTop:'10px'}}>
              <span>Promo / Coupon Code</span>
              <div style={{display:'flex',gap:'8px',marginTop:'4px'}}>
                <input
                  value={coupon}
                  onChange={e=>setCoupon(e.target.value)}
                  placeholder="Enter VAIDHYA10 or HEALTH50"
                  style={{flex:1}}
                />
                <button type="button" className="btn ghost" onClick={applyCoupon} style={{padding:'10px 14px'}}>Apply</button>
              </div>
              {couponMsg&&<small style={{display:'block',marginTop:'4px',color:couponMsg.includes('✅')?'#065f46':'#b91c1c'}}>{couponMsg}</small>}
            </label>

            {discount>0&&<div className="sumline" style={{color:'#065f46'}}><span>Discount ({appliedCoupon})</span><b>−{money(discount)}</b></div>}
            <div className="sumline total"><span>Total</span><b>{money(finalTotal)}</b></div>

            <button 
              className="btn full" 
              disabled={busy} 
              onClick={place}
            >
              {busy ? 'Placing order…' : !user ? 'Sign in & Place Order' : 'Place Cash on Delivery Order'}
            </button>

            {msg && (
              <p style={{marginTop:'12px',padding:'10px',borderRadius:'6px',background:msg.includes('✅')?'#ecfdf5':'#fef2f2',color:msg.includes('✅')?'#065f46':'#991b1b',border:msg.includes('✅')?'1px solid #a7f3d0':'1px solid #fecaca',fontSize:'14px',fontWeight:500}}>
                {msg}
              </p>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
function Prescription({user}){const [file,setFile]=useState(null),[msg,setMsg]=useState('');const nav=useNavigate();const upload=async()=>{if(!user){nav('/login');return}if(!file)return;const data=new FormData();data.append('file',file);try{const r=await api.post('/prescriptions',data);setMsg(`Uploaded. Your prescription reference is #${r.data.id}. Status: ${r.data.status}`)}catch(e){setMsg(e.response?.data?.detail||'Upload failed')}};return <main className="wrap page narrow"><span className="eyebrow">PHARMACIST REVIEW</span><h1>Upload prescription</h1><div className="panel uploadbox"><UploadCloud size={42}/><h3>Share your prescription securely</h3><p>Accepted formats: PDF, JPG, PNG. Maximum 5 MB. A pharmacist must review it before prescription medicines can be dispensed.</p><input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={e=>setFile(e.target.files[0])}/>{file&&<small>{file.name}</small>}<button className="btn" disabled={!file} onClick={upload}>Upload for review</button>{msg&&<p className="notice">{msg}</p>}</div></main>}
function Orders({user}){
 const [rows,setRows]=useState([]),[err,setErr]=useState(''),[msg,setMsg]=useState('');
 const loadOrders=()=>{if(user)api.get('/orders/mine').then(r=>setRows(r.data)).catch(e=>setErr(e.response?.data?.detail||'Unable to load orders'))};
 useEffect(loadOrders,[user]);
 const cancelOrder=async(id)=>{
  const reason=window.prompt('Reason for cancellation (optional):','Changed my mind');
  if(reason===null)return;
  try{await api.post(`/orders/${id}/cancel`,{reason});setMsg(`Order #${id} cancelled`);loadOrders();}catch(e){setErr(e.response?.data?.detail||'Could not cancel order');}
 };
 const requestReturn=async(id)=>{
  const reason=window.prompt('Reason for return:');
  if(!reason)return;
  try{await api.post(`/orders/${id}/return`,{reason});setMsg(`Return requested for Order #${id}`);loadOrders();}catch(e){setErr(e.response?.data?.detail||'Could not request return');}
 };
 if(!user)return <main className="wrap page"><h1>Your orders</h1><p>Please <Link to="/login">sign in</Link> to view your orders.</p></main>;
 return <main className="wrap page"><span className="eyebrow">YOUR ACCOUNT</span><h1>Order history</h1>{err&&<p className="error">{err}</p>}{msg&&<p className="notice">{msg}</p>}{rows.map(o=><div className="panel ordercard" key={o.id} style={{flexWrap:'wrap',gap:'10px'}}><div><b>Order #{o.id}</b><small style={{display:'block'}}>{new Date(o.created_at).toLocaleString()}</small><small className="muted">{o.payment_method} ({o.payment_status||'pending'})</small></div><b>{money(o.total)}</b><div style={{display:'flex',alignItems:'center',gap:'8px',flexWrap:'wrap'}}><span className="status">{o.status}</span>{o.return_status&&<span className="status">Return: {o.return_status}</span>}{['Pending','Confirmed'].includes(o.status)&&<button type="button" className="textbtn dangertext" onClick={()=>cancelOrder(o.id)}>Cancel</button>}{o.status==='Delivered'&&!o.return_status&&<button type="button" className="textbtn" onClick={()=>requestReturn(o.id)}><RotateCcw size={14}/> Return</button>}</div></div>)}{!rows.length&&!err&&<p className="muted">No orders yet.</p>}</main>;
}

function AdminLogin({onLogin,user,logout}){
  const [email,setEmail]=useState('admin@vaidhya.com');
  const [password,setPassword]=useState('Admin@123456');
  const [err,setErr]=useState('');
  const [busy,setBusy]=useState(false);
  const [showPass,setShowPass]=useState(false);
  const nav=useNavigate();
  const handleLogin=async(e)=>{
    if(e)e.preventDefault();
    setErr('');
    setBusy(true);
    try{
      const u=await onLogin(email,password);
      if(u?.role==='admin'){nav('/admin');}
      else{setErr('This account exists but does not have administrator privileges.');}
    }catch(e){
      setErr(e.response?.data?.detail||'Incorrect admin email or password.');
    }finally{
      setBusy(false);
    }
  };
  const quickFill=(em,pw)=>{setEmail(em);setPassword(pw);setErr('');};
  return <div className="authpage">
    <form className="authcard" onSubmit={handleLogin} style={{maxWidth:'440px'}}>
      <div style={{display:'flex',alignItems:'center',gap:'8px',color:'#087b5c',marginBottom:'8px'}}>
        <ShieldCheck size={28}/>
        <span className="eyebrow" style={{margin:0,fontSize:'13px'}}>CONTROL CENTRE</span>
      </div>
      <h2 style={{marginTop:0}}>Admin portal sign-in</h2>
      <p>Restricted area for pharmacy administrators and staff.</p>
      {user&&user.role!=='admin'&&<div style={{background:'#fffbeb',border:'1px solid #fde68a',padding:'10px 12px',borderRadius:'8px',fontSize:'12px',color:'#92400e',marginBottom:'14px'}}>
        Currently signed in as customer (<b>{user.email}</b>). Please sign in with admin credentials below or <button type="button" onClick={logout} style={{color:'#b45309',fontWeight:'bold',textDecoration:'underline',border:'none',background:'none',cursor:'pointer',padding:0}}>log out</button>.
      </div>}
      <label>Admin Email<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="admin@vaidhya.com"/></label>
      <label>Password
        <div style={{position:'relative'}}>
          <input type={showPass?'text':'password'} required value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••••••"/>
          <button type="button" onClick={()=>setShowPass(!showPass)} style={{position:'absolute',right:'10px',top:'50%',transform:'translateY(-50%)',border:'none',background:'none',fontSize:'12px',color:'#087b5c',cursor:'pointer'}}>{showPass?'Hide':'Show'}</button>
        </div>
      </label>
      {err&&<div className="error">{err}</div>}
      <button className="btn full" disabled={busy} style={{marginTop:'10px'}}>{busy?'Authenticating…':'Sign in to Admin Dashboard'}</button>
      <Link to="/" style={{textAlign:'center',marginTop:'14px',fontSize:'13px',color:'#617383',display:'block'}}>← Return to Customer Storefront</Link>
    </form>
  </div>;
}
function Admin({products,refresh,offer,setOffer,categories,setCategories}){
 const [tab,setTab]=useState('Dashboard'),[summary,setSummary]=useState(null),[orders,setOrders]=useState([]),[allProducts,setAllProducts]=useState([]),[prescriptions,setPrescriptions]=useState([]),[customers,setCustomers]=useState([]),[reports,setReports]=useState(null),[error,setError]=useState(''),[message,setMessage]=useState(''),[editing,setEditing]=useState(null);
 const [catName,setCatName]=useState('');
 const [catIcon,setCatIcon]=useState('💊');
 const [offerText,setOfferText]=useState(offer?.text||'');
 const [offerCode,setOfferCode]=useState(offer?.code||'VAIDHYA10');
 const [offerDiscount,setOfferDiscount]=useState(offer?.discountPercent??10);
 const [offerActive,setOfferActive]=useState(offer?.active??true);
 const [newCouponCode,setNewCouponCode]=useState('');
 const [newCouponPct,setNewCouponPct]=useState('15');
 const [newCouponMin,setNewCouponMin]=useState('0');
 useEffect(()=>{if(offer){setOfferText(offer.text);setOfferCode(offer.code||'VAIDHYA10');setOfferDiscount(offer.discountPercent??10);setOfferActive(offer.active)}},[offer]);
 const blank={name:'',category:'Medicines',description:'',price:'',stock:'',image_url:'',prescription_required:false};
 const [form,setForm]=useState(blank);
 const load=async()=>{try{const [a,b,c,d,e,f]=await Promise.all([api.get('/admin/summary'),api.get('/admin/orders'),api.get('/admin/products'),api.get('/admin/prescriptions'),api.get('/admin/customers'),api.get('/admin/reports')]);setSummary(a.data);setOrders(b.data);setAllProducts(c.data);setPrescriptions(d.data);setCustomers(e.data);setReports(f.data);setError('')}catch(e){setError(e.response?.data?.detail||'Unable to load admin data. Please sign in with an administrator account.')}};
 useEffect(()=>{load()},[]);
 const saveProduct=async e=>{e.preventDefault();try{const payload={...form,price:Number(form.price),stock:Number(form.stock)};if(editing)await api.put(`/admin/products/${editing}`,payload);else await api.post('/admin/products',payload);setForm(blank);setEditing(null);setMessage(editing?'Product updated':'Product added');refresh();load()}catch(e){setError(e.response?.data?.detail||'Could not save product')}};
 const editProduct=p=>{setEditing(p.id);setForm({name:p.name,category:p.category,description:p.description,price:String(p.price),stock:String(p.stock),image_url:p.image_url||'',prescription_required:p.prescription_required});setTab('Products');window.scrollTo({top:0,behavior:'smooth'})};
 const removeProduct=async id=>{if(!confirm('Deactivate this product from the customer catalogue?'))return;try{await api.delete(`/admin/products/${id}`);setMessage('Product deactivated');refresh();load()}catch(e){setError(e.response?.data?.detail||'Could not deactivate product')}};
 const updateStatus=async(id,status)=>{try{await api.put(`/admin/orders/${id}/status`,{status});setMessage(`Order #${id} updated`);load()}catch(e){setError(e.response?.data?.detail||'Could not update order')}};
 const review=async(id,status)=>{try{await api.put(`/admin/prescriptions/${id}/review`,{status});setMessage(`Prescription #${id}: ${status}`);load()}catch(e){setError(e.response?.data?.detail||'Review failed')}};
 const download=async(id)=>{try{const r=await api.get(`/admin/prescriptions/${id}/file`,{responseType:'blob'});const url=URL.createObjectURL(r.data);const a=document.createElement('a');a.href=url;a.download=`prescription-${id}`;a.click();URL.revokeObjectURL(url)}catch(e){setError('Unable to open this prescription file')}};
 const navItems=[['Dashboard',LayoutDashboard],['Orders',ClipboardList],['Products',Package],['Categories',Boxes],['Inventory',Boxes],['Prescriptions',UploadCloud],['Customers',Users],['Offer Tag',Activity],['Reports',Activity]];
 return <main className="adminpage"><aside className="adminside"><div className="brand inverse"><span className="brandmark"><Activity/></span><span>Vaidhya <b>Admin</b><small>Management portal</small></span></div><div className="adminnav">{navItems.map(([name,Icon])=><button key={name} className={tab===name?'sideactive':''} onClick={()=>setTab(name)}><Icon size={18}/>{name}</button>)}</div><div className="adminsecure"><ShieldCheck size={16}/> Private admin access</div><Link to="/" className="adminback">← View customer website</Link></aside>
 <section className="adminmain"><div className="adminbar"><div><span className="eyebrow">VAIDHYA PHARMACY · CONTROL CENTRE</span><h1>{tab}</h1><p className="muted">Manage your pharmacy operations from one place.</p></div><div className="adminbaractions"><span className="adminbadge"><ShieldCheck/> Authorized admin</span><button className="refreshbtn" onClick={load}>↻ Refresh</button></div></div>
 {error&&<p className="error">{error}</p>}{message&&<p className="notice">{message}</p>}
 {tab==='Dashboard'&&<>{summary&&<div className="metricgrid"><div className="metric"><small>Total orders</small><b>{summary.orders}</b><span>All time</span></div><div className="metric"><small>Gross order value</small><b>{money(summary.sales)}</b><span>Recorded orders</span></div><div className="metric"><small>Customers</small><b>{summary.customers}</b><span>Registered accounts</span></div><div className="metric"><small>Low-stock items</small><b>{summary.low_stock}</b><span>Below 10 units</span></div></div>}
 <div className="admincards"><section className="panel adminsection"><div className="sectionhead"><h2>Recent orders</h2><button className="textbtn" onClick={()=>setTab('Orders')}>View all →</button></div><div className="tablewrap"><table><thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead><tbody>{orders.slice(0,6).map(o=><tr key={o.id}><td>#{o.id}</td><td>{o.customer}<small>{o.email}</small></td><td>{money(o.total)}</td><td><span className="status">{o.status}</span></td></tr>)}</tbody></table></div></section><section className="panel adminsection"><h2>Needs attention</h2><div className="quickstat"><b>{prescriptions.filter(p=>p.status==='Pending review').length}</b><span>Prescriptions awaiting review</span><button onClick={()=>setTab('Prescriptions')}>Review now →</button></div><div className="quickstat"><b>{allProducts.filter(p=>p.stock<10&&p.active).length}</b><span>Products with low stock</span><button onClick={()=>setTab('Inventory')}>Check inventory →</button></div><div className="quickstat"><b>{orders.filter(o=>o.status==='Pending').length}</b><span>New orders pending</span><button onClick={()=>setTab('Orders')}>Manage orders →</button></div></section></div></>}
 {tab==='Orders'&&<section className="panel adminsection"><div className="sectionhead"><h2>Order management</h2><span className="muted">{orders.length} orders</span></div><div className="tablewrap"><table><thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Placed</th><th>Status</th></tr></thead><tbody>{orders.map(o=><tr key={o.id}><td>#{o.id}</td><td>{o.customer}<small>{o.email}</small></td><td>{o.items?.map(i=>`${i.name} ×${i.quantity}`).join(', ')}</td><td>{money(o.total)}</td><td>{new Date(o.created_at).toLocaleDateString()}</td><td><select value={o.status} onChange={e=>updateStatus(o.id,e.target.value)}>{['Pending','Processing','Shipped','Delivered','Cancelled','Awaiting pharmacist review','Rejected'].map(s=><option key={s}>{s}</option>)}</select></td></tr>)}</tbody></table></div></section>}
 {tab==='Products'&&<><section className="panel adminsection" id="add"><div className="sectionhead"><h2>{editing?'Edit product':'Add a product'}</h2>{editing&&<button className="textbtn" onClick={()=>{setEditing(null);setForm(blank)}}>Cancel edit</button>}</div><form className="productform" onSubmit={saveProduct}><label>Product name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><label>Category<input required value={form.category} onChange={e=>setForm({...form,category:e.target.value})}/></label><label>Price (INR)<input type="number" min="0.01" step="0.01" required value={form.price} onChange={e=>setForm({...form,price:e.target.value})}/></label><label>Stock quantity<input type="number" min="0" required value={form.stock} onChange={e=>setForm({...form,stock:e.target.value})}/></label><label>Image URL<input value={form.image_url} onChange={e=>setForm({...form,image_url:e.target.value})} placeholder="https://... or upload below"/></label><label>Upload Medicine Image<input type="file" accept="image/*" onChange={e=>{const f=e.target.files?.[0];if(!f)return;const r=new FileReader();r.onload=()=>setForm(prev=>({...prev,image_url:String(r.result||'')}));r.readAsDataURL(f);}}/></label>{form.image_url&&<div className="wide" style={{display:'flex',alignItems:'center',gap:'12px'}}><img src={form.image_url} alt="Preview" style={{width:'64px',height:'64px',objectFit:'cover',borderRadius:'8px',border:'1px solid #e2e8f0'}}/><small className="muted">Image preview</small></div>}<label className="wide">Description<textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label><label className="check wide"><input type="checkbox" checked={form.prescription_required} onChange={e=>setForm({...form,prescription_required:e.target.checked})}/> Prescription required</label><button className="btn">{editing?'Update product':'Add product'}</button></form></section><section className="panel adminsection"><h2>Product catalogue</h2><div className="tablewrap"><table><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Visibility</th><th>Actions</th></tr></thead><tbody>{allProducts.map(p=><tr key={p.id}><td>{p.name}{p.prescription_required&&<small>Prescription required</small>}</td><td>{p.category}</td><td>{money(p.price)}</td><td>{p.stock}</td><td>{p.active?'Active':'Inactive'}</td><td><button className="textbtn" onClick={()=>editProduct(p)}>Edit</button> · <button className="textbtn dangertext" onClick={()=>removeProduct(p.id)}>Deactivate</button></td></tr>)}</tbody></table></div></section></>}
 {tab==='Inventory'&&<section className="panel adminsection"><div className="sectionhead"><h2>Inventory control</h2><span className="muted">Low stock threshold: 10 units</span></div><div className="tablewrap"><table><thead><tr><th>Product</th><th>Category</th><th>Available stock</th><th>Stock status</th><th>Action</th></tr></thead><tbody>{allProducts.filter(p=>p.active).map(p=><tr key={p.id}><td>{p.name}</td><td>{p.category}</td><td>{p.stock}</td><td><span className={p.stock<10?'stocklow':'stockok'}>{p.stock<10?'Low stock':'In stock'}</span></td><td><button className="textbtn" onClick={()=>editProduct(p)}>Update stock</button></td></tr>)}</tbody></table></div></section>}
 {tab==='Prescriptions'&&<section className="panel adminsection"><div className="sectionhead"><h2>Prescription review queue</h2><span className="muted">Only authorized admins can access uploaded files</span></div><div className="tablewrap"><table><thead><tr><th>Reference</th><th>Customer</th><th>Document</th><th>Uploaded</th><th>Status</th><th>Review</th></tr></thead><tbody>{prescriptions.map(p=><tr key={p.id}><td>RX-{p.id}</td><td>{p.customer}<small>{p.customer_email}</small></td><td><button className="textbtn" onClick={()=>download(p.id)}>{p.filename} ↧</button></td><td>{new Date(p.created_at).toLocaleDateString()}</td><td>{p.status}</td><td><div className="actionrow"><button className="approve" onClick={()=>review(p.id,'Approved')}>Approve</button><button className="reject" onClick={()=>review(p.id,'Rejected')}>Reject</button></div></td></tr>)}</tbody></table></div>{!prescriptions.length&&<p className="muted">No prescriptions have been uploaded yet.</p>}</section>}
 {tab==='Customers'&&<section className="panel adminsection"><div className="sectionhead"><h2>Customer directory</h2><span className="muted">{customers.length} registered customers</span></div><div className="tablewrap"><table><thead><tr><th>Customer</th><th>Email</th><th>Phone</th><th>Orders</th><th>Joined</th></tr></thead><tbody>{customers.map(c=><tr key={c.id}><td>{c.name}</td><td>{c.email}</td><td>{c.phone||'—'}</td><td>{c.orders}</td><td>{new Date(c.joined).toLocaleDateString()}</td></tr>)}</tbody></table></div></section>}
 {tab==='Categories'&&<><section className="panel adminsection"><h2>Add New Category</h2><form className="productform" onSubmit={async e=>{e.preventDefault();try{const r=await api.post('/admin/categories',{name:catName,icon:catIcon});setCategories(old=>old.some(c=>c.name.toLowerCase()===r.data.name.toLowerCase())?old:[...old,r.data]);setCatName('');setMessage(`Category "${r.data.name}" added`);}catch(err){setError(err.response?.data?.detail||'Could not add category')}}}><label>Category Name<input value={catName} onChange={e=>setCatName(e.target.value)} required placeholder="e.g. First Aid"/></label><label>Icon / Emoji<input value={catIcon} onChange={e=>setCatIcon(e.target.value)} placeholder="💊"/></label><button className="btn" type="submit">Add Category</button></form></section><section className="panel adminsection"><h2>Existing Categories</h2><div className="inventorylist">{(categories||[]).map(c=><div key={c.name}><span>{c.icon} {c.name}</span><button className="textbtn dangertext" onClick={async()=>{await api.delete(`/admin/categories/${encodeURIComponent(c.name)}`);setCategories(old=>old.filter(x=>x.name!==c.name));setMessage(`Category "${c.name}" removed`);}}>Remove</button></div>)}</div></section></>}
 {tab==='Offer Tag'&&<><section className="panel adminsection"><h2>Manage Storefront Offer Tag &amp; Coupon</h2><form className="productform" onSubmit={async e=>{e.preventDefault();try{const r=await api.put('/admin/offer',{text:offerText,code:offerCode,discountPercent:Number(offerDiscount),active:offerActive});setOffer(r.data);setMessage(`Offer tag updated (${r.data.code} - ${r.data.discountPercent}% OFF)`);}catch(err){setError(err.response?.data?.detail||'Could not update offer tag')}}}><label className="wide">Offer Banner Text<input value={offerText} onChange={e=>setOfferText(e.target.value)} required placeholder="e.g. 🎉 Special Offer: Use code VAIDHYA10 for 10% OFF"/></label><label>Coupon Code<input value={offerCode} onChange={e=>setOfferCode(e.target.value.toUpperCase())} required placeholder="e.g. VAIDHYA10"/></label><label>Discount (%)<input type="number" min="0" max="100" value={offerDiscount} onChange={e=>setOfferDiscount(e.target.value)} required placeholder="10"/></label><label className="check wide"><input type="checkbox" checked={offerActive} onChange={e=>setOfferActive(e.target.checked)}/> Show offer banner on storefront</label><button className="btn" type="submit">Save Offer Tag</button></form></section><section className="panel adminsection"><h2>Add More Coupon Codes</h2><form className="productform" onSubmit={async e=>{e.preventDefault();try{const r=await api.post('/admin/coupons',{code:newCouponCode,discountPercent:Number(newCouponPct),minOrder:Number(newCouponMin)||0});setOffer(old=>({...old,coupons:[...(old?.coupons||[]).filter(c=>c.code!==r.data.code),r.data]}));setNewCouponCode('');setNewCouponMin('0');setMessage(`Coupon ${r.data.code} (${r.data.discountPercent}% OFF, Min ₹${r.data.minOrder||0}) added`);}catch(err){setError(err.response?.data?.detail||'Could not add coupon')}}}><label>New Coupon Code<input value={newCouponCode} onChange={e=>setNewCouponCode(e.target.value.toUpperCase())} required placeholder="e.g. SAVE20"/></label><label>Discount (%)<input type="number" min="1" max="100" value={newCouponPct} onChange={e=>setNewCouponPct(e.target.value)} required/></label><label>Valid Above Price (₹)<input type="number" min="0" value={newCouponMin} onChange={e=>setNewCouponMin(e.target.value)} placeholder="0 (no minimum)"/></label><button className="btn" type="submit" style={{alignSelf:'end'}}>+ Add Coupon Code</button></form><div className="inventorylist" style={{marginTop:'16px'}}>{(offer?.coupons||[]).map(c=><div key={c.code}><span><b>{c.code}</b> — {c.discountPercent}% OFF {c.minOrder>0?`(Valid above ₹${c.minOrder})`:'(No minimum)'}</span><button className="textbtn dangertext" onClick={async()=>{await api.delete(`/admin/coupons/${encodeURIComponent(c.code)}`);setOffer(old=>({...old,coupons:(old?.coupons||[]).filter(x=>x.code!==c.code)}));setMessage(`Coupon ${c.code} removed`);}}>Remove</button></div>)}</div></section></>}
 {tab==='Reports'&&reports&&<><div className="metricgrid"><div className="metric"><small>Total orders</small><b>{reports.total_orders}</b></div><div className="metric"><small>Gross order value</small><b>{money(reports.gross_order_value)}</b></div><div className="metric"><small>Low-stock products</small><b>{reports.low_stock_products.length}</b></div></div><section className="panel adminsection"><h2>Orders by status</h2>{Object.entries(reports.orders_by_status).map(([name,count])=><div className="reportline" key={name}><span>{name}</span><div><i style={{width:`${Math.max(3,count/Math.max(1,reports.total_orders)*100)}%`}}/></div><b>{count}</b></div>)}<button className="btn" onClick={()=>{const rows=[['Order ID','Customer','Email','Total','Status','Date'],...orders.map(o=>[o.id,o.customer,o.email,o.total,o.status,o.created_at])];const csv=rows.map(r=>r.map(v=>`"${String(v??'').replaceAll('"','""')}"`).join(',')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='vaidhya-orders-report.csv';a.click();URL.revokeObjectURL(a.href)}}>Export orders CSV</button></section></>}
 </section></main>
}
function ProductDetails({products,add,wishlist,toggleWishlist,user}){
 const {id}=useParams();
 const [product,setProduct]=useState(()=>products.find(p=>String(p.id)===String(id))||null);
 const [reviews,setReviews]=useState([]);
 const [rating,setRating]=useState(5);
 const [comment,setComment]=useState('');
 const [msg,setMsg]=useState('');
 useEffect(()=>{
  api.get(`/products/${id}`).then(r=>setProduct(r.data)).catch(()=>{});
  api.get(`/products/${id}/reviews`).then(r=>setReviews(r.data||[])).catch(()=>{});
 },[id]);
 if(!product)return <main className="wrap narrow"><div className="panel"><h2>Product not found</h2><Link to="/" className="btn">Back to shop</Link></div></main>;
 const wished=wishlist.some(w=>w.id===product.id);
 const avgRating=reviews.length?(reviews.reduce((s,r)=>s+r.rating,0)/reviews.length).toFixed(1):null;
 const submitReview=async(e)=>{
  e.preventDefault();
  try{
   const r=await api.post(`/products/${id}/reviews`,{rating,comment});
   setReviews(old=>[r.data,...old]);
   setComment('');
   setMsg('Review submitted!');
  }catch{setMsg('Please login to submit a review');}
 };
 return <main className="wrap narrow" style={{paddingTop:'28px',paddingBottom:'40px'}}>
  <Link to="/" className="textbtn" style={{display:'inline-block',marginBottom:'16px'}}>← Back to products</Link>
  <div className="panel" style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(260px,1fr))',gap:'24px',alignItems:'start'}}>
   <img src={product.image_url||'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500'} alt={product.name} style={{width:'100%',borderRadius:'12px',objectFit:'cover',maxHeight:'340px'}}/>
   <div>
    <small className="eyebrow">{product.category}</small>
    <h1 style={{margin:'6px 0'}}>{product.name}</h1>
    {avgRating&&<div style={{display:'flex',alignItems:'center',gap:'6px',marginBottom:'8px',color:'#f59e0b'}}><Star size={16} fill="#f59e0b"/> <b>{avgRating}</b> <span className="muted">({reviews.length} reviews)</span></div>}
    <p style={{fontSize:'1.5rem',fontWeight:'700',color:'#102b46',margin:'10px 0'}}>{money(product.price)}</p>
    <p className="muted" style={{lineHeight:1.6}}>{product.description}</p>
    {product.prescription_required&&<p className="notice" style={{marginTop:'10px'}}>⚕️ Prescription required — pharmacist verification needed at checkout.</p>}
    <div style={{display:'flex',gap:'12px',marginTop:'18px',flexWrap:'wrap'}}>
     <button className="btn" onClick={()=>add(product)} disabled={product.stock<1}>{product.stock<1?'Out of stock':'Add to cart'}</button>
     <button type="button" className="btn ghost" onClick={()=>toggleWishlist(product)}><Heart size={16} fill={wished?'#ef4444':'none'} color={wished?'#ef4444':'currentColor'}/> {wished?'Saved':'Wishlist'}</button>
    </div>
   </div>
  </div>
  <div className="panel" style={{marginTop:'24px'}}>
   <h2>Customer Reviews ({reviews.length})</h2>
   {user?<form onSubmit={submitReview} style={{display:'grid',gap:'10px',marginBottom:'20px'}}>
    <label>Rating: <select value={rating} onChange={e=>setRating(Number(e.target.value))}>{[5,4,3,2,1].map(n=><option key={n} value={n}>{n} Star{n>1?'s':''}</option>)}</select></label>
    <textarea placeholder="Write your review..." value={comment} onChange={e=>setComment(e.target.value)} required rows={3} style={{padding:'10px',borderRadius:'8px',border:'1px solid #cbd5e1'}}/>
    {msg&&<p className="notice">{msg}</p>}
    <button className="btn" type="submit" style={{width:'fit-content'}}>Submit Review</button>
   </form>:<p className="muted">Please <Link to="/login">login</Link> to write a review.</p>}
   {reviews.length===0?<p className="muted">No reviews yet. Be the first to review!</p>:reviews.map(r=><div key={r.id} style={{borderTop:'1px solid #e2e8f0',padding:'12px 0'}}>
    <div style={{display:'flex',justifyContent:'space-between'}}><b>{r.user_name}</b><span style={{color:'#f59e0b'}}>{'★'.repeat(r.rating)}{'☆'.repeat(5-r.rating)}</span></div>
    <p style={{margin:'6px 0 0'}}>{r.comment}</p>
   </div>)}
  </div>
 </main>;
}

function WishlistPage({wishlist,add,toggleWishlist,user}){
 if(!user)return <main className="wrap narrow"><div className="panel"><h2>My Wishlist</h2><p className="muted">Please <Link to="/login">login</Link> to view your saved items.</p></div></main>;
 return <main className="wrap" style={{paddingTop:'28px',paddingBottom:'40px'}}>
  <div className="sectionhead"><div><span className="eyebrow">SAVED FOR LATER</span><h2>My Wishlist ({wishlist.length})</h2></div></div>
  {wishlist.length===0?<div className="panel"><p className="muted">Your wishlist is empty. Tap the heart icon on any product to save it here.</p><Link to="/" className="btn">Browse medicines</Link></div>:
  <div className="productgrid">{wishlist.map(p=><article className="product" key={p.id}><div className="productimg"><Link to={`/product/${p.id}`}><img src={p.image_url||'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500'}/></Link></div><div className="productbody"><small>{p.category}</small><h3>{p.name}</h3><div className="productfoot"><b>{money(p.price)}</b><div style={{display:'flex',gap:'8px'}}><button className="add" onClick={()=>add(p)}>Add <Plus size={15}/></button><button type="button" className="textbtn dangertext" onClick={()=>toggleWishlist(p)}><Trash2 size={15}/></button></div></div></div></article>)}</div>}
 </main>;
}

function ProfilePage({user,setUser}){
 const [name,setName]=useState(user?.name||'');
 const [phone,setPhone]=useState(user?.phone||'');
 const [addresses,setAddresses]=useState([]);
 const [addrForm,setAddrForm]=useState({label:'Home',fullName:user?.name||'',phone:user?.phone||'',street:'',city:'Indore',pincode:''});
 const [msg,setMsg]=useState('');
 useEffect(()=>{
  if(user){
   api.get('/addresses').then(r=>setAddresses(r.data||[])).catch(()=>{});
  }
 },[user]);
 if(!user)return <Navigate to="/login"/>;
 const saveProfile=async(e)=>{
  e.preventDefault();
  try{
   const r=await api.put('/auth/profile',{name,phone});
   setUser(r.data);
   localStorage.setItem('vaidhya_user',JSON.stringify(r.data));
   setMsg('Profile updated!');
  }catch{setMsg('Could not update profile');}
 };
 const addAddress=async(e)=>{
  e.preventDefault();
  try{
   const r=await api.post('/addresses',addrForm);
   setAddresses(old=>[r.data,...old]);
   setAddrForm({label:'Home',fullName:user?.name||'',phone:user?.phone||'',street:'',city:'Indore',pincode:''});
   setMsg('Address saved!');
  }catch{setMsg('Could not save address');}
 };
 const removeAddress=async(id)=>{
  await api.delete(`/addresses/${id}`);
  setAddresses(old=>old.filter(a=>a.id!==id));
 };
 return <main className="wrap narrow" style={{paddingTop:'28px',paddingBottom:'40px'}}>
  <h1>My Profile</h1>
  {msg&&<p className="notice">{msg}</p>}
  <section className="panel" style={{marginBottom:'24px'}}>
   <h2>Account Details</h2>
   <form className="productform" onSubmit={saveProfile}>
    <label>Full Name<input value={name} onChange={e=>setName(e.target.value)} required/></label>
    <label>Phone<input value={phone} onChange={e=>setPhone(e.target.value)} placeholder="10-digit mobile"/></label>
    <label className="wide">Email<input value={user.email} disabled/></label>
    <button className="btn" type="submit">Save Profile</button>
   </form>
  </section>
  <section className="panel">
   <h2>Saved Delivery Addresses</h2>
   <form className="productform" onSubmit={addAddress} style={{marginBottom:'20px'}}>
    <label>Label<input value={addrForm.label} onChange={e=>setAddrForm({...addrForm,label:e.target.value})} placeholder="Home / Office"/></label>
    <label>Full Name<input value={addrForm.fullName} onChange={e=>setAddrForm({...addrForm,fullName:e.target.value})} required/></label>
    <label>Phone<input value={addrForm.phone} onChange={e=>setAddrForm({...addrForm,phone:e.target.value})} required/></label>
    <label>Pincode<input value={addrForm.pincode} onChange={e=>setAddrForm({...addrForm,pincode:e.target.value})} required/></label>
    <label className="wide">Street Address<input value={addrForm.street} onChange={e=>setAddrForm({...addrForm,street:e.target.value})} required placeholder="House no, sector, landmark"/></label>
    <label>City<input value={addrForm.city} onChange={e=>setAddrForm({...addrForm,city:e.target.value})} required/></label>
    <button className="btn" type="submit" style={{alignSelf:'end'}}>+ Save Address</button>
   </form>
   {addresses.length===0?<p className="muted">No saved addresses yet.</p>:addresses.map(a=><div key={a.id} style={{display:'flex',justifyContent:'space-between',alignItems:'center',borderTop:'1px solid #e2e8f0',padding:'12px 0'}}>
    <div><b>{a.label} — {a.fullName}</b> ({a.phone})<br/><span className="muted">{a.street}, {a.city} - {a.pincode}</span></div>
    <button type="button" className="textbtn dangertext" onClick={()=>removeAddress(a.id)}><Trash2 size={16}/></button>
   </div>)}
  </section>
 </main>;
}

export default App;
