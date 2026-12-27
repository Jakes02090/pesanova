import React,{useEffect,useMemo,useState}from'react';import{NavLink,Route,Routes,useNavigate}from'react-router-dom';import{Activity,ArrowDownLeft,ArrowLeftRight,ArrowUpRight,Bell,Bot,ChartNoAxesCombined,ChevronDown,ChevronRight,CircleHelp,Command,Copy,Eye,EyeOff,Globe,Home,LogOut,Menu,Plus,Search,Settings,ShieldCheck,Wallet as WalletIcon,X}from'lucide-react';import{createChart,AreaSeries}from'lightweight-charts';import{supabase}from'./lib/supabase';
const demoAssets=[{id:'bitcoin',symbol:'BTC',name:'Bitcoin',price:93420.18,change:2.41,color:'#f59e0b',hold:0.024},{id:'ethereum',symbol:'ETH',name:'Ethereum',price:3342.72,change:1.82,color:'#8b9cff',hold:0.42},{id:'solana',symbol:'SOL',name:'Solana',price:188.34,change:-0.74,color:'#9c7bff',hold:8.5},{id:'tether',symbol:'USDT',name:'Tether',price:1,change:0.02,color:'#26a17b',hold:520.00},{id:'binancecoin',symbol:'BNB',name:'BNB',price:712.25,change:0.92,color:'#f3ba2f',hold:1.2}];
const money=n=>new Intl.NumberFormat('en-KE',{style:'currency',currency:'USD',maximumFractionDigits:2}).format(n);const nav=[['Overview',Home,'/app'],['Markets',ChartNoAxesCombined,'/app/markets'],['Trade',ArrowLeftRight,'/app/trade'],['Trading bots',Bot,'/app/bots'],['Wallet',WalletIcon,'/app/wallet'],['Activity',Activity,'/app/activity'],['Profile',Settings,'/app/profile'],['Admin',ShieldCheck,'/app/admin']];
function Brand(){return <div className="brand"><div className="brandmark"><span>p</span><i/></div><span>Pesa<span className="brand-light">Nova</span></span></div>}
function App(){const[session,setSession]=useState(null),[authReady,setAuthReady]=useState(false),[assets,setAssets]=useState(demoAssets),[pricesLive,setPricesLive]=useState(false),[sidebar,setSidebar]=useState(false),[toast,setToast]=useState(''),[accountMenu,setAccountMenu]=useState(false);const navigate=useNavigate();useEffect(()=>{if(!supabase){setAuthReady(true);return}supabase.auth.getSession().then(({data})=>{setSession(data.session);setAuthReady(true)});const{data:{subscription}}=supabase.auth.onAuthStateChange((_e,s)=>setSession(s));return()=>subscription.unsubscribe()},[]);useEffect(()=>{fetch('/api/markets').then(r=>r.ok?r.json():null).then(d=>{if(d?.prices?.length){setAssets(a=>a.map(x=>({...x,...(d.prices.find(p=>p.id===x.id)||{})})));setPricesLive(true)}}).catch(()=>{});},[]);const notify=m=>{setToast(m);setTimeout(()=>setToast(''),3200)};const protectedArea=location.pathname.startsWith('/app');return <div className="app-shell">{protectedArea?<><aside className={`sidebar ${sidebar?'show':''}`}><div className="side-top"><Brand/><button className="icon-btn mobile-only" onClick={()=>setSidebar(false)}><X/></button></div><div className="workspace"><div className="workspace-icon">P</div><div><b>Personal workspace</b><small>Starter account</small></div><ChevronDown size={15}/></div><div className="nav-label">WORKSPACE</div><nav>{nav.map(([label,Icon,path])=><NavLink key={path} to={path} end={path==='/app'} onClick={()=>setSidebar(false)} className={({isActive})=>'nav-link '+(isActive?'active':'')}><Icon size={18}/>{label}{label==='Activity'&&<span className="nav-dot"/>}</NavLink>)}</nav><div className="side-bottom"><div className="help-card"><div className="help-icon"><CircleHelp size={18}/></div><b>Need a hand?</b><p>Explore our quick guides to get started.</p><a href="mailto:support@pesanova.example">Visit help centre <ChevronRight size={13}/></a></div><div className="profile-mini"><div className="avatar">{session?.user?.email?.[0]?.toUpperCase()||'G'}</div><div><b>{session?.user?.email?.split('@')[0]||'Guest trader'}</b><small>{session?'Verified session':'Demo mode'}</small></div><button className="icon-btn" onClick={()=>{supabase?.auth.signOut();setSession(null);navigate('/')}}><LogOut size={16}/></button></div></div></aside><main className="main-area"><header className="topbar"><button className="icon-btn mobile-only" onClick={()=>setSidebar(true)}><Menu/></button><div className="crumb">Workspace <ChevronRight size={14}/> <b>{nav.find(n=>n[2]===location.pathname)?.[0]||'Overview'}</b></div><div className="top-actions"><span className="market-status"><i/> Markets {pricesLive?'live':'preview'}</span><button className="icon-btn"><Bell size={18}/></button><div className="avatar small">{session?.user?.email?.[0]?.toUpperCase()||'G'}</div></div></header><Routes><Route path="/app" element={<Dashboard assets={assets} notify={notify} pricesLive={pricesLive}/>}/><Route path="/app/markets" element={<Markets assets={assets} pricesLive={pricesLive}/>}/><Route path="/app/trade" element={<Trade assets={assets} notify={notify}/>}/><Route path="/app/bots" element={<Bots notify={notify}/>}/><Route path="/app/wallet" element={<Wallet assets={assets} notify={notify} session={session}/>}/><Route path="/app/activity" element={<ActivityPage/>}/><Route path="/app/profile" element={<ProfilePage session={session} notify={notify}/>}/><Route path="/app/admin" element={<AdminPage session={session}/>}/><Route path="/app/*" element={<Dashboard assets={assets} notify={notify}/>}/></Routes></main><nav className="mobile-nav">{nav.slice(0,5).map(([l,I,p])=><NavLink to={p} end={p==='/app'} key={p}><I size={19}/><small>{l==='Overview'?'Home':l==='Trading bots'?'Bots':l}</small></NavLink>)}</nav></>:<Routes><Route path="/login" element={<Auth mode="login" onAuth={s=>{setSession(s);navigate('/app')}} notify={notify}/>}/><Route path="/signup" element={<Auth mode="signup" onAuth={s=>{setSession(s);navigate('/app')}} notify={notify}/>}/><Route path="*" element={<Landing/>}/></Routes>}{toast&&<div className="toast">{toast}</div>}</div>}
function Landing(){return <div className="landing"><header className="landing-nav"><Brand/><div><a href="#features">Platform</a><a href="#security">Security</a><NavLink to="/login">Log in</NavLink><NavLink className="nav-cta" to="/signup">Get started <ChevronRight size={15}/></NavLink></div></header><section className="hero"><div className="hero-copy"><div className="eyebrow"><span/> A CLEARER VIEW OF DIGITAL ASSETS</div><h1>Your next move<br/>starts <em>with clarity.</em></h1><p>Explore crypto markets, practise your strategy and keep your digital asset activity in one calm, considered space.</p><div className="hero-actions"><NavLink to="/signup" className="primary-btn">Create your account <ChevronRight size={17}/></NavLink><NavLink to="/app" className="text-link">Explore demo <ArrowUpRight size={16}/></NavLink></div><div className="trust-row"><ShieldCheck size={16}/> Demo-first experience <span/> Built for thoughtful trading</div></div><div className="hero-visual"><div className="orb orb-one"/><div className="orb orb-two"/><div className="floating-tag"><span className="coin-btc">₿</span><div><b>Bitcoin</b><small>BTC / USD</small></div><strong>+2.41%</strong></div><div className="visual-card"><div className="visual-head"><div><small>PORTFOLIO VALUE</small><h2>$24,680<span>.42</span></h2></div><span className="pill-up">↗ 8.24%</span></div><div className="chart-visual"><svg viewBox="0 0 480 180" preserveAspectRatio="none"><defs><linearGradient id="area" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#b8f36b" stopOpacity=".27"/><stop offset="1" stopColor="#b8f36b" stopOpacity="0"/></linearGradient></defs><path d="M0 145 C28 132 34 150 60 121 S102 135 130 102 S170 118 198 88 S235 110 263 67 S305 92 330 53 S372 75 398 34 S445 53 480 12 L480 180 L0 180Z" fill="url(#area)"/><path d="M0 145 C28 132 34 150 60 121 S102 135 130 102 S170 118 198 88 S235 110 263 67 S305 92 330 53 S372 75 398 34 S445 53 480 12" fill="none" stroke="#b8f36b" strokeWidth="3" strokeLinecap="round"/></svg></div><div className="chart-foot"><span>1D</span><span>1W</span><b>1M</b><span>1Y</span><span>ALL</span></div></div><div className="floating-bottom"><div className="mini-icon">↗</div><div><small>Market movement</small><b>Explore with confidence</b></div></div></div></section><section className="feature-strip" id="features"><div><span>01</span><b>Understand the market</b><small>Explore asset prices and trends.</small></div><div><span>02</span><b>Practise without pressure</b><small>Demo trades, no real funds.</small></div><div><span>03</span><b>Stay in control</b><small>Clear activity and wallet views.</small></div></section><section className="landing-bottom" id="security"><div><span className="eyebrow">A BETTER WAY TO BEGIN</span><h2>Make your learning<br/>curve a little <em>clearer.</em></h2></div><p>PesaNova is a demo-first crypto platform. Real deposits, withdrawals and exchange execution remain disabled until provider credentials, approvals and compliance checks are configured.</p></section><footer><Brand/><span>© 2026 PesaNova. Digital assets involve risk.</span><span>Designed for clarity.</span></footer></div>}
function PageHead({eyebrow,title,desc,action}){return <div className="page-head"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{desc}</p></div>{action}</div>}
function Dashboard({assets,notify,pricesLive}){const total=assets.reduce((s,a)=>s+a.price*a.hold,0);return <div className="page"><PageHead eyebrow="FRIDAY, DECEMBER 25, 2026" title="Good morning" desc="Here's what's happening with your portfolio today." action={<button className="primary-btn compact" onClick={()=>notify('Demo trading is ready. No real funds are used.')}> <Plus size={16}/> New trade</button>}/><div className="stat-grid"><div className="stat-card balance-card"><div className="stat-top"><span>DEMO PORTFOLIO VALUE</span><Eye size={17}/></div><h2>{money(total)}</h2><div className="stat-change"><span>↗ 4.28%</span> <small>vs. last 7 days</small></div><div className="sparkline"><svg viewBox="0 0 300 54" preserveAspectRatio="none"><path d="M0 44 Q25 38 38 42 T78 25 T112 35 T150 16 T190 28 T230 10 T270 16 T300 2" fill="none" stroke="#b8f36b" strokeWidth="2.5"/></svg></div></div><div className="stat-card"><div className="stat-top"><span>AVAILABLE DEMO CASH</span><div className="stat-icon"><WalletIcon size={17}/></div></div><h2>{money(12450)}</h2><small className="muted">Ready for simulated trades</small><div className="stat-bottom"><span className="subtle-line"/><span>Demo balance</span></div></div><div className="stat-card"><div className="stat-top"><span>ACTIVE POSITIONS</span><div className="stat-icon"><Activity size={17}/></div></div><h2>04 <small className="inline-muted">assets</small></h2><small className="muted">Across your demo portfolio</small><div className="stat-bottom"><span className="asset-dots"><i/><i/><i/><i/></span><span>View holdings</span></div></div></div><div className="section-row"><div><h2>Your assets</h2><p>A snapshot of your demo holdings.</p></div><NavLink to="/app/markets" className="subtle-link">Explore markets <ChevronRight size={15}/></NavLink></div><div className="table-card"><div className="table-head"><span>ASSET</span><span>PRICE</span><span>24H CHANGE</span><span>HOLDINGS</span><span>VALUE</span><span/></div>{assets.slice(0,4).map(a=><div className="asset-row" key={a.id}><div className="asset-name"><div className="coin" style={{'--coin':a.color}}>{a.symbol==='BTC'?'₿':a.symbol==='ETH'?'◆':a.symbol==='SOL'?'S':a.symbol==='USDT'?'₮':'B'}</div><div><b>{a.name}</b><small>{a.symbol}</small></div></div><b>{money(a.price)}</b><span className={a.change>=0?'positive':'negative'}>{a.change>=0?'+':''}{a.change.toFixed(2)}%</span><span>{a.hold} {a.symbol}</span><b>{money(a.hold*a.price)}</b><ChevronRight size={16} className="row-chevron"/></div>)}</div><div className="bottom-grid"><div className="panel"><div className="panel-head"><div><h3>Market overview</h3><p>Live market pulse</p></div><span className="live-chip"><i/> {pricesLive?'LIVE':'SAMPLE'}</span></div><div className="market-pulse"><div><span>Market sentiment</span><b>Neutral</b></div><div className="sentiment-bar"><i/></div><div className="sentiment-scale"><span>Fear</span><span>Greed</span></div></div><div className="panel-note">Market data is indicative and can be delayed. Not investment advice.</div></div><div className="panel quick-panel"><div><h3>Quick actions</h3><p>Pick up where you left off.</p></div><NavLink to="/app/trade"><span className="quick-icon"><ArrowLeftRight/></span><span><b>Practice a trade</b><small>Buy or sell with demo funds</small></span><ChevronRight/></NavLink><NavLink to="/app/wallet"><span className="quick-icon"><ArrowDownLeft/></span><span><b>Wallet & payments</b><small>View balances and options</small></span><ChevronRight/></NavLink></div></div></div>}
function Markets({assets,pricesLive}){const[q,setQ]=useState('');const filtered=assets.filter(a=>(a.name+a.symbol).toLowerCase().includes(q.toLowerCase()));return <div className="page"><PageHead eyebrow="DISCOVER" title="Crypto markets" desc="Keep an eye on the assets moving the market." action={<span className="live-chip"><i/>{pricesLive?'LIVE PRICES':'SAMPLE PRICES'}</span>}/><div className="market-tools"><div className="searchbox"><Search size={17}/><input placeholder="Search assets..." value={q} onChange={e=>setQ(e.target.value)}/></div><span className="muted">Prices shown in USD</span></div><div className="table-card market-table"><div className="table-head"><span>ASSET</span><span>PRICE</span><span>24H CHANGE</span><span>DEMO HOLDINGS</span><span>VALUE</span><span/></div>{filtered.map(a=><div className="asset-row" key={a.id}><div className="asset-name"><div className="coin" style={{'--coin':a.color}}>{a.symbol[0]}</div><div><b>{a.name}</b><small>{a.symbol}</small></div></div><b>{money(a.price)}</b><span className={a.change>=0?'positive':'negative'}>{a.change>=0?'+':''}{a.change.toFixed(2)}%</span><span>{a.hold} {a.symbol}</span><b>{money(a.hold*a.price)}</b><NavLink to="/app/trade" className="trade-link">Trade</NavLink></div>)}</div><div className="disclaimer"><ShieldCheck size={18}/><span><b>Demo-first market access.</b> Market prices are indicative. Trading controls use simulated balances and do not place real exchange orders.</span></div></div>}
function Trade({assets,notify}){const[side,setSide]=useState('buy'),[asset,setAsset]=useState('bitcoin'),[amount,setAmount]=useState('100');const a=assets.find(x=>x.id===asset)||assets[0];return <div className="page"><PageHead eyebrow="TRADE STUDIO" title="Trading terminal" desc="Build confidence with a simulated order before going live." action={<span className="demo-pill">DEMO MODE</span>}/><div className="trade-layout"><div className="chart-panel"><div className="chart-title"><div className="asset-name"><div className="coin" style={{'--coin':a.color}}>{a.symbol[0]}</div><div><b>{a.name} / USD</b><small>{a.symbol}</small></div></div><div><h3>{money(a.price)}</h3><span className={a.change>=0?'positive':'negative'}>{a.change>=0?'+':''}{a.change}% today</span></div></div><ChartBox asset={a}/><div className="chart-period"><span>Timeframe</span>{['1H','4H','1D','1W','1M'].map((x,i)=><button className={i===2?'selected':''} key={x}>{x}</button>)}</div></div><div className="order-panel"><div className="order-tabs"><button className={side==='buy'?'buy-active':''} onClick={()=>setSide('buy')}>Buy</button><button className={side==='sell'?'sell-active':''} onClick={()=>setSide('sell')}>Sell</button></div><label>ASSET</label><select value={asset} onChange={e=>setAsset(e.target.value)}>{assets.map(x=><option key={x.id} value={x.id}>{x.name} ({x.symbol})</option>)}</select><label>AMOUNT (USD)</label><div className="amount-input"><span>$</span><input value={amount} onChange={e=>setAmount(e.target.value.replace(/[^0-9.]/g,''))}/></div><div className="amount-shortcuts">{[25,50,100,250].map(v=><button key={v} onClick={()=>setAmount(String(v))}>${v}</button>)}</div><div className="order-summary"><div><span>Estimated {side==='buy'?'quantity':'proceeds'}</span><b>{(Number(amount||0)/a.price).toFixed(6)} {a.symbol}</b></div><div><span>Execution</span><b>Simulated market order</b></div><div><span>Trading fee</span><b>$0.00 (demo)</b></div></div><button className={`order-submit ${side==='sell'?'sell-submit':''}`} onClick={()=>notify(`${side==='buy'?'Buy':'Sell'} order simulated. No real funds or exchange orders were used.`)}>{side==='buy'?'Buy':'Sell'} {a.symbol} <ChevronRight size={16}/></button><div className="order-foot"><ShieldCheck size={15}/> Demo environment · No real money</div></div></div></div>}
function ChartBox({asset}){const ref=React.useRef(null);useEffect(()=>{if(!ref.current)return;const chart=createChart(ref.current,{height:330,layout:{background:{color:'#fff'},textColor:'#89958f'},grid:{vertLines:{color:'#f0f3f0'},horzLines:{color:'#f0f3f0'}},rightPriceScale:{borderColor:'#edf0ed'},timeScale:{borderColor:'#edf0ed'}});const line=chart.addSeries(AreaSeries,{lineColor:'#2f815d',topColor:'rgba(47,129,93,.2)',bottomColor:'rgba(47,129,93,0)',lineWidth:2});let seed=asset.price*.93;const data=Array.from({length:36},(_,i)=>{seed*=1+(Math.sin(i*1.7)*.003)+(Math.cos(i*.51)*.001);return{time:Math.floor(Date.now()/1000/3600)-(35-i)*3600,value:seed}});line.setData(data);chart.timeScale().fitContent();const ro=new ResizeObserver(()=>chart.applyOptions({width:ref.current?.clientWidth||600}));ro.observe(ref.current);return()=>{ro.disconnect();chart.remove()}},[asset.id]);return <div ref={ref} className="chart-canvas"/>}


function Bots({ notify }) {
  const [botType, setBotType] = useState('Digit Bot');
  const [stake, setStake] = useState('20');
  const [multiplier] = useState(2);
  const [takeProfit, setTakeProfit] = useState('5');
  const [stopLoss, setStopLoss] = useState('2');
  const [runs, setRuns] = useState('5');
  const [session, setSession] = useState(null);

  useEffect(() => {
    if (!session || session.status !== 'running') return;

    const timer = setInterval(() => {
      setSession(prev => {
        if (!prev || prev.status !== 'running') return prev;

        const movement = (Math.random() - 0.48) * 0.5;
        const nextPercent = prev.pnlPercent + movement;
        const nextPnl = prev.stake * nextPercent / 100;
        const nextTicks = prev.ticks + 1;

        let status = 'running';
        let reason = '';

        if (nextPercent <= -prev.stopLoss) {
          status = 'stopped';
          reason = 'Stop-loss reached';
        }

        if (nextPercent >= prev.takeProfit) {
          status = 'stopped';
          reason = 'Take-profit reached';
        }

        if (nextTicks >= prev.runs) {
          status = 'stopped';
          reason = 'Number of runs completed';
        }

        return {
          ...prev,
          pnlPercent: nextPercent,
          pnl: nextPnl,
          ticks: nextTicks,
          status,
          reason
        };
      });
    }, 2000);

    return () => clearInterval(timer);
  }, [session?.status]);

  useEffect(() => {
    if (session?.status === 'stopped') {
      notify(`Demo bot stopped: ${session.reason}.`);
    }
  }, [session?.status]);

  function startBot() {
    const amount = Number(stake);
    const loss = Number(stopLoss);
    const profit = Number(takeProfit);
    const runCount = Number(runs);

    if (!Number.isFinite(amount) || amount <= 0 || amount > 12450) {
      notify('Enter a valid stake between 0 and 12,450.');
      return;
    }

    if (!Number.isFinite(loss) || loss <= 0 || loss > 100) {
      notify('Stop loss must be between 0 and 100%.');
      return;
    }

    if (!Number.isFinite(profit) || profit <= 0 || profit > 1000) {
      notify('Take profit must be between 0 and 1000%.');
      return;
    }

    if (!Number.isInteger(runCount) || runCount < 1 || runCount > 100) {
      notify('Enter between 1 and 100 runs.');
      return;
    }

    setSession({
      strategy: botType,
      stake: amount,
      stopLoss: loss,
      takeProfit: profit,
      runs: runCount,
      pnl: 0,
      pnlPercent: 0,
      ticks: 0,
      status: 'running',
      reason: ''
    });

    notify('Demo bot started successfully.');
  }

  const active = session?.status === 'running';

  return (
    <div className="page">
      <PageHead
        eyebrow="AUTOMATION LAB"
        title="Trading bots"
        desc="Configure and run simulated trading strategies."
        action={<span className="demo-pill">DEMO ONLY</span>}
      />

      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '22px 4px',
        borderBottom: '1px solid #dce5df',
        marginBottom: 24
      }}>
        <div style={{display:'flex',alignItems:'center',gap:14}}>
          <ShieldCheck size={34} color="#08764f"/>
          <div>
            <b style={{fontSize:18}}>Trade Assist</b>
            <div style={{color:'#84918a',fontSize:13}}>
              Indicative confidence · not a win probability
            </div>
          </div>
        </div>
        <div style={{textAlign:'center'}}>
          <strong style={{fontSize:42,color:'#08764f'}}>79%</strong>
          <div style={{color:'#84918a'}}>Confidence</div>
        </div>
      </div>

      <div className="panel" style={{
        padding:24,
        borderRadius:18,
        background:'#fff',
        border:'1px solid #e3e9e5'
      }}>
        <div style={{marginBottom:24}}>
          <label style={{display:'block',fontWeight:600,marginBottom:9}}>
            Stake amount
          </label>
          <input
            type="number"
            min="1"
            value={stake}
            onChange={e=>setStake(e.target.value)}
            disabled={active}
            style={{
              width:'100%',
              padding:15,
              border:'1px solid #e0e5e2',
              borderRadius:13,
              fontSize:18
            }}
          />
        </div>

        <div style={{marginBottom:28}}>
          <div style={{
            display:'flex',
            justifyContent:'space-between',
            marginBottom:9
          }}>
            <label style={{fontWeight:600}}>Martingale multiplier</label>
            <span style={{color:'#84918a'}}>Locked</span>
          </div>
          <input
            type="number"
            value={multiplier}
            disabled
            style={{
              width:'100%',
              padding:15,
              border:'1px solid #e0e5e2',
              borderRadius:13,
              fontSize:18,
              background:'#f8faf9',
              color:'#999'
            }}
          />
        </div>

        <div style={{marginBottom:24}}>
          <label style={{display:'block',fontWeight:600,marginBottom:10}}>
            Bot
          </label>

          <div style={{
            display:'grid',
            gridTemplateColumns:'1fr 1fr',
            gap:12
          }}>
            {['Digit Bot','Flow Bot'].map(type=>(
              <button
                key={type}
                onClick={()=>setBotType(type)}
                disabled={active}
                style={{
                  padding:'17px 8px',
                  borderRadius:13,
                  border:botType===type
                    ?'1px solid #218568'
                    :'1px solid #e0e5e2',
                  background:botType===type?'#e6f2ed':'#f9fbfa',
                  color:botType===type?'#08764f':'#26332d',
                  fontWeight:700,
                  fontSize:16,
                  cursor:active?'not-allowed':'pointer'
                }}
              >
                <Bot size={19} style={{verticalAlign:'middle',marginRight:8}}/>
                {type}
              </button>
            ))}
          </div>

          <div style={{
            color:'#08764f',
            fontWeight:600,
            marginTop:15,
            display:'flex',
            alignItems:'center',
            gap:8
          }}>
            <Activity size={20}/>
            {botType} – {botType==='Digit Bot'?'Odd':'Trend'}
          </div>
        </div>

        <div style={{marginBottom:24}}>
          <label style={{display:'block',fontWeight:600,marginBottom:9}}>
            Take Profit (%)
          </label>
          <input
            type="number"
            min="0.1"
            value={takeProfit}
            onChange={e=>setTakeProfit(e.target.value)}
            disabled={active}
            style={{
              width:'100%',
              padding:15,
              border:'1px solid #e0e5e2',
              borderRadius:13,
              fontSize:18
            }}
          />
        </div>

        <div style={{marginBottom:24}}>
          <label style={{display:'block',fontWeight:600,marginBottom:9}}>
            Stop Loss (%)
          </label>
          <input
            type="number"
            min="0.1"
            value={stopLoss}
            onChange={e=>setStopLoss(e.target.value)}
            disabled={active}
            style={{
              width:'100%',
              padding:15,
              border:'1px solid #e0e5e2',
              borderRadius:13,
              fontSize:18
            }}
          />
        </div>

        <div style={{marginBottom:25}}>
          <label style={{display:'block',fontWeight:600,marginBottom:9}}>
            Number of Runs
          </label>
          <input
            type="number"
            min="1"
            max="100"
            value={runs}
            onChange={e=>setRuns(e.target.value)}
            disabled={active}
            style={{
              width:'100%',
              padding:15,
              border:'1px solid #e0e5e2',
              borderRadius:13,
              fontSize:18
            }}
          />
        </div>

        <button
          onClick={startBot}
          disabled={active}
          style={{
            width:'100%',
            padding:19,
            border:0,
            borderRadius:13,
            background:active?'#8aa99b':'#08764f',
            color:'#fff',
            fontSize:19,
            fontWeight:700,
            cursor:active?'not-allowed':'pointer'
          }}
        >
          {active?'Trade Running...':'Start Trade'}
        </button>

        {active && (
          <button
            onClick={()=>setSession(prev=>({...prev,status:'stopped',reason:'Stopped manually'}))}
            style={{
              width:'100%',
              marginTop:12,
              padding:14,
              border:'1px solid #d9e2dc',
              borderRadius:12,
              background:'#fff',
              color:'#b33b3b',
              fontWeight:700
            }}
          >
            Stop Bot
          </button>
        )}
      </div>

      {session && (
        <div className="panel" style={{marginTop:22,padding:20}}>
          <h3>Bot activity</h3>
          <p><b>Strategy:</b> {session.strategy}</p>
          <p><b>Status:</b> {session.status==='running'?'Running':'Stopped'}</p>
          <p><b>Runs:</b> {session.ticks} / {session.runs}</p>
          <p><b>Demo P/L:</b> {session.pnl.toFixed(2)}</p>
          <p><b>Change:</b> {session.pnlPercent.toFixed(2)}%</p>
          {session.reason && <p>{session.reason}</p>}
        </div>
      )}

      <div style={{
        marginTop:20,
        padding:15,
        borderRadius:12,
        background:'#eaf4ef',
        color:'#176b45',
        fontSize:13
      }}>
        Demo simulation only. This bot does not execute real cryptocurrency trades.
      </div>
    </div>
  );
}


  function startBot() {
    if (!selected) {
      notify('Please select a strategy first.');
      return;
    }

    const amount = Number(stake);
    const loss = Number(stopLoss);
    const profit = Number(takeProfit);

    if (!Number.isFinite(amount) || amount <= 0 || amount > 12450) {
      notify('Enter a valid stake between $0 and $12,450.');
      return;
    }

    if (!Number.isFinite(loss) || loss <= 0 || loss > 100) {
      notify('Stop loss must be between 0 and 100%.');
      return;
    }

    if (!Number.isFinite(profit) || profit <= 0 || profit > 1000) {
      notify('Take profit must be between 0 and 1000%.');
      return;
    }

    setSession({
      strategy: selected,
      stake: amount,
      stopLoss: loss,
      takeProfit: profit,
      pnl: 0,
      pnlPercent: 0,
      ticks: 0,
      status: 'running'
    });

    notify('Demo bot started successfully.');
  }

  function stopBot() {
    setSession(prev =>
      prev ? { ...prev, status: 'stopped' } : prev
    );
    notify('Demo bot stopped.');
  }

  const active = session?.status === 'running';

  return (
    <div className="page">
      <PageHead
        eyebrow="AUTOMATION LAB"
        title="Trading bots"
        desc="Configure and run simulated trading strategies."
        action={<span className="demo-pill">DEMO ONLY</span>}
      />

      <div className="bot-banner">
        <div className="bot-orbit"><Bot size={34} /></div>
        <div>
          <span className="eyebrow">YOUR AUTOMATION WORKSPACE</span>
          <h2>Let your strategy do the watching.</h2>
          <p>Run a simulated strategy and monitor its performance. No real trades are executed.</p>
        </div>
      </div>

      <div className="bot-grid">
        {strategies.map(item => (
          <div className="bot-card" key={item.name}>
            <div className="bot-card-top">
              <div className="quick-icon"><Bot /></div>
              <span className="demo-pill">DEMO</span>
            </div>
            <h3>{item.name}</h3>
            <p>{item.description}</p>
            <div className="bot-meta">
              <span>Risk profile</span>
              <b>{item.risk}</b>
            </div>
            <button
              className="secondary-btn"
              disabled={active}
              onClick={() => setSelected(item.name)}
            >
              {selected === item.name ? 'Selected' : 'Select strategy'}
              <ChevronRight size={15} />
            </button>
          </div>
        ))}
      </div>

      <div className="panel" style={{ marginTop: 24 }}>
        <div className="panel-head">
          <div>
            <span className="eyebrow">BOT CONFIGURATION</span>
            <h3>Set your trading limits</h3>
          </div>
          <Bot size={22} />
        </div>

        <label>Selected strategy</label>
        <input
          value={selected || ''}
          placeholder="Select a strategy above"
          readOnly
        />

        <label>Stake amount (USD)</label>
        <input
          type="number"
          min="1"
          max="12450"
          value={stake}
          disabled={active}
          onChange={e => setStake(e.target.value)}
        />

        <label>Stop loss (%)</label>
        <input
          type="number"
          min="0.1"
          max="100"
          step="0.1"
          value={stopLoss}
          disabled={active}
          onChange={e => setStopLoss(e.target.value)}
        />

        <label>Take profit (%)</label>
        <input
          type="number"
          min="0.1"
          max="1000"
          step="0.1"
          value={takeProfit}
          disabled={active}
          onChange={e => setTakeProfit(e.target.value)}
        />

        {!active ? (
          <button className="order-submit" onClick={startBot}>
            <Bot size={17} /> Run Demo Bot
          </button>
        ) : (
          <button className="order-submit" onClick={stopBot}>
            Stop Demo Bot
          </button>
        )}
      </div>

      {session && (
        <div className="panel" style={{ marginTop: 24 }}>
          <div className="panel-head">
            <div>
              <span className="eyebrow">LIVE SIMULATION</span>
              <h3>{session.strategy}</h3>
            </div>
            <span className="demo-pill">
              {session.status === 'running' ? 'RUNNING' : 'STOPPED'}
            </span>
          </div>

          <div className="order-summary">
            <div>
              <span>Demo stake</span>
              <b>${session.stake.toFixed(2)}</b>
            </div>
            <div>
              <span>Simulated P/L</span>
              <b className={session.pnl >= 0 ? 'positive' : ''}>
                {session.pnl >= 0 ? '+' : '-'}$
                {Math.abs(session.pnl).toFixed(2)}
              </b>
            </div>
            <div>
              <span>Return</span>
              <b>{session.pnlPercent.toFixed(2)}%</b>
            </div>
            <div>
              <span>Simulation updates</span>
              <b>{session.ticks}</b>
            </div>
            <div>
              <span>Stop loss</span>
              <b>{session.stopLoss}%</b>
            </div>
            <div>
              <span>Take profit</span>
              <b>{session.takeProfit}%</b>
            </div>
          </div>

          <p className="muted">
            {active
              ? 'Your demo simulation is running. You can stop it at any time.'
              : 'This demo session has ended. Start another session whenever you are ready.'}
          </p>
        </div>
      )}

      <div className="disclaimer">
        <ShieldCheck size={18} />
        <span>
          Demo simulation only. Profit and loss are randomly simulated,
          not actual market results. No real money or exchange orders are used.
          Session data is temporary and is not saved after leaving this page.
        </span>
      </div>
    </div>
  );
}


  function saveStrategy() {
    const s = Number(stake);
    const sl = Number(stopLoss);
    const tp = Number(takeProfit);

    if (!Number.isFinite(s) || s <= 0 || s > 12450) {
      notify('Enter a valid stake between $0 and $12,450.');
      return;
    }

    if (!Number.isFinite(sl) || sl <= 0 || sl > 100) {
      notify('Stop loss must be between 0 and 100%.');
      return;
    }

    if (!Number.isFinite(tp) || tp <= 0 || tp > 1000) {
      notify('Take profit must be greater than 0 and at most 1000%.');
      return;
    }

    setSaved(prev => ({
      ...prev,
      [selected]: { stake: s, stopLoss: sl, takeProfit: tp }
    }));

    notify('Demo strategy settings saved successfully.');
  }

  return (
    <div className="page">
      <PageHead
        eyebrow="AUTOMATION LAB"
        title="Trading bots"
        desc="Configure and test rule-based strategies in demo mode."
        action={<span className="demo-pill">DEMO ONLY</span>}
      />

      <div className="bot-banner">
        <div className="bot-orbit"><Bot size={34}/></div>
        <div>
          <span className="eyebrow">YOUR AUTOMATION WORKSPACE</span>
          <h2>Let your strategy do the watching.</h2>
          <p>Configure simulated trading limits and save your strategy settings.</p>
        </div>
      </div>

      <div className="bot-grid">
        {strategies.map(([name, description, risk]) => (
          <div className="bot-card" key={name}>
            <div className="bot-card-top">
              <div className="quick-icon"><Bot/></div>
              <span className="demo-pill">DEMO</span>
            </div>
            <h3>{name}</h3>
            <p>{description}</p>
            <div className="bot-meta">
              <span>Risk profile</span><b>{risk}</b>
            </div>
            {saved[name] && (
              <p className="positive">Configuration saved</p>
            )}
            <button
              className="secondary-btn"
              onClick={() => setSelected(name)}
            >
              Configure strategy <ChevronRight size={15}/>
            </button>
          </div>
        ))}
      </div>

      {selected && (
        <div className="panel" style={{marginTop:24}}>
          <div className="panel-head">
            <div>
              <h3>Configure {selected}</h3>
              <p>Set your demo trading limits below.</p>
            </div>
            <button
              className="icon-btn"
              onClick={() => setSelected(null)}
            >
              <X size={18}/>
            </button>
          </div>

          <label>STAKE AMOUNT (USD)</label>
          <input
            type="number"
            min="0.01"
            max="12450"
            step="0.01"
            value={stake}
            onChange={e => setStake(e.target.value)}
            placeholder="Enter stake amount"
          />

          <label>STOP LOSS (%)</label>
          <input
            type="number"
            min="0.01"
            max="100"
            step="0.1"
            value={stopLoss}
            onChange={e => setStopLoss(e.target.value)}
            placeholder="Enter stop loss percentage"
          />

          <label>TAKE PROFIT (%)</label>
          <input
            type="number"
            min="0.01"
            max="1000"
            step="0.1"
            value={takeProfit}
            onChange={e => setTakeProfit(e.target.value)}
            placeholder="Enter take profit percentage"
          />

          <div className="order-summary">
            <div><span>Selected strategy</span><b>{selected}</b></div>
            <div><span>Stake</span><b>${stake || '0'}</b></div>
            <div><span>Stop loss</span><b>{stopLoss || '0'}%</b></div>
            <div><span>Take profit</span><b>{takeProfit || '0'}%</b></div>
          </div>

          <button
            className="order-submit"
            onClick={saveStrategy}
          >
            Save demo configuration <ChevronRight size={16}/>
          </button>

          <p className="muted" style={{marginTop:12}}>
            Saving settings does not start a bot or execute trades.
            Live automation is disabled.
          </p>
        </div>
      )}

      <div className="disclaimer">
        <ShieldCheck size={18}/>
        <span>
          These are educational demo settings. No real exchange orders
          are placed. Settings are currently held in the page until you
          leave it; persistent storage and bot execution need separate implementation.
        </span>
      </div>
    </div>
  );
}


function Wallet({assets,notify,session}) {
  const [phone,setPhone] = useState('');
  const [amount,setAmount] = useState('100');
  const [loading,setLoading] = useState(false);
  const [balance,setBalance] = useState(null);
  const [message,setMessage] = useState('');
  const [error,setError] = useState('');

  const kes = n => new Intl.NumberFormat('en-KE',{
    style:'currency',
    currency:'KES'
  }).format(Number(n || 0));

  async function loadBalance() {
    if (!supabase || !session?.user?.id) return;

    const {data,error} = await supabase
      .from('wallets')
      .select('balance_kes')
      .eq('user_id',session.user.id)
      .maybeSingle();

    if (error) {
      setError('Could not load your wallet balance.');
      return;
    }

    setBalance(data?.balance_kes ?? 0);
  }

  useEffect(() => {
    loadBalance();
  },[session?.user?.id]);

  async function deposit(event) {
    event.preventDefault();
    setError('');
    setMessage('');

    if (!session?.access_token) {
      setError('Please sign in before making a deposit.');
      return;
    }

    const value = Number(amount);

    if (!Number.isInteger(value) || value < 1 || value > 150000) {
      setError('Enter a whole KES amount between 1 and 150,000.');
      return;
    }

    if (!/^(\+?254|0)?[17]\d{8}$/.test(phone.replace(/\s/g,''))) {
      setError('Enter a valid Kenyan mobile number.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/.netlify/functions/mpesa-stk',{
        method:'POST',
        headers:{
          'Content-Type':'application/json',
          'Authorization':`Bearer ${session.access_token}`
        },
        body:JSON.stringify({
          amount:value,
          phone
        })
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Could not request payment.');
      }

      setMessage(
        'STK Push accepted. Check your phone and enter your M-Pesa PIN if you wish to complete the sandbox test. Your wallet will update only after payment verification.'
      );

      notify('STK Push request accepted.');

    } catch (err) {
      setError(err.message || 'Payment request failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <PageHead
        eyebrow="YOUR MONEY SPACE"
        title="Wallet"
        desc="Manage your demo assets and test M-Pesa Sandbox deposits."
      />

      <div className="wallet-summary">
        <div>
          <span>M-PESA WALLET BALANCE</span>
          <h2>{balance === null ? 'Loading...' : kes(balance)}</h2>
          <small>Kenyan shillings · Verified deposits only</small>
        </div>
        <button
          className="secondary-btn"
          onClick={loadBalance}
          disabled={!session || !supabase}
        >
          Refresh balance
        </button>
      </div>

      <div className="panel" style={{marginTop:24}}>
        <h3>M-Pesa Sandbox deposit</h3>
        <p>Test an STK Push request using your Daraja Sandbox account.</p>

        <form onSubmit={deposit}>
          <label>PHONE NUMBER</label>
          <input
            type="tel"
            placeholder="0712345678 or 254712345678"
            value={phone}
            onChange={e=>setPhone(e.target.value)}
            required
            style={{width:'100%',padding:13,margin:'8px 0 18px'}}
          />

          <label>AMOUNT (KES)</label>
          <input
            type="number"
            min="1"
            max="150000"
            step="1"
            value={amount}
            onChange={e=>setAmount(e.target.value)}
            required
            style={{width:'100%',padding:13,margin:'8px 0 18px'}}
          />

          <button
            className="primary-btn"
            type="submit"
            disabled={loading || !session || !supabase}
          >
            {loading ? 'Requesting...' : 'Request M-Pesa STK Push'}
          </button>
        </form>

        {message && (
          <p style={{color:'green',marginTop:16}}>{message}</p>
        )}

        {error && (
          <p style={{color:'#c0392b',marginTop:16}}>{error}</p>
        )}

        {!session && (
          <p>Please sign in to use the deposit test.</p>
        )}
      </div>

      <div className="section-row">
        <div>
          <h2>Demo asset balances</h2>
          <p>Illustrative holdings, separate from your M-Pesa wallet.</p>
        </div>
      </div>

      <div className="table-card">
        {assets.map(a=>(
          <div className="asset-row wallet-row" key={a.id}>
            <div className="asset-name">
              <div className="coin" style={{'--coin':a.color}}>
                {a.symbol[0]}
              </div>
              <div>
                <b>{a.name}</b>
                <small>{a.symbol}</small>
              </div>
            </div>
            <b>{a.hold} {a.symbol}</b>
            <span className="muted">{money(a.hold*a.price)}</span>
          </div>
        ))}
      </div>

      <div className="payment-info">
        <div className="mpesa-mark">M</div>
        <div>
          <b>M-Pesa Sandbox</b>
          <p>Testing environment only. Real deposits and withdrawals are not enabled.</p>
        </div>
        <span className="setup-tag">SANDBOX</span>
      </div>
    </div>
  );
}

function ActivityPage(){return <div className="page"><PageHead eyebrow="YOUR RECORD" title="Activity" desc="Keep track of account and simulated trading events."/><div className="empty-state"><div className="empty-icon"><Activity size={25}/></div><h3>No activity yet</h3><p>Your simulated trades and account events will appear here once you get started.</p><NavLink className="primary-btn compact" to="/app/trade">Make a demo trade <ChevronRight size={15}/></NavLink></div></div>}
function ProfilePage({session,notify}){return <div className="page"><PageHead eyebrow="ACCOUNT SETTINGS" title="Your profile" desc="Manage your sign-in details and workspace preferences."/><div className="panel profile-panel"><div className="avatar profile-avatar">{session?.user?.email?.[0]?.toUpperCase()||'G'}</div><div><h3>{session?.user?.email||'Guest demo account'}</h3><p>{session?'Signed in with Supabase Auth':'Demo workspace — sign in to manage a personal account.'}</p></div><span className="demo-pill">{session?'AUTHENTICATED':'DEMO'}</span></div><div className="disclaimer"><ShieldCheck size={18}/><span>Account verification, profile editing and identity checks must be configured before enabling financial services.</span></div></div>}
function AdminPage({session}){return <div className="page"><PageHead eyebrow="OPERATIONS" title="Admin dashboard" desc="Operational overview and platform controls."/><div className="disclaimer"><ShieldCheck size={18}/><span><b>Restricted area.</b> Admin access is not enabled in this starter build. Configure trusted server-side role assignment and authorization before granting access. A signed-in user is not automatically an administrator.</span></div><div className="stat-grid admin-stats"><div className="stat-card"><div className="stat-top">REGISTERED USERS</div><h2>—</h2><small className="muted">Connect secured admin reporting</small></div><div className="stat-card"><div className="stat-top">PENDING PAYMENTS</div><h2>—</h2><small className="muted">Daraja integration required</small></div><div className="stat-card"><div className="stat-top">PLATFORM STATUS</div><h2>Demo</h2><small className="muted">Real-money features disabled</small></div></div></div>}
function Auth({mode,onAuth,notify}){const[email,setEmail]=useState(''),[password,setPassword]=useState(''),[loading,setLoading]=useState(false),[show,setShow]=useState(false);const signup=mode==='signup';async function submit(e){e.preventDefault();if(!supabase){notify('Connect Supabase using the setup guide before enabling account authentication.');return}setLoading(true);const result=signup?await supabase.auth.signUp({email,password}):await supabase.auth.signInWithPassword({email,password});setLoading(false);if(result.error){notify(result.error.message);return}if(result.data.session)onAuth(result.data.session);else notify('Check your email to confirm your account.')}return <div className="auth-page"><div className="auth-left"><Brand/><div className="auth-promo"><span className="eyebrow">WELCOME TO A CLEARER MARKET</span><h1>Take the first step<br/>with <em>confidence.</em></h1><p>Explore digital markets, practise your approach and stay in control of your next move.</p><div className="auth-quote">“Clarity is a strategy.”<small>THE PESANOVA PRINCIPLE</small></div></div><small className="auth-copy">© 2026 PesaNova</small></div><div className="auth-right"><NavLink to="/" className="back-link">← Back to home</NavLink><div className="auth-form-wrap"><span className="eyebrow">{signup?'CREATE YOUR ACCOUNT':'WELCOME BACK'}</span><h2>{signup?'Start your PesaNova journey':'Good to see you again.'}</h2><p>{signup?'Create an account to access your personal workspace.':'Log in to continue to your workspace.'}</p><form onSubmit={submit}><label>Email address</label><input type="email" placeholder="you@example.com" required value={email} onChange={e=>setEmail(e.target.value)}/><label>Password</label><div className="password-wrap"><input type={show?'text':'password'} placeholder="At least 8 characters" minLength={8} required value={password} onChange={e=>setPassword(e.target.value)}/><button type="button" onClick={()=>setShow(!show)}>{show?<EyeOff size={17}/>:<Eye size={17}/>}</button></div><button className="primary-btn auth-submit" disabled={loading}>{loading?'Please wait…':signup?'Create account':'Log in'} <ChevronRight size={16}/></button></form><div className="auth-switch">{signup?'Already have an account?':'New to PesaNova?'} <NavLink to={signup?'/login':'/signup'}>{signup?'Log in':'Create an account'}</NavLink></div><div className="auth-secure"><ShieldCheck size={15}/> Your account is protected by Supabase authentication.</div></div></div></div>}
export default App;
