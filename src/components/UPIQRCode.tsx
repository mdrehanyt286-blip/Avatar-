import React from 'react';

interface UPIQRCodeProps {
  upiId?: string;
  bankName?: string;
  qrImageUrl?: string;
}

export const UPIQRCode: React.FC<UPIQRCodeProps> = ({
  upiId = '6206800093@ybl',
  bankName = 'Bank Of Baroda - 9142',
  qrImageUrl = ''
}) => {
  // Construct a live UPI payment string for Dil Mohamad (owner of QR code)
  const upiPayload = `upi://pay?pa=${upiId}&pn=Dil%20Mohamad&cu=INR&mode=02`;
  // Generate a live scannable QR Code image URL using api.qrserver.com
  const dynamicQrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(upiPayload)}`;

  return (
    <div id="upi-qr-card" className="bg-white rounded-2xl p-6 max-w-sm mx-auto shadow-xl text-center border border-zinc-200 select-none">
      {/* Bank Header Section */}
      <div className="flex items-center justify-center gap-3 mb-6">
        {/* Bank of Baroda-like icon */}
        <div className="w-8 h-8 rounded-full bg-[#f05a28] flex items-center justify-center text-white font-black text-xs shadow-sm">
          B
        </div>
        <span className="text-zinc-800 font-bold text-sm">{bankName}</span>
      </div>

      {/* QR Code Graphic Frame */}
      <div className="relative border border-zinc-100 p-4 bg-white rounded-xl flex items-center justify-center mx-auto w-64 h-64 shadow-inner">
        {qrImageUrl ? (
          <img 
            src={qrImageUrl} 
            alt="UPI QR Code" 
            className="w-full h-full object-contain"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="relative w-full h-full p-2 bg-white flex items-center justify-center overflow-hidden">
            {/* Real QR Code generated dynamically */}
            <img 
              src={dynamicQrUrl} 
              alt="Dynamic UPI QR Code" 
              className="w-full h-full object-contain"
              referrerPolicy="no-referrer"
            />
            {/* Central PhonePe roundel overlay (circular badge) */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="bg-[#5f259f] text-white w-8 h-8 rounded-full border-2 border-white flex items-center justify-center shadow-md">
                <span className="font-sans font-black text-[11px] leading-none select-none">पे</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* UPI text details displayed cleanly below */}
      <div className="mt-4 text-center">
        <p className="text-[10px] uppercase text-zinc-400 font-bold tracking-wider">UPI Address</p>
        <p className="text-xs font-black text-zinc-700 tracking-wide select-all">{upiId}</p>
      </div>

      {/* Footer Text */}
      <button 
        type="button"
        className="mt-4 text-purple-700 font-bold text-sm tracking-wide hover:underline cursor-pointer transition-all"
        onClick={() => alert(`Direct UPI ID: ${upiId}`)}
      >
        View UPI details
      </button>
    </div>
  );
};
