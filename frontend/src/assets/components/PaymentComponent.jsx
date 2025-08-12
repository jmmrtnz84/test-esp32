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

  const handlePaymentMethodNavigation = (method) => {
    navigation(`/qr-payment/${tableID}/${method}`)
  }

  return(
    <>
      {paymentTable.status !== "Done" ? (
        <>
          <div className='flex justify-center mb-5'>
            <div className='bg-[#13394A] text-center 2xl:pt-16 pt-13 2xl:h-145 2xl:w-200 md:w-180 w-120 h-120 rounded-[5px] '>
              <h1 className='text-[#E0A02F] font-[sans-serif] text-3xl 2xl:text-4xl text-transform: uppercase font-bold mb-7'>Payment Summary</h1>
              <hr className='text-amber-500 border w-105 md:w-170 mx-auto'/>
              <p className='uppercase text-[#F5F5F580] flex items-center justify-center 2xl:h-100 h-80 font-[sans-serif] text-[1em] 2xl:text-[1.1em]'>No Recorded Session</p>
            </div>
          </div>

          <div className='flex justify-center'>
            <Link to="/home"><button className='bg-[#D4AC54] 2xl:py-3 2xl:px-14 py-2.5 px-12 rounded-[5px] 2xl:text-[1em] text-[0.9em] text-white font-bold font-[sans-serif] mt-5 hover:opacity-75 transition-opacity duration-500 cursor-pointer mb-15'>BACK</button></Link>
          </div>
        </>
      ):(
        <>
          <div className='flex justify-center mb-10 font-[sans-serif]'>
            <div className='bg-[#13394A] text-center 2xl:pt-16 pt-13 2xl:h-137 2xl:w-200 md:w-180 w-120 h-130 rounded-[5px] '>
              <h1 className='text-[#E0A02F] font-[sans-serif] text-3xl 2xl:text-4xl text-transform: uppercase font-bold mb-7'>Payment Summary</h1>
              <hr className='text-amber-500 border w-100 md:w-170 mx-auto'/>

              <div className='grid grid-cols-2 gap-x-10 md:gap-x-50 gap-y-4 font-bold text-[1.4em] mt-15 mb-15 font-[sans-serif]'>
                <p className='text-[#E0A02F]'>Total:</p>
                <p className='text-[#2EB631]'>₱ 150.00</p>
                <p className='text-[#E0A02F]'>Time:</p>
                <p className='text-[#FF0000]'>{paymentTable.session}</p>
              </div>

              <hr className='text-amber-500 border w-100 md:w-170 mx-auto mb-7'/>
              <p className='flex justify-start text-[#E0A02F] ms-10 2xl:ms-20 2xl:text-[1.2em] text-[1.1em] mb-6'>Payment Method:</p>

              <div className='flex flex-row justify-center gap-3 md:gap-10'>
                <img onClick={() => handlePaymentMethodNavigation('GCash')} id='GCash' src={GCash} alt="GCash" className="bg-[#3285DA] px-2 md:px-9 w-30 md:w-43 CustomInset rounded-[7px] "/>

                <img onClick={() => handlePaymentMethodNavigation('Maya')} src={Maya} alt="Maya" className="bg-[#026B04] px-6 md:px-12 w-30 md:w-40 py-5 MayaCustomInset rounded-[7px]"/>

                <img src={Cash} onClick={handleDoneButton} alt="Cash" className="bg-white px-6 md:px-12 w-30 md:w-40 py-5 MayaCustomInset rounded-[7px]"/>
              </div>

            </div>
          </div>

           <div className='flex flex-col md:flex-row justify-center items-center 2xl:gap-120 md:gap-111 mb-13 gap-5'>
            <Link to="/home"><button className='bg-[#D4AC54] 2xl:py-3 2xl:px-14 py-2.5 px-12 rounded-[5px] 2xl:text-[1em] text-[0.9em] text-white font-bold font-[sans-serif] hover:opacity-75 transition-opacity duration-500 cursor-pointer uppercase'>Back</button></Link>

            <button onClick={handleDoneButton} className='bg-[#D4AC54] 2xl:py-3 2xl:px-14 py-2.5 px-12 rounded-[5px] 2xl:text-[1em] text-[0.9em] text-white font-bold font-[sans-serif] hover:opacity-75 transition-opacity duration-500 cursor-pointer uppercase'>Done</button>
           </div>
        </>
      )}
    </>
  )
}

export default PaymentContent