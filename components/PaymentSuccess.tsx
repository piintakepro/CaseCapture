import React, { useEffect, useState } from 'react';
import { useNavigate } from 'https://esm.sh/react-router-dom';

const PaymentSuccess: React.FC = () => {
  const navigate = useNavigate();
  const [seconds, setSeconds] = useState(5);

  useEffect(() => {
    // Redirect to home/dashboard after countdown
    const timer = setInterval(() => {
      setSeconds(s => {
        if (s <= 1) {
          clearInterval(timer);
          navigate('/');
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [navigate]);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="text-center space-y-6 animate-fadeIn">
        <div className="w-24 h-24 bg-green-500 text-white rounded-full flex items-center justify-center mx-auto text-4xl shadow-2xl shadow-green-500/40">
          <i className="fas fa-check"></i>
        </div>
        <h1 className="text-4xl font-black text-slate-900 tracking-tight">Payment Successful!</h1>
        <p className="text-xl text-slate-500 font-medium">Your 7-day free trial has been activated.</p>
        <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">
          Redirecting to dashboard in {seconds}...
        </p>
      </div>
    </div>
  );
};

export default PaymentSuccess;