import { Link } from 'react-router-dom'
import RJLogo from '../images/RJ-Logo.png'
import React, {useEffect} from 'react'

function Home (){
  useEffect(() => {
    document.title = "Dashboard";
  }, []);
  return(
    <>
      <div className='flex justify-between py-10 px-15'>
        <div>
          <img src={RJLogo} className='inline-block w-25 me-2'/>
          <p className='inline-block text-white text-xl font-[sans-serif]'>Billiards</p>
        </div>

        <div>
          <Link to='/'><i className="fa-solid fa-arrow-right-from-bracket text-[#D4AC54] text-3xl mt-7 cursor-pointer hover:scale-120 transition-transform duration-300"></i></Link>
        </div>
      </div>
      
    </>
  )
}

export default Home