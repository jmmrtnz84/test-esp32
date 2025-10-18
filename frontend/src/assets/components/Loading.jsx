import './Components.css'
import RJLogo from '../images/RJ-Logo.png'

function LoadingAnimation () {
  return (
    <>
      <div className='loading-bar p-5'>
        <img src={RJLogo} alt='RJ Billiards'/>
      </div>
    </>
  )
}

export default LoadingAnimation