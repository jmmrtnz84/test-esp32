import { useState, useEffect } from 'react';
import {BarChart, Bar, XAxis, YAxis, ResponsiveContainer, CartesianGrid} from 'recharts'
import { API_BASE_URL } from '../utils/config';
import LoadingAnimation from './Loading';

function TotalSalesSummary({ tableData, setShowSummary, setShowOptions, tableID }) {
  const [todaySales, setTodaySales] = useState(0);
  const [weeklySales, setWeeklySales] = useState(0);
  const [monthlySales, setMonthlySales] = useState(0);
  const [loading, setLoading] = useState(true);
  const [monthlyGraph, setMonthlyGraph] = useState([]);
  const [weeklyGraph, setWeeklyGraph] = useState([]);
  const [weekRange, setWeekRange] = useState({ weekStart: null, weekEnd: null });
  const [showMonthlyGraph, setShowMonthlyGraph] = useState(false);
  const [showWeeklyGraph, setShowWeeklyGraph] = useState(false);

  const now = new Date();
  const dayOfWeek = now.getDay(); // 0 = Sunday, 1 = Monday ...
  const monday = new Date(now);
  monday.setDate(now.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
  monday.setHours(0, 0, 0, 0);

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);

  const fetchSalesDataForMonthly = async () => {
  try {
    const graphData = [];
    const weeklyGraphData = [];
    const currentMonth = new Date().getMonth();

    for (const id of tableID) {
      const response = await fetch(`${API_BASE_URL}/api/sales/${id}`);
      if (!response.ok) continue;

      const data = await response.json();
      const monthly = data.monthly || [];
      const weeklySalesBar = data.weekly || [];

      const weekTotal = weeklySalesBar.reduce((sum, sales) => {
        const weekStart = new Date(sales.week_start || sales.weekStart);
        const weekEnd = new Date(sales.week_end || sales.weekEnd);

        if (weekStart >= monday && weekEnd <= sunday) {
          return sum + (sales.total_sales || 0);
        }
        return sum;
      }, 0);

      const thisMonthTotal = monthly.reduce((sum, record) => {
        const recordMonth = new Date(record.month).getMonth();
        if (recordMonth === currentMonth) {
          return sum + (record.total_sales || 0);
        }
        return sum;
      }, 0);

      graphData.push({ 
        table: `Table ${id}`, 
        total_sales: thisMonthTotal 
      });

      weeklyGraphData.push({ 
        table: `Table ${id}`, 
        total_sales: weekTotal 
      });
    }

    setMonthlyGraph(graphData);
    setWeeklyGraph(weeklyGraphData);
  } catch (error) {
    console.error('Error fetching sales data:', error);
  }
};

  const totalInSessionStatus = tableData.filter(t => t.status === 'In Session').length;
  const totalVacantStatus = tableData.filter(t => t.status === 'Vacant').length;
  const totalDoneStatus = tableData.filter(t => t.status === 'Done').length;

  const fetchSales = async () => {
    try {
      setLoading(true);

      const tablesRes = await fetch(`${API_BASE_URL}/api/tables`);
      const tables = await tablesRes.json();
      const tableIds = tables.map(t => t.id);

      let todayTotal = 0;
      let weekTotal = 0;
      let monthTotal = 0;

      const promises = tableIds.map(async (id) => {
        // Fetch today's sales - INCLUDING EXPORTED SESSIONS (for summary only)
        const todaySessionRes = await fetch(`${API_BASE_URL}/api/sessions/${id}?include_today_exported=true`);
        console.log(`Today's sessions status: ${todaySessionRes.status}`)
        
        if (todaySessionRes.ok) {
          const todaySessionData = await todaySessionRes.json();
          todayTotal += todaySessionData.total_amount || 0;
        }

        // Fetch archived sales
        const salesRes = await fetch(`${API_BASE_URL}/api/sales/${id}`);
        const salesData = await salesRes.json();

        const currentWeek = new Date();
        const dateToday = new Date();
        dateToday.setHours(0, 0, 0, 0);
        const currentMonth = currentWeek.getMonth();
        console.log(`Month: ${currentMonth}`)

        const weekly = salesData.weekly || [];
        const monthly = salesData.monthly || [];

        weekTotal += weekly.reduce((sum, record) => {
          const weekStart = new Date(record.week_start);
          const weekEnd = new Date(record.week_end);

          console.log(`Week Start: ${weekStart}`); 
          console.log(`Week End: ${weekEnd}`); 
          console.log(`Date Today ${dateToday}`);

          weekStart.setHours(0, 0, 0, 0);
          weekEnd.setHours(0, 0, 0, 0);

          console.log(`Week Start Filtered: ${weekStart}`); 
          console.log(`Week End Filtered: ${weekEnd}`); 
          console.log(`Date Today Filtered: ${dateToday}`);

          if (weekStart >= monday && weekEnd <= sunday) {
            setWeekRange({
              weekStart: monday.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
              weekEnd: sunday.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
            });
            return sum + (record.total_sales || 0);
          }
          return sum;
        }, 0);

        monthTotal += monthly.reduce((sum, record) => {
          const recordMonth = new Date(record.month).getMonth();
          if (recordMonth === currentMonth) {
            return sum + (record.total_sales || 0);
          }
          return sum;
        }, 0);
      });

      await Promise.all(promises);

      setTodaySales(todayTotal);
      setWeeklySales(weekTotal);
      setMonthlySales(monthTotal);

    } catch (error) {
      console.error('Error fetching sales:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSales();
    fetchSalesDataForMonthly();
  }, []);

  const dateSumarry = now.toLocaleDateString('en-US', {month: 'long', day: 'numeric', year: 'numeric'});

  const monthSummary = now.toLocaleDateString('en-US', {month:'long', year:'numeric'});

  if (loading) 
    return 
      <div className="flex flex-col gap-y-7 justify-center items-center min-h-screen bg-slate-800">
        <LoadingAnimation/>
        <h1 className='font-[sans-serif] text-[#F5F5F5] font-bold text-xl'>Loading sales data.</h1>
      </div>;

  return (
    <div 
      className="fixed inset-0 z-50 backdrop-blur-md bg-black/20 flex items-center justify-center" 
      onClick={() => {setShowSummary(false); setShowOptions(false)}}
      >
      <div className="bg-[#082137] px-7 sm:px-10 py-13 rounded-2xl shadow-lg w-lg sm:w-2xl text-center font-[sans-serif] border-4 border-[#D4AC54] text-white max-h-[100vh] overflow-y-auto CustomScroll"
      onClick={(e) => e.stopPropagation()}
      >

        {showMonthlyGraph ? (
          <h2 className="text-[1.5em] sm:text-[1.7em] font-bold text-[#D4AC54] mb-5 text-center uppercase">{monthSummary} Summary</h2>
        ) : showWeeklyGraph ? (
          <h2 className="text-[1.5em] sm:text-[1.7em] font-bold text-[#D4AC54] mb-5 text-center uppercase">{weekRange.weekStart || dateSumarry} - {weekRange.weekEnd} Summary</h2>
        ) : (
          <h2 className="text-[1.5em] sm:text-[1.7em] font-bold text-[#D4AC54] mb-5 text-center uppercase">{dateSumarry} - Summary</h2>
        )}

        <div className='text-[0.7em] sm:text-[0.9em] font-bold mb-10'>
          <div className='inline-block me-5'>
            <p className='inline-block bg-[#F4A300] py-[6px] px-5 rounded-l-md'>Vacant:</p>
            <p className='inline-block rounded-r-md bg-[#B37800] py-[6px] px-4'>{totalVacantStatus}</p>
          </div>

          <div className='inline-block me-5'>
            <p className='inline-block bg-[#FF0000] py-[6px] px-5 rounded-l-md'>In Session:</p>
            <p className='inline-block bg-[#920404] py-[6px] px-4 rounded-r-md'>{totalInSessionStatus}</p>
          </div>

          <div className='inline-block'>
            <p className='inline-block bg-[#0EA920] py-[6px] px-5 rounded-l-md'>Done:</p>
            <p className='inline-block bg-[#027E10] py-[6px] px-4 rounded-r-md'>{totalDoneStatus}</p>
          </div>
        </div>

        {/* Start of Pagbabago */}

        <div className="text-center mb-6">
          {showMonthlyGraph ? (
            <>
              <div className='flex justify-center'>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={monthlyGraph} margin={{ top: 10, right: 30, left: 30, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="1 3" stroke="#888888"/>
                      <XAxis 
                        dataKey="table"
                        tick={{ fill: '#FFFFFF', fontSize: 14 }}
                        tickMargin={15}
                        padding={{ left: 15, right: 15 }}
                      />

                      <YAxis 
                        tick={{ fill: '#FFFFFF', fontSize: 14 }}
                        tickFormatter={(value) => `₱${value.toLocaleString()}`}
                        tickMargin={10}
                      />

                      <Bar 
                        dataKey="total_sales" 
                        fill="#FFA500" 
                        radius={[3, 3, 0, 0]}
                      />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </>
            
          ) : showWeeklyGraph ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={weeklyGraph} margin={{ top: 10, right: 30, left: 30, bottom: 20 }}>
                <CartesianGrid strokeDasharray="1 3" stroke="#888888"/>
                  <XAxis 
                    dataKey="table"
                    tick={{ fill: '#FFFFFF', fontSize: 14 }}
                    tickMargin={15}
                    padding={{ left: 15, right: 15 }}
                  />

                  <YAxis 
                    tick={{ fill: '#FFFFFF', fontSize: 14 }}
                    tickFormatter={(value) => `₱${value.toLocaleString()}`}
                    tickMargin={10}
                  />

                  <Bar 
                    dataKey="total_sales" 
                    fill="#FFA500" 
                    radius={[3, 3, 0, 0]}
                  />
              </BarChart>
            </ResponsiveContainer>
          ) : (
             <>
              <div className='bg-[#13394A] w-85 sm:w-93 py-5 rounded-sm border-2 mx-auto border-[#D4AC54] mb-12'>
                <p className="text-4xl font-bold text-[#FFA500]">₱ {todaySales.toLocaleString('en-PH', {minimumFractionDigits : 2, maximumFractionDigits : 2})}</p>
                <p className="text-[0.8em]">Today's Sales</p>
              </div>

              <div 
                className='grid grid-cols-2 gap-x-15 mb-5 cursor-pointer transform hover:scale-105 active:scale-95 transition-all duration-300 bg-[#13394A] border-2 w-115 pt-5 pb-3 mx-auto border-[#D4AC54] rounded-md'
                onClick={() => setShowWeeklyGraph(true)}
              >
                <div>
                  <p className="text-xl font-bold">This Week </p>
                  <p className='text-[0.8em] italic text-[#D4AC54] font-bold'>({weekRange.weekStart || dateSumarry} - {weekRange.weekEnd})</p>
                </div>
                <p className="text-2xl font-bold mb-4 text-[#FFA500] mt-2">₱ {weeklySales.toLocaleString('en-PH', {minimumFractionDigits : 2, maximumFractionDigits : 2})}</p>
              </div>

              <div 
                className='grid grid-cols-2 gap-x-15 mt-3 cursor-pointer transform hover:scale-105 active:scale-95 transition-all duration-300 bg-[#13394A] border-2 w-115 pt-5 pb-3 mx-auto border-[#D4AC54] rounded-md' 
                onClick={() => setShowMonthlyGraph(true)}
              >
                <div>
                  <p className="text-xl font-bold">This Month </p>
                  <p className='text-[0.8em] italic text-[#D4AC54] font-bold'>({monthSummary})</p>
                </div>
                <p className="text-2xl font-bold mb-6 text-[#FFA500] mt-2">₱ {monthlySales.toLocaleString('en-PH', {minimumFractionDigits : 2, maximumFractionDigits : 2})}</p>
              </div>
            </>
          )}
        </div>

        <button 
          className={`bg-[#D4AC54] px-7 py-2 rounded-md cursor-pointer hover:bg-[#c69944] transition-all duration-300 ${
            showMonthlyGraph || showWeeklyGraph ? 'me-5' : ''
          }`}
          onClick={() => {setShowSummary(false); setShowOptions(false)}}
        >
          Close
        </button>

        {showMonthlyGraph && (
          <button 
            className='bg-[#D4AC54] px-7 py-2 rounded-md cursor-pointer hover:bg-[#c69944] transition-all duration-300'
            onClick={() => {setShowMonthlyGraph(false)}}
          >
            Back
          </button>
        )}

        {showWeeklyGraph && (
          <button 
            className='bg-[#D4AC54] px-7 py-2 rounded-md cursor-pointer hover:bg-[#c69944] transition-all duration-300'
            onClick={() => {setShowWeeklyGraph(false)}}
          >
            Back
          </button>
        )}
      </div>
      {/* End of Pagbabago */}
    </div>
  );
}

export default TotalSalesSummary;