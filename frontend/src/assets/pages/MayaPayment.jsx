import { useParams } from 'react-router-dom';
import RJLogo from '../images/RJ-Logo.png'

function Maya () {
  const {tableID} = useParams();

  return (
    <>
      <div className='bg-red-500'>Maya QR Code Payment for {tableID}</div>
    </>
  )
}

export default Maya