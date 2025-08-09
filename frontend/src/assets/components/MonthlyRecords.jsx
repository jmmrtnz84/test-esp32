import './SalesTable.css'
import { Link } from 'react-router-dom'

function MonthlyTable ({tableID}) {
  return (
    <>

      <div className='flex justify-center'>
        <div className="overflow-y-auto max-h-107 CustomScroll pr-4 mb-2">
          <table className='table-auto overflow-hidden border-separate border-spacing-y-7'>
            <thead className="bg-[#D4AC54] font-[sans-serif] text-[#5E1F2B] font-extrabold text-transform: uppercase text-[1.2em]">
              <tr>
                <th className="px-55 py-6 rounded-tl-md rounded-bl-md">Month</th>
                <th className="px-55 py-6 rounded-tr-md rounded-br-md">Total Sales</th>
              </tr>
            </thead>

            <tbody className="text-center bg-[#13394A] text-white border font-[sans-serif] text-[1.1em]">
              <tr>
                <td className="py-6 rounded-tl-md rounded-bl-md border-2 border-[#D4AC54] border-r-0"> {tableID} </td>
                <td className="py-6 rounded-tr-md rounded-br-md border-2 border-[#D4AC54] border-l-0">Alucard</td>
              </tr>

              <tr>
                <td className="py-6 rounded-tl-md rounded-bl-md border-2 border-[#D4AC54] border-r-0"> {tableID} </td>
                <td className="py-6 rounded-tr-md rounded-br-md border-2 border-[#D4AC54] border-l-0">Alucard</td>
              </tr>

              <tr>
                <td className="py-6 rounded-tl-md rounded-bl-md border-2 border-[#D4AC54] border-r-0"> {tableID} </td>
                <td className="py-6 rounded-tr-md rounded-br-md border-2 border-[#D4AC54] border-l-0">Alucard</td>
              </tr>

              <tr>
                <td className="py-6 rounded-tl-md rounded-bl-md border-2 border-[#D4AC54] border-r-0"> {tableID} </td>
                <td className="py-6 rounded-tr-md rounded-br-md border-2 border-[#D4AC54] border-l-0">Alucard</td>
              </tr>

              
            </tbody>
          </table>
        </div>
      </div>

      <div className='flex justify-center items-center flex-col lg:flex-row lg:gap-194 mt-15 lg:mt-0'>
        <Link to="/home"><button className='bg-[#D4AC54] py-2.5 px-12 rounded-[5px] text-[0.9em] text-white font-bold font-[sans-serif] mt-5 hover:opacity-75 transition-opacity duration-500 cursor-pointer'>BACK</button></Link>

        <span className='border-2 py-[8px] mt-5 px-8 bg-[#13394A] border-[#D4AC54] text-white rounded-[5px] text-[0.9em] font-bold font-[sans-serif] me-0 lg:me-6 w-42'>TOTAL SALES</span>
      </div>
    </>
  )
}

export default MonthlyTable