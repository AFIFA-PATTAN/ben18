import React from 'react';
import JitsiMeeting from './JitsiMeeting';
import './JitsiMeeting.css';

const JitsiMeetingModal = ({ 
  isOpen, 
  onClose, 
  roomName, 
  displayName,
  email,
  token, // JWT token for authentication
  isModerator = false, // True if user is the session host
  sessionTopic,
  domain = 'meet.jit.si', // Jitsi domain
  configOverwrite = {},
  interfaceConfigOverwrite = {}
}) => {
  if (!isOpen) return null;

  const handleMeetingEnd = () => {
    onClose();
  };

  return (
    <div className="jitsi-meeting-modal">
      <div className="jitsi-meeting-modal-content">
        <div className="jitsi-meeting-modal-header">
          <button 
            className="jitsi-close-btn" 
            onClick={onClose}
            title="Leave Meeting"
          >
            ❌ Leave Meeting
          </button>
        </div>
        <JitsiMeeting
          roomName={roomName}
          displayName={displayName}
          email={email}
          token={token}
          isModerator={isModerator}
          domain={domain}
          onMeetingEnd={handleMeetingEnd}
          configOverwrite={{
            startWithAudioMuted: false,
            startWithVideoMuted: false,
            subject: sessionTopic || 'GreyMatter Connect Session',
            ...configOverwrite
          }}
          interfaceConfigOverwrite={interfaceConfigOverwrite}
        />
      </div>
    </div>
  );
};

export default JitsiMeetingModal;
