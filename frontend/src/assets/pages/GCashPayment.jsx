import { useParams } from 'react-router-dom';
import RJLogo from '../images/RJ-Logo.png'

function GCash () {
  const {tableID} = useParams();

  return (
    <>
      <div className='bg-red-500'>GCash QR Code Payment for {tableID}</div>
    </>
  )
}

export default GCash