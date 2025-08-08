import React, {useEffect} from 'react'
import RJLogo from '../images/RJ-Logo.png'
import { Link } from 'react-router-dom';
import LoginWallpaper from '../images/LoginWallpaper.png'

function Login(){

  useEffect(() => {
    document.title = "SARGO";
  }, []);

  return(
    <>
     <div className="h-screen w-full bg-cover bg-center" style={{ backgroundImage: `url(${LoginWallpaper})` }}>
      <div className='flex justify-center items-center h-screen'>

        <div className='bg-[#0f2c39] p-10 md:p-15 rounded-[10px] border-3 border-[#D4AC54]'>
          <img className='w-30 md:w-40 m-auto' src={RJLogo}/>
          <p className='text-[#F5F5F5] font-[sans-serif] mt-5 text-center mb-5 text-[0.9em]'>AUTHORIZED PERSONNEL ONLY</p>
          
          <input placeholder='Password' className='bg-[#4B4A4A99] block text-white ps-4 pt-2 pb-2 rounded-[4px] w-70 border focus:border-[#D4AC54] outline-none font-[sans-serif] text-[0.9em]'/>

          <div className='flex justify-center'>
             <Link to="/home"><button className='bg-[#D4AC54] py-2.5 px-12 rounded-[5px] text-[0.9em] text-white font-bold font-[sans-serif] mt-7 hover:opacity-75 transition-opacity duration-500
             cursor-pointer'>LOGIN</button></Link>
          </div>
        </div>

      </div>
     
     </div>
      
    </>
  )
}

export default Login