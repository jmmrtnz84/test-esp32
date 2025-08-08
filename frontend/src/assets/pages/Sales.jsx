import { useParams } from 'react-router-dom';

function SalesPage () {
   const { id } = useParams();

   return(
    <div className='bg-red-500 text-5xl'>This is Table {id}</div>
   )
  }
  

export default SalesPage