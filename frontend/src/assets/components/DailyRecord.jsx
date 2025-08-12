import './Components.css'
import { Link } from 'react-router-dom'

function DailyTable() {
  return (
    <>

      <div className='flex justify-center'>
        <div className="overflow-y-auto max-h-105 CustomScroll pr-4">
          <table className='table-auto overflow-hidden border-separate border-spacing-y-7'>
            <thead className="bg-[#D4AC54] font-[sans-serif] text-[#5E1F2B] font-extrabold text-transform: uppercase text-[1em] 2xl:text-xl">
              <tr>
                <th className="px-20 py-6 rounded-tl-md rounded-bl-md">Time Played</th>
                <th className="px-20 py-6">Price</th>
                <th className="px-20 py-6">Mode of Payment</th>
                <th className="px-20 py-6 rounded-tr-md rounded-br-md">Date of Payment</th>
              </tr>
            </thead>

            <tbody className="text-center bg-[#13394A] text-white border font-[sans-serif] text-[1em] 2xl:text-[1.1em]">
              <tr>
                <td className="py-6 rounded-tl-md rounded-bl-md border-2 border-[#D4AC54] border-r-0">0:00:00</td>
                <td className="py-6 border-2 border-[#D4AC54] border-l-0 border-r-0">₱ 0.00</td>
                <td className="py-6 border-2 border-[#D4AC54] border-l-0 border-r-0">GCash</td>
                <td className="py-6 rounded-tr-md rounded-br-md border-2 border-[#D4AC54] border-l-0">01/01/2025</td>
              </tr>

              <tr>
                <td className="py-6 rounded-tl-md rounded-bl-md border-2 border-[#D4AC54] border-r-0">0:00:00</td>
                <td className="py-6 border-2 border-[#D4AC54] border-l-0 border-r-0">₱ 0.00</td>
                <td className="py-6 border-2 border-[#D4AC54] border-l-0 border-r-0">Maya</td>
                <td className="py-6 rounded-tr-md rounded-br-md border-2 border-[#D4AC54] border-l-0">01/01/2025</td>
              </tr>

              <tr>
                <td className="py-6 rounded-tl-md rounded-bl-md border-2 border-[#D4AC54] border-r-0">0:00:00</td>
                <td className="py-6 border-2 border-[#D4AC54] border-l-0 border-r-0">₱ 0.00</td>
                <td className="py-6 border-2 border-[#D4AC54] border-l-0 border-r-0">Cash</td>
                <td className="py-6 rounded-tr-md rounded-br-md border-2 border-[#D4AC54] border-l-0">01/01/2025</td>
              </tr>

              <tr>
                <td className="py-6 rounded-tl-md rounded-bl-md border-2 border-[#D4AC54] border-r-0">0:00:00</td>
                <td className="py-6 border-2 border-[#D4AC54] border-l-0 border-r-0">₱ 0.00</td>
                <td className="py-6 border-2 border-[#D4AC54] border-l-0 border-r-0">Cash</td>
                <td className="py-6 rounded-tr-md rounded-br-md border-2 border-[#D4AC54] border-l-0">01/01/2025</td>
              </tr>

              
            </tbody>
          </table>
        </div>
      </div>

      <div className='flex justify-center items-center flex-col xl:flex-row 2xl:gap-[56.8em] xl:gap-199 xl:mt-0 mb-10 lg:mb-0'>
        <Link to="/home"><button className='bg-[#D4AC54] py-2.5 px-12 rounded-[5px] text-[0.9em] text-white font-bold font-[sans-serif] hover:opacity-75 transition-opacity duration-500 cursor-pointer mt-5 2xl:mt-10'>BACK</button></Link>

        <span className='border-2 py-[8px] px-8 bg-[#13394A] border-[#D4AC54] text-white rounded-[5px] text-[0.9em] font-bold font-[sans-serif] me-0 xl:me-6 w-42 mt-5 2xl:mt-10'>TOTAL SALES</span>
      </div>
    </>
  )
}

export default DailyTable