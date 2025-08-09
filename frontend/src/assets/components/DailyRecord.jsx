import './SalesTable.css'

function DailyTable ({tableID}) {
  return (
    <>

      <div className="overflow-y-auto max-h-105 CustomScroll pr-4 border-2 border-[#D4AC54]">
        <table className='table-auto overflow-hidden border-separate border-spacing-y-7'>
          <thead className="bg-[#D4AC54] text-[#5E1F2B]">
            <tr>
              <th className="px-20 py-6 rounded-tl-md rounded-bl-md">Time Played</th>
              <th className="px-20 py-6">Price</th>
              <th className="px-20 py-6">Mode of Payment</th>
              <th className="px-20 py-6 rounded-tr-md rounded-br-md">Date of Payment</th>
            </tr>
          </thead>

          <tbody className="text-center bg-[#13394A] text-white border">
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
    </>
  )
}

export default DailyTable