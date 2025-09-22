import React, { useState, useEffect } from 'react';

interface SystemNotificationProps {
  message: string;
  onDismiss: () => void;
}

const SystemNotification: React.FC<SystemNotificationProps> = ({ message, onDismiss }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(true); // Trigger fade in
    const timer = setTimeout(() => {
      setVisible(false); // Trigger fade out
    }, 5000); // Visible for 5 seconds

    const dismissTimer = setTimeout(() => {
        onDismiss();
    }, 5500); // Remove from DOM after fade out

    return () => {
      clearTimeout(timer);
      clearTimeout(dismissTimer);
    };
  }, [onDismiss]);

  return (
    <div className={`fixed top-24 left-1/2 -translate-x-1/2 z-[100] w-full max-w-md p-4 transition-all duration-500 ease-in-out ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-5'}`}>
        <div className="bg-gradient-to-br from-cyan-500 to-blue-700 rounded-xl p-1 shadow-[0_0_30px_rgba(56,189,248,0.6)]">
            <div className="bg-gray-900/80 backdrop-blur-sm rounded-lg p-4 text-center">
                <h3 className="font-rajdhani text-2xl font-bold text-cyan-300 tracking-wider mb-2" style={{textShadow: '0 0 8px rgba(56, 189, 248, 0.7)'}}>
                    [ Ting! ]
                </h3>
                <p className="text-white text-lg">{message}</p>
            </div>
        </div>
    </div>
  );
};

export default SystemNotification;