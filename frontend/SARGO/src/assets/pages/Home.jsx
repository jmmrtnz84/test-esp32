import { Link } from 'react-router-dom'
import RJLogo from '../images/RJ-Logo.png'
import Table from '../images/DashboardTable.png'
import React, {useEffect} from 'react'

function Home (){
  useEffect(() => {
    document.title = "Dashboard";
  }, []);
  return(
    <>
      <header>
        <div className='flex justify-between py-10 px-15'>
          <div>
            <img src={RJLogo} className='inline-block w-25 me-2'/>
            <p className='inline-block text-white text-xl font-[sans-serif]'>Billiards</p>
          </div>

          <div>
            <Link to='/'><i className="fa-solid fa-arrow-right-from-bracket text-[#D4AC54] text-3xl mt-7 cursor-pointer hover:scale-120 transition-transform duration-300"></i></Link>
          </div>
        </div>
      </header>

      <section className='flex justify-center'>

        <div className='grid grid-cols-1 lg:grid-cols-2 gap-10'>

          <div className='relative w-130 group'>
            <img src={Table} className='object-cover w-full h-full'/>

            <div className='absolute inset-0 flex flex-col items-center justify-center gap-5 opacity-100 group-hover:opacity-0 transition-opacity duration-300'>
              <p className='text-white text-[0.8em] font-[sans-serif]'>Table 1</p>
              <h1 className='text-3xl text-white font-bold'>1:00:00</h1>
              <p className='text-green-500 font-bold font-[sans-serif]'>DONE</p>
            </div>

            <div className='absolute inset-0 flex items-center justify-center gap-5 opacity-0 group-hover:opacity-100 transition-opacity duration-300'>
              <button className='bg-[#D4AC54] py-2.5 px-12 rounded-[5px] text-[0.9em] text-white font-bold font-[sans-serif] hover:opacity-75 transition-opacity duration-500 cursor-pointer'>SALES</button>

              <button className='bg-[#D4AC54] py-2.5 px-12 rounded-[5px] text-[0.9em] text-white font-bold font-[sans-serif] hover:opacity-75 transition-opacity duration-500 cursor-pointer'>PAYMENT</button>
            </div>

          </div>


          <div className='relative w-130 group'>
            <img src={Table} className='object-cover w-full h-full'/>

            <div className='absolute inset-0 flex flex-col items-center justify-center gap-5 opacity-100 group-hover:opacity-0 transition-opacity duration-300'>
              <p className='text-white text-[0.8em] font-[sans-serif]'>Table 1</p>
              <h1 className='text-3xl text-white font-bold'>1:00:00</h1>
              <p className='text-green-500 font-bold font-[sans-serif]'>DONE</p>
            </div>

            <div className='absolute inset-0 flex items-center justify-center gap-5 opacity-0 group-hover:opacity-100 transition-opacity duration-300'>
              <button className='bg-[#D4AC54] py-2.5 px-12 rounded-[5px] text-[0.9em] text-white font-bold font-[sans-serif] hover:opacity-75 transition-opacity duration-500 cursor-pointer'>SALES</button>

              <button className='bg-[#D4AC54] py-2.5 px-12 rounded-[5px] text-[0.9em] text-white font-bold font-[sans-serif] hover:opacity-75 transition-opacity duration-500 cursor-pointer'>PAYMENT</button>
            </div>

          </div>

        </div>
      </section>
      
    </>
  )
}

export default Home