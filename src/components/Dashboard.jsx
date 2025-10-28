import { useEffect, useState } from 'react';
import { ChartLine, Thermometer, Coins, DollarSign, Fuel, MapPin, AlertCircle, Clock, ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';
import ErrorDisplay from './ErrorDisplay';
import { updateAndGetDelta } from '../utils/trendCache';

const formatTHB = (v) => (v == null ? '-' : new Intl.NumberFormat('th-TH', { maximumFractionDigits: 0 }).format(v));
const formatUSD = (v) => (v == null ? '-' : new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(v));
const formatTHBFixed = (v, digits = 2) => (v == null ? '-' : new Intl.NumberFormat('th-TH', { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(v));

function StatCard(props) {
  const { icon: Icon, title, children, cardType, loading, footer } = props;

  const accents = {
    gold: { bg: 'bg-amber-100', icon: 'text-amber-700', border: 'border-amber-200' },
    bitcoin: { bg: 'bg-indigo-100', icon: 'text-indigo-700', border: 'border-indigo-200' },
    temperature: { bg: 'bg-sky-100', icon: 'text-sky-700', border: 'border-sky-200' },
    exchange: { bg: 'bg-emerald-100', icon: 'text-emerald-700', border: 'border-emerald-200' },
    fuel: { bg: 'bg-rose-100', icon: 'text-rose-700', border: 'border-rose-200' },
    default: { bg: 'bg-gray-100', icon: 'text-gray-700', border: 'border-gray-200' },
  };
  const a = accents[cardType] || accents.default;

  return (
    <div className={`rounded-xl bg-white shadow-sm ring-1 ${a.border} hover:shadow-md transition-shadow`}>
      <div className="p-4">
        <div className="flex items-start gap-3">
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${a.bg}`}>
            <Icon className={`w-6 h-6 ${a.icon}`} />
          </div>
          <div className="flex-1">
            <p className="text-sm text-slate-500">{title}</p>
            {loading ? (
              <div className="mt-2 space-y-2">
                <div className="h-6 bg-slate-100 rounded animate-pulse" />
                <div className="h-4 bg-slate-100 rounded animate-pulse w-2/3" />
              </div>
            ) : (
              children
            )}
          </div>
        </div>
        {footer && (
          <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-500">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

const Dashboard = () => {
  const [gold, setGold] = useState({ barSell: null, barBuy: null, ornSell: null, ornBuy: null, loading: true, error: null, source: null, lastUpdate: undefined, isRealTime: false, barBuyPrev: null, barBuyDirection: null, ornBuyPrev: null, ornBuyDirection: null });
  const [btc, setBtc] = useState({ usd: null, thb: null, loading: true, error: null, source: null, thbPrev: null, thbDirection: null });
  const [temperature, setTemperature] = useState({ value: null, loading: true, error: null, city: 'กรุงเทพฯ', source: null, prev: null, direction: null });
  const [exchangeRate, setExchangeRate] = useState({ rate: null, loading: true, error: null, source: null, isDefault: false, prev: null, direction: null });
  const [fuelPrices, setFuelPrices] = useState({ gasohol91: null, gasohol95: null, loading: true, error: null, source: null, lastUpdate: undefined, note: undefined, isDefault: false, gasohol91Prev: null, gasohol91Direction: null, gasohol95Prev: null, gasohol95Direction: null });

  useEffect(() => {
    const fetchGoldThai = async () => {
      try {
        setGold(g => ({ ...g, loading: true }));
        
        // แผน A: ใช้ Thai Gold API (chnwt.dev) สำหรับทั้งทองคำแท่งและทองรูปพรรณ
        const apiUrl = 'https://api.chnwt.dev/thai-gold-api/latest';
        const res = await fetch(apiUrl, {
          method: 'GET',
          headers: { 'Accept': 'application/json' }
        });
        
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const resp = data?.response;
        
        const parseTHB = (s) => {
          if (typeof s === 'string') return parseFloat(s.replace(/,/g, ''));
          if (typeof s === 'number') return s;
          return null;
        };
        
        const barBuy = parseTHB(resp?.price?.gold_bar?.buy);
        const barSell = parseTHB(resp?.price?.gold_bar?.sell);
        const ornBuy = parseTHB(resp?.price?.gold?.buy);
        const ornSell = parseTHB(resp?.price?.gold?.sell);
        const lastUpdate = resp?.date && resp?.update_time ? `${resp.date} ${resp.update_time}` : undefined;
        
        const isValid = (n) => typeof n === 'number' && n > 10000 && n < 100000;
        if (!isValid(barBuy) && !isValid(barSell) && !isValid(ornBuy) && !isValid(ornSell)) {
          throw new Error('รูปแบบข้อมูลราคาทองไม่ถูกต้อง');
        }
        
        const tBar = updateAndGetDelta('gold_bar_buy', barBuy);
        const tOrn = updateAndGetDelta('gold_orn_buy', ornBuy);
        setGold({
          barSell,
          barBuy,
          ornSell,
          ornBuy,
          loading: false,
          error: null,
          source: 'Thai Gold API',
          lastUpdate,
          isRealTime: true,
          barBuyPrev: tBar.prev,
          barBuyDirection: tBar.direction,
          ornBuyPrev: tOrn.prev,
          ornBuyDirection: tOrn.direction,
        });
        return;
      } catch (error) {
        console.error('❌ Error fetching Thai Gold API:', error);
        setGold(g => ({
          ...g,
          loading: false,
          error: 'ไม่สามารถดึงราคาทองได้',
          source: null,
          isRealTime: false,
          barBuyPrev: null,
          barBuyDirection: null,
          ornBuyPrev: null,
          ornBuyDirection: null,
        }));
      }
    };
    const fetchBTC = async () => {
      setBtc(b => ({ ...b, loading: true }));
      // แผน A: CoinGecko (รองรับ THB และ USD)
      try {
        const r1 = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd,thb');
        if (!r1.ok) throw new Error('coingecko not ok');
        const j1 = await r1.json();
        const usd = j1?.bitcoin?.usd ?? null;
        const thb = j1?.bitcoin?.thb ?? null;
        if (usd || thb) {
          const tBtc = updateAndGetDelta('btc_thb', thb);
          setBtc({ usd, thb, loading: false, error: null, source: 'CoinGecko', thbPrev: tBtc.prev, thbDirection: tBtc.direction });
          return;
        }
        throw new Error('coingecko format mismatch');
      } catch (e1) {
        // แผน B: CryptoCompare
        try {
          const r2 = await fetch('https://min-api.cryptocompare.com/data/price?fsym=BTC&tsyms=USD,THB');
          if (!r2.ok) throw new Error('cryptocompare not ok');
          const j2 = await r2.json();
          const usd = j2?.USD ?? null;
          const thb = j2?.THB ?? null;
          if (usd || thb) {
            const tBtc = updateAndGetDelta('btc_thb', thb);
            setBtc({ usd, thb, loading: false, error: null, source: 'CryptoCompare', thbPrev: tBtc.prev, thbDirection: tBtc.direction });
            return;
          }
          throw new Error('cryptocompare format mismatch');
        } catch (e2) {
          // แผน C: CoinDesk (USD) + แปลงเป็น THB จาก exchangerate.host
          try {
            const r3 = await fetch('https://api.coindesk.com/v1/bpi/currentprice/USD.json');
            if (!r3.ok) throw new Error('coindesk not ok');
            const j3 = await r3.json();
            const usd = j3?.bpi?.USD?.rate_float ?? null;
            if (!usd) throw new Error('usd missing');
            const fx = await fetch(`https://api.exchangerate.host/convert?from=USD&to=THB&amount=${usd}`);
            const jfx = await fx.json();
            const thb = jfx?.result ?? null;
            const tBtc = updateAndGetDelta('btc_thb', thb);
            setBtc({ usd, thb, loading: false, error: null, source: 'CoinDesk + exchangerate.host', thbPrev: tBtc.prev, thbDirection: tBtc.direction });
          } catch (e3) {
            setBtc({ usd: null, thb: null, loading: false, error: 'ไม่สามารถดึงราคา Bitcoin ได้', source: null, thbPrev: null, thbDirection: null });
          }
        }
      }
    };

    const fetchTemp = async () => {
      // แผน A: Open-Meteo
      try {
        setTemperature(t => ({ ...t, loading: true }));
        const res = await fetch('https://api.open-meteo.com/v1/forecast?latitude=13.7563&longitude=100.5018&current=temperature_2m');
        if (!res.ok) throw new Error('weather not ok');
        const data = await res.json();
        const temp = data?.current?.temperature_2m ?? null;
        const tTemp = updateAndGetDelta('temperature_c', temp);
        setTemperature({ value: temp, loading: false, error: null, city: 'กรุงเทพฯ', source: 'Open-Meteo', prev: tTemp.prev, direction: tTemp.direction });
        return;
      } catch (e1) {}

      // แผน B: GoWeather (Heroku)
      try {
        const r2 = await fetch('https://goweather.herokuapp.com/weather/Bangkok');
        if (!r2.ok) throw new Error('goweather not ok');
        const j2 = await r2.json();
        const tempStr = j2?.temperature; // e.g. "27 °C"
        const tempNum = tempStr ? parseFloat(tempStr) : null;
        const tTemp2 = updateAndGetDelta('temperature_c', tempNum);
        setTemperature({ value: tempNum, loading: false, error: null, city: 'กรุงเทพฯ', source: 'GoWeather', prev: tTemp2.prev, direction: tTemp2.direction });
        return;
      } catch (e2) {}

      // แผน C: wttr.in (JSON)
      try {
        const r3 = await fetch('https://wttr.in/Bangkok?format=j1');
        if (!r3.ok) throw new Error('wttr not ok');
        const j3 = await r3.json();
        const tempC = Number(j3?.current_condition?.[0]?.temp_C);
        const v3 = isNaN(tempC) ? null : tempC;
        const tTemp3 = updateAndGetDelta('temperature_c', v3);
        setTemperature({ value: v3, loading: false, error: null, city: 'กรุงเทพฯ', source: 'wttr.in', prev: tTemp3.prev, direction: tTemp3.direction });
      } catch (e3) {
        setTemperature({ value: null, loading: false, error: 'ไม่สามารถดึงอุณหภูมิได้', city: 'กรุงเทพฯ', source: null, prev: null, direction: null });
      }
    };

    const fetchExchangeRate = async () => {
      console.log('Debug: fetchExchangeRate called');
      setExchangeRate(e => ({ ...e, loading: true }));
      
      // แผน A: exchangerate.fun (JSON) และกรองเฉพาะ THB
      try {
        const res1 = await fetch('https://api.exchangerate.fun/latest?base=usd', { headers: { 'Accept': 'application/json' } });
        if (!res1.ok) throw new Error('exchangerate.fun not ok');
        const j1 = await res1.json();
        const rate = typeof j1?.rates?.THB === 'number' ? j1.rates.THB : parseFloat(j1?.rates?.THB);
        if (rate && !Number.isNaN(rate)) {
          const tFx = updateAndGetDelta('fx_usd_thb', rate);
          setExchangeRate({ 
            rate, 
            loading: false, 
            error: null, 
            source: 'exchangerate.fun',
            isDefault: false,
            prev: tFx.prev,
            direction: tFx.direction,
          });
          return;
        }
        throw new Error('exchangerate.fun format mismatch (THB missing)');
      } catch (e1) {
        console.log('Debug: Plan A failed:', e1.message);
        // แผน B: fixer.io (ต้องใช้ API key ฟรี)
        try {
          const res2 = await fetch('https://api.fixer.io/latest?base=USD&symbols=THB');
          if (!res2.ok) throw new Error('fixer.io not ok');
          const data2 = await res2.json();
          const rate2 = data2?.rates?.THB;
          if (rate2) {
            const tFx2 = updateAndGetDelta('fx_usd_thb', rate2);
            setExchangeRate({ rate: rate2, loading: false, error: null, source: 'fixer.io', isDefault: false, prev: tFx2.prev, direction: tFx2.direction });
            return;
          }
          throw new Error('fixer.io format mismatch');
        } catch (e2) {
          // แผน C: currencyapi.com (ฟรี 300 requests/month)
          try {
            const res3 = await fetch('https://api.currencyapi.com/v3/latest?apikey=cur_live_demo&base_currency=USD&currencies=THB');
            if (!res3.ok) throw new Error('currencyapi.com not ok');
            const data3 = await res3.json();
            const rate3 = data3?.data?.THB?.value;
            if (rate3) {
              const tFx3 = updateAndGetDelta('fx_usd_thb', rate3);
              setExchangeRate({ rate: rate3, loading: false, error: null, source: 'currencyapi.com', isDefault: false, prev: tFx3.prev, direction: tFx3.direction });
              return;
            }
            throw new Error('currencyapi.com format mismatch');
          } catch (e3) {
            // แผน D: ใช้อัตราแลกเปลี่ยนเริ่มต้น 1 USD = 32.5 THB
            const tFxD = updateAndGetDelta('fx_usd_thb', 32.5);
            setExchangeRate({ 
              rate: 32.5, 
              loading: false, 
              error: null, 
              source: 'ค่าเริ่มต้น (Default)',
              isDefault: true,
              prev: tFxD.prev,
              direction: tFxD.direction,
            });
          }
        }
      }
    };

    const fetchFuelPrices = async () => {
      setFuelPrices(f => ({ ...f, loading: true }));
      
      try {
        const proxiedUrl = '/bangchak/ApiOilPrice2/en';
        const response = await fetch(proxiedUrl, { headers: { 'Accept': 'application/json' } });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        const root = Array.isArray(data) ? data[0] : data;
      
        let list = [];
        try { list = JSON.parse(root?.OilList || '[]'); } catch {}
      
        const pickItem = (re) => {
          const normalize = (s) => (s || '').replace(/\s+/g, ' ').trim().toLowerCase();
          return list.find(o => {
            const name = normalize(o.OilName);
            return re.test(name) && !/premium\s*97|hi\s*premium/i.test(name);
          }) || null;
        };
      
        const item91 = pickItem(/gasohol\s*91\b/);
        const item95 = pickItem(/gasohol\s*95\b/);
      
        if (item91 || item95) {
          const t91 = item91 && item91.PriceToday != null ? updateAndGetDelta('gasohol_91', Number(item91.PriceToday)) : { prev: null, direction: null };
          const t95 = item95 && item95.PriceToday != null ? updateAndGetDelta('gasohol_95', Number(item95.PriceToday)) : { prev: null, direction: null };
          setFuelPrices({
            gasohol91: item91 ? {
              yesterday: item91.PriceYesterday,
              today: item91.PriceToday,
              tomorrow: item91.PriceTomorrow,
            } : null,
            gasohol95: item95 ? {
              yesterday: item95.PriceYesterday,
              today: item95.PriceToday,
              tomorrow: item95.PriceTomorrow,
            } : null,
            loading: false,
            error: null,
            source: 'บางจาก API (EN)',
            lastUpdate: root?.OilRemark2 || (root?.OilPriceDate && root?.OilPriceTime ? `${root.OilPriceDate} ${root.OilPriceTime}` : undefined),
            gasohol91Prev: t91.prev,
            gasohol91Direction: t91.direction,
            gasohol95Prev: t95.prev,
            gasohol95Direction: t95.direction,
          });
          return;
        }
        throw new Error('ไม่พบข้อมูลน้ำมัน 91/95 ใน API ภาษาอังกฤษ');
      } catch (e1) {
        try {
          const url = `https://api.allorigins.win/get?url=${encodeURIComponent('https://oil-price.bangchak.co.th/ApiOilPrice2/en')}`;
          const res = await fetch(url);
          if (!res.ok) throw new Error(`Proxy HTTP ${res.status}`);
          const wrapped = await res.json();
          const data2 = JSON.parse(wrapped.contents);
          const root2 = Array.isArray(data2) ? data2[0] : data2;
          const list2 = JSON.parse(root2?.OilList || '[]');
      
          const pickItem2 = (re) => {
            const normalize = (s) => (s || '').replace(/\s+/g, ' ').trim().toLowerCase();
            return list2.find(o => {
              const name = normalize(o.OilName);
              return re.test(name) && !/premium\s*97|hi\s*premium/i.test(name);
            }) || null;
          };
      
          const item91b = pickItem2(/gasohol\s*91\b/);
          const item95b = pickItem2(/gasohol\s*95\b/);
      
          if (item91b || item95b) {
            const t91bTrend = item91b && item91b.PriceToday != null ? updateAndGetDelta('gasohol_91', Number(item91b.PriceToday)) : { prev: null, direction: null };
            const t95bTrend = item95b && item95b.PriceToday != null ? updateAndGetDelta('gasohol_95', Number(item95b.PriceToday)) : { prev: null, direction: null };
            setFuelPrices({
              gasohol91: item91b ? {
                yesterday: item91b.PriceYesterday,
                today: item91b.PriceToday,
                tomorrow: item91b.PriceTomorrow,
              } : null,
              gasohol95: item95b ? {
                yesterday: item95b.PriceYesterday,
                today: item95b.PriceToday,
                tomorrow: item95b.PriceTomorrow,
              } : null,
              loading: false,
              error: null,
              source: 'บางจาก API (EN, allorigins)',
              lastUpdate: root2?.OilRemark2 || (root2?.OilPriceDate && root2?.OilPriceTime ? `${root2.OilPriceDate} ${root2.OilPriceTime}` : undefined),
              gasohol91Prev: t91bTrend.prev,
              gasohol91Direction: t91bTrend.direction,
              gasohol95Prev: t95bTrend.prev,
              gasohol95Direction: t95bTrend.direction,
            });
            return;
          }
          throw new Error('ไม่พบข้อมูลน้ำมัน 91/95 ใน Proxy API ภาษาอังกฤษ');
        } catch (e2) {
          // แผน C: ใช้ Thai Oil API (chnwt) เป็น fallback เฉพาะราคาวันนี้
          try {
            const res3 = await fetch('https://api.chnwt.dev/thai-oil-api/latest', { headers: { 'Accept': 'application/json' } });
            if (!res3.ok) throw new Error(`HTTP ${res3.status}`);
            const j3 = await res3.json();
            const resp = j3?.response;
            const bcp = resp?.stations?.bcp;
            const price91Str = bcp?.gasohol_91?.price;
            const price95Str = bcp?.gasohol_95?.price;
            const p91 = price91Str != null ? parseFloat(price91Str) : null;
            const p95 = price95Str != null ? parseFloat(price95Str) : null;

            if (p91 != null || p95 != null) {
              const t91c = p91 != null ? updateAndGetDelta('gasohol_91', Number(p91)) : { prev: null, direction: null };
              const t95c = p95 != null ? updateAndGetDelta('gasohol_95', Number(p95)) : { prev: null, direction: null };
              setFuelPrices({
                gasohol91: p91 != null ? { today: p91 } : null,
                gasohol95: p95 != null ? { today: p95 } : null,
                loading: false,
                error: null,
                source: 'Thai Oil API (chnwt)',
                lastUpdate: resp?.date ?? undefined,
                note: resp?.note ?? 'แหล่ง fallback ให้เฉพาะราคาวันนี้',
                isDefault: false,
                gasohol91Prev: t91c.prev,
                gasohol91Direction: t91c.direction,
                gasohol95Prev: t95c.prev,
                gasohol95Direction: t95c.direction,
              });
              return;
            }
            throw new Error('ไม่พบราคาน้ำมัน 91/95 ใน chnwt');
          } catch (e3) {
            setFuelPrices({
              gasohol91: null,
              gasohol95: null,
              loading: false,
              error: 'เชื่อมต่อ API บางจาก (EN) ไม่ได้ และ fallback chnwt ล้มเหลว',
              source: null,
              lastUpdate: undefined,
              isDefault: true,
              note: 'ลองรีเฟรชหน้า หรือเช็คการเชื่อมต่ออินเทอร์เน็ต'
            });
          }
        }
      }
    };

    fetchGoldThai();
    fetchBTC();
    fetchTemp();
    fetchExchangeRate();
    fetchFuelPrices();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 text-center">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
            การเงินและสภาพอากาศ
          </h1>
          <p className="text-gray-600 text-lg">
            ข้อมูลเรียลไทม์สำหรับการตัดสินใจทางการเงิน
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-4 gap-6">
          {/* Gold Bar Card */}
          <StatCard
            icon={Coins}
            title="ทองคำแท่ง 96.5%"
            cardType="gold"
            loading={gold.loading}
            footer={
              <div className="space-y-1 text-center">
                {gold.lastUpdate && (
                  <div className="flex items-center justify-center text-xs">
                    <Clock className="w-3 h-3 mr-1" />
                    อัปเดต: {gold.lastUpdate}
                  </div>
                )}
                {gold.error && (
                  <p className="text-xs text-orange-600 flex items-center justify-center">
                    <AlertCircle className="w-3 h-3 mr-1" />
                    {gold.error}
                  </p>
                )}
                {gold.source && (
                  <p className="text-xs text-gray-500">แหล่งข้อมูล: {gold.source}</p>
                )}
              </div>
            }
          >
            {gold.error && !gold.source ? (
              <ErrorDisplay message={gold.error} />
            ) : (
              <div className="space-y-3">
              <div className="rounded-lg bg-lime-500 text-white py-4 text-center">
                <p className="text-3xl font-extrabold">{formatTHB(gold.barBuy)}</p>
                <p className="text-xs opacity-90">รับซื้อ (บาท)</p>
              </div>
              {gold.barBuyPrev != null && (
                <div className="flex items-center justify-center">
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs ${gold.barBuyDirection==='up' ? 'bg-green-50 text-green-700' : gold.barBuyDirection==='down' ? 'bg-red-50 text-red-700' : 'bg-gray-100 text-gray-700'}`}>
                    {gold.barBuyDirection==='up' ? <ArrowUpRight className="w-3 h-3" /> : gold.barBuyDirection==='down' ? <ArrowDownRight className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
                    ก่อนหน้า: {formatTHB(gold.barBuyPrev)} บาท
                  </span>
                </div>
              )}
              <p className="text-sm text-gray-700 text-center">
                ขายออก: {formatTHB(gold.barSell)}
              </p>
              </div>
            )}
          </StatCard>

          {/* Gold Ornament Card */}
          <StatCard
            icon={Coins}
            title="ทองรูปพรรณ 96.5%"
            cardType="gold"
            loading={gold.loading}
            footer={
              <div className="space-y-1 text-center">
                {gold.lastUpdate && (
                  <div className="flex items-center justify-center text-xs">
                    <Clock className="w-3 h-3 mr-1" />
                    อัปเดต: {gold.lastUpdate}
                  </div>
                )}
                {gold.error && (
                  <p className="text-xs text-orange-600 flex items-center justify-center">
                    <AlertCircle className="w-3 h-3 mr-1" />
                    {gold.error}
                  </p>
                )}
                {gold.source && (
                  <p className="text-xs text-gray-500">แหล่งข้อมูล: {gold.source}</p>
                )}
              </div>
            }
          >
            {gold.error && !gold.source ? (
              <ErrorDisplay message={gold.error} />
            ) : (
              <div className="space-y-3">
              <div className="rounded-lg bg-amber-500 text-white py-4 text-center">
                <p className="text-3xl font-extrabold">{formatTHB(gold.ornBuy)}</p>
                <p className="text-xs opacity-90">รับซื้อ (บาท)</p>
              </div>
              {gold.ornBuyPrev != null && (
                <div className="flex items-center justify-center">
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs ${gold.ornBuyDirection==='up' ? 'bg-green-50 text-green-700' : gold.ornBuyDirection==='down' ? 'bg-red-50 text-red-700' : 'bg-gray-100 text-gray-700'}`}>
                    {gold.ornBuyDirection==='up' ? <ArrowUpRight className="w-3 h-3" /> : gold.ornBuyDirection==='down' ? <ArrowDownRight className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
                    ก่อนหน้า: {formatTHB(gold.ornBuyPrev)} บาท
                  </span>
                </div>
              )}
              <p className="text-sm text-gray-700 text-center">
                ขายออก: {formatTHB(gold.ornSell)}
              </p>
              </div>
            )}
          </StatCard>

          {/* Bitcoin Card */}
          <StatCard
            icon={ChartLine}
            title="ราคา Bitcoin"
            cardType="bitcoin"
            loading={btc.loading}
            footer={
              btc.source ? (
                <p className="text-xs text-gray-500 text-center">แหล่งข้อมูล: {btc.source}</p>
              ) : null
            }
          >
            {btc.error && !btc.source ? (
              <ErrorDisplay message={btc.error} />
            ) : (
              <div className="space-y-3">
              <div className="rounded-lg bg-orange-500 text-white py-4 text-center">
                <p className="text-3xl font-extrabold">฿{formatTHB(btc.thb)}</p>
                <p className="text-xs opacity-90">THB</p>
              </div>
              {btc.thbPrev != null && (
                <div className="flex items-center justify-center">
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs ${btc.thbDirection==='up' ? 'bg-green-50 text-green-700' : btc.thbDirection==='down' ? 'bg-red-50 text-red-700' : 'bg-gray-100 text-gray-700'}`}>
                    {btc.thbDirection==='up' ? <ArrowUpRight className="w-3 h-3" /> : btc.thbDirection==='down' ? <ArrowDownRight className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
                    ก่อนหน้า: {formatTHB(btc.thbPrev)} THB
                  </span>
                </div>
              )}
              <p className="text-sm text-gray-600 text-center">${formatUSD(btc.usd)} USD</p>
                {btc.isDefault && (
                  <p className="text-xs text-orange-600 flex items-center justify-center">
                    <AlertCircle className="w-3 h-3 mr-1" />
                    ใช้ราคาเริ่มต้น
                  </p>
                )}
              </div>
            )}
          </StatCard>

          {/* Temperature Card */}
          <StatCard
            icon={Thermometer}
            title="อุณหภูมิ"
            cardType="temperature"
            loading={temperature.loading}
            footer={
              temperature.source ? (
                <p className="text-xs text-gray-500 text-center">แหล่งข้อมูล: {temperature.source}</p>
              ) : null
            }
          >
            {temperature.error ? (
              <ErrorDisplay message={temperature.error} />
            ) : (
              <div className="space-y-3">
              <div className="rounded-lg bg-sky-500 text-white py-4 text-center">
                <p className="text-3xl font-extrabold">{temperature.value ? `${temperature.value}°C` : '-'}</p>
                <p className="text-xs opacity-90">{temperature.city}</p>
              </div>
              {temperature.prev != null && (
                <div className="flex items-center justify-center">
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs ${temperature.direction==='up' ? 'bg-green-50 text-green-700' : temperature.direction==='down' ? 'bg-red-50 text-red-700' : 'bg-gray-100 text-gray-700'}`}>
                    {temperature.direction==='up' ? <ArrowUpRight className="w-3 h-3" /> : temperature.direction==='down' ? <ArrowDownRight className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
                    ก่อนหน้า: {temperature.prev != null ? Number(temperature.prev).toFixed(1) : '-'}°C
                  </span>
                </div>
              )}
              </div>
            )}
          </StatCard>

          {/* Exchange Rate Card */}
          <StatCard
            icon={DollarSign}
            title="อัตราแลกเปลี่ยน USD/THB"
            cardType="exchange"
            loading={exchangeRate.loading}
            footer={
              exchangeRate.source ? (
                <p className="text-xs text-gray-500 text-center">แหล่งข้อมูล: {exchangeRate.source}</p>
              ) : null
            }
          >
            <div className="space-y-3">
              <div className="rounded-lg bg-emerald-600 text-white py-4 text-center">
                <p className="text-3xl font-extrabold">{exchangeRate.rate ? exchangeRate.rate.toFixed(2) : '-'}</p>
                <p className="text-xs opacity-90">USD/THB</p>
              </div>
              {exchangeRate.prev != null && (
                <div className="flex items-center justify-center">
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs ${exchangeRate.direction==='up' ? 'bg-green-50 text-green-700' : exchangeRate.direction==='down' ? 'bg-red-50 text-red-700' : 'bg-gray-100 text-gray-700'}`}>
                    {exchangeRate.direction==='up' ? <ArrowUpRight className="w-3 h-3" /> : exchangeRate.direction==='down' ? <ArrowDownRight className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
                    ก่อนหน้า: {exchangeRate.prev != null ? Number(exchangeRate.prev).toFixed(2) : '-'} THB
                  </span>
                </div>
              )}
              {exchangeRate.isDefault && (
                <p className="text-xs text-orange-600 flex items-center justify-center">
                  <AlertCircle className="w-3 h-3 mr-1" />
                  ใช้อัตราเริ่มต้น
                </p>
              )}
            </div>
          </StatCard>

          {/* Gasohol 91 Card */}
          <StatCard
            icon={Fuel}
            title="แก๊สโซฮอล 91"
            cardType="fuel"
            loading={fuelPrices.loading}
            footer={
              <div className="space-y-1 text-center">
                {fuelPrices.lastUpdate && (
                  <div className="flex items-center justify-center text-xs">
                    <Clock className="w-3 h-3 mr-1" />
                    อัปเดต: {fuelPrices.lastUpdate}
                  </div>
                )}
                {fuelPrices.note && (
                  <p className="text-xs text-orange-600 flex items-center justify-center">
                    <AlertCircle className="w-3 h-3 mr-1" />
                    {fuelPrices.note}
                  </p>
                )}
                {fuelPrices.source && (
                  <p className="text-xs text-gray-500">แหล่งข้อมูล: {fuelPrices.source}</p>
                )}
              </div>
            }
          >
            {fuelPrices.error && !fuelPrices.source ? (
              <ErrorDisplay message={fuelPrices.error} />
            ) : (
              <div className="space-y-3">
              <div className="rounded-lg bg-teal-600 text-white py-4 text-center">
                <p className="text-2xl font-extrabold">{fuelPrices.gasohol91?.today != null ? fuelPrices.gasohol91.today.toFixed(2) : '-'}</p>
                <p className="text-xs opacity-90">วันนี้ (บาท/ลิตร)</p>
              </div>
              {fuelPrices.gasohol91Prev != null && (
                <div className="flex items-center justify-center">
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs ${fuelPrices.gasohol91Direction==='up' ? 'bg-green-50 text-green-700' : fuelPrices.gasohol91Direction==='down' ? 'bg-red-50 text-red-700' : 'bg-gray-100 text-gray-700'}`}>
                    {fuelPrices.gasohol91Direction==='up' ? <ArrowUpRight className="w-3 h-3" /> : fuelPrices.gasohol91Direction==='down' ? <ArrowDownRight className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
                    ก่อนหน้า: {fuelPrices.gasohol91Prev != null ? Number(fuelPrices.gasohol91Prev).toFixed(2) : '-'} บาท/ลิตร
                  </span>
                </div>
              )}
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div>
                    <p className="text-xs text-gray-600">เมื่อวาน</p>
                    <p className="text-sm font-semibold text-gray-900">
                      {fuelPrices.gasohol91?.yesterday != null ? fuelPrices.gasohol91.yesterday.toFixed(2) : '-'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600">วันนี้</p>
                    <p className="text-sm font-semibold text-gray-900">
                      {fuelPrices.gasohol91?.today != null ? fuelPrices.gasohol91.today.toFixed(2) : '-'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600">พรุ่งนี้</p>
                    <p className="text-sm font-semibold text-gray-900">
                      {fuelPrices.gasohol91?.tomorrow != null ? fuelPrices.gasohol91.tomorrow.toFixed(2) : '-'}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </StatCard>

          {/* Gasohol 95 Card */}
          <StatCard
            icon={Fuel}
            title="แก๊สโซฮอล 95"
            cardType="fuel"
            loading={fuelPrices.loading}
            footer={
              <div className="space-y-1 text-center">
                {fuelPrices.lastUpdate && (
                  <div className="flex items-center justify-center text-xs">
                    <Clock className="w-3 h-3 mr-1" />
                    อัปเดต: {fuelPrices.lastUpdate}
                  </div>
                )}
                {fuelPrices.note && (
                  <p className="text-xs text-orange-600 flex items-center justify-center">
                    <AlertCircle className="w-3 h-3 mr-1" />
                    {fuelPrices.note}
                  </p>
                )}
                {fuelPrices.source && (
                  <p className="text-xs text-gray-500">แหล่งข้อมูล: {fuelPrices.source}</p>
                )}
              </div>
            }
          >
            {fuelPrices.error && !fuelPrices.source ? (
              <ErrorDisplay message={fuelPrices.error} />
            ) : (
              <div className="space-y-3">
              <div className="rounded-lg bg-cyan-600 text-white py-4 text-center">
                <p className="text-2xl font-extrabold">{fuelPrices.gasohol95?.today != null ? fuelPrices.gasohol95.today.toFixed(2) : '-'}</p>
                <p className="text-xs opacity-90">วันนี้ (บาท/ลิตร)</p>
              </div>
              {fuelPrices.gasohol95Prev != null && (
                <div className="flex items-center justify-center">
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs ${fuelPrices.gasohol95Direction==='up' ? 'bg-green-50 text-green-700' : fuelPrices.gasohol95Direction==='down' ? 'bg-red-50 text-red-700' : 'bg-gray-100 text-gray-700'}`}>
                    {fuelPrices.gasohol95Direction==='up' ? <ArrowUpRight className="w-3 h-3" /> : fuelPrices.gasohol95Direction==='down' ? <ArrowDownRight className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
                    ก่อนหน้า: {fuelPrices.gasohol95Prev != null ? Number(fuelPrices.gasohol95Prev).toFixed(2) : '-'} บาท/ลิตร
                  </span>
                </div>
              )}
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div>
                    <p className="text-xs text-gray-600">เมื่อวาน</p>
                    <p className="text-sm font-semibold text-gray-900">
                      {fuelPrices.gasohol95?.yesterday != null ? fuelPrices.gasohol95.yesterday.toFixed(2) : '-'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600">วันนี้</p>
                    <p className="text-sm font-semibold text-gray-900">
                      {fuelPrices.gasohol95?.today != null ? fuelPrices.gasohol95.today.toFixed(2) : '-'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600">พรุ่งนี้</p>
                    <p className="text-sm font-semibold text-gray-900">
                      {fuelPrices.gasohol95?.tomorrow != null ? fuelPrices.gasohol95.tomorrow.toFixed(2) : '-'}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </StatCard>
        </div>

        {/* Footer */}
        <div className="mt-12 text-center">
          <p className="text-sm text-gray-500">
            ข้อมูลอัปเดตแบบเรียลไทม์ • สำหรับการอ้างอิงเท่านั้น
          </p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;