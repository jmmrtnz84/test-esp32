import { staticData } from '../components/StaticData';
import { useNavigate, Link } from 'react-router-dom';
import GCash from '../images/GCash.png'
import Maya from '../images/Maya.png'
import Cash from '../images/Cash.png'
import './Components.css'
import { useState } from 'react';
import FloatingWindowContent from './QRComponent';


function PaymentContent ({tableID}) {
  // I use "Number" to convert the tebleID to a number. tableID is string.
  // It refers to the ID in the path of route. Meaning, if I don't convert it, it will become:
  // 1 === "1"? Which is false.
  const paymentTable = staticData.find(item => item.id === Number(tableID))
  const navigation = useNavigate();

  // Responsible for handling what is the selected payment method.
  const [selectedMethod, setSelectedMethod] = useState(null);

  // Responsible for handling the state of floating window. Whether it is open or not.
  const [isOpen, setIsOpen] = useState(false);

  // Responsible for rendering the floating window. By default is false (closed.)
  const [floatingWindow, setFloatingWindow] = useState(false);

  // This object handles the data of payment method. 
  // Including the background color, image and content.
  const paymentMethodAppearance = {
    gcashButton : {
      bgColor: "#3285DA",
      content: `GCash Payment for Table ${tableID}`,
      img: GCash
    },

    mayaButton : {
      bgColor: "#026B04",
      content: `Maya Payment for Table ${tableID}`,
      img: Maya
    },

    cashButton : {
      bgColor: "white",
      content: `Cash Payment for Table ${tableID}`,
      img: Cash
    },
  }

  // This event handler is responsible for selecting the payment method and displaying the fw.
  // "btnKey" is the identifier of the button clicked. It is passed later in rendering the buttons.
  // "setFloatingWindow" is set to true, meaning the Window will be displayed.
  // "setIsOpen" is set to true, meaning the state of floating window is open.
  // setTimeout was declared to include animation while opening the floating window.
  const handleSelectedMethod = (btnKey) => {
    setSelectedMethod(btnKey);
    setFloatingWindow(true);
    setTimeout(() => setIsOpen(true), 10)
  }

  // This event handler is responsible for closing the floating window.
  // "setFloatingWindow" is set to false, meaning the Window will be closed.
  // "setIsOpen" is set to false, meaning the state of floating window is closed.
  const closeFloatingWindow = () => {
    setIsOpen(false);
    setTimeout(() => setFloatingWindow(false), 300)
  }

  const handleDoneButton = () => {
    navigation(`/sales/${tableID}`)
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
              <p className='flex justify-start text-[#E0A02F] ms-10 2xl:ms-20 2xl:text-[1.2em] text-[1.1em] mb-7'>Payment Method:</p>

              <div className="flex flex-row justify-center gap-3 md:gap-10">
                {/* 
                  Basically, "Object.keys" converts the keys of "paymentMethodAppearance" into an array.
                  Then, it maps through the array and returns JSX elements. React cannot read or render
                  plain JavaScript objects directly. The 'key' here is an identifier that corresponds to 
                  the 'btnKey', which is used to track the selected payment method.
                */}
                {Object.keys(paymentMethodAppearance).map((key) => (
                  <div
                    key={key}
                    onClick={() => handleSelectedMethod(key)}
                    className={`relative w-34 md:w-43 overflow-hidden rounded-[7px] transition-all duration-200 before:absolute before:bottom-0 before:left-0 before:right-0 before:top-0 before:m-auto before:h-0 before:w-0 before:rounded-sm before:duration-300 before:ease-out before:content-[''] before:bg-[var(--payment-method-bg)] hover:before:h-40 hover:before:w-43 hover:before:opacity-80  font-[sans-serif] font-bold cursor-pointer ${selectedMethod === key ? "bg-[var(--payment-method-bg)]" : "border-3 border-[var(--payment-method-border)]"}`}
                    style={{ "--payment-method-bg": paymentMethodAppearance[key].bgColor,
                            "--payment-method-border": paymentMethodAppearance[key].bgColor
                     }}
                  >
                    <img
                      src={paymentMethodAppearance[key].img}
                      alt={key}
                      className="relative z-10 px-6 md:px-7"
                    />
                  </div>
                ))}
              </div>

            </div>
          </div>

          {isOpen && floatingWindow && (
            <div 
              className="fixed inset-0 backdrop-blur-md bg-black/20 transition-opacity duration-300 z-10"
              style={{ opacity: isOpen ? 1 : 0 }}
              onClick={closeFloatingWindow}
              />
          )}

          <FloatingWindowContent
            isOpen={isOpen}
            show={floatingWindow}
            selectedMethod={selectedMethod}
            data={paymentMethodAppearance}
            onClose={closeFloatingWindow}
            tableID={tableID}
          />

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