import { staticData } from '../components/StaticData';
import { useNavigate, Link } from 'react-router-dom';
import GCash from '../images/GCash.png'
import Maya from '../images/Maya.png'
import Cash from '../images/Cash.png'
import './Components.css'


function PaymentContent ({tableID}) {
  // I use "Number" to convert the tebleID to a number. tableID is string.
  // It refers to the ID in the path of route. Meaning, if I don't convert it, it will become:
  // 1 === "1"? Which is false.
  const paymentTable = staticData.find(item => item.id === Number(tableID))
  const navigation = useNavigate();

  const handleDoneButton = () => {
    navigation(`/sales/${tableID}`)
  }

  return(
    <>
      {paymentTable.status !== "Done" ? (
        <>
          <div className='flex justify-center mb-5'>
            <div className='bg-[#13394A] text-center pt-13 w-120 md:w-180 h-120 rounded-[5px] '>
              <h1 className='text-[#E0A02F] font-[sans-serif] text-3xl text-transform: uppercase font-bold mb-5'>Payment Summary</h1>
              <hr className='text-amber-500 border w-auto md:w-170 mx-auto'/>
              <p className='uppercase text-[#F5F5F580] flex items-center justify-center h-80 font-[sans-serif]'>No Recorded Session</p>
            </div>
          </div>

           <div className='flex justify-center'>
            <Link to="/home"><button className='bg-[#D4AC54] py-2.5 px-12 rounded-[5px] text-[0.9em] text-white font-bold font-[sans-serif] mt-5 hover:opacity-75 transition-opacity duration-500 cursor-pointer'>BACK</button></Link>
           </div>
        </>
      ):(
        <>
          <div className='flex justify-center mb-5 font-[sans-serif]'>
            <div className='bg-[#13394A] text-center pt-13 w-120 md:w-180 h-120 rounded-[5px] '>
              <h1 className='text-[#E0A02F] text-3xl text-transform: uppercase font-bold mb-5'>Payment Summary</h1>
              <hr className='text-amber-500 border w-110 md:w-160 mx-auto'/>

              <div className='grid grid-cols-2 gap-x-10 md:gap-x-40 gap-y-4 font-bold text-[1.4em] mt-15 mb-15 font-[sans-serif]'>
                <p className='text-[#E0A02F]'>Total:</p>
                <p className='text-[#2EB631]'>₱ 150.00</p>
                <p className='text-[#E0A02F]'>Time:</p>
                <p className='text-[#FF0000]'>{paymentTable.session}</p>
              </div>

              <hr className='text-amber-500 border w-110 md:w-160 mx-auto mb-5'/>
              <p className='flex justify-start text-[#E0A02F] ms-10 text-[1.1em] mb-5'>Payment Method:</p>

              <div className='flex flex-row justify-center gap-3 md:gap-7'>
                <div className='relative w-34 md:w-40 overflow-hidden rounded-[7px] transition-all duration-200 before:absolute before:bottom-0 before:left-0 before:right-0 before:top-0 before:m-auto before:h-0 before:w-0 before:rounded-sm before:bg-[#3285DA] before:duration-300 before:ease-out CustomInset hover:before:h-40 hover:before:w-40 hover:before:opacity-80 font-[sans-serif] font-bold cursor-pointer'>
                  <img src={GCash} alt="GCash" className="relative z-10 px-6 md:px-8.5"/>
                </div>

                <div className='relative w-30 md:w-40 overflow-hidden rounded-[7px] transition-all duration-200 before:absolute before:bottom-0 before:left-0 before:right-0 before:top-0 before:m-auto before:h-0 before:w-0 before:rounded-sm before:bg-[#026B04] before:duration-300 before:ease-out hover:before:h-40 hover:before:w-40 hover:before:opacity-80 font-[sans-serif] font-bold cursor-pointer MayaCustomInset'>
                  <img src={Maya} alt="Maya" className="relative z-10 px-6 md:px-11 py-4"/>
                </div>

                <div className='relative w-30 md:w-40 overflow-hidden rounded-[7px] transition-all duration-200 before:absolute before:bottom-0 before:left-0 before:right-0 before:top-0 before:m-auto before:h-0 before:w-0 before:rounded-sm before:bg-white before:duration-300 before:ease-out hover:before:h-40 hover:before:w-40 hover:before:opacity-80 font-[sans-serif] font-bold cursor-pointer MayaCustomInset'>
                  <img src={Cash} alt="Cash" className="relative z-10 px-6 md:px-11 py-4"/>
                </div>

              </div>

            </div>
          </div>

           <div className='flex flex-col md:flex-row justify-center items-center md:gap-111'>
            <Link to="/home"><button className='bg-[#D4AC54] py-2.5 px-12 rounded-[5px] text-[0.9em] text-white font-bold font-[sans-serif] mt-5 hover:opacity-75 transition-opacity duration-500 cursor-pointer uppercase'>Back</button></Link>

            <button onClick={handleDoneButton} className='bg-[#D4AC54] py-2.5 px-12 rounded-[5px] text-[0.9em] text-white font-bold font-[sans-serif] mt-5 hover:opacity-75 transition-opacity duration-500 cursor-pointer uppercase mb-5'>Done</button>
           </div>
        </>
      )}
    </>
  )
}

export default PaymentContent