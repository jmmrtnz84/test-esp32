import { Link } from 'react-router-dom'
import RJLogo from '../images/RJ-Logo.png'
import React, {useState, useEffect} from 'react'
import TableContent from '../components/TableData';
import { staticData } from '../components/StaticData';
import LogoutButton from '../components/LogoutButton';

function Home () {
  const [tableData, setTableData] = useState([]);

  useEffect(() => {
    setTableData(staticData);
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
            <LogoutButton className="bg-transparent text-[#D4AC54] hover:text-white p-2 rounded transition-all duration-300">
              <i className="fa-solid fa-arrow-right-from-bracket text-3xl hover:scale-120 transition-transform duration-300"></i>
            </LogoutButton>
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