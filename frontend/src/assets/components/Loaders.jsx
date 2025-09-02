export default function SessionAnimation() {
  return (
      <div className="relative w-[175px] h-[175px] border-8 border-[#ee9b00a6] rounded-full mx-auto">
        {/* Hour hand */}
        <span className="absolute w-[10px] h-[67px] bg-[#ee9b00] rounded-full top-[80px] left-[70px] hour-hand origin-top animate-hour"></span>

        {/* Minute hand */}
        <span className="absolute w-[10px] h-[55px] bg-[#ee9b00] rounded-full top-[80px] left-[70px] min-hand origin-top animate-minute"></span>

        {/* Center circle */}
        <span className="absolute w-[25px] h-[25px] bg-[#ee9b00] rounded-full top-[70px] left-[65px]"></span>
    </div>
  );
}