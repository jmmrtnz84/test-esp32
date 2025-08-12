import React from "react";
import GCashQR from '../images/TemporaryGCashQRCode.png'
import MayaQR from '../images/TemporaryMayaQRCode.png'
import RJLogo from '../images/RJ-Logo.png'

export default function FloatingWindowContent({ isOpen, show, selectedMethod, data, onClose}) {
  if (!show || !selectedMethod) return null;

  return (

    <>
      {show && (
        <>
          <div
            className="fixed top-1/2 left-1/2 bg-[#13394A] rounded-lg shadow-lg p-10 2xl:min-h-170 2xl:min-w-200 md:min-w-180 min-w-120 min-h-130 text-center z-20 transition-all duration-300 font-[sans-serif]"
            style={{
              transform: `translate(-50%, -50%) scale(${isOpen ? 1 : 0.9})`,
              opacity: isOpen ? 1 : 0,
              transition: "all 300ms ease"
            }}
          >
           <div className="flex justify-end">
            <i onClick={onClose} class="fa-solid fa-xmark 2xl:text-4xl text-3xl mb-3 text-[#E0A02F] hover:scale-120 transition-transform duration-300 cursor-pointer"></i>
           </div>

            {data[selectedMethod] === data.gcashButton ? (
              <>
                <div className="font-[sans-serif] font-bold flex flex-col items-center justify-center">
                  <h1 className="text-[#E0A02F] 2xl:text-4xl text-2xl mb-8">{data[selectedMethod].content}</h1>
                  <img src={GCashQR} className='w-40 2xl:w-75 md:w-55 mb-7 mx-auto'/>

                  <div className='text-[0.9em] md:text-xl 2xl:mb-14 mb-8'>
                    <i className="relative fa-solid fa-qrcode inline-block text-white bg-blue-500 rounded-[7px] py-3 px-4 z-10"></i>
                    <p className='relative -ms-2.5 inline-block py-2 px-4 bg-white rounded-[7px]'>Scan Me</p>
                  </div>
                </div>

                <div className='flex flex-col items-center justify-center mt-7 md:mt-0'>
                  <p className='text-[#E0A02F] font-serif text-lg 2xl:text-3xl md:text-2xl'>Great Aim, Smooth Game. Thanks Again!</p>
                </div>
              </>
                
              ): data[selectedMethod] === data.mayaButton ? (
                <>
                  <div className="font-[sans-serif] font-bold flex flex-col items-center justify-center">
                    <h1 className="text-[#E0A02F] 2xl:text-4xl text-2xl mb-8">{data[selectedMethod].content}</h1>
                    <img src={MayaQR} className='w-40 2xl:w-75 md:w-55 mb-7 mx-auto'/>

                    <div className='text-[0.9em] md:text-xl 2xl:mb-14 mb-8'>
                      <i className="relative fa-solid fa-qrcode inline-block text-white bg-[#2EB631] rounded-[7px] py-3 px-4 z-10"></i>
                      <p className='relative -ms-2.5 inline-block py-2 px-4 bg-white rounded-[7px]'>Scan Me</p>
                    </div>
                  </div>

                  <div className='flex flex-col items-center justify-center mt-7 md:mt-0'>
                    <p className='text-[#E0A02F] font-serif text-lg 2xl:text-3xl md:text-2xl'>Great Aim, Smooth Game. Thanks Again!</p>
                  </div>
                </>
              ):(
                <>
                  <div className="font-[sans-serif] font-bold flex flex-col items-center justify-center">
                    <h1 className="text-[#E0A02F] 2xl:text-4xl text-2xl mb-8">{data[selectedMethod].content}</h1>
                    
                    <div className='flex flex-col items-center justify-center mt-7 md:mt-0'>
                      <img src={RJLogo} className='w-50 md:w-65 bg-[#082137] p-6 rounded-[50%] mx-auto mb-10'/>
                    </div>

                    <div className='text-[0.9em] md:text-xl 2xl:mb-14 mb-8'>
                      <i className="relative fa-solid fa-money-bill inline-block text-black bg-white rounded-[7px] py-3 px-4 z-10"></i>
                      <p className='relative -ms-2.5 inline-block py-2 px-4 bg-[#2EB631] rounded-[7px] text-white text-sm md:text-lg'>Kindly hand over the payment to the receptionist.</p>
                    </div>
                  </div>

                  <div className='flex flex-col items-center justify-center mt-7 md:mt-0'>
                    <p className='text-[#E0A02F] font-serif text-lg 2xl:text-3xl md:text-2xl'>Great Aim, Smooth Game. Thanks Again!</p>
                  </div>
                </>
              )}
          </div>
        </>
    )}
    </>
    
  );
}