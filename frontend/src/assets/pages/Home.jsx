import { Link } from 'react-router-dom'
import RJLogo from '../images/RJ-Logo.png'
import React, {useState, useEffect} from 'react'
import TableContent from '../components/TableData';

function Home () {
  const [tableData, setTableData] = useState([]);

  useEffect(() => {
    const staticData = [
      {id: 1, name: 'Table 1', session: '1:00:00', status: "Done"},
      {id: 2, name: 'Table 2', session: '0:00:00', status: "Vacant"},
      {id: 3, name: 'Table 3', session: '0:35:20', status: "In Session"},
      {id: 4, name: 'Table 4', session: '0:00:00', status: "Not Available"},
      {id: 5, name: 'Table 5', session: '0:00:00', status: "Not Available"},
      {id: 6, name: 'Table 6', session: '0:00:00', status: "Not Available"}
    ];
    setTableData(staticData);
    }, []);


  useEffect(() => {
    document.title = "Dashboard";
  }, []);

  return(
    <>
      <header>
        <div className='flex justify-between pt-10 pb-3 px-15'>
          <div>
            <img src={RJLogo} className='inline-block w-25 me-2'/>
            <p className='inline-block text-white text-xl font-[sans-serif]'>Billiards</p>
          </div>

          <div>
            <Link to='/'><i className="fa-solid fa-arrow-right-from-bracket text-[#D4AC54] text-3xl mt-7 cursor-pointer hover:scale-120 transition-transform duration-300"></i></Link>
          </div>
        </div>
      </header>

      <section className='flex justify-center'>

        <div className='grid grid-cols-1 lg:grid-cols-2 gap-7'>
          {tableData.map((table) => (
            <TableContent
              key={table.id} // Cannot use for assigning to the component. Exclusively for internal use
              tableID = {table.id}
              name={table.name}
              time={table.session}
              status={table.status}
            />
          ))}
        </div>
        
      </section>
      
    </>
  )
}

export default Home