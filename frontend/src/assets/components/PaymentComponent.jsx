import { staticData } from '../components/StaticData';
import { Link } from 'react-router-dom';

function PaymentContent ({tableID}) {
  // I use "Number" to convert the tebleID to a number. tableID is string.
  // It refers to the ID in the path of route. Meaning, if I don't convert it, it will become:
  // 1 === "1"? Which is false.
  const paymentTable = staticData.find(item => item.id === Number(tableID))

  return(
    <>
      {paymentTable.status !== "Done" ? (
        <>
          <div className='flex justify-center mb-5'>
            <div className='bg-[#13394A] text-center pt-13 w-120 md:w-180 h-120 rounded-[5px] '>
              <h1 className='text-[#E0A02F] font-[sans-serif] text-3xl text-transform: uppercase font-bold mb-5'>Payment Summary</h1>
              <hr className='text-amber-500 border w-auto md:w-170 mx-auto'/>
              <p className='uppercase text-[#F5F5F580] flex items-center justify-center h-73 font-[sans-serif]'>No Recorded Session</p>
            </div>
          </div>

           <div className='flex justify-center'>
            <Link to="/home"><button className='bg-[#D4AC54] py-2.5 px-12 rounded-[5px] text-[0.9em] text-white font-bold font-[sans-serif] mt-5 hover:opacity-75 transition-opacity duration-500 cursor-pointer'>BACK</button></Link>
           </div>
        </>
      ):(
        <>
          <div className='bg-green-500'>Payment Recorded</div>
        </>
      )}
    </>
  )
}

export default PaymentContent