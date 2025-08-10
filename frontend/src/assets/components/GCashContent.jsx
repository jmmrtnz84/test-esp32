import GCashQR from '../images/TemporaryGCashQRCode.png'
import RJLogo from '../images/RJ-Logo.png'
import { useNavigate } from 'react-router-dom'

function GCashComponent ({tableID}) {
  navigation = useNavigate();

  const paymentPageNavigation = () => {
    navigation(`/payment/${tableID}`)
  }

  return (
    <>
      <div className='flex justify-center mb-5'>
        <div className='bg-[#13394A] text-center py-10 md:py-0 px-3 w-120 md:w-200 h-auto md:h-120 rounded-[5px] grid grid-cols-1 md:grid-cols-2 divide-y-4 md:divide-y-0 md:divide-x-3 divide-[#E0A02F]'>
          
          <div className="font-[sans-serif] font-bold flex flex-col items-center justify-center">
            <h1 className="text-white text-2xl mb-7">GCASH QR CODE</h1>
            <img src={GCashQR} className='w-40 md:w-55 mb-7 mx-auto'/>
            <div className='text-[0.9em] md:text-xl mb-7 md:mb-0'>
              <i className="relative fa-solid fa-qrcode inline-block text-white bg-blue-500 rounded-[7px] py-3 px-4 z-10"></i>
              <p className='relative -ms-2.5 inline-block py-2 px-4 bg-white rounded-[7px]'>Scan Me</p>
            </div>
          </div>

          <div className='flex flex-col items-center justify-center mt-7 md:mt-0'>
            <img src={RJLogo} className='w-30 bg-[#082137] p-6 rounded-[50%] mx-auto mb-5'/>
            <p className='text-[#E0A02F] font-serif text-4xl md:text-5xl leading-15 md:leading-17'>Great Aim, Smooth Game. Thanks Again!</p>
          </div>

        </div>
      </div>

      <div className='flex justify-center'>
        <button onClick={paymentPageNavigation} className='bg-[#D4AC54] py-2.5 px-12 rounded-[5px] text-[0.9em] text-white font-bold font-[sans-serif] hover:opacity-75 transition-opacity duration-500 cursor-pointer uppercase mt-5 me-0 md:me-165'>Back</button>
      </div>
    </>
  )
}

export default GCashComponent