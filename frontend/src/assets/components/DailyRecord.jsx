import './Components.css'
import { Link } from 'react-router-dom'

function DailyTable ({tableID}) {
  return (
    <>

      <div className='flex justify-center'>
        <div className="overflow-y-auto max-h-105 CustomScroll pr-4">
          <table className='table-auto overflow-hidden border-separate border-spacing-y-7'>
            <thead className="bg-[#D4AC54] font-[sans-serif] text-[#5E1F2B] font-extrabold text-transform: uppercase">
              <tr>
                <th className="px-20 py-6 rounded-tl-md rounded-bl-md">Time Played</th>
                <th className="px-20 py-6">Price</th>
                <th className="px-20 py-6">Mode of Payment</th>
                <th className="px-20 py-6 rounded-tr-md rounded-br-md">Date of Payment</th>
              </tr>
            </thead>

            <tbody className="text-center bg-[#13394A] text-white border font-[sans-serif]">
              <tr>
                <td className="py-6 rounded-tl-md rounded-bl-md border-2 border-[#D4AC54] border-r-0"> {tableID} </td>
                <td className="py-6 border-2 border-[#D4AC54] border-l-0 border-r-0">Singkamas</td>
                <td className="py-6 border-2 border-[#D4AC54] border-l-0 border-r-0">Ni</td>
                <td className="py-6 rounded-tr-md rounded-br-md border-2 border-[#D4AC54] border-l-0">Alucard</td>
              </tr>

              <tr>
                <td className="py-6 rounded-tl-md rounded-bl-md border-2 border-[#D4AC54] border-r-0"> {tableID} </td>
                <td className="py-6 border-2 border-[#D4AC54] border-l-0 border-r-0">Singkamas</td>
                <td className="py-6 border-2 border-[#D4AC54] border-l-0 border-r-0">Ni</td>
                <td className="py-6 rounded-tr-md rounded-br-md border-2 border-[#D4AC54] border-l-0">Alucard</td>
              </tr>

              <tr>
                <td className="py-6 rounded-tl-md rounded-bl-md border-2 border-[#D4AC54] border-r-0"> {tableID} </td>
                <td className="py-6 border-2 border-[#D4AC54] border-l-0 border-r-0">Singkamas</td>
                <td className="py-6 border-2 border-[#D4AC54] border-l-0 border-r-0">Ni</td>
                <td className="py-6 rounded-tr-md rounded-br-md border-2 border-[#D4AC54] border-l-0">Alucard</td>
              </tr>

              <tr>
                <td className="py-6 rounded-tl-md rounded-bl-md border-2 border-[#D4AC54] border-r-0"> {tableID} </td>
                <td className="py-6 border-2 border-[#D4AC54] border-l-0 border-r-0">Singkamas</td>
                <td className="py-6 border-2 border-[#D4AC54] border-l-0 border-r-0">Ni</td>
                <td className="py-6 rounded-tr-md rounded-br-md border-2 border-[#D4AC54] border-l-0">Alucard</td>
              </tr>

              
            </tbody>
          </table>
        </div>
      </div>

      <div className='flex justify-center items-center flex-col lg:flex-row lg:gap-199 mt-15 lg:mt-0'>
        <Link to="/home"><button className='bg-[#D4AC54] py-2.5 px-12 rounded-[5px] text-[0.9em] text-white font-bold font-[sans-serif] mt-5 hover:opacity-75 transition-opacity duration-500 cursor-pointer'>BACK</button></Link>

        <span className='border-2 py-[8px] mt-5 px-8 bg-[#13394A] border-[#D4AC54] text-white rounded-[5px] text-[0.9em] font-bold font-[sans-serif] me-0 lg:me-6 w-42'>TOTAL SALES</span>
      </div>
    </>
  )
}

export default DailyTable